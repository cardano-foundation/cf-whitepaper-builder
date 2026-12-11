'use client'

import * as React from 'react'

import * as DialogPrimitive from '@radix-ui/react-dialog'
import { XIcon } from 'lucide-react'

import { cn } from '@/lib/utils'

function Dialog({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        'bg-inverse/70 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 ease-site fixed inset-0 z-50 backdrop-blur-[20px] duration-(--site-duration-base)',
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean
}) {
  return (
    <DialogPortal data-slot="dialog-portal">
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        className={cn(
          'bg-page text-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 ease-site fixed top-[50%] left-[50%] z-50 grid max-h-[calc(100dvh-2rem)] w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] scroll-pb-(--dialog-footer-h) gap-4 overflow-y-auto overscroll-contain rounded-xl border p-6 shadow-lg duration-(--site-duration-base) sm:max-w-lg',
          className
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            className="text-foreground hover:bg-tint-weak active:bg-tint-strong ease-site absolute top-4 right-4 grid size-9 cursor-pointer place-items-center rounded-full transition-colors duration-(--site-duration-fast) disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4"
          >
            <XIcon aria-hidden="true" />
            <span className="sr-only">Close</span>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="dialog-header"
      className={cn('flex flex-col gap-2 text-center sm:text-left', className)}
      {...props}
    />
  )
}

function DialogFooter({
  className,
  ...props
}: Omit<React.ComponentProps<'div'>, 'ref'>) {
  const footerRef = React.useRef<HTMLDivElement>(null)

  // Publishes the footer height to the scrolling content as
  // --dialog-footer-h, its scroll-padding-bottom, so a control that receives
  // focus is scrolled clear of the sticky footer (WCAG 2.4.11).
  React.useEffect(() => {
    const footer = footerRef.current
    const content = footer?.closest<HTMLElement>('[data-slot="dialog-content"]')
    if (!footer || !content || typeof ResizeObserver === 'undefined') return
    const update = () =>
      content.style.setProperty('--dialog-footer-h', `${footer.offsetHeight}px`)
    update()
    const observer = new ResizeObserver(update)
    observer.observe(footer)
    return () => {
      observer.disconnect()
      content.style.removeProperty('--dialog-footer-h')
    }
  }, [])

  return (
    <div
      ref={footerRef}
      data-slot="dialog-footer"
      className={cn(
        // Sticky so the actions stay reachable when the dialog body scrolls.
        // The offset is measured from the content box's padding edge, so
        // -bottom-6 (= p-6) pins the footer flush with the dialog's bottom.
        // sm:flex-wrap: the pill buttons wrap instead of widening the dialog.
        'bg-page sticky -bottom-6 -mx-6 -mb-6 flex flex-col-reverse gap-2 px-6 pt-2 pb-6 sm:flex-row sm:flex-wrap sm:justify-end',
        className
      )}
      {...props}
    />
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      // pr-10 keeps the first line clear of the close button (top-4 right-4).
      className={cn('text-h5 text-foreground pr-10', className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn('text-body-sm text-muted-foreground', className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
