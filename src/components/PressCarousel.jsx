import { useCallback, useEffect, useRef, useState } from 'react';

function Arrow({ dir }) {
  return (
    <svg viewBox="0 0 24 24" className="size-6 sm:size-7" fill="none" aria-hidden="true">
      <path
        d={dir === 'prev' ? 'M15 5 8 12l7 7' : 'M9 5l7 7-7 7'}
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function Copy({ slide, className }) {
  const inner = (
    <>
      {slide.kicker ? (
        <p className="font-porsche tracking-porsche uppercase text-[10px] sm:text-xs text-white/80">
          {slide.kicker}
        </p>
      ) : null}
      <h2 className={`font-sans font-medium uppercase tracking-[0.12em] text-2xl sm:text-4xl leading-tight ${slide.kicker ? 'mt-1' : ''}`}>
        {slide.heading}
      </h2>
      {slide.subheading ? (
        <p className="mt-2 max-w-3xl text-sm sm:text-base text-white/90">{slide.subheading}</p>
      ) : null}
      {slide.heading2 ? (
        <p className="mt-3 font-sans font-medium uppercase tracking-[0.12em] text-xl sm:text-3xl leading-tight">
          {slide.heading2}
        </p>
      ) : null}
      {slide.line ? (
        <p className="mt-1 text-sm sm:text-base text-white/90">{slide.line}</p>
      ) : null}
      {slide.cta ? (
        <p className="mt-3 font-porsche tracking-porsche uppercase text-[10px] sm:text-xs">
          {slide.cta}
        </p>
      ) : null}
    </>
  );

  if (slide.url) {
    return (
      <a
        href={slide.url}
        target="_blank"
        rel="noopener noreferrer"
        className={`block group ${className || ''}`}
      >
        {inner}
      </a>
    );
  }

  return <div className={className}>{inner}</div>;
}

export default function PressCarousel({ slides }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const pointerRef = useRef(null);
  const indexRef = useRef(0);

  indexRef.current = index;

  const go = useCallback(
    (next) => {
      const target = ((next % count) + count) % count;
      if (count < 2 || target === indexRef.current) return;
      setIndex(target);
    },
    [count]
  );

  useEffect(() => {
    if (count < 2 || paused || prefersReducedMotion()) return undefined;

    const timer = window.setInterval(() => {
      go(indexRef.current + 1);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [count, paused, go]);

  const onPointerDown = (event) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointerRef.current = event.clientX;
  };

  const onPointerUp = (event) => {
    if (pointerRef.current == null) return;
    const dx = event.clientX - pointerRef.current;
    pointerRef.current = null;
    if (dx < -48) go(index + 1);
    if (dx > 48) go(index - 1);
  };

  const active = slides[index] || {};

  return (
    <div
      className="bg-white"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div
        className="relative overflow-hidden bg-brand-black touch-pan-y"
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          pointerRef.current = null;
        }}
      >
        <div
          className="flex transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((slide) => (
            <div key={slide.image} className="min-w-full w-full shrink-0 grow-0 basis-full">
              <picture>
                <source media="(min-width: 768px)" srcSet={slide.image} />
                <img
                  src={slide.imageMobile || slide.image}
                  alt={slide.imageAlt}
                  draggable="false"
                  className="w-full max-h-[72vh] aspect-[4/5] md:aspect-[16/9] object-cover object-center select-none"
                />
              </picture>
            </div>
          ))}
        </div>

        {count > 1 ? (
          <>
            <button
              type="button"
              onClick={() => go(index - 1)}
              onPointerDown={(event) => event.stopPropagation()}
              aria-label="Previous image"
              className="absolute left-2 sm:left-4 top-1/2 z-[3] -translate-y-1/2 text-white/80 hover:text-white transition-colors"
            >
              <Arrow dir="prev" />
            </button>
            <button
              type="button"
              onClick={() => go(index + 1)}
              onPointerDown={(event) => event.stopPropagation()}
              aria-label="Next image"
              className="absolute right-2 sm:right-4 top-1/2 z-[3] -translate-y-1/2 text-white/80 hover:text-white transition-colors"
            >
              <Arrow dir="next" />
            </button>
          </>
        ) : null}
      </div>

      <div className="bg-brand-red text-white">
        <div className="page-container py-5 sm:py-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <Copy
            key={index}
            slide={active}
            className="motion-safe:animate-slide-up min-w-0"
          />

          {count > 1 ? (
            <div className="flex gap-2 shrink-0 pb-1">
              {slides.map((slide, i) => (
                <button
                  key={slide.image}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show image ${i + 1}`}
                  aria-current={i === index ? true : undefined}
                  className={`h-px transition-all ${
                    i === index ? 'w-8 bg-white' : 'w-4 bg-white/40 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
