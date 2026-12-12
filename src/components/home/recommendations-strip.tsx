import { memo, useRef, useState } from 'react'
import { useQueries, useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
  ArrowRight,
  Check,
  Compass,
  Film,
  Plus,
  Sparkles,
  Star,
  Ticket,
} from 'lucide-react'
import { HomeSectionHeader, HomeSectionHeaderSkeleton } from './section-header'
import type { Movie } from '@/lib/tmdb-api'
import type {
  RecommendationSeed,
  TMDBMovie,
} from '@/lib/react-query/queries/home'
import { getImageUrl } from '@/lib/tmdb-api'
import { getReleaseYear } from '@/lib/utils'
import { homeQueries } from '@/lib/react-query/queries/home'
import { useAddToShortlistMutation } from '@/lib/react-query/mutations/shortlist'
import { shortlistQueries } from '@/lib/react-query/queries/shortlist'
import { MovieDetailsDialog } from '@/components/discover/movie-details-dialog'

interface RecommendationCardProps {
  movie: TMDBMovie
  onClick: (movie: Movie, rect: DOMRect) => void
  onAdd: (movieId: number) => void
  isAdding: boolean
  alreadyInShortlist: boolean
  isShortlistFull: boolean
}

const RecommendationCard = memo(function RecommendationCard({
  movie,
  onClick,
  onAdd,
  isAdding,
  alreadyInShortlist,
  isShortlistFull,
}: RecommendationCardProps) {
  const cardRef = useRef<HTMLDivElement>(null)
  const posterUrl = getImageUrl(movie.poster_path, 'w342')
  const year = getReleaseYear(movie.release_date)
  const rating = movie.vote_average > 0 ? movie.vote_average.toFixed(1) : null

  const handleClick = () => {
    if (cardRef.current) {
      const rect = cardRef.current.getBoundingClientRect()
      onClick(movie as unknown as Movie, rect)
    }
  }

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation()
    onAdd(movie.id)
  }

  return (
    <div
      ref={cardRef}
      onClick={handleClick}
      onKeyDown={(event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault()
          handleClick()
        }
      }}
      role="button"
      tabIndex={0}
      className="group relative flex flex-col text-left cursor-pointer rounded-xl focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
    >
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

        {rating && (
          <div className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-md bg-black/65 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur-md tabular-nums">
            <Star className="size-2.5 fill-warning text-warning" />
            {rating}
          </div>
        )}

        <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end bg-gradient-to-t from-black/85 via-black/40 to-transparent p-2.5 opacity-100 sm:opacity-0 transition-opacity duration-200 ease-[var(--ease-out)] fine-hover:group-hover:opacity-100">
          {alreadyInShortlist ? (
            <span className="inline-flex items-center justify-center gap-1 rounded-lg bg-success/90 px-2.5 py-1.5 text-[11px] font-semibold text-success-foreground backdrop-blur-sm">
              <Check className="size-3" />
              Shortlisted
            </span>
          ) : (
            <button
              type="button"
              onClick={handleAdd}
              disabled={isAdding || isShortlistFull}
              className="inline-flex items-center justify-center gap-1 rounded-lg bg-primary px-2.5 py-1.5 text-[11px] font-semibold text-primary-foreground shadow-sm transition-[background-color,transform,opacity] duration-150 ease-[var(--ease-out)] fine-hover:hover:bg-primary/90 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Plus className="size-3" />
              {isAdding
                ? 'Adding...'
                : isShortlistFull
                  ? 'Shortlist Full'
                  : 'Shortlist'}
            </button>
          )}
        </div>
      </div>

      <div className="mt-2 px-0.5">
        <p className="text-xs font-semibold text-foreground line-clamp-1 leading-snug transition-colors fine-hover:group-hover:text-primary">
          {movie.title}
        </p>
        {year && (
          <p className="mt-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
            {year}
          </p>
        )}
      </div>
    </div>
  )
})

interface RecommendationsStripProps {
  userId: string
}

export const RecommendationsStrip = memo(function RecommendationsStrip({
  userId,
}: RecommendationsStripProps) {
  const { data: seeds = [] } = useSuspenseQuery(homeQueries.seeds(userId))

  const seedQueries = useQueries({
    queries: seeds.map((seed) => homeQueries.forSeed(seed, [])),
  })

  const { data: userShortlist } = useSuspenseQuery(
    shortlistQueries.byUser(userId),
  )
  const shortlistMovies = userShortlist?.movies ?? []
  const shortlistMovieIds = new Set(
    shortlistMovies.map((movie) => movie.tmdbId),
  )
  const isShortlistFull = shortlistMovies.length >= 3

  const { mutate: addToShortlist } = useAddToShortlistMutation()
  const [addingMovieId, setAddingMovieId] = useState<number | null>(null)
  const [activeSeedId, setActiveSeedId] = useState<number | null>(null)
  const [isTransitioningSeed, setIsTransitioningSeed] = useState(false)

  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [triggerRect, setTriggerRect] = useState<DOMRect | null>(null)

  const handleMovieClick = (movie: Movie, rect: DOMRect) => {
    setSelectedMovie(movie)
    setTriggerRect(rect)
    setDialogOpen(true)
  }

  const handleAddToShortlist = (movieId: number) => {
    setAddingMovieId(movieId)
    addToShortlist(movieId, {
      onSettled: () => setAddingMovieId(null),
    })
  }

  const isRecsLoading = seedQueries.some((q) => q.isLoading)

  const seedGroups = seeds.reduce<
    Array<{
      seed: RecommendationSeed
      recommendations: Array<TMDBMovie>
    }>
  >((groups, seed, index) => {
    const recommendations = seedQueries[index]?.data ?? []
    if (recommendations.length > 0) {
      groups.push({ seed, recommendations })
    }
    return groups
  }, [])

  if (isRecsLoading || (seeds.length > 0 && seedQueries.length === 0)) {
    return <RecommendationsStripSkeleton />
  }

  if (seedGroups.length === 0) {
    return (
      <div>
        <HomeSectionHeader
          icon={<Sparkles className="size-4" />}
          eyebrow="Recommendations"
          title="Picked for You"
        />

        <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-dashed border-border/60 bg-card/40 px-6 py-12 text-center">
          <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10">
            <Sparkles className="size-5 text-primary" />
          </div>
          <div className="max-w-sm">
            <p className="text-sm font-semibold text-foreground">
              No recommendations yet
            </p>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Rank movies in your tierlist to get recommendations based on your
              favorites.
            </p>
          </div>
          <Link
            to="/tierlist/$userId"
            params={{ userId }}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground shadow-2xs transition-[transform,background-color] duration-150 ease-[var(--ease-out)] fine-hover:hover:bg-primary/90 active:scale-[0.97]"
          >
            <Sparkles className="size-3.5" />
            Go to Tierlist
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
      </div>
    )
  }

  const currentGroup =
    seedGroups.find((g) => g.seed.tmdbId === activeSeedId) ?? seedGroups[0]

  const handleSelectSeed = (tmdbId: number) => {
    if (tmdbId === currentGroup.seed.tmdbId) return
    setIsTransitioningSeed(true)
    setActiveSeedId(tmdbId)
    setTimeout(() => {
      setIsTransitioningSeed(false)
    }, 160)
  }

  return (
    <div>
      <HomeSectionHeader
        icon={<Sparkles className="size-4" />}
        eyebrow="Recommendations"
        title="Picked for You"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {seedGroups.map((group) => {
              const isSelected = group.seed.tmdbId === currentGroup.seed.tmdbId
              const seedPoster = getImageUrl(group.seed.posterPath, 'w92')

              return (
                <button
                  key={group.seed.tmdbId}
                  type="button"
                  onClick={() => handleSelectSeed(group.seed.tmdbId)}
                  className={`group inline-flex items-center gap-2.5 rounded-xl border p-1.5 pr-3.5 text-left transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-[var(--ease-out)] active:scale-[0.97] ${
                    isSelected
                      ? 'border-primary/40 bg-primary/10 text-foreground shadow-2xs'
                      : 'border-border/60 bg-card text-muted-foreground fine-hover:hover:border-border fine-hover:hover:bg-accent/50 fine-hover:hover:text-foreground'
                  }`}
                >
                  <div className="relative h-8 w-6 shrink-0 overflow-hidden rounded-md bg-muted border border-border/40">
                    {seedPoster ? (
                      <img
                        src={seedPoster}
                        alt={group.seed.title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Film className="size-3 text-muted-foreground/40" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0">
                    <span className="block text-[9px] font-semibold uppercase tracking-wider text-muted-foreground/80">
                      Because you liked
                    </span>
                    <span className="block max-w-[160px] truncate text-xs font-semibold">
                      {group.seed.title}
                    </span>
                  </div>
                </button>
              )
            })}
          </div>
        }
      />

      <div
        className="transition-[opacity,filter,transform] duration-150 ease-[var(--ease-out)]"
        style={{
          opacity: isTransitioningSeed ? 0.65 : 1,
          filter: isTransitioningSeed ? 'blur(2px)' : 'blur(0px)',
          transform: isTransitioningSeed ? 'scale(0.995)' : 'scale(1)',
        }}
      >
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {currentGroup.recommendations.slice(0, 11).map((movie) => (
            <RecommendationCard
              key={movie.id}
              movie={movie}
              onClick={handleMovieClick}
              onAdd={handleAddToShortlist}
              isAdding={addingMovieId === movie.id}
              alreadyInShortlist={shortlistMovieIds.has(movie.id)}
              isShortlistFull={isShortlistFull}
            />
          ))}

          <Link
            to="/discover"
            className="group flex aspect-[2/3] flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-border/70 bg-card/40 p-4 text-center transition-[transform,border-color,background-color] duration-150 ease-[var(--ease-out)] fine-hover:hover:border-primary/40 fine-hover:hover:bg-card/80 active:scale-[0.98]"
          >
            <div className="flex size-10 items-center justify-center rounded-xl border border-border/60 bg-muted/40 transition-colors fine-hover:group-hover:border-primary/30 fine-hover:group-hover:bg-primary/10">
              <Compass className="size-5 text-muted-foreground transition-colors fine-hover:group-hover:text-primary" />
            </div>
            <div>
              <p className="font-cinema text-sm font-semibold uppercase tracking-wide text-foreground transition-colors fine-hover:group-hover:text-primary">
                Discover More
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                Browse all movies
              </p>
            </div>
          </Link>
        </div>
      </div>

      <MovieDetailsDialog
        movie={selectedMovie}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        triggerRect={triggerRect}
      />
    </div>
  )
})

export function RecommendationsStripSkeleton() {
  return (
    <div>
      <HomeSectionHeaderSkeleton
        actions={
          <div className="flex gap-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="h-11 w-40 animate-pulse rounded-xl bg-muted"
              />
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-2">
            <div className="aspect-[2/3] w-full animate-pulse rounded-xl bg-muted" />
            <div className="h-3.5 w-3/4 animate-pulse rounded bg-muted" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
          </div>
        ))}
      </div>
    </div>
  )
}

export function RecommendationsStripSuspense({ userId }: { userId: string }) {
  return <RecommendationsStrip userId={userId} />
}
