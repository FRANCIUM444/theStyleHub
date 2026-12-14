import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight } from 'lucide-react';

gsap.registerPlugin(ScrollTrigger);

const PILLARS = [
  {
    index: '01',
    title: 'SCULPTED FORM',
    body: 'Every garment begins as an architectural silhouette—studied in three dimensions so wool, poplin, and silk respond fluidly to movement.',
  },
  {
    index: '02',
    title: 'NOBLE FIBERS',
    body: 'We source traceable extra-fine merino, 30-momme mulberry silk, and unlined double-faced Mongolian cashmere milled in small runs.',
  },
  {
    index: '03',
    title: 'DIGITAL ATELIER',
    body: 'Our interactive 3D showroom bridges physical couture and digital curation, letting you experience drape and proportion before wearing.',
  },
];

export const BrandStorySection: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const parallaxImgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (parallaxImgRef.current && sectionRef.current) {
        gsap.fromTo(
          parallaxImgRef.current,
          { y: -25 },
          {
            y: 25,
            ease: 'none',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className="py-24 sm:py-32 bg-[#F4F1EA] border-t border-[#111111]/10 overflow-hidden"
    >
      <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Editorial Visual Composition */}
          <div className="lg:col-span-6 relative">
            <div className="grid grid-cols-12 gap-4 items-end">
              <div className="col-span-8 overflow-hidden bg-[#EAE5DB] border border-[#111111]/10 aspect-[3/4]">
                <img
                  ref={parallaxImgRef}
                  src="/images/model-coat-alt.jpg"
                  alt="The Style Hub Atelier Tailoring"
                  className="w-full h-[112%] object-cover object-top"
                />
              </div>
              <div className="col-span-4 overflow-hidden bg-[#ECE8DF] border border-[#111111]/10 aspect-[3/4] mb-8">
                <img
                  src="/images/model-dress-alt.jpg"
                  alt="The Style Hub Silk Drape"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-between font-index text-[10px] tracking-[0.26em] uppercase text-[#7A746A]">
              <span>ATELIER ARCHIVE · MILAN / MUMBAI</span>
              <span>EST. 2026</span>
            </div>
          </div>

          {/* Right Brand Manifesto */}
          <div className="lg:col-span-6">
            <span className="font-index text-[10px] tracking-[0.35em] uppercase text-[#7A746A] block mb-3">
              06 / BRAND STORY
            </span>
            <h2 className="font-editorial text-4xl sm:text-6xl font-light tracking-[0.04em] text-[#111111] leading-[1.06]">
              WEAR YOUR
              <br />
              <span className="italic">IDENTITY.</span>
            </h2>

            <p className="mt-6 font-grotesk text-base text-[#3A3732] leading-relaxed max-w-xl">
              THE STYLE HUB was founded on a quiet conviction: modern luxury does not shout. It lives in the fall of a hand-split lapel, the crisp architecture of Italian poplin, and the confidence of wearing garments built exclusively around your presence.
            </p>

            <div className="mt-10 space-y-6 border-t border-[#111111]/12 pt-8">
              {PILLARS.map((pillar) => (
                <div key={pillar.index} className="grid grid-cols-12 gap-4">
                  <span className="col-span-2 font-index text-xs text-[#7A746A] pt-1">
                    {pillar.index}
                  </span>
                  <div className="col-span-10">
                    <h3 className="font-grotesk text-xs tracking-[0.24em] uppercase font-semibold text-[#111111]">
                      {pillar.title}
                    </h3>
                    <p className="mt-1.5 font-grotesk text-sm text-[#57524A] leading-relaxed">
                      {pillar.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10">
              <a
                href="#showroom"
                onClick={(e) => {
                  e.preventDefault();
                  document.querySelector('#showroom')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#111111] text-[#F4F1EA] font-grotesk text-xs tracking-[0.22em] uppercase hover:bg-[#2B2A27] transition-colors"
              >
                <span>RETURN TO 3D SHOWROOM</span>
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
