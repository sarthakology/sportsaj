import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import Reveal from '../components/Reveal';
import PressCarousel from '../components/PressCarousel';
import { newsItems, pressCarousel, seoCopy } from '../content';

function StoryLink({ item, className, children }) {
  if (item.url) {
    return (
      <a href={item.url} target="_blank" rel="noopener noreferrer" className={className}>
        {children}
      </a>
    );
  }

  return (
    <Link to={item.path} className={className}>
      {children}
    </Link>
  );
}

export default function InTheNews() {
  const featured = newsItems[0];

  return (
    <>
      <SEO
        title="Press & Coverage"
        description={seoCopy.pressDescription}
        breadcrumb="Press & Coverage"
        image={featured.image}
        imageAlt={featured.imageAlt || featured.title}
      />
      <h1 className="sr-only">Press & Coverage</h1>
      <div className="mt-14 sm:mt-16 lg:mt-20">
        <PressCarousel slides={pressCarousel.slides} />
      </div>
      <section className="section-py bg-white">
        <div className="page-container">
          <div className="border-t border-brand-gray-light">
            {newsItems.map((item, index) => (
              <Reveal key={item.slug} delay={index * 80}>
                <StoryLink
                  item={item}
                  className="group grid grid-cols-1 sm:grid-cols-12 gap-5 sm:gap-8 items-center py-8 sm:py-10 border-b border-brand-gray-light"
                >
                  {item.image ? (
                    <div className="sm:col-span-4 overflow-hidden border border-brand-gray-light bg-white">
                      <img
                        src={item.image}
                        alt={item.imageAlt || `${item.source} — ${item.title}`}
                        className="w-full aspect-[16/10] object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    </div>
                  ) : null}
                  <div className={item.image ? 'sm:col-span-8' : 'sm:col-span-12'}>
                    <p className="section-label mb-3">{item.source}</p>
                    <p className="text-brand-gray text-xs mb-3">{item.date}</p>
                    <h2 className="font-sans font-light text-brand-black uppercase tracking-[0.12em] text-xl sm:text-2xl mb-3 leading-tight group-hover:text-brand-red transition-colors">
                      {item.title}
                    </h2>
                    <p className="prose-copy text-base sm:text-lg mb-4 max-w-3xl">{item.excerpt}</p>
                    <p className="text-brand-red font-porsche tracking-porsche uppercase text-[10px] sm:text-xs">
                      {item.cta || 'Read story →'}
                    </p>
                  </div>
                </StoryLink>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
