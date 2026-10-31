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

export default function PressCarousel({ slides }) {
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState('color');
  const [paused, setPaused] = useState(false);
  const count = slides.length;
  const busyRef = useRef(false);
  const timersRef = useRef([]);
  const pointerRef = useRef(null);
  const indexRef = useRef(0);

  indexRef.current = index;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const later = useCallback((fn, ms) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const go = useCallback(
    (next) => {
      const target = ((next % count) + count) % count;
      if (count < 2 || target === indexRef.current || busyRef.current) return;

      if (prefersReducedMotion()) {
        setIndex(target);
        setPhase('in');
        return;
      }

      busyRef.current = true;
      clearTimers();
      setPhase('out');

      later(() => {
        setIndex(target);
        setPhase('color');
        later(() => {
          setPhase('in');
          busyRef.current = false;
        }, 360);
      }, 400);
    },
    [count, clearTimers, later]
  );

  useEffect(() => {
    if (prefersReducedMotion()) {
      setPhase('in');
      return undefined;
    }

    setPhase('color');
    const id = window.setTimeout(() => setPhase('in'), 260);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (count < 2 || paused) return undefined;
    if (prefersReducedMotion()) return undefined;

    const timer = window.setInterval(() => {
      if (busyRef.current) return;
      go(indexRef.current + 1);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [count, paused, go]);

  useEffect(() => () => clearTimers(), [clearTimers]);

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
  const washClass =
    phase === 'in' ? 'press-wash-in' : phase === 'out' ? 'press-wash-out' : 'press-wash-hidden';
  const copyClass =
    phase === 'in' ? 'press-copy-in' : phase === 'out' ? 'press-copy-out' : 'press-copy-hidden';

  return (
    <div
      className="relative overflow-hidden bg-brand-black touch-pan-y"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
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
                className="w-full aspect-[4/5] md:aspect-[16/8.55] md:max-h-[calc(100svh-4rem)] lg:max-h-[calc(100svh-5rem)] object-cover object-center select-none"
              />
            </picture>
          </div>
        ))}
      </div>

      <div className={`press-wash ${washClass}`} />

      <div
        className={`pointer-events-none absolute bottom-0 left-0 z-[2] right-16 sm:right-28 p-5 sm:p-8 lg:p-10 ${copyClass}`}
      >
        <h2 className="font-sans font-semibold text-white uppercase tracking-[0.1em] text-2xl sm:text-4xl lg:text-5xl leading-[0.95] drop-shadow-[0_2px_16px_rgba(0,0,0,0.55)]">
          {active.heading}
        </h2>
        <p className="mt-2 sm:mt-3 font-sans font-medium text-white/85 text-sm sm:text-lg leading-relaxed max-w-xl drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
          {active.subheading}
        </p>
        {active.heading2 ? (
          <p className="mt-3 sm:mt-4 font-sans font-semibold text-white uppercase tracking-[0.1em] text-xl sm:text-3xl lg:text-4xl leading-[0.95] drop-shadow-[0_2px_16px_rgba(0,0,0,0.55)]">
            {active.heading2}
          </p>
        ) : null}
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

          <div className="absolute bottom-5 right-5 sm:bottom-8 sm:right-8 z-[3] flex gap-2">
            {slides.map((slide, i) => (
              <button
                key={slide.image}
                type="button"
                onClick={() => go(i)}
                onPointerDown={(event) => event.stopPropagation()}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === index ? true : undefined}
                className={`h-px transition-all ${
                  i === index ? 'w-8 bg-brand-red' : 'w-4 bg-white/50 hover:bg-white'
                }`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
