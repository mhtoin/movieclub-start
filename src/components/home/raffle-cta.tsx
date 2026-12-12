import { memo } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Check, Dices } from 'lucide-react'
import type { ShortlistWithUserMovies } from '@/db/schema'
import { shortlistQueries } from '@/lib/react-query/queries/shortlist'
import Avatar from '@/components/ui/avatar'

interface RaffleCTAProps {
  shortlists: Array<ShortlistWithUserMovies>
}

export const RaffleCTA = memo(function RaffleCTA({
  shortlists,
}: RaffleCTAProps) {
  const participating = shortlists.filter((s) => s.participating)
  const readyMembers = participating.filter((s) => s.isReady)
  const readyCount = readyMembers.length
  const totalParticipating = participating.length
  const totalMoviesInPool = participating.reduce(
    (sum, s) => sum + s.movies.length,
    0,
  )
  const allReady = totalParticipating > 0 && readyCount === totalParticipating
  const progressRatio =
    totalParticipating > 0 ? (readyCount / totalParticipating) * 100 : 0

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border/60 bg-card text-card-foreground shadow-xs">
      <div className="h-0.5 w-full bg-border/40">
        <div
          className="h-full bg-primary transition-[width] duration-300 ease-[var(--ease-out)]"
          style={{ width: `${progressRatio}%` }}
        />
      </div>

      <div className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
        <div className="flex items-center gap-4 min-w-0">
          <div
            className={`flex size-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
              allReady
                ? 'border-primary/30 bg-primary/15 text-primary'
                : 'border-border/60 bg-muted/60 text-foreground/80'
            }`}
          >
            <Dices className="size-5" />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-cinema text-lg font-semibold uppercase tracking-wide text-foreground sm:text-xl">
                Raffle
              </h2>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold tabular-nums ${
                  allReady
                    ? 'bg-success/15 text-success border border-success/25'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {allReady && <Check className="size-3" />}
                {readyCount}/{totalParticipating} Ready
              </span>
              {totalMoviesInPool > 0 && (
                <span className="hidden text-xs text-muted-foreground sm:inline">
                  • {totalMoviesInPool}{' '}
                  {totalMoviesInPool === 1 ? 'movie' : 'movies'} in the hat
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground truncate">
              {allReady
                ? 'Everyone is ready to spin.'
                : 'Waiting for everyone to lock in their picks.'}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 sm:justify-end">
          {participating.length > 0 && (
            <div className="flex items-center -space-x-2">
              {participating.slice(0, 6).map((s) => (
                <div
                  key={s.id}
                  title={`${s.user.name}: ${s.isReady ? 'Ready' : 'Picking'}`}
                  className="relative rounded-full ring-2 ring-card"
                >
                  <Avatar
                    src={s.user.image}
                    alt={s.user.name}
                    name={s.user.name}
                    size={28}
                  />
                  <span
                    className={`absolute -bottom-0.5 -right-0.5 size-2.5 rounded-full ring-2 ring-card ${
                      s.isReady ? 'bg-success' : 'bg-warning'
                    }`}
                  />
                </div>
              ))}
              {participating.length > 6 && (
                <div className="flex size-7 items-center justify-center rounded-full bg-muted text-[10px] font-bold text-muted-foreground ring-2 ring-card">
                  +{participating.length - 6}
                </div>
              )}
            </div>
          )}

          <Link
            to="/raffle"
            className="group inline-flex shrink-0 items-center gap-2 rounded-xl bg-primary/10 border border-primary/25 px-4 py-2 text-xs font-semibold text-primary transition-[transform,background-color,border-color,color] duration-150 ease-[var(--ease-out)] fine-hover:hover:bg-primary fine-hover:hover:text-primary-foreground fine-hover:hover:border-primary active:scale-[0.97]"
          >
            <span>Go to Raffle</span>
            <ArrowRight className="size-3.5 transition-transform duration-150 ease-[var(--ease-out)] fine-hover:group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  )
})

export function RaffleCTASkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-border/50 bg-card px-5 py-4 sm:px-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="size-11 shrink-0 animate-pulse rounded-xl bg-muted" />
          <div className="space-y-2">
            <div className="h-5 w-48 animate-pulse rounded bg-muted" />
            <div className="h-3.5 w-64 animate-pulse rounded bg-muted" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex -space-x-2">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="size-7 animate-pulse rounded-full bg-muted ring-2 ring-card"
              />
            ))}
          </div>
          <div className="h-8 w-32 animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    </div>
  )
}

export function RaffleCTASuspense() {
  const { data: allShortlists = [] } = useSuspenseQuery(shortlistQueries.all())
  return <RaffleCTA shortlists={allShortlists} />
}
