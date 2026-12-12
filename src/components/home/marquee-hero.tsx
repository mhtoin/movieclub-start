import { memo } from 'react'
import { Link } from '@tanstack/react-router'
import { format } from 'date-fns'
import {
  ArrowRight,
  Calendar,
  Clock,
  Compass,
  ExternalLink,
  Film,
  MessageCircle,
  Star,
  Ticket,
  Trophy,
  User,
} from 'lucide-react'
import type { MovieWithCredits } from '@/db/schema/movies'
import { getImageUrl } from '@/lib/tmdb-api'
import {
  formatRuntime,
  getMovieBackdropUrl,
  getMoviePosterUrl,
  getReleaseYear,
} from '@/lib/utils'

interface MarqueeHeroProps {
  movie: MovieWithCredits | null
  userId: string
  pickedBy: string | null
}

function getProviderRegionData(
  watchProviders: Record<string, any> | null | undefined,
) {
  if (!watchProviders) return null
  const region =
    ['FI'].find((r) => watchProviders[r]) ?? Object.keys(watchProviders)[0]
  return region ? watchProviders[region] : null
}

function getProviders(watchProviders: Record<string, any> | null | undefined) {
  if (!watchProviders) return []
  if (Array.isArray(watchProviders.providers)) {
    return watchProviders.providers
  }
  const data = getProviderRegionData(watchProviders)
  return (data?.flatrate ?? data?.buy ?? data?.rent ?? []) as Array<any>
}

function getProviderLink(
  watchProviders: Record<string, any> | null | undefined,
): string | null {
  if (!watchProviders) return null
  if (typeof watchProviders.link === 'string' && watchProviders.link) {
    return watchProviders.link
  }
  return getProviderRegionData(watchProviders)?.link ?? null
}

function ExternalBadgeLink({
  href,
  label,
  className,
  iconClassName,
}: {
  href: string
  label: string
  className: string
  iconClassName: string
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-semibold text-foreground transition-[background-color,transform] duration-150 ease-[var(--ease-out)] active:scale-[0.97] ${className}`}
    >
      <span>{label}</span>
      <ExternalLink className={`size-3 ${iconClassName}`} />
    </a>
  )
}

export const MarqueeHero = memo(function MarqueeHero({
  movie,
  userId,
  pickedBy,
}: MarqueeHeroProps) {
  if (!movie) {
    return (
      <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-card text-card-foreground shadow-sm">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,color-mix(in_oklch,var(--primary)_12%,transparent),transparent_60%)]"
          aria-hidden="true"
        />
        <div className="relative px-6 py-10 sm:px-10 sm:py-14 md:px-12">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-primary uppercase">
              <span className="size-1.5 rounded-full bg-primary" />
              Getting Started
            </div>
            <h1 className="mt-5 font-cinema text-4xl font-semibold tracking-tight text-foreground sm:text-5xl">
              Your next movie night awaits
            </h1>
            <p className="mt-3 text-base leading-relaxed text-muted-foreground max-w-md">
              Find movies, add them to your shortlist, and pick what to watch
              together.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/discover"
                className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-[transform,background-color] duration-150 ease-[var(--ease-out)] fine-hover:hover:bg-primary/90 active:scale-[0.97]"
              >
                <Compass className="size-4" />
                Discover movies
              </Link>
              <Link
                to="/shortlists"
                className="inline-flex items-center gap-2 rounded-xl border border-border/80 bg-background/80 px-5 py-2.5 text-sm font-medium text-foreground transition-[transform,background-color,border-color] duration-150 ease-[var(--ease-out)] fine-hover:hover:bg-accent fine-hover:hover:border-border active:scale-[0.97]"
              >
                <Ticket className="size-4 text-muted-foreground" />
                Shortlists
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const posterUrl = getMoviePosterUrl(movie, 'w500')
  const backdropUrl = getMovieBackdropUrl(movie, 'w1280')
  const releaseYear = getReleaseYear(movie.releaseDate)
  const formattedRuntime = formatRuntime(movie.runtime)
  const genres = movie.genres?.slice(0, 4) ?? []

  const tmdbLink = movie.tmdbId
    ? `https://www.themoviedb.org/movie/${movie.tmdbId}`
    : null
  const imdbLink = movie.imdbId
    ? `https://www.imdb.com/title/${movie.imdbId}`
    : null
  const providerLink = getProviderLink(movie.watchProviders)
  const providers = getProviders(movie.watchProviders).slice(0, 5)

  return (
    <div className="relative overflow-hidden rounded-3xl border border-border/60 bg-card text-card-foreground shadow-lg shadow-black/[0.04] dark:shadow-black/30">
      {backdropUrl ? (
        <div
          className="pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          <img
            src={backdropUrl}
            alt=""
            className="h-full w-full object-cover object-center opacity-[0.16] dark:opacity-[0.22] scale-105 saturate-[1.15]"
            loading="eager"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-card via-card/90 to-card/40" />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-card/70" />
        </div>
      ) : (
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_35%,color-mix(in_oklch,var(--primary)_16%,transparent),transparent_55%)]"
          aria-hidden="true"
        />
      )}

      <div className="relative flex flex-wrap items-center justify-between gap-3 border-b border-border/50 px-5 py-3.5 sm:px-8">
        <div className="flex items-center gap-2.5">
          <span className="relative flex size-2">
            <span className="relative inline-flex size-2 rounded-full bg-primary" />
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
            Now Showing
          </span>
          <span className="text-border">•</span>
          <span className="text-[11px] font-medium text-muted-foreground">
            Latest Pick
          </span>
        </div>

        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          {pickedBy && (
            <span className="inline-flex items-center gap-1.5 font-medium text-foreground/80">
              <User className="size-3.5 text-primary/80" />
              Picked by{' '}
              <strong className="font-semibold text-foreground">
                {pickedBy}
              </strong>
            </span>
          )}
          {movie.watchDate && (
            <span className="hidden sm:inline-flex items-center gap-1.5 text-muted-foreground">
              <Calendar className="size-3.5 text-muted-foreground/70" />
              {format(new Date(movie.watchDate), 'MMM d, yyyy')}
            </span>
          )}
        </div>
      </div>

      <div className="relative grid grid-cols-1 items-center gap-8 px-5 py-8 sm:px-8 sm:py-10 md:px-10 lg:grid-cols-12 lg:gap-10 lg:py-12">
        <div className="order-2 flex flex-col justify-between lg:order-1 lg:col-span-7 xl:col-span-8">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-muted-foreground">
              {releaseYear && (
                <span className="rounded-md bg-muted/70 px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground/85 tabular-nums">
                  {releaseYear}
                </span>
              )}
              {formattedRuntime && (
                <span className="inline-flex items-center gap-1 rounded-md bg-muted/70 px-2 py-0.5 font-mono text-[11px] text-foreground/80 tabular-nums">
                  <Clock className="size-3 text-muted-foreground" />
                  {formattedRuntime}
                </span>
              )}
              {movie.voteAverage > 0 && (
                <span className="inline-flex items-center gap-1 rounded-md bg-warning/10 border border-warning/20 px-2 py-0.5 font-mono text-[11px] font-semibold text-foreground tabular-nums">
                  <Star className="size-3 fill-warning text-warning" />
                  {movie.voteAverage.toFixed(1)}
                </span>
              )}
              {genres.map((genre) => (
                <span
                  key={genre}
                  className="rounded-md border border-border/60 bg-background/50 px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground"
                >
                  {genre}
                </span>
              ))}
            </div>

            <h1 className="mt-4 font-cinema text-4xl font-semibold uppercase leading-[0.94] tracking-[-0.01em] text-foreground sm:text-5xl md:text-6xl xl:text-[4.25rem]">
              {movie.title}
            </h1>

            {movie.tagline && (
              <p className="mt-3 text-base font-medium italic text-foreground/75 sm:text-lg">
                &ldquo;{movie.tagline}&rdquo;
              </p>
            )}

            {movie.overview && (
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground line-clamp-3 sm:text-[15px]">
                {movie.overview}
              </p>
            )}
          </div>

          <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between border-t border-border/50 pt-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                to="/watched/$movieId"
                params={{ movieId: movie.id }}
                className="group inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm transition-[transform,background-color,box-shadow] duration-150 ease-[var(--ease-out)] fine-hover:hover:bg-primary/90 fine-hover:hover:shadow-md active:scale-[0.97]"
              >
                <MessageCircle className="size-4" />
                Reviews
                <ArrowRight className="size-3.5 transition-transform duration-150 ease-[var(--ease-out)] fine-hover:group-hover:translate-x-0.5" />
              </Link>

              <Link
                to="/tierlist/$userId"
                params={{ userId }}
                className="group inline-flex items-center gap-2 rounded-xl border border-border/80 bg-background/70 px-4 py-2.5 text-sm font-semibold text-foreground backdrop-blur-sm transition-[transform,background-color,border-color] duration-150 ease-[var(--ease-out)] fine-hover:hover:bg-accent fine-hover:hover:border-border active:scale-[0.97]"
              >
                <Trophy className="size-4 text-primary" />
                Rank it
              </Link>

              <Link
                to="/watched"
                className="inline-flex items-center gap-1.5 rounded-xl px-3 py-2.5 text-xs font-medium text-muted-foreground transition-[color,transform] duration-150 ease-[var(--ease-out)] fine-hover:hover:text-foreground active:scale-[0.97]"
              >
                <Film className="size-3.5" />
                Watch history
              </Link>
            </div>

            <div className="flex items-center gap-2.5">
              {providers.length > 0 && (
                <div className="flex items-center gap-1.5 pr-1">
                  {providers.map((provider: any) => {
                    const logoUrl = getImageUrl(provider.logo_path, 'w92')
                    if (!logoUrl) return null
                    return (
                      <a
                        key={provider.provider_id}
                        href={providerLink ?? '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        title={`Watch on ${provider.provider_name}`}
                        className="size-7 overflow-hidden rounded-lg border border-border/60 bg-background shadow-2xs transition-transform duration-150 ease-[var(--ease-out)] fine-hover:hover:scale-105 active:scale-95"
                      >
                        <img
                          src={logoUrl}
                          alt={provider.provider_name}
                          className="h-full w-full object-cover"
                          loading="lazy"
                          decoding="async"
                        />
                      </a>
                    )
                  })}
                </div>
              )}

              {imdbLink && (
                <ExternalBadgeLink
                  href={imdbLink}
                  label="IMDb"
                  className="border-[#F5C518]/30 bg-[#F5C518]/10 fine-hover:hover:bg-[#F5C518]/20"
                  iconClassName="text-[#F5C518]"
                />
              )}
              {tmdbLink && (
                <ExternalBadgeLink
                  href={tmdbLink}
                  label="TMDb"
                  className="border-[#01b4e4]/30 bg-[#01b4e4]/10 fine-hover:hover:bg-[#01b4e4]/20"
                  iconClassName="text-[#01b4e4]"
                />
              )}
            </div>
          </div>
        </div>

        <div className="order-1 flex justify-center lg:order-2 lg:col-span-5 xl:col-span-4 lg:justify-end">
          <Link
            to="/watched/$movieId"
            params={{ movieId: movie.id }}
            className="group relative block w-48 sm:w-56 md:w-64 lg:w-full lg:max-w-[260px] rounded-2xl focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-4"
          >
            <div
              className="pointer-events-none absolute -inset-4 rounded-3xl bg-primary/15 opacity-60 blur-2xl transition-opacity duration-300 fine-hover:group-hover:opacity-90"
              aria-hidden="true"
            />
            <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-border/80 bg-muted shadow-2xl transition-[transform,box-shadow,border-color] duration-200 ease-[var(--ease-out)] fine-hover:group-hover:-translate-y-1 fine-hover:group-hover:border-primary/40">
              {posterUrl ? (
                <img
                  src={posterUrl}
                  alt={movie.title}
                  className="h-full w-full object-cover transition-transform duration-300 ease-[var(--ease-out)] fine-hover:group-hover:scale-[1.02]"
                  loading="eager"
                  decoding="async"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-muted">
                  <Ticket className="size-12 text-muted-foreground/30" />
                </div>
              )}
              <div className="pointer-events-none absolute inset-0 rounded-2xl ring-1 ring-inset ring-white/10" />
            </div>
          </Link>
        </div>
      </div>
    </div>
  )
})

export function HeroSkeleton() {
  return (
    <div className="overflow-hidden rounded-3xl border border-border/50 bg-card">
      <div className="flex items-center justify-between border-b border-border/40 px-5 py-3.5 sm:px-8">
        <div className="h-3.5 w-44 animate-pulse rounded bg-muted" />
        <div className="h-3.5 w-32 animate-pulse rounded bg-muted" />
      </div>
      <div className="grid grid-cols-1 items-center gap-8 px-5 py-8 sm:px-8 sm:py-10 md:px-10 lg:grid-cols-12 lg:gap-10 lg:py-12">
        <div className="order-2 space-y-5 lg:order-1 lg:col-span-7 xl:col-span-8">
          <div className="flex gap-2">
            <div className="h-5 w-14 animate-pulse rounded-md bg-muted" />
            <div className="h-5 w-16 animate-pulse rounded-md bg-muted" />
            <div className="h-5 w-20 animate-pulse rounded-md bg-muted" />
          </div>
          <div className="h-12 w-3/4 animate-pulse rounded-lg bg-muted sm:h-16" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
          <div className="space-y-2 pt-1">
            <div className="h-3.5 w-full max-w-xl animate-pulse rounded bg-muted" />
            <div className="h-3.5 w-4/5 max-w-lg animate-pulse rounded bg-muted" />
          </div>
          <div className="flex gap-3 border-t border-border/40 pt-6">
            <div className="h-10 w-36 animate-pulse rounded-xl bg-muted" />
            <div className="h-10 w-36 animate-pulse rounded-xl bg-muted" />
          </div>
        </div>
        <div className="order-1 flex justify-center lg:order-2 lg:col-span-5 xl:col-span-4 lg:justify-end">
          <div className="aspect-[2/3] w-48 sm:w-56 md:w-64 lg:w-full lg:max-w-[260px] animate-pulse rounded-2xl bg-muted" />
        </div>
      </div>
    </div>
  )
}
