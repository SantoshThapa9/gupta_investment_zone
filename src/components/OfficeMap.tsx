import { ArrowUpRight, MapPin } from "lucide-react";
import { siteConfig } from "@/data/siteConfig";

const officeMapEmbedUrl =
  "https://maps.google.com/maps?output=embed&q=22.8362835%2C86.2282525&z=16";

export default function OfficeMap() {
  if (!siteConfig.googleMapLink) {
    return null;
  }

  return (
    <section
      id="location"
      className="bg-background px-6 pb-24 max-[640px]:px-5 max-[640px]:pb-[70px]"
      aria-labelledby="office-location-title"
    >
      <div className="mx-auto w-full max-w-[1120px] border-t border-[rgba(24,53,42,.12)] pt-5">
        <div className="mb-6 flex items-end justify-between gap-[30px] max-[640px]:items-start max-[640px]:flex-col max-[640px]:gap-[18px]">
          <div>
            <p className="mb-3 flex items-center gap-2 text-[9px] font-bold tracking-[.14em] text-[#52714f]">
              <MapPin size={14} /> VISIT US IN PERSON
            </p>
            <h2 id="office-location-title" className="m-0 text-[clamp(30px,4vw,42px)] font-medium tracking-[-.05em]">
              Find us in Jamshedpur.
            </h2>
            <p className="mt-2.5 text-xs leading-[1.7] text-muted">
              Our office is in Dimna, Mango, Jamshedpur, Jharkhand. We welcome
              local visitors and can answer online inquiries from elsewhere.
              Angel One account availability depends on its eligibility
              requirements and service areas.
            </p>
          </div>
          <a
            className="inline-flex shrink-0 items-center gap-2.5 rounded-full border border-[rgba(24,53,42,.16)] bg-[#edf2e9] px-4 py-3 text-[11px] font-[650] text-foreground transition-[transform,color,background,box-shadow] duration-300 hover:-translate-y-0.5 hover:bg-primary hover:text-white hover:shadow-[0_10px_24px_rgba(24,53,42,.14)]"
            href={siteConfig.googleMapLink}
            target="_blank"
            rel="noopener noreferrer"
          >
            Get directions <ArrowUpRight size={17} />
          </a>
        </div>

        <div className="group relative min-h-[350px] overflow-hidden rounded-2xl border border-[rgba(24,53,42,.15)] bg-[#e9f0e7] shadow-[0_22px_55px_rgba(24,53,42,.12)] transition-[transform,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_65px_rgba(24,53,42,.17)] max-[640px]:min-h-[300px]">
          <iframe
            className="block h-[420px] w-full border-0 max-[640px]:h-[340px]"
            src={officeMapEmbedUrl}
            title="Interactive map to Gupta Investment Zone in Dimna, Mango, Jamshedpur"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <div className="pointer-events-none absolute top-[18px] left-[18px] flex items-center gap-[11px] rounded-xl border border-[rgba(24,53,42,.1)] bg-[rgba(250,251,247,.94)] py-[11px] pr-[15px] pl-[11px] shadow-[0_8px_26px_rgba(24,53,42,.12)] backdrop-blur-xl max-[640px]:top-3 max-[640px]:left-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary text-white">
              <MapPin size={17} />
            </span>
            <span>
              <strong className="block text-[11px]">Gupta Investment Zone</strong>
              <small className="mt-1 block text-[9px] text-muted">Dimna · Mango · Jamshedpur</small>
            </span>
          </div>
          <a
            className="absolute right-[18px] bottom-[18px] grid size-[42px] place-items-center rounded-full border border-[rgba(24,53,42,.1)] bg-[rgba(250,251,247,.95)] text-foreground shadow-[0_8px_26px_rgba(24,53,42,.14)] transition-[transform,color,background] hover:-translate-y-0.5 hover:bg-primary hover:text-white max-[640px]:right-3 max-[640px]:bottom-3"
            href={siteConfig.googleMapLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Open office location in Google Maps"
          >
            <ArrowUpRight size={18} />
          </a>
        </div>
      </div>
    </section>
  );
}
