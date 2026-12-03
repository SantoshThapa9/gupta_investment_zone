"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import SignatureVideo from "@/components/SignatureVideo";
import { siteConfig } from "@/data/siteConfig";

interface LatestShort {
  videoId: string;
  title: string;
}

export default function LatestYoutubeShort() {
  const [short, setShort] = useState<LatestShort | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">(
    "loading",
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadLatestShort() {
      try {
        const response = await fetch("/api/youtube/latest-short", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error("Latest Short request failed");
        }

        const data = (await response.json()) as LatestShort;
        if (!/^[\w-]{11}$/.test(data.videoId) || !data.title) {
          throw new Error("Invalid latest Short response");
        }
        setShort(data);
        setStatus("ready");
      } catch {
        if (!controller.signal.aborted) {
          setStatus("unavailable");
        }
      }
    }

    void loadLatestShort();
    return () => controller.abort();
  }, []);

  const shortsPageHref = `${siteConfig.youtubeLink.replace(/\/$/, "")}/shorts`;

  return (
    <figure className="m-0 overflow-hidden rounded-xl border border-line bg-white p-[11px] shadow-[0_12px_30px_rgba(24,53,42,.07)] max-[640px]:mx-auto max-[640px]:w-[min(100%,360px)]">
      <div className="flex min-h-[63px] items-start justify-between gap-2 px-0.5 pt-0.5 pb-2.5">
        <div>
          <span className="mb-1.5 block text-[8px] font-bold tracking-[.14em] text-[#638167]">
            LATEST SHORT
          </span>
          <h3 className="line-clamp-2 m-0 text-[10px] font-semibold leading-[1.45] text-[#21382b]">
            {short?.title ?? "From our YouTube channel"}
          </h3>
        </div>
        <a
          href={shortsPageHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View all YouTube Shorts"
          className="grid size-7 shrink-0 place-items-center rounded-full bg-[#e8efe5] text-[#315d40] transition-[background,transform] hover:translate-x-px hover:-translate-y-px hover:bg-[#dce8d7]"
        >
          <ArrowUpRight size={16} />
        </a>
      </div>

      <div className="overflow-hidden rounded-[9px] bg-[#101713]">
        {status === "ready" && short ? (
          <SignatureVideo
            source={`https://www.youtube.com/shorts/${short.videoId}`}
            title={short.title}
            portrait
          />
        ) : status === "loading" ? (
          <div className="flex aspect-[9/16] w-full flex-col items-center justify-center gap-3 bg-[#183a2b] p-[18px] text-center text-[11px] leading-[1.6] text-[rgba(243,245,236,.8)]" role="status">
            Loading the latest Short…
          </div>
        ) : (
          <div className="flex aspect-[9/16] w-full flex-col items-center justify-center gap-3 bg-[#183a2b] p-[18px] text-center text-[11px] leading-[1.6] text-[rgba(243,245,236,.8)]">
            <p>The latest Short isn&apos;t available right now.</p>
            <a className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#d4e4cb]" href={shortsPageHref} target="_blank" rel="noopener noreferrer">
              Browse all Shorts <ArrowUpRight size={14} />
            </a>
          </div>
        )}
      </div>

      <figcaption className="mt-[9px] text-[8px] leading-[1.5] text-muted">
        Latest video from Gupta Investment Zone
      </figcaption>
    </figure>
  );
}
