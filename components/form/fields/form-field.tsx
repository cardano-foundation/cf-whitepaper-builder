'use client'

import { type ReactNode } from 'react'

import { AlertCircle, Check, Circle } from 'lucide-react'

import { Label } from '@/components/ui/label'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

interface FormFieldProps {
  label: string
  fieldId: string
  required?: boolean
  hint?: string
  error?: string
  isFilled?: boolean
  children: ReactNode
  className?: string
}

export function FormField({
  label,
  fieldId,
  required = false,
  hint,
  error,
  isFilled = false,
  children,
  className,
}: FormFieldProps) {
  return (
    <div className={cn('space-y-2', className)}>
      <div className="flex items-center gap-2">
        <Label
          htmlFor={fieldId}
          className="flex items-center gap-1.5 text-sm font-medium text-foreground"
        >
          {label}
          {required && (
            <span className="text-red-500 dark:text-red-400">*</span>
          )}
        </Label>

        {/* Status indicator */}
        <TooltipProvider delayDuration={0}>
          <Tooltip>
            <TooltipTrigger asChild>
              <span className="inline-flex">
                {error ? (
                  <AlertCircle className="h-4 w-4 text-red-500 dark:text-red-400" />
                ) : isFilled ? (
                  <Check className="h-4 w-4 text-green-600 dark:text-green-400" />
                ) : required ? (
                  <Circle className="h-3.5 w-3.5 text-amber-500/50" />
                ) : (
                  <Circle className="h-3.5 w-3.5 text-muted-foreground/50" />
                )}
              </span>
            </TooltipTrigger>
            <TooltipContent side="right" className="text-xs">
              {error
                ? error
                : isFilled
                  ? 'Field completed'
                  : required
                    ? 'Required field'
                    : 'Optional field'}
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>

      {children}

      {hint && !error && (
        <p className="text-xs text-muted-foreground">{hint}</p>
      )}

      {error && (
        <p className="text-xs text-red-500 dark:text-red-400">{error}</p>
      )}
    </div>
  )
}
