import React, { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { sanitizeInput, validateEmail } from '../utils/security';
import { subscribeNewsletter } from '../services/api';

export const NewsletterFooter: React.FC = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribedMessage, setSubscribedMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const emailErr = validateEmail(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      const res = await subscribeNewsletter(sanitizeInput(email));
      setSubscribedMessage(res.message || 'Welcome to The Style Hub Private List.');
      setEmail('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to process subscription.');
    } finally {
      setSubmitting(false);
    }
  };

  const scrollTo = (id: string) => {
    document.querySelector(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <>
      {/* Newsletter Subscription */}
      <section className="py-24 sm:py-28 bg-[#EAE5DB] border-t border-[#111111]/10">
        <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center">
          <span className="font-index text-[10px] tracking-[0.35em] uppercase text-[#7A746A] block mb-3">
            07 / PRIVATE ACCESS
          </span>
          <h2 className="font-editorial text-4xl sm:text-5xl font-light tracking-[0.06em] text-[#111111]">
            THE ATELIER DISPATCH
          </h2>
          <p className="mt-3 font-grotesk text-sm text-[#57524A] max-w-md mx-auto leading-relaxed">
            Receive private invitations to seasonal showroom previews, limited capsule releases, and editorial essays.
          </p>

          {subscribedMessage ? (
            <div className="mt-8 inline-flex items-center gap-3 px-6 py-4 bg-[#111111] text-[#F4F1EA]">
              <CheckCircle2 className="w-4 h-4 text-[#D8D1C5]" />
              <span className="font-index text-[11px] tracking-[0.2em] uppercase">
                {subscribedMessage}
              </span>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-8 max-w-md mx-auto">
              <div className="flex flex-col sm:flex-row border border-[#111111]/25 bg-[#F4F1EA]">
                <input
                  type="email"
                  value={email}
                  maxLength={120}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="ENTER YOUR EMAIL"
                  aria-label="Email address for newsletter"
                  className="flex-1 px-4 py-3.5 bg-transparent font-index text-xs tracking-[0.14em] text-[#111111] placeholder:text-[#7A746A] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3.5 bg-[#111111] text-[#F4F1EA] font-index text-[10px] tracking-[0.24em] uppercase flex items-center justify-center gap-2 hover:bg-[#7A1B24] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <span>{submitting ? 'SENDING...' : 'SUBSCRIBE'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
              {error && (
                <p className="mt-2 font-index text-[10px] tracking-[0.16em] text-[#7A1B24] text-left">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>
      </section>

      {/* Luxury Footer */}
      <footer className="bg-[#111111] text-[#F4F1EA] pt-16 pb-10 border-t border-white/10">
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-14 border-b border-white/12">
            {/* Brand Column */}
            <div className="md:col-span-5">
              <h3 className="font-editorial text-3xl sm:text-4xl tracking-[0.2em] font-light">
                THE STYLE HUB
              </h3>
              <p className="font-editorial italic text-lg text-[#D8D1C5] mt-1">
                Wear Your Identity.
              </p>
              <p className="mt-5 font-grotesk text-xs text-[#9C958B] max-w-sm leading-relaxed">
                A futuristic digital fashion house blending architectural tailoring, noble natural fibers, and spatial showroom curation.
              </p>
            </div>

            {/* Navigation Links */}
            <div className="md:col-span-3">
              <p className="font-index text-[10px] tracking-[0.28em] uppercase text-[#9C958B] mb-4">
                SHOWROOM
              </p>
              <ul className="space-y-2.5 font-grotesk text-xs tracking-[0.15em] uppercase">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#new-arrivals')}
                    className="hover:text-[#D8D1C5] transition-colors cursor-pointer"
                  >
                    New Arrivals
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#the-rail')}
                    className="hover:text-[#D8D1C5] transition-colors cursor-pointer"
                  >
                    The Rail
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#women')}
                    className="hover:text-[#D8D1C5] transition-colors cursor-pointer"
                  >
                    Women Collection
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#men')}
                    className="hover:text-[#D8D1C5] transition-colors cursor-pointer"
                  >
                    Men Collection
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollTo('#best-sellers')}
                    className="hover:text-[#D8D1C5] transition-colors cursor-pointer"
                  >
                    Best Sellers
                  </button>
                </li>
              </ul>
            </div>

            {/* Atelier & Social */}
            <div className="md:col-span-4 grid grid-cols-2 gap-6">
              <div>
                <p className="font-index text-[10px] tracking-[0.28em] uppercase text-[#9C958B] mb-4">
                  FLAGSHIPS
                </p>
                <p className="font-grotesk text-xs text-[#D8D1C5] leading-relaxed">
                  Kala Ghoda, Mumbai
                  <br />
                  Via Brera, Milan
                  <br />
                  Minami-Aoyama, Tokyo
                </p>
              </div>
              <div>
                <p className="font-index text-[10px] tracking-[0.28em] uppercase text-[#9C958B] mb-4">
                  CONNECT
                </p>
                <ul className="space-y-2 font-grotesk text-xs tracking-[0.14em] uppercase text-[#D8D1C5]">
                  <li>
                    <a
                      href="#about"
                      onClick={(e) => {
                        e.preventDefault();
                        scrollTo('#about');
                      }}
                      className="hover:text-white transition-colors"
                    >
                      Brand Story
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://instagram.com"
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      Instagram
                    </a>
                  </li>
                  <li>
                    <a
                      href="https://pinterest.com"
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      Runway Archive
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 font-index text-[10px] tracking-[0.22em] text-[#8E877D] uppercase">
            <span>© 2026 THE STYLE HUB. ALL RIGHTS RESERVED.</span>
            <span>DIGITAL LUXURY SHOWROOM · INDIA &amp; EUROPE</span>
          </div>
        </div>
      </footer>
    </>
  );
};
