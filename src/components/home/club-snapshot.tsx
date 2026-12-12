import { memo } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  Check,
  Clock,
  Film,
  LayoutDashboard,
  Star,
  Ticket,
  Trophy,
  Users,
} from 'lucide-react'
import { HomeSectionHeader, HomeSectionHeaderSkeleton } from './section-header'
import type { ReactNode } from 'react'
import type { ShortlistWithUserMovies } from '@/db/schema'
import type { DashboardStats } from '@/lib/react-query/queries/dashboard'
import { shortlistQueries } from '@/lib/react-query/queries/shortlist'
import { dashboardQueries } from '@/lib/react-query/queries/dashboard'
import { getMoviePosterUrl } from '@/lib/utils'
import Avatar from '@/components/ui/avatar'

interface ClubSnapshotProps {
  allShortlists: Array<ShortlistWithUserMovies>
  currentUserId: string
  stats: DashboardStats | undefined
}

function TelemetryMetric({
  icon,
  label,
  value,
}: {
  icon: ReactNode
  label: string
  value: string | number
}) {
  return (
    <div className="rounded-xl border border-border/50 bg-muted/25 p-3.5">
      <div className="flex items-center gap-1.5 text-muted-foreground">
        {icon}
        <span className="text-[11px] font-medium">{label}</span>
      </div>
      <p className="mt-1.5 font-mono text-2xl font-bold tracking-tight text-foreground tabular-nums">
        {value}
      </p>
    </div>
  )
}

export const ClubSnapshot = memo(function ClubSnapshot({
  allShortlists,
  currentUserId,
  stats,
}: ClubSnapshotProps) {
  const otherShortlists = allShortlists.filter(
    (s) => s.user.id !== currentUserId,
  )
  const totalMoviesInPool = allShortlists
    .filter((s) => s.participating)
    .reduce((acc, s) => acc + s.movies.length, 0)

  const metrics = stats
    ? [
        {
          label: 'Watched',
          value: stats.totalWatchedMovies,
          icon: <Film className="size-3.5 text-primary/80" />,
        },
        {
          label: 'Hours',
          value: Math.round(stats.totalWatchTime / 60),
          icon: <Clock className="size-3.5 text-primary/80" />,
        },
        {
          label: 'In Raffle',
          value: totalMoviesInPool,
          icon: <Ticket className="size-3.5 text-primary/80" />,
        },
        {
          label: 'Avg Rating',
          value: stats.averageRating.toFixed(1),
          icon: <Star className="size-3.5 text-warning fill-warning" />,
        },
      ]
    : []

  return (
    <div>
      <HomeSectionHeader
        icon={<Users className="size-4" aria-hidden="true" />}
        eyebrow="The Club"
        title="Everyone's Lineup"
        actions={
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground transition-colors duration-150 ease-[var(--ease-out)] fine-hover:hover:text-foreground"
            >
              <LayoutDashboard className="size-3.5" />
              Stats
            </Link>
            <Link
              to="/shortlists"
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors duration-150 ease-[var(--ease-out)] fine-hover:hover:text-primary/80"
            >
              All shortlists
              <ArrowRight className="size-3.5 transition-transform duration-150 ease-[var(--ease-out)] fine-hover:group-hover:translate-x-0.5" />
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        {stats && (
          <div className="flex flex-col justify-between rounded-2xl border border-border/60 bg-card p-5 lg:col-span-4">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  Club Totals
                </span>
                <span className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
                  All-Time
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                {metrics.map((metric) => (
                  <TelemetryMetric
                    key={metric.label}
                    icon={metric.icon}
                    label={metric.label}
                    value={metric.value}
                  />
                ))}
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between border-t border-border/50 pt-4">
              <span className="text-xs text-muted-foreground">
                {stats.uniqueGenres} genres watched
              </span>
              <Link
                to="/tierlist/$userId"
                params={{ userId: currentUserId }}
                className="group inline-flex items-center gap-1.5 text-xs font-semibold text-foreground transition-colors fine-hover:hover:text-primary"
              >
                <Trophy className="size-3.5 text-primary" />
                Your Tierlist
                <ArrowRight className="size-3 transition-transform duration-150 ease-[var(--ease-out)] fine-hover:group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        )}

        <div className={stats ? 'lg:col-span-8' : 'lg:col-span-12'}>
          {otherShortlists.length === 0 ? (
            <div className="flex h-full min-h-[220px] flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border/60 bg-card/40 p-8 text-center">
              <div className="flex size-12 items-center justify-center rounded-xl bg-muted">
                <Users className="size-5 text-muted-foreground/50" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">
                  No other shortlists yet
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Other members&apos; picks will show up here once they add
                  them.
                </p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {otherShortlists.slice(0, 4).map((shortlist) => {
                const isReady = shortlist.isReady && shortlist.participating
                return (
                  <div
                    key={shortlist.id}
                    className="group flex items-center justify-between gap-3 rounded-2xl border border-border/60 bg-card p-4 transition-[border-color,box-shadow,transform] duration-200 ease-[var(--ease-out)] fine-hover:hover:-translate-y-0.5 fine-hover:hover:border-border fine-hover:hover:shadow-sm"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="relative shrink-0">
                        <Avatar
                          src={shortlist.user.image}
                          alt={shortlist.user.name}
                          name={shortlist.user.name}
                          size={42}
                        />
                        <span
                          className={`absolute -bottom-0.5 -right-0.5 size-3 rounded-full ring-2 ring-card ${
                            !shortlist.participating
                              ? 'bg-muted-foreground/40'
                              : isReady
                                ? 'bg-success'
                                : 'bg-warning'
                          }`}
                        />
                      </div>

                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Link
                            to="/tierlist/$userId"
                            params={{ userId: shortlist.user.id }}
                            className="truncate text-sm font-semibold text-foreground transition-colors fine-hover:hover:text-primary"
                          >
                            {shortlist.user.name}
                          </Link>
                        </div>

                        <div className="mt-1 flex items-center gap-1.5">
                          <span
                            className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                              !shortlist.participating
                                ? 'bg-muted text-muted-foreground'
                                : isReady
                                  ? 'bg-success/15 text-success'
                                  : 'bg-warning/15 text-warning'
                            }`}
                          >
                            {isReady && <Check className="size-2.5" />}
                            {!shortlist.participating
                              ? 'Sitting out'
                              : isReady
                                ? 'Ready'
                                : 'Picking'}
                          </span>
                          <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                            {shortlist.movies.length}/3
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      {shortlist.movies.slice(0, 3).map((movie) => {
                        const posterUrl = getMoviePosterUrl(movie, 'w154')

                        return (
                          <Link
                            to="/shortlists"
                            key={movie.id}
                            title={movie.title}
                            aria-label={`${movie.title} (picked by ${shortlist.user.name})`}
                            className="relative aspect-[2/3] w-11 shrink-0 overflow-hidden rounded-lg border border-border/60 bg-muted shadow-2xs transition-transform duration-150 ease-[var(--ease-out)] fine-hover:hover:z-10 fine-hover:hover:-translate-y-1 fine-hover:hover:scale-105 sm:w-12"
                          >
                            {posterUrl ? (
                              <img
                                src={posterUrl}
                                alt={movie.title}
                                className="h-full w-full object-cover"
                                loading="lazy"
                                decoding="async"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center">
                                <Ticket className="size-3.5 text-muted-foreground/30" />
                              </div>
                            )}
                          </Link>
                        )
                      })}

                      {Array.from({
                        length: Math.max(0, 3 - shortlist.movies.length),
                      }).map((_, emptyIdx) => (
                        <div
                          key={`empty-${emptyIdx}`}
                          className="aspect-[2/3] w-11 shrink-0 rounded-lg border border-dashed border-border/40 bg-muted/20 sm:w-12"
                        />
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {otherShortlists.length > 4 && (
            <div className="mt-3 flex justify-end">
              <Link
                to="/shortlists"
                className="group inline-flex items-center gap-1.5 text-xs font-semibold text-primary transition-colors fine-hover:hover:text-primary/80"
              >
                View all {otherShortlists.length} members
                <ArrowRight className="size-3.5 transition-transform duration-150 ease-[var(--ease-out)] fine-hover:group-hover:translate-x-0.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
})

export function ClubSnapshotSkeleton() {
  return (
    <div>
      <HomeSectionHeaderSkeleton />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="rounded-2xl border border-border/50 bg-card p-5 lg:col-span-4">
          <div className="h-4 w-32 animate-pulse rounded bg-muted" />
          <div className="mt-4 grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-xl bg-muted/60"
              />
            ))}
          </div>
          <div className="mt-5 h-4 w-full animate-pulse rounded bg-muted" />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between rounded-2xl border border-border/50 bg-card p-4"
            >
              <div className="flex items-center gap-3">
                <div className="size-10 animate-pulse rounded-full bg-muted" />
                <div className="space-y-2">
                  <div className="h-4 w-24 animate-pulse rounded bg-muted" />
                  <div className="h-3.5 w-16 animate-pulse rounded bg-muted" />
                </div>
              </div>
              <div className="flex gap-1.5">
                {Array.from({ length: 3 }).map((__, j) => (
                  <div
                    key={j}
                    className="aspect-[2/3] w-11 animate-pulse rounded-lg bg-muted sm:w-12"
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export function ClubSnapshotSuspense({ userId }: { userId: string }) {
  const { data: allShortlists = [] } = useSuspenseQuery(shortlistQueries.all())
  const { data: stats } = useSuspenseQuery(dashboardQueries.stats(userId))
  return (
    <ClubSnapshot
      allShortlists={allShortlists}
      currentUserId={userId}
      stats={stats}
    />
  )
}
