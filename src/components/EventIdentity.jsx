import { brandWord, site } from '../content';

const textSizes = {
  sm: 'text-xl sm:text-2xl',
  md: 'text-2xl sm:text-3xl',
  lg: 'text-4xl sm:text-5xl lg:text-6xl',
  xl: 'text-5xl sm:text-6xl lg:text-7xl xl:text-8xl',
};

export default function EventIdentity({
  event,
  size = 'lg',
  showLogo = true,
  showCity = true,
  showName = true,
  cityPosition = 'top',
  hover = false,
}) {
  return (
    <div className="flex flex-col items-center text-center">
      {showCity && cityPosition === 'top' && (
        <p className="font-sans font-medium text-brand-black uppercase tracking-[0.45em] text-[10px] sm:text-xs mb-3">
          {event.city}
        </p>
      )}

      {showLogo && (
        <p
          className={`relative font-porsche font-bold uppercase tracking-porsche text-brand-red leading-none ${
            textSizes[size]
          } ${showName || cityPosition === 'bottom' ? 'mb-6 sm:mb-8' : ''} ${
            hover ? 'pitch-crest' : ''
          }`}
        >
          {site.brand}
        </p>
      )}

      {showName && (
        <h2 className="font-sans font-semibold text-brand-black uppercase tracking-[0.18em] text-xl sm:text-2xl lg:text-3xl leading-tight [text-shadow:0_0_18px_#fff,0_0_36px_#fff]">
          <span className="block">{event.region}</span>
          <span className="block font-light tracking-[0.22em] mt-1">{brandWord()}</span>
        </h2>
      )}

      {showCity && cityPosition === 'bottom' && (
        <p className="mt-3 font-sans font-medium text-brand-red uppercase tracking-[0.45em] text-[10px] sm:text-xs">
          {event.city}
        </p>
      )}
    </div>
  );
}
