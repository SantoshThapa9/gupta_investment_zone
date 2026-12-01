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
    <figure className="community-short-card">
      <div className="community-short-heading">
        <div>
          <span className="community-short-kicker">LATEST SHORT</span>
          <h3>{short?.title ?? "From our YouTube channel"}</h3>
        </div>
        <a
          href={shortsPageHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View all YouTube Shorts"
          className="community-short-channel-link"
        >
          <ArrowUpRight size={16} />
        </a>
      </div>

      <div className="community-short-video">
        {status === "ready" && short ? (
          <SignatureVideo
            source={`https://www.youtube.com/shorts/${short.videoId}`}
            title={short.title}
            portrait
          />
        ) : status === "loading" ? (
          <div className="community-short-placeholder" role="status">
            Loading the latest Short…
          </div>
        ) : (
          <div className="community-short-placeholder">
            <p>The latest Short isn&apos;t available right now.</p>
            <a href={shortsPageHref} target="_blank" rel="noopener noreferrer">
              Browse all Shorts <ArrowUpRight size={14} />
            </a>
          </div>
        )}
      </div>

      <figcaption className="community-short-caption">
        Latest video from Gupta Investment Zone
      </figcaption>
    </figure>
  );
}
