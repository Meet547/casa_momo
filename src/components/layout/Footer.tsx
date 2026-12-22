import Link from "next/link";
import { RollLink } from "@/components/ui/RollLink";
import { DEFAULT_SITE_COPY } from "@/data/seed";
import { getSiteCopy } from "@/lib/hotel-data";

export async function Footer() {
  const copy = await getSiteCopy().catch(() => DEFAULT_SITE_COPY);

  return (
    <footer className="min-h-[100svh] md:min-h-[930px] flex flex-col justify-between bg-[#BC6F45] text-[#FFF0CA] pt-24 md:pt-32 pb-8 overflow-hidden">
      <div className="mx-auto w-full max-w-[1440px] px-5 md:px-12">
        <div className="grid grid-cols-1 gap-14 md:grid-cols-12 pb-12 md:pb-16">
          {/* Left Half: 1 Menu (3 links) & 2 Socials (2 links) */}
          <div className="md:col-span-6 flex flex-wrap gap-16 md:gap-28">
            <div className="space-y-5">
              <div className="inline-flex items-center gap-1.5 text-[13px] leading-none">
                <span className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-[2px] bg-[#FFF0CA]/12 text-[#FFF0CA]">
                  1
                </span>
                <span className="inline-flex h-[30px] items-center rounded-full bg-[#FFF0CA]/12 px-3.5 text-[#FFF0CA]">
                  Menu
                </span>
              </div>
              <ul className="space-y-2 text-[26px] md:text-[32px] leading-[1.15] tracking-[-0.2px]">
                <li>
                  <RollLink href="/apartments" label="Apartments" />
                </li>
                <li>
                  <RollLink href="/about" label="About" />
                </li>
                <li>
                  <RollLink href="/contact" label="Contact" />
                </li>
              </ul>
            </div>

            <div className="space-y-5">
              <div className="inline-flex items-center gap-1.5 text-[13px] leading-none">
                <span className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-[2px] bg-[#FFF0CA]/12 text-[#FFF0CA]">
                  2
                </span>
                <span className="inline-flex h-[30px] items-center rounded-full bg-[#FFF0CA]/12 px-3.5 text-[#FFF0CA]">
                  Socials
                </span>
              </div>
              <ul className="space-y-2 text-[26px] md:text-[32px] leading-[1.15] tracking-[-0.2px]">
                <li>
                  <RollLink
                    href={copy.instagram_url}
                    label="Instagram"
                    external
                  />
                </li>
                <li>
                  <RollLink
                    href={copy.linkedin_url}
                    label="LinkedIn"
                    external
                  />
                </li>
              </ul>
            </div>
          </div>

          {/* Right Half: 3 Contact */}
          <div className="md:col-span-6 md:text-right space-y-5">
            <div className="inline-flex items-center gap-1.5 text-[13px] leading-none md:justify-end">
              <span className="inline-flex h-[30px] w-[30px] items-center justify-center rounded-[2px] bg-[#FFF0CA]/12 text-[#FFF0CA]">
                3
              </span>
              <span className="inline-flex h-[30px] items-center rounded-full bg-[#FFF0CA]/12 px-3.5 text-[#FFF0CA]">
                Contact
              </span>
            </div>
            <ul className="space-y-2 text-[26px] md:text-[32px] leading-[1.15] tracking-[-0.2px]">
              <li>
                <RollLink
                  href={`mailto:${copy.contact_email}`}
                  label={copy.contact_email}
                  external
                />
              </li>
              <li>
                <RollLink
                  href={`tel:${copy.contact_phone.replace(/\s+/g, "")}`}
                  label={copy.contact_phone}
                  external
                />
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Monumental Continuous Horizontal Scrolling AURA NEST EL PACRE Wordmark Marquee */}
      <div
        aria-hidden="true"
        className="w-full py-8 md:py-12 select-none overflow-hidden"
      >
        <div className="marquee-track-footer items-baseline gap-12 sm:gap-24 md:gap-[162px] px-6">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="flex items-baseline gap-5 sm:gap-10 md:gap-16 shrink-0 font-display text-[#FFF0CA] leading-[0.86] tracking-[-0.02em] text-[56px] sm:text-[150px] md:text-[290px]"
            >
              <span>AURA</span>
              <span>NEST</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Legal Row */}
      <div className="mx-auto w-full max-w-[1440px] px-5 md:px-12 pt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[15px] leading-none text-[#FFF0CA]">
        <p>{copy.footer_copyright}</p>
        <div className="flex flex-wrap items-center gap-6">
          <Link href="/imprint" className="hover:opacity-75 transition-opacity">
            Imprint
          </Link>
          <Link href="/terms" className="hover:opacity-75 transition-opacity">
            Terms
          </Link>
          <Link href="/privacy" className="hover:opacity-75 transition-opacity">
            Privacy
          </Link>
          <Link href="/admin" className="hover:opacity-75 transition-opacity">
            Owner Studio
          </Link>
        </div>
      </div>
    </footer>
  );
}
