"use client";

import * as React from "react";
import {
  LazyMotion,
  MotionConfig,
  domMax,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "motion/react";
import * as m from "motion/react-m";
import { cn } from "@/lib/utils";

export const EXPO_OUT = [0.16, 1, 0.3, 1] as const;

export const SEIJAKU_EASE = [0.32, 0.72, 0, 1] as const;

export const SEIJAKU_SPRING_FAST = {
  type: "spring",
  stiffness: 400,
  damping: 38,
} as const;

export const SEIJAKU_SPRING = SEIJAKU_SPRING_FAST;

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={domMax} strict>
        {children}
      </LazyMotion>
    </MotionConfig>
  );
}

export function ReadingProgressBar() {
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 300,
    damping: 35,
    restDelta: 0.001,
  });

  if (shouldReduceMotion) return null;

  return (
    <m.div
      aria-hidden="true"
      style={{ scaleX }}
      className="pointer-events-none absolute right-0 bottom-0 left-0 h-[2px] origin-left bg-brand motion-reduce:hidden"
    />
  );
}

export function HeroMaskReveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <div className={cn("overflow-hidden", className)}>
      <m.div
        initial={{ y: "100%", opacity: 0 }}
        animate={{ y: "0%", opacity: 1 }}
        transition={{ duration: 0.55, delay, ease: EXPO_OUT }}
      >
        {children}
      </m.div>
    </div>
  );
}

export function HeroStageReveal({
  children,
  delay = 0.28,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <m.div
      initial={{ opacity: 0, y: 28, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.6, delay, ease: EXPO_OUT }}
      className={className}
    >
      {children}
    </m.div>
  );
}

export function ScrollStageFrame({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = React.useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "center center"],
  });
  const scale = useTransform(scrollYProgress, [0, 1], [0.975, 1]);
  const y = useTransform(scrollYProgress, [0, 1], [20, 0]);

  return (
    <div ref={ref} className={className}>
      <m.div style={shouldReduceMotion ? undefined : { scale, y }}>
        {children}
      </m.div>
    </div>
  );
}

export function HairlineReveal({ className }: { className?: string }) {
  return (
    <m.div
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.55, ease: EXPO_OUT }}
      className={cn("h-px w-full origin-left bg-border", className)}
    />
  );
}

export function SectionReveal({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <m.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.5, delay, ease: EXPO_OUT }}
      className={className}
    >
      {children}
    </m.div>
  );
}

const staggerContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.07,
    },
  },
};

const staggerItemVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.44,
      ease: EXPO_OUT,
    },
  },
};

export function StaggerGroup({
  children,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "ul";
}) {
  const Component = as === "ul" ? m.ul : m.div;
  return (
    <Component
      variants={staggerContainerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: "some" }}
      className={className}
    >
      {children}
    </Component>
  );
}

export function StaggerItem({
  children,
  className,
  as = "div",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "div" | "li";
}) {
  const Component = as === "li" ? m.li : m.div;
  return (
    <Component variants={staggerItemVariants} className={className}>
      {children}
    </Component>
  );
}
