"use client";

import { MotionConfig, motion } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = {
  as?: "article" | "div" | "section";
  children: ReactNode;
  className?: string;
  delay?: number;
  fade?: boolean;
  "aria-label"?: string;
};

export default function Reveal({
  as = "div",
  children,
  className,
  delay = 0,
  fade = false,
  "aria-label": ariaLabel,
}: RevealProps) {
  const animationProps = {
    initial: fade ? { opacity: 0 } : { opacity: 0, y: 22 },
    whileInView: fade ? { opacity: 1 } : { opacity: 1, y: 0 },
    viewport: { once: true, amount: 0.18 },
    transition: { duration: 0.6, ease: "easeOut" as const, delay },
    className,
    "aria-label": ariaLabel,
  };

  return (
    <MotionConfig reducedMotion="user">
      {as === "article" ? (
        <motion.article {...animationProps}>{children}</motion.article>
      ) : as === "section" ? (
        <motion.section {...animationProps}>{children}</motion.section>
      ) : (
        <motion.div {...animationProps}>{children}</motion.div>
      )}
    </MotionConfig>
  );
}
