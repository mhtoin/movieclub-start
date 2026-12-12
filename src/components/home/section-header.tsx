import { memo } from 'react'
import type { ReactNode } from 'react'

interface HomeSectionHeaderProps {
  icon: ReactNode
  eyebrow: string
  badge?: ReactNode
  title: string
  subtitle?: ReactNode
  actions?: ReactNode
}

export const HomeSectionHeader = memo(function HomeSectionHeader({
  icon,
  eyebrow,
  badge,
  title,
  subtitle,
  actions,
}: HomeSectionHeaderProps) {
  return (
    <div className="mb-5 flex flex-col gap-3 border-b border-border/60 pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex items-center gap-2 text-primary">
          {icon}
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em]">
            {eyebrow}
          </span>
          {badge}
        </div>
        <h2 className="mt-1 font-cinema text-2xl font-semibold uppercase tracking-wide text-foreground md:text-3xl">
          {title}
        </h2>
        {subtitle}
      </div>
      {actions}
    </div>
  )
})

export function HomeSectionHeaderSkeleton({
  actions,
}: {
  actions?: ReactNode
}) {
  return (
    <div className="mb-5 flex flex-col gap-3 border-b border-border/50 pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <div className="h-4 w-28 animate-pulse rounded bg-muted" />
        <div className="h-7 w-64 animate-pulse rounded bg-muted" />
      </div>
      {actions ?? <div className="h-4 w-28 animate-pulse rounded bg-muted" />}
    </div>
  )
}
