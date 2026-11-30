'use client'

/*
 * LightRays: animated WebGL light-ray background.
 *
 * Adapted from the "LightRays" background of React Bits by David Haz
 * (https://github.com/DavidHDev/react-bits, src/content/Backgrounds/LightRays),
 * copied at upstream commit c83b5e7e026f003af33ff9ebc3d93afb5c86ad22.
 * Used under the MIT + Commons Clause License Condition v1.0,
 * Copyright (c) 2025 David Haz. The full licence text is reproduced in
 * THIRD_PARTY_NOTICES.md at the repository root. This file is NOT covered by
 * the licence of the rest of this repository.
 *
 * Local changes: TypeScript port; the WebGL context is created once and the
 * render loop pauses while the canvas is off screen, the tab is hidden, the
 * user prefers reduced motion or the caller sets `paused` (a single still
 * frame is drawn instead, and the animation resumes where it stopped);
 * devicePixelRatio is capped; WebGL being unavailable or the context being
 * lost is reported through `onUnavailable` so the caller can fall back to a
 * static background.
 */
import { useEffect, useRef } from 'react'

import { Mesh, Program, Renderer, Triangle } from 'ogl'

import './LightRays.css'

export type RaysOrigin =
  | 'top-center'
  | 'top-left'
  | 'top-right'
  | 'right'
  | 'left'
  | 'bottom-center'
  | 'bottom-right'
  | 'bottom-left'

export interface LightRaysProps {
  raysOrigin?: RaysOrigin
  raysColor?: string
  raysSpeed?: number
  lightSpread?: number
  rayLength?: number
  pulsating?: boolean
  fadeDistance?: number
  saturation?: number
  followMouse?: boolean
  mouseInfluence?: number
  noiseAmount?: number
  distortion?: number
  /** Upper bound for the canvas resolution multiplier. Default 1.5. */
  maxDevicePixelRatio?: number
  /**
   * Freezes the animation on its current frame (for a user pause control).
   * Resuming continues from the same point instead of jumping ahead.
   */
  paused?: boolean
  className?: string
  /** Called once if WebGL cannot be used or the context is lost. */
  onUnavailable?: () => void
}

type Settings = Required<
  Omit<LightRaysProps, 'className' | 'onUnavailable' | 'paused'>
>

const DEFAULT_MAX_DPR = 1.5
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)'

const hexToRgb = (hex: string): [number, number, number] => {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return m
    ? [
        parseInt(m[1], 16) / 255,
        parseInt(m[2], 16) / 255,
        parseInt(m[3], 16) / 255,
      ]
    : [1, 1, 1]
}

const getAnchorAndDir = (
  origin: RaysOrigin,
  w: number,
  h: number
): { anchor: [number, number]; dir: [number, number] } => {
  const outside = 0.2
  switch (origin) {
    case 'top-left':
      return { anchor: [0, -outside * h], dir: [0, 1] }
    case 'top-right':
      return { anchor: [w, -outside * h], dir: [0, 1] }
    case 'left':
      return { anchor: [-outside * w, 0.5 * h], dir: [1, 0] }
    case 'right':
      return { anchor: [(1 + outside) * w, 0.5 * h], dir: [-1, 0] }
    case 'bottom-left':
      return { anchor: [0, (1 + outside) * h], dir: [0, -1] }
    case 'bottom-center':
      return { anchor: [0.5 * w, (1 + outside) * h], dir: [0, -1] }
    case 'bottom-right':
      return { anchor: [w, (1 + outside) * h], dir: [0, -1] }
    default: // "top-center"
      return { anchor: [0.5 * w, -outside * h], dir: [0, 1] }
  }
}

const VERTEX_SHADER = `
attribute vec2 position;
varying vec2 vUv;
void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}`

const FRAGMENT_SHADER = `precision highp float;

uniform float iTime;
uniform vec2  iResolution;

uniform vec2  rayPos;
uniform vec2  rayDir;
uniform vec3  raysColor;
uniform float raysSpeed;
uniform float lightSpread;
uniform float rayLength;
uniform float pulsating;
uniform float fadeDistance;
uniform float saturation;
uniform vec2  mousePos;
uniform float mouseInfluence;
uniform float noiseAmount;
uniform float distortion;

varying vec2 vUv;

float noise(vec2 st) {
  return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
}

float rayStrength(vec2 raySource, vec2 rayRefDirection, vec2 coord,
                  float seedA, float seedB, float speed) {
  vec2 sourceToCoord = coord - raySource;
  vec2 dirNorm = normalize(sourceToCoord);
  float cosAngle = dot(dirNorm, rayRefDirection);

  float distortedAngle = cosAngle + distortion * sin(iTime * 2.0 + length(sourceToCoord) * 0.01) * 0.2;

  float spreadFactor = pow(max(distortedAngle, 0.0), 1.0 / max(lightSpread, 0.001));

  float distance = length(sourceToCoord);
  float maxDistance = iResolution.x * rayLength;
  float lengthFalloff = clamp((maxDistance - distance) / maxDistance, 0.0, 1.0);

  float fadeFalloff = clamp((iResolution.x * fadeDistance - distance) / (iResolution.x * fadeDistance), 0.5, 1.0);
  float pulse = pulsating > 0.5 ? (0.8 + 0.2 * sin(iTime * speed * 3.0)) : 1.0;

  float baseStrength = clamp(
    (0.45 + 0.15 * sin(distortedAngle * seedA + iTime * speed)) +
    (0.3 + 0.2 * cos(-distortedAngle * seedB + iTime * speed)),
    0.0, 1.0
  );

  return baseStrength * lengthFalloff * fadeFalloff * spreadFactor * pulse;
}

void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 coord = vec2(fragCoord.x, iResolution.y - fragCoord.y);

  vec2 finalRayDir = rayDir;
  if (mouseInfluence > 0.0) {
    vec2 mouseScreenPos = mousePos * iResolution.xy;
    vec2 mouseDirection = normalize(mouseScreenPos - rayPos);
    finalRayDir = normalize(mix(rayDir, mouseDirection, mouseInfluence));
  }

  vec4 rays1 = vec4(1.0) *
               rayStrength(rayPos, finalRayDir, coord, 36.2214, 21.11349,
                           1.5 * raysSpeed);
  vec4 rays2 = vec4(1.0) *
               rayStrength(rayPos, finalRayDir, coord, 22.3991, 18.0234,
                           1.1 * raysSpeed);

  fragColor = rays1 * 0.5 + rays2 * 0.4;

  if (noiseAmount > 0.0) {
    float n = noise(coord * 0.01 + iTime * 0.1);
    fragColor.rgb *= (1.0 - noiseAmount + noiseAmount * n);
  }

  float brightness = 1.0 - (coord.y / iResolution.y);
  fragColor.x *= 0.1 + brightness * 0.8;
  fragColor.y *= 0.3 + brightness * 0.6;
  fragColor.z *= 0.5 + brightness * 0.5;

  if (saturation != 1.0) {
    float gray = dot(fragColor.rgb, vec3(0.299, 0.587, 0.114));
    fragColor.rgb = mix(vec3(gray), fragColor.rgb, saturation);
  }

  fragColor.rgb *= raysColor;
}

void main() {
  vec4 color;
  mainImage(color, gl_FragCoord.xy);
  gl_FragColor  = color;
}`

export default function LightRays({
  raysOrigin = 'top-center',
  raysColor = '#ffffff',
  raysSpeed = 1,
  lightSpread = 1,
  rayLength = 2,
  pulsating = false,
  fadeDistance = 1.0,
  saturation = 1.0,
  followMouse = true,
  mouseInfluence = 0.1,
  noiseAmount = 0.0,
  distortion = 0.0,
  maxDevicePixelRatio = DEFAULT_MAX_DPR,
  paused = false,
  className = '',
  onUnavailable,
}: LightRaysProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const settingsRef = useRef<Settings | null>(null)
  const onUnavailableRef = useRef(onUnavailable)
  const pausedRef = useRef(paused)
  // Re-evaluates whether the loop should run; set once the context exists.
  const updateRef = useRef<(() => void) | null>(null)

  // Keep the latest props where the render loop can read them without
  // tearing down the WebGL context on every change.
  useEffect(() => {
    settingsRef.current = {
      raysOrigin,
      raysColor,
      raysSpeed,
      lightSpread,
      rayLength,
      pulsating,
      fadeDistance,
      saturation,
      followMouse,
      mouseInfluence,
      noiseAmount,
      distortion,
      maxDevicePixelRatio,
    }
    onUnavailableRef.current = onUnavailable
  })

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const capDpr = () =>
      Math.min(
        window.devicePixelRatio || 1,
        settingsRef.current?.maxDevicePixelRatio ?? DEFAULT_MAX_DPR
      )

    let renderer: Renderer
    let mesh: Mesh
    let uniforms: Record<string, { value: number | number[] }>
    try {
      renderer = new Renderer({ dpr: capDpr(), alpha: true })
      const gl = renderer.gl
      uniforms = {
        iTime: { value: 0 },
        iResolution: { value: [1, 1] },
        rayPos: { value: [0, 0] },
        rayDir: { value: [0, 1] },
        raysColor: { value: [1, 1, 1] },
        raysSpeed: { value: 1 },
        lightSpread: { value: 1 },
        rayLength: { value: 2 },
        pulsating: { value: 0 },
        fadeDistance: { value: 1 },
        saturation: { value: 1 },
        mousePos: { value: [0.5, 0.5] },
        mouseInfluence: { value: 0.1 },
        noiseAmount: { value: 0 },
        distortion: { value: 0 },
      }
      const program = new Program(gl, {
        vertex: VERTEX_SHADER,
        fragment: FRAGMENT_SHADER,
        uniforms,
      })
      mesh = new Mesh(gl, { geometry: new Triangle(gl), program })
    } catch {
      // ogl throws a TypeError right after "unable to create webgl context".
      onUnavailableRef.current?.()
      return
    }

    const gl = renderer.gl
    const canvas = gl.canvas
    canvas.style.width = '100%'
    canvas.style.height = '100%'
    container.replaceChildren(canvas)

    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY)
    const mouse = { x: 0.5, y: 0.5 }
    const smoothMouse = { x: 0.5, y: 0.5 }
    let frameId: number | null = null
    // Animation time in ms. It only advances while frames are being drawn, so
    // a pause (user, off screen, hidden tab) freezes the picture and resuming
    // continues from the same frame.
    let elapsedMs = 0
    let lastFrameMs: number | null = null
    let inView = true
    let pageVisible = document.visibilityState === 'visible'
    let unavailable = false

    const resize = () => {
      renderer.dpr = capDpr()
      renderer.setSize(container.clientWidth, container.clientHeight)
    }

    const renderFrame = (timeMs: number) => {
      // Set by the effect above, which React runs first.
      const s = settingsRef.current
      if (!s) return
      const w = container.clientWidth * renderer.dpr
      const h = container.clientHeight * renderer.dpr
      const { anchor, dir } = getAnchorAndDir(s.raysOrigin, w, h)

      uniforms.iTime.value = timeMs * 0.001
      uniforms.iResolution.value = [w, h]
      uniforms.rayPos.value = anchor
      uniforms.rayDir.value = dir
      uniforms.raysColor.value = hexToRgb(s.raysColor)
      uniforms.raysSpeed.value = s.raysSpeed
      uniforms.lightSpread.value = s.lightSpread
      uniforms.rayLength.value = s.rayLength
      uniforms.pulsating.value = s.pulsating ? 1 : 0
      uniforms.fadeDistance.value = s.fadeDistance
      uniforms.saturation.value = s.saturation
      uniforms.mouseInfluence.value = s.followMouse ? s.mouseInfluence : 0
      uniforms.noiseAmount.value = s.noiseAmount
      uniforms.distortion.value = s.distortion

      if (s.followMouse && s.mouseInfluence > 0) {
        const smoothing = 0.92
        smoothMouse.x = smoothMouse.x * smoothing + mouse.x * (1 - smoothing)
        smoothMouse.y = smoothMouse.y * smoothing + mouse.y * (1 - smoothing)
        uniforms.mousePos.value = [smoothMouse.x, smoothMouse.y]
      }

      renderer.render({ scene: mesh })
    }

    const stop = () => {
      if (frameId !== null) {
        cancelAnimationFrame(frameId)
        frameId = null
      }
      lastFrameMs = null
    }

    const loop = (timeMs: number) => {
      if (lastFrameMs !== null) elapsedMs += Math.max(0, timeMs - lastFrameMs)
      lastFrameMs = timeMs
      try {
        renderFrame(elapsedMs)
      } catch {
        stop()
        return
      }
      frameId = requestAnimationFrame(loop)
    }

    const update = () => {
      if (unavailable) return
      const still = reducedMotion.matches || pausedRef.current
      const animate = inView && pageVisible && !still
      if (animate) {
        if (frameId === null) frameId = requestAnimationFrame(loop)
        return
      }
      stop()
      if (still) {
        // One still frame (the current one) instead of an animation.
        try {
          renderFrame(elapsedMs)
        } catch {
          // Ignore: the static page background shows through.
        }
      }
    }

    const handleContextLost = () => {
      unavailable = true
      stop()
      onUnavailableRef.current?.()
    }

    const handleVisibility = () => {
      pageVisible = document.visibilityState === 'visible'
      update()
    }

    const handleMouseMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect()
      if (rect.width === 0 || rect.height === 0) return
      mouse.x = (e.clientX - rect.left) / rect.width
      mouse.y = (e.clientY - rect.top) / rect.height
    }

    const intersection = new IntersectionObserver(
      (entries) => {
        inView = entries.some((entry) => entry.isIntersecting)
        update()
      },
      { threshold: 0 }
    )
    intersection.observe(container)

    const sizeObserver = new ResizeObserver(() => {
      resize()
      update()
    })
    sizeObserver.observe(container)

    canvas.addEventListener('webglcontextlost', handleContextLost)
    document.addEventListener('visibilitychange', handleVisibility)
    reducedMotion.addEventListener('change', update)
    window.addEventListener('mousemove', handleMouseMove, { passive: true })

    updateRef.current = update
    resize()
    update()

    return () => {
      updateRef.current = null
      stop()
      intersection.disconnect()
      sizeObserver.disconnect()
      // Remove before loseContext() so our own teardown is not reported as a failure.
      canvas.removeEventListener('webglcontextlost', handleContextLost)
      document.removeEventListener('visibilitychange', handleVisibility)
      reducedMotion.removeEventListener('change', update)
      window.removeEventListener('mousemove', handleMouseMove)
      try {
        gl.getExtension('WEBGL_lose_context')?.loseContext()
      } catch {
        // Nothing to release.
      }
      canvas.remove()
    }
    // The context is created once; later prop changes are read from settingsRef.
  }, [])

  useEffect(() => {
    pausedRef.current = paused
    updateRef.current?.()
  }, [paused])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`light-rays-container ${className}`.trim()}
    />
  )
}
