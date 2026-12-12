import { createFileRoute, redirect } from '@tanstack/react-router'
import { createServerFn } from '@tanstack/react-start'
import { useQuery } from '@tanstack/react-query'
import { Clapperboard, Dices, Film, Trophy } from 'lucide-react'
import type { Movie } from '@/lib/tmdb-api'
import { FALLBACK_POSTERS } from '@/lib/tmdb-api'
import { ErrorComponent } from '@/components/error-component'
import LoginDialog from '@/components/login/login-dialog'
import { authMiddleware } from '@/middleware/auth'
import { MoviePosterCard } from '@/components/login/movie-poster-card'
import { tmdbQueries } from '@/lib/react-query/queries/tmdb'

const getCurrentUserServerFn = createServerFn({ method: 'GET' })
  .middleware([authMiddleware])
  .handler(({ context }) => {
    return context.user
  })

const FEATURE_PILLARS = [
  {
    icon: Film,
    title: 'Shortlists',
    description: 'Everyone brings up to three picks to movie night.',
  },
  {
    icon: Dices,
    title: 'The Raffle',
    description: 'Once everyone is ready, spin to pick the winner.',
  },
  {
    icon: Trophy,
    title: 'Tierlists',
    description: 'Rank what you watch and compare your takes.',
  },
] as const

export const Route = createFileRoute('/')({
  errorComponent: ErrorComponent,
  component: PublicLandingPage,
  beforeLoad: async () => {
    const user = await getCurrentUserServerFn()
    if (user) {
      throw redirect({ to: '/home' })
    }
  },
})

function PublicLandingPage() {
  const { data: movies } = useQuery(tmdbQueries.backgroundMovies(9))
  const displayMovies: Array<Movie> =
    movies && movies.length > 0 ? movies : FALLBACK_POSTERS

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background text-foreground">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,color-mix(in_oklch,var(--primary)_14%,transparent),transparent_60%)]"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-6 sm:px-10 lg:px-12">
        <header className="flex items-center justify-between border-b border-border/50 py-5">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-xl border border-primary/25 bg-primary/10">
              <Clapperboard className="size-4 text-primary" />
            </div>
            <span className="font-cinema text-lg font-semibold uppercase tracking-wider text-foreground">
              MovieClub
            </span>
          </div>
          <span className="hidden font-mono text-xs uppercase tracking-widest text-muted-foreground sm:inline">
            Private Screening Room
          </span>
        </header>

        <main className="grid flex-1 grid-cols-1 items-center gap-12 py-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-6 xl:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              <span className="size-1.5 rounded-full bg-primary" />
              Movie Night
            </div>

            <h1 className="mt-6 font-cinema text-5xl font-semibold uppercase leading-[0.94] tracking-[-0.01em] text-foreground sm:text-6xl lg:text-7xl">
              Watch together.
              <br />
              <span className="text-primary">Decide together.</span>
            </h1>

            <p className="mt-5 max-w-lg text-base leading-relaxed text-muted-foreground sm:text-lg">
              Track what you watch, build your shortlists, and pick the next
              movie without the endless debate.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <LoginDialog />
            </div>

            <div className="mt-12 grid grid-cols-1 gap-4 border-t border-border/60 pt-8 sm:grid-cols-3">
              {FEATURE_PILLARS.map((pillar) => {
                const Icon = pillar.icon
                return (
                  <div key={pillar.title} className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-foreground">
                      <Icon className="size-3.5 text-primary" />
                      {pillar.title}
                    </div>
                    <p className="text-xs leading-relaxed text-muted-foreground">
                      {pillar.description}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>

          <div className="lg:col-span-6 xl:col-span-5">
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {displayMovies.slice(0, 6).map((movie, idx) => (
                <div
                  key={movie.id}
                  className={`aspect-[2/3] overflow-hidden rounded-xl border border-border/60 bg-card shadow-lg transition-transform duration-200 ease-[var(--ease-out)] fine-hover:hover:-translate-y-1 ${
                    idx % 3 === 1 ? 'sm:translate-y-4' : ''
                  }`}
                >
                  <MoviePosterCard movie={movie} />
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}
