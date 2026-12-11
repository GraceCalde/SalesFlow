import { ChartNoAxesCombined } from 'lucide-react'
import { cn } from '@/lib/utils'

interface BrandLogoProps {
  variant?: 'default' | 'inverse'
  compact?: boolean
  className?: string
}

export function BrandLogo({
  variant = 'default',
  compact = false,
  className,
}: BrandLogoProps) {
  const isInverse = variant === 'inverse'

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <div
        className={cn(
          'flex size-10 shrink-0 items-center justify-center rounded-xl',
          isInverse
            ? 'bg-[#C5C9CC] text-[#203F5F]'
            : 'bg-[#203F5F] text-[#C5C9CC]',
        )}
      >
        <ChartNoAxesCombined size={21} strokeWidth={2.2} />
      </div>

      {!compact && (
        <div className="flex min-w-0 flex-col">
          <span
            className={cn(
              'text-lg leading-tight font-semibold tracking-tight',
              isInverse ? 'text-[#F7F5EF]' : 'text-[#203F5F]',
            )}
          >
            SalesFlow
          </span>

          <span
            className={cn(
              'mt-0.5 text-[9px] font-medium tracking-[0.18em] uppercase',
              isInverse ? 'text-[#C5C9CC]' : 'text-[#777C78]',
            )}
          >
            Gestión comercial
          </span>
        </div>
      )}
    </div>
  )
}
