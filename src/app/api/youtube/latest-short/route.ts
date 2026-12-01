import { NextResponse } from "next/server";
import { siteConfig } from "@/data/siteConfig";

export const revalidate = 900;

function decodeXmlText(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'");
}

function getLatestShort(xml: string): { videoId: string; title: string } | null {
  const entries = xml.match(/<entry\b[\s\S]*?<\/entry>/gi) ?? [];

  for (const entry of entries) {
    const links = entry.match(/<link\b[^>]*\/?>/gi) ?? [];
    for (const link of links) {
      const rel = link.match(/\brel=["']([^"']+)["']/i)?.[1];
      const href = link.match(/\bhref=["']([^"']+)["']/i)?.[1];
      if (rel !== "alternate" || !href) continue;

      let url: URL;
      try {
        url = new URL(href);
      } catch {
        continue;
      }

      const videoId = url.pathname.match(/^\/shorts\/([\w-]{11})\/?$/)?.[1];
      if (
        !videoId ||
        !["youtube.com", "www.youtube.com"].includes(url.hostname)
      ) {
        continue;
      }

      const encodedTitle = entry.match(/<title>([\s\S]*?)<\/title>/i)?.[1];
      return {
        videoId,
        title: encodedTitle
          ? decodeXmlText(encodedTitle)
          : "Latest YouTube Short",
      };
    }
  }

  return null;
}

export async function GET() {
  try {
    const feedUrl = new URL("https://www.youtube.com/feeds/videos.xml");
    feedUrl.searchParams.set("channel_id", siteConfig.youtubeChannelId);

    const feedResponse = await fetch(feedUrl, {
      next: { revalidate },
    });
    if (!feedResponse.ok) {
      throw new Error(`YouTube feed returned status ${feedResponse.status}`);
    }

    const latestShort = getLatestShort(await feedResponse.text());
    if (!latestShort) {
      return NextResponse.json(
        { error: "No Shorts are available for this channel yet" },
        { status: 404 },
      );
    }

    return NextResponse.json(latestShort);
  } catch (error) {
    console.error("Could not load the latest YouTube Short", error);
    return NextResponse.json(
      { error: "Unable to load the latest YouTube Short right now" },
      { status: 503 },
    );
  }
}
