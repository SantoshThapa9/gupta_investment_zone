"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthDialog } from "@/components/AuthProvider";
import CourseAccessBadge from "@/components/CourseAccessBadge";

const navLinks = (courseUrl: string) => [
  { href: "/", label: "Home", sectionId: "home" },
  { href: "/", label: "Follow", sectionId: "community" },
  { href: "/", label: "Services", sectionId: "services" },
  { href: courseUrl, label: "Courses" },
  { href: "/", label: "About", sectionId: "about" },
  { href: "/", label: "Contact", sectionId: "contact" },
];

const trackedSectionIds = [
  "home",
  "community",
  "services",
  "how-it-works",
  "about",
  "questions",
  "location",
  "contact",
];

function setSectionHash(sectionId: string): void {
  window.history.replaceState(
    null,
    "",
    `${window.location.pathname}${window.location.search}#${sectionId}`,
  );
}

export default function Navigation({
  accountOpeningHref,
  courseUrl,
}: {
  accountOpeningHref: string;
  courseUrl: string;
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { data: session, status } = useSession();
  const openAuthDialog = useAuthDialog();
  const pathname = usePathname();
  const router = useRouter();
  const pendingSectionRef = useRef<string | null>(null);

  useEffect(() => {
    const sectionId = pendingSectionRef.current;
    if (pathname !== "/" || !sectionId) return;

    const frame = window.requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      setSectionHash(sectionId);
      pendingSectionRef.current = null;
    });

    return () => window.cancelAnimationFrame(frame);
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") return;

    let frame = 0;
    const updateSectionHash = () => {
      frame = 0;
      const sections = trackedSectionIds
        .map((id) => document.getElementById(id))
        .filter((section): section is HTMLElement => section !== null);
      if (sections.length === 0) return;

      const activationLine = Math.min(window.innerHeight * 0.3, 220);
      const activeSection = sections.reduce((closest, section) => {
        const bounds = section.getBoundingClientRect();
        const closestBounds = closest.getBoundingClientRect();
        const distance = Math.max(bounds.top - activationLine, 0, activationLine - bounds.bottom);
        const closestDistance = Math.max(
          closestBounds.top - activationLine,
          0,
          activationLine - closestBounds.bottom,
        );
        return distance < closestDistance ? section : closest;
      });

      const hash = `#${activeSection.id}`;
      if (window.location.hash !== hash) setSectionHash(activeSection.id);
    };

    const scheduleUpdate = () => {
      if (frame === 0) frame = window.requestAnimationFrame(updateSectionHash);
    };

    scheduleUpdate();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (frame !== 0) window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  const navigateToSection = (
    event: MouseEvent<HTMLAnchorElement>,
    sectionId: string,
  ) => {
    event.preventDefault();
    setIsMenuOpen(false);

    if (pathname !== "/") {
      pendingSectionRef.current = sectionId;
      router.push("/");
      return;
    }

    document.getElementById(sectionId)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    setSectionHash(sectionId);
  };

  const renderAuthButton = (mobile = false) => {
    if (status === "loading") return null;

    if (session?.user) {
      return (
        <div
          className={`${mobile ? "mt-2 w-full" : ""} flex items-center justify-end gap-2`}
        >
          <CourseAccessBadge />
          <button
            type="button"
            onClick={() => signOut({ callbackUrl: "/" })}
            className="rounded-full border border-white/20 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/10"
          >
            Sign out{session.user.name ? ` · ${session.user.name}` : ""}
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={openAuthDialog}
        className={`${mobile ? "mt-2 w-full" : ""} rounded-full border border-white/20 px-4 py-2.5 text-xs font-medium text-white transition-colors hover:bg-white/10`}
      >
        Sign in
      </button>
    );
  };

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#183a2b] text-[#f3f5ec] shadow-lg shadow-[#10271c]/10">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5"
          aria-label="Gupta Investment Zone home"
          onClick={(event) => navigateToSection(event, "home")}
        >
          <Image
            src="/logo.png"
            width={42}
            height={42}
            alt=""
            className="rounded-full"
          />
          <span className="flex flex-col gap-1">
            <span className=" text-md font-semibold tracking-tight sm:text-sm">
              Gupta Investment Zone
            </span>
            <span className="hidden text-[8px] tracking-[.2em] text-[#b8cdb5] sm:block">
              ANGEL ONE PARTNER
            </span>
          </span>
        </Link>

        <nav
          className="hidden items-center gap-1 rounded-full border border-white/10 bg-white/[.04] p-1 md:flex"
          aria-label="Main navigation"
        >
          {navLinks(courseUrl).map(({ href, label, sectionId }) => (
            <Link
              key={label}
              href={href}
              onClick={
                sectionId
                  ? (event) => navigateToSection(event, sectionId)
                  : undefined
              }
              className="rounded-full px-4 py-2.5 text-xs text-[#e2e8de]/75 transition-colors hover:bg-white/[.09] hover:text-white"
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={accountOpeningHref}
            className="hidden rounded-full bg-[#c4d6aa] px-4 py-2.5 text-xs font-semibold text-[#183a2b] transition-colors hover:bg-[#d2e1be] md:inline-flex"
          >
            Open account
          </a>
          <div className="hidden md:block">{renderAuthButton()}</div>
          <button
            type="button"
            className="rounded-full border border-white/15 p-2.5 text-[#e8eee4] transition-colors hover:bg-white/10 md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="border-t border-white/10 bg-[#183a2b] px-5 py-5 md:hidden">
          <nav
            className="mx-auto flex max-w-7xl flex-col gap-1"
            aria-label="Mobile navigation"
          >
            {navLinks(courseUrl).map(({ href, label, sectionId }) => (
              <Link
                key={label}
                href={href}
                onClick={(event) => {
                  if (sectionId) {
                    navigateToSection(event, sectionId);
                  } else {
                    setIsMenuOpen(false);
                  }
                }}
                className="rounded-lg px-4 py-3 text-sm text-[#e2e8de]/80 transition-colors hover:bg-white/[.07] hover:text-white"
              >
                {label}
              </Link>
            ))}
            {renderAuthButton(true)}
            <a
              href={accountOpeningHref}
              target={accountOpeningHref.startsWith("/") ? undefined : "_blank"}
              rel={
                accountOpeningHref.startsWith("/")
                  ? undefined
                  : "noopener noreferrer"
              }
              onClick={() => setIsMenuOpen(false)}
              className="mt-3 rounded-full bg-[#c4d6aa] px-4 py-3.5 text-center text-sm font-semibold text-[#183a2b]"
            >
              Open a demat account
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
