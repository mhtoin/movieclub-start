import { Suspense, memo } from 'react'
import { useSuspenseQuery } from '@tanstack/react-query'
import { LazyMotion, domAnimation, m, useReducedMotion } from 'framer-motion'

import { HeroSkeleton, MarqueeHero } from './marquee-hero'
import { RaffleCTASkeleton, RaffleCTASuspense } from './raffle-cta'
import {
  ShortlistStripSkeleton,
  ShortlistStripSuspense,
} from './shortlist-strip'
import { ClubSnapshotSkeleton, ClubSnapshotSuspense } from './club-snapshot'
import {
  RecommendationsStripSkeleton,
  RecommendationsStripSuspense,
} from './recommendations-strip'
import { HistoryStripSkeleton, HistoryStripSuspense } from './history-strip'
import { movieQueries } from '@/lib/react-query/queries/movies'

const sectionVariants = {
  hidden: { opacity: 0, y: 12 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.25,
      ease: [0.23, 1, 0.32, 1] as const,
    },
  },
}

const SECTION_VIEWPORT = { once: true, margin: '-40px' } as const

function HomeLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen w-full pb-28 md:pb-16">
      <div className="relative md:pl-[72px] lg:pl-20 md:pr-8 lg:pr-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 md:px-8 pt-5 md:pt-8 space-y-12 md:space-y-16">
          {children}
        </div>
      </div>
    </div>
  )
}

export const LandingPage = memo(function LandingPage({
  userId,
}: {
  userId: string
}) {
  const shouldReduceMotion = useReducedMotion()
  const { data: latestMovieData } = useSuspenseQuery(movieQueries.latest())
  const latestMovie = latestMovieData?.movie ?? null

  const secondarySections = [
    {
      label: 'Your Shortlist',
      fallback: <ShortlistStripSkeleton />,
      content: <ShortlistStripSuspense userId={userId} />,
    },
    {
      label: 'The Club',
      fallback: <ClubSnapshotSkeleton />,
      content: <ClubSnapshotSuspense userId={userId} />,
    },
    {
      label: 'Picked for You',
      fallback: <RecommendationsStripSkeleton />,
      content: <RecommendationsStripSuspense userId={userId} />,
    },
    {
      label: 'Recently Watched',
      fallback: <HistoryStripSkeleton />,
      content: <HistoryStripSuspense />,
      className: 'pb-6',
    },
  ]

  return (
    <LazyMotion features={domAnimation}>
      <HomeLayout>
        <m.div
          className="space-y-4"
          initial={shouldReduceMotion ? false : 'hidden'}
          animate="show"
          variants={sectionVariants}
        >
          <section aria-label="Now Showing">
            <MarqueeHero
              movie={latestMovie}
              userId={userId}
              pickedBy={latestMovieData?.user.name ?? null}
            />
          </section>

          <Suspense fallback={<RaffleCTASkeleton />}>
            <section aria-label="Raffle">
              <RaffleCTASuspense />
            </section>
          </Suspense>
        </m.div>

        {secondarySections.map((section) => (
          <Suspense key={section.label} fallback={section.fallback}>
            <m.section
              aria-label={section.label}
              initial={shouldReduceMotion ? false : 'hidden'}
              whileInView="show"
              viewport={SECTION_VIEWPORT}
              variants={sectionVariants}
              className={section.className}
            >
              {section.content}
            </m.section>
          </Suspense>
        ))}
      </HomeLayout>
    </LazyMotion>
  )
})

export function LandingSkeleton() {
  return (
    <HomeLayout>
      <div className="space-y-4">
        <HeroSkeleton />
        <RaffleCTASkeleton />
      </div>
      <ShortlistStripSkeleton />
      <ClubSnapshotSkeleton />
      <RecommendationsStripSkeleton />
      <HistoryStripSkeleton />
    </HomeLayout>
  )
}
