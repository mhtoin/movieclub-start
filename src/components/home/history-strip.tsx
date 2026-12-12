import { memo } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Calendar, Film, Ticket } from 'lucide-react'
import { HomeSectionHeader, HomeSectionHeaderSkeleton } from './section-header'
import type { RecentWatchedMovie } from '@/lib/react-query/queries/movies'
import { movieQueries } from '@/lib/react-query/queries/movies'
import { getImageUrl } from '@/lib/tmdb-api'
import { getReleaseYear } from '@/lib/utils'

interface HistoryStripProps {
  movies: Array<RecentWatchedMovie>
}

export const HistoryStrip = memo(function HistoryStrip({
  movies,
}: HistoryStripProps) {
  return (
    <div>
      <HomeSectionHeader
        icon={<Film className="size-4" />}
        eyebrow="History"
        title="Recently Watched"
        actions={
          <Link
            to="/watched"
            className="group inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-primary transition-colors duration-150 ease-[var(--ease-out)] fine-hover:hover:text-primary/80"
          >
            View all
            <ArrowRight className="size-3.5 transition-transform duration-150 ease-[var(--ease-out)] fine-hover:group-hover:translate-x-0.5" />
          </Link>
        }
      />

      {movies.length === 0 ? (
        <div className="flex items-center justify-center gap-3 rounded-2xl border border-dashed border-border/60 bg-card/40 px-6 py-12 text-center">
          <Ticket className="size-5 text-muted-foreground/40" />
          <p className="text-xs font-medium text-muted-foreground">
            No movies watched yet. Run a raffle to pick your first movie.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-6">
          {movies.map((movie) => {
            const posterUrl = getImageUrl(movie.posterPath, 'w342')
            const watchDate = movie.watchDate
              ? new Date(movie.watchDate).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : null
            const releaseYear = getReleaseYear(movie.releaseDate)

            return (
              <Link
                key={movie.id}
                to="/watched/$movieId"
                params={{ movieId: movie.id }}
                className="group flex flex-col rounded-xl focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 active:scale-[0.98] transition-transform duration-150 ease-[var(--ease-out)]"
              >
                <div className="mb-2 flex items-center justify-between gap-1 text-[10px] font-mono text-muted-foreground tabular-nums">
                  <span className="inline-flex items-center gap-1 truncate font-semibold text-foreground/75">
                    <Calendar className="size-3 text-primary/70 shrink-0" />
                    {watchDate ?? 'Watched'}
                  </span>
                </div>

                <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-border/60 bg-card shadow-2xs transition-[transform,box-shadow,border-color] duration-200 ease-[var(--ease-out)] fine-hover:group-hover:-translate-y-1 fine-hover:group-hover:shadow-md fine-hover:group-hover:border-primary/40">
                  {posterUrl ? (
                    <img
                      src={posterUrl}
                      alt={movie.title}
                      className="h-full w-full object-cover transition-transform duration-300 ease-[var(--ease-out)] fine-hover:group-hover:scale-[1.03]"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-muted">
                      <Ticket className="size-8 text-muted-foreground/25" />
                    </div>
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent opacity-0 transition-opacity duration-200 ease-[var(--ease-out)] fine-hover:group-hover:opacity-100 flex items-end p-2.5">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-white">
                      Read reviews
                      <ArrowRight className="size-3" />
                    </span>
                  </div>
                </div>

                <div className="mt-2 px-0.5">
                  <p className="text-xs font-semibold text-foreground line-clamp-1 leading-snug transition-colors fine-hover:group-hover:text-primary">
                    {movie.title}
                  </p>
                  {releaseYear && (
                    <p
                      suppressHydrationWarning
                      className="mt-0.5 font-mono text-[10px] text-muted-foreground tabular-nums"
                    >
                      {releaseYear}
                    </p>
                  )}
                </div>
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
})

export function HistoryStripSkeleton() {
  return (
    <div>
      <HomeSectionHeaderSkeleton />
      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="h-3.5 w-20 animate-pulse rounded bg-muted" />
            <div className="aspect-[2/3] w-full animate-pulse rounded-xl bg-muted" />
            <div className="h-3.5 w-3/4 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function HistoryStripSuspense() {
  const { data: recentWatched = [] } = useSuspenseQuery(
    movieQueries.recentWatched(),
  )
  return <HistoryStrip movies={recentWatched} />
}
