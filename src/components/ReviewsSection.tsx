import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useWebsiteSettings } from '../hooks/useWebsiteSettings';

interface ReviewItem {
  name: string;
  initial: string;
  city: string;
  rating: number;
  text: string;
  avatarBg: string;
}

const REVIEWS: ReviewItem[] = [
  {
    name: 'Aarav Sharma',
    initial: 'A',
    city: 'Delhi',
    rating: 5,
    text: 'The liquid glass look feels super clean at night. Playing Haryanvi and Phonk tracks back to back is effortless.',
    avatarBg: 'linear-gradient(135deg, #2563eb 0%, #1e3a8a 100%)',
  },
  {
    name: 'Simran Kaur',
    initial: 'S',
    city: 'Chandigarh',
    rating: 5,
    text: 'Loved making my own app icon from my gallery photo. All my Punjabi playlists are right there without clutter.',
    avatarBg: 'linear-gradient(135deg, #db2777 0%, #831843 100%)',
  },
  {
    name: 'Rohan Verma',
    initial: 'R',
    city: 'Jaipur',
    rating: 5,
    text: 'Smooth on my budget phone and the dark glass glow looks way better than plain music players I tried before.',
    avatarBg: 'linear-gradient(135deg, #7c3aed 0%, #3b0764 100%)',
  },
  {
    name: 'Neha Yadav',
    initial: 'N',
    city: 'Gurugram',
    rating: 4,
    text: 'Live radio mode is great for long drives when I do not want to pick songs manually. Very simple to use.',
    avatarBg: 'linear-gradient(135deg, #0891b2 0%, #164e63 100%)',
  },
  {
    name: 'Karan Gill',
    initial: 'K',
    city: 'Ludhiana',
    rating: 5,
    text: 'The 20 icon styles and full customization options make the app feel genuinely mine. Easily my daily player now.',
    avatarBg: 'linear-gradient(135deg, #16a34a 0%, #14532d 100%)',
  },
];

export function ReviewsSection() {
  const { t } = useWebsiteSettings();
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % REVIEWS.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [paused]);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + REVIEWS.length) % REVIEWS.length);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % REVIEWS.length);
  };

  return (
    <section
      id="reviews"
      aria-labelledby="reviews-heading"
      className="border-t border-white/10 py-20"
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <h2
            id="reviews-heading"
            className="font-display text-2xl font-semibold tracking-tight text-white sm:text-3xl"
          >
            {t.reviewsTitle}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {t.reviewsSubtitle}
          </p>
        </div>

        <div className="hidden items-center gap-2 sm:flex">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous review"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-black/40 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next review"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-black/40 text-slate-200 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        className="glass-surface relative mt-8 overflow-hidden rounded-3xl"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
        onTouchCancel={() => setPaused(false)}
      >
        <div
          className="flex transition-transform duration-700 ease-out"
          style={{ transform: `translate3d(-${activeIndex * 100}%, 0, 0)` }}
        >
          {REVIEWS.map((review) => (
            <article
              key={review.name}
              className="w-full shrink-0 p-7 sm:p-10"
            >
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
                <div
                  aria-hidden="true"
                  className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-white/25 font-display text-2xl font-semibold text-white shadow-lg sm:h-[72px] sm:w-[72px]"
                  style={{ background: review.avatarBg }}
                >
                  {review.initial}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1" aria-label={`${review.rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, starIdx) => (
                      <Star
                        key={starIdx}
                        className={`h-4 w-4 ${
                          starIdx < review.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-600'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="mt-3 text-base leading-relaxed text-slate-100 sm:text-lg">
                    &ldquo;{review.text}&rdquo;
                  </p>

                  <p className="mt-3 text-sm font-medium text-white">
                    {review.name}{' '}
                    <span className="font-normal text-slate-400">· {review.city}</span>
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="flex items-center justify-center gap-2 pb-6">
          {REVIEWS.map((review, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={review.name}
                type="button"
                aria-label={`Show review by ${review.name}`}
                aria-current={active ? 'true' : undefined}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  active ? 'w-7 bg-white' : 'w-2 bg-white/30 hover:bg-white/55'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
