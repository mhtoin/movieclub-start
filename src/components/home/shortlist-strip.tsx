import { memo, useState } from 'react'
import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import {
  Check,
  Clock,
  Compass,
  Film,
  Maximize2,
  Plus,
  Star,
  Ticket,
  Trash2,
} from 'lucide-react'
import { HomeSectionHeader, HomeSectionHeaderSkeleton } from './section-header'
import type { Shortlist } from '@/db/schema/shortlists'
import type { MovieWithCredits } from '@/db/schema/movies'
import { discoverSearchFor, findGenreIdByName } from '@/lib/discover-params'
import { tmdbQueries } from '@/lib/react-query/queries/tmdb'
import { shortlistQueries } from '@/lib/react-query/queries/shortlist'
import {
  useRemoveFromShortlistMutation,
  useToggleIsReadyMutation,
  useToggleParticipatingMutation,
  useUpdateSelectedIndexMutation,
} from '@/lib/react-query/mutations/shortlist'
import { formatRuntime, getMoviePosterUrl, getReleaseYear } from '@/lib/utils'
import { ShortlistItemDialog } from '@/components/shortlist-toolbar/shortlist-item-dialog'

type ShortlistWithMovies = Shortlist & {
  movies: Array<MovieWithCredits>
}

interface ShortlistStripProps {
  shortlist: ShortlistWithMovies | null
}

function ShortlistCardCredits({ movie }: { movie: MovieWithCredits }) {
  const crewArray = Array.isArray(movie.crew) ? movie.crew : []
  const director = crewArray.find((c: any) => c.job === 'Director') as
    | { id: number; name: string }
    | undefined

  const castArray = Array.isArray(movie.cast) ? movie.cast : []
  const topCast = castArray
    .slice(0, 2)
    .filter((c: any) => c.id && c.name) as Array<{
    id: number
    name: string
  }>

  if (!director && topCast.length === 0) return null

  return (
    <div className="mt-2.5 space-y-1 text-xs">
      {director && (
        <div className="truncate text-muted-foreground">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70">
            Dir.{' '}
          </span>
          <Link
            to="/discover"
            search={discoverSearchFor({
              kind: 'person',
              id: director.id,
              name: director.name,
            })}
            className="font-medium text-foreground/85 fine-hover:hover:text-primary fine-hover:hover:underline"
          >
            {director.name}
          </Link>
        </div>
      )}

      {topCast.length > 0 && (
        <div className="truncate text-muted-foreground">
          <span className="text-[10px] uppercase tracking-wider text-muted-foreground/70">
            With{' '}
          </span>
          {topCast.map((member, i) => (
            <span key={member.id}>
              {i > 0 && ', '}
              <Link
                to="/discover"
                search={discoverSearchFor({
                  kind: 'person',
                  id: member.id,
                  name: member.name,
                })}
                className="text-foreground/75 fine-hover:hover:text-primary fine-hover:hover:underline"
              >
                {member.name}
              </Link>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}

function ShortlistCardGenres({
  genres,
  genreOptions,
}: {
  genres: Array<string>
  genreOptions: ReadonlyArray<{ label: string; value: string }>
}) {
  if (genres.length === 0) return null

  return (
    <div className="mt-3 flex flex-wrap gap-1.5">
      {genres.map((genre) => {
        const genreId = findGenreIdByName(genre, genreOptions)
        if (genreId === undefined) {
          return (
            <span
              key={genre}
              className="rounded-md bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground"
            >
              {genre}
            </span>
          )
        }
        return (
          <Link
            key={genre}
            to="/discover"
            search={discoverSearchFor({
              kind: 'genre',
              id: genreId,
              name: genre,
            })}
            className="rounded-md border border-border/60 bg-background/60 px-2 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors fine-hover:hover:border-primary/40 fine-hover:hover:text-foreground"
          >
            {genre}
          </Link>
        )
      })}
    </div>
  )
}

function ShortlistDeckCard({
  movie,
  index,
  requiresSelection,
  selectedIndex,
  genreOptions,
}: {
  movie: MovieWithCredits
  index: number
  requiresSelection: boolean
  selectedIndex: number | null
  genreOptions: ReadonlyArray<{ label: string; value: string }>
}) {
  const [dialogOpen, setDialogOpen] = useState(false)
  const removeMutation = useRemoveFromShortlistMutation()
  const selectMutation = useUpdateSelectedIndexMutation()

  const isSelected = requiresSelection && selectedIndex === index
  const layoutId = `home-shortlist-card-${movie.id}`

  const posterUrl = getMoviePosterUrl(movie, 'w342')
  const year = getReleaseYear(movie.releaseDate)
  const runtime = formatRuntime(movie.runtime)
  const genres = movie.genres?.slice(0, 2) ?? []

  return (
    <>
      <div
        className={`group relative flex flex-col justify-between rounded-2xl border bg-card p-3.5 transition-[transform,border-color,box-shadow] duration-200 ease-[var(--ease-out)] fine-hover:hover:-translate-y-0.5 fine-hover:hover:shadow-md ${
          isSelected
            ? 'border-primary/60 ring-1 ring-primary/30 shadow-sm'
            : 'border-border/60 fine-hover:hover:border-border'
        }`}
      >
        <div>
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center rounded-md bg-muted px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground tabular-nums">
                Slot 0{index + 1}
              </span>
              {requiresSelection && (
                <button
                  type="button"
                  onClick={() =>
                    selectMutation.mutate(isSelected ? null : index)
                  }
                  disabled={selectMutation.isPending}
                  className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold transition-[transform,background-color,color] duration-150 ease-[var(--ease-out)] active:scale-[0.97] ${
                    isSelected
                      ? 'bg-primary text-primary-foreground'
                      : 'border border-border/80 bg-background text-muted-foreground fine-hover:hover:border-primary/40 fine-hover:hover:text-foreground'
                  }`}
                >
                  <Check className="size-2.5" />
                  {isSelected ? 'Raffle Pick' : 'Select'}
                </button>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setDialogOpen(true)}
                className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] fine-hover:hover:bg-accent fine-hover:hover:text-foreground active:scale-95"
                aria-label={`Inspect ${movie.title}`}
                title="Full details"
              >
                <Maximize2 className="size-3.5" />
              </button>
              <button
                type="button"
                onClick={() => removeMutation.mutate(movie.id)}
                disabled={removeMutation.isPending}
                className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition-[background-color,color,transform] duration-150 ease-[var(--ease-out)] fine-hover:hover:bg-destructive/10 fine-hover:hover:text-destructive active:scale-95 disabled:opacity-50"
                aria-label={`Remove ${movie.title} from shortlist`}
                title="Remove from shortlist"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </div>

          <div className="flex gap-3.5">
            <button
              type="button"
              onClick={() => setDialogOpen(true)}
              className="relative aspect-[2/3] w-24 shrink-0 overflow-hidden rounded-xl border border-border/60 bg-muted shadow-xs transition-transform duration-200 ease-[var(--ease-out)] fine-hover:group-hover:scale-[1.02] active:scale-[0.98] sm:w-28"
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
                  <Ticket className="size-6 text-muted-foreground/30" />
                </div>
              )}
            </button>

            <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
              <div>
                <button
                  type="button"
                  onClick={() => setDialogOpen(true)}
                  className="text-left font-cinema text-lg font-semibold uppercase leading-tight tracking-wide text-foreground transition-colors fine-hover:hover:text-primary line-clamp-2"
                >
                  {movie.title}
                </button>

                <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[11px] text-muted-foreground tabular-nums">
                  {year && <span>{year}</span>}
                  {runtime && (
                    <>
                      <span className="text-border">•</span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="size-3 text-muted-foreground/70" />
                        {runtime}
                      </span>
                    </>
                  )}
                  {movie.voteAverage > 0 && (
                    <>
                      <span className="text-border">•</span>
                      <span className="inline-flex items-center gap-0.5 font-semibold text-foreground/85">
                        <Star className="size-3 fill-warning text-warning" />
                        {movie.voteAverage.toFixed(1)}
                      </span>
                    </>
                  )}
                </div>

                <ShortlistCardCredits movie={movie} />
              </div>

              <ShortlistCardGenres
                genres={genres}
                genreOptions={genreOptions}
              />
            </div>
          </div>
        </div>
      </div>

      <ShortlistItemDialog
        movie={movie}
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        layoutId={layoutId}
        requiresSelection={requiresSelection}
        selectedIndex={selectedIndex}
        index={index}
      />
    </>
  )
}

function EmptyShortlistSlot({ slotNumber }: { slotNumber: number }) {
  return (
    <Link
      to="/discover"
      className="group flex min-h-[188px] flex-col justify-between rounded-2xl border border-dashed border-border/70 bg-card/40 p-3.5 transition-[transform,border-color,background-color] duration-150 ease-[var(--ease-out)] fine-hover:hover:border-primary/40 fine-hover:hover:bg-card/80 active:scale-[0.98]"
    >
      <div className="flex items-center justify-between">
        <span className="inline-flex items-center rounded-md bg-muted/60 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/70 tabular-nums">
          Slot 0{slotNumber}
        </span>
        <span className="text-[11px] font-medium text-muted-foreground/60 transition-colors fine-hover:group-hover:text-primary">
          Open slot
        </span>
      </div>

      <div className="my-4 flex items-center gap-3.5">
        <div className="flex aspect-[2/3] w-24 shrink-0 items-center justify-center rounded-xl border border-dashed border-border/60 bg-muted/30 transition-colors fine-hover:group-hover:border-primary/30 fine-hover:group-hover:bg-primary/5 sm:w-28">
          <Plus className="size-6 text-muted-foreground/50 transition-transform duration-150 ease-[var(--ease-out)] fine-hover:group-hover:scale-110 fine-hover:group-hover:text-primary" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-cinema text-base font-semibold uppercase tracking-wide text-foreground/80 transition-colors fine-hover:group-hover:text-primary">
            Add a movie
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            Browse Discover to add a pick.
          </p>
        </div>
      </div>
    </Link>
  )
}

export const ShortlistStrip = memo(function ShortlistStrip({
  shortlist,
}: ShortlistStripProps) {
  const { data: genreOptions = [] } = useQuery({
    ...tmdbQueries.genres(),
    select: (g) => g ?? [],
  })
  const toggleReadyMutation = useToggleIsReadyMutation()
  const toggleParticipatingMutation = useToggleParticipatingMutation()

  const movies = shortlist?.movies ?? []
  const isReady = shortlist?.isReady ?? false
  const isParticipating = shortlist?.participating ?? true
  const requiresSelection = Boolean(shortlist?.requiresSelection)
  const selectedIndex = shortlist?.selectedIndex ?? null

  const emptySlotCount = Math.max(0, 3 - movies.length)

  return (
    <div>
      <HomeSectionHeader
        icon={<Film className="size-4" />}
        eyebrow="Shortlist"
        badge={
          <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground/80 tabular-nums">
            {movies.length}/3
          </span>
        }
        title="Your Picks"
        subtitle={
          requiresSelection && selectedIndex === null && movies.length > 0 ? (
            <p className="mt-1 text-xs font-medium text-primary">
              You won last time — choose which movie enters the next raffle.
            </p>
          ) : null
        }
        actions={
          shortlist ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  toggleParticipatingMutation.mutate(!isParticipating)
                }
                disabled={toggleParticipatingMutation.isPending}
                className={`inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-[transform,background-color,border-color,color] duration-150 ease-[var(--ease-out)] active:scale-[0.97] disabled:opacity-50 ${
                  isParticipating
                    ? 'border-border/80 bg-card text-foreground fine-hover:hover:bg-accent'
                    : 'border-border/50 bg-muted/40 text-muted-foreground fine-hover:hover:text-foreground'
                }`}
              >
                <span
                  className={`size-2 rounded-full ${
                    isParticipating ? 'bg-primary' : 'bg-muted-foreground/40'
                  }`}
                />
                {isParticipating ? 'Participating' : 'Sitting Out'}
              </button>

              <button
                type="button"
                onClick={() => toggleReadyMutation.mutate(!isReady)}
                disabled={toggleReadyMutation.isPending || movies.length === 0}
                className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-semibold transition-[transform,background-color,border-color,color] duration-150 ease-[var(--ease-out)] active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed ${
                  isReady
                    ? 'border-success/30 bg-success/15 text-success fine-hover:hover:bg-success/20'
                    : 'border-primary/30 bg-primary text-primary-foreground shadow-2xs fine-hover:hover:bg-primary/90'
                }`}
              >
                <Check className="size-3.5" />
                {isReady ? 'Ready' : 'Mark Ready'}
              </button>

              {movies.length < 3 && (
                <Link
                  to="/discover"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-border/80 bg-background px-3.5 py-2 text-xs font-semibold text-foreground transition-[transform,background-color] duration-150 ease-[var(--ease-out)] fine-hover:hover:bg-accent active:scale-[0.97]"
                >
                  <Compass className="size-3.5 text-primary" />
                  Discover
                </Link>
              )}
            </div>
          ) : null
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {movies.map((movie, index) => (
          <ShortlistDeckCard
            key={movie.id}
            movie={movie}
            index={index}
            requiresSelection={requiresSelection}
            selectedIndex={selectedIndex}
            genreOptions={genreOptions}
          />
        ))}

        {Array.from({ length: emptySlotCount }).map((_, idx) => (
          <EmptyShortlistSlot
            key={`empty-slot-${movies.length + idx + 1}`}
            slotNumber={movies.length + idx + 1}
          />
        ))}
      </div>
    </div>
  )
})

export function ShortlistStripSkeleton() {
  return (
    <div>
      <HomeSectionHeaderSkeleton
        actions={
          <div className="flex gap-2">
            <div className="h-9 w-28 animate-pulse rounded-xl bg-muted" />
            <div className="h-9 w-32 animate-pulse rounded-xl bg-muted" />
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-border/50 bg-card p-3.5"
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="h-4 w-14 animate-pulse rounded bg-muted" />
              <div className="h-6 w-14 animate-pulse rounded bg-muted" />
            </div>
            <div className="flex gap-3.5">
              <div className="aspect-[2/3] w-24 shrink-0 animate-pulse rounded-xl bg-muted sm:w-28" />
              <div className="flex-1 space-y-2.5 py-1">
                <div className="h-5 w-3/4 animate-pulse rounded bg-muted" />
                <div className="h-3.5 w-1/2 animate-pulse rounded bg-muted" />
                <div className="h-3.5 w-2/3 animate-pulse rounded bg-muted" />
                <div className="flex gap-1.5 pt-4">
                  <div className="h-5 w-14 animate-pulse rounded bg-muted" />
                  <div className="h-5 w-14 animate-pulse rounded bg-muted" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export function ShortlistStripSuspense({ userId }: { userId: string }) {
  const { data: shortlist } = useSuspenseQuery(shortlistQueries.byUser(userId))
  return <ShortlistStrip shortlist={shortlist} />
}
