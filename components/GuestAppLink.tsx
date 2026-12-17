"use client";

import { useSyncExternalStore } from "react";
import { track } from "@vercel/analytics";
import { APP_GUEST_URL, getGuestAppUrl } from "@/lib/site";

const noopSubscribe = () => () => {};
const getRefSnapshot = () =>
  new URLSearchParams(window.location.search).get("ref")?.trim() || null;
const getRefServerSnapshot = () => null;

export function GuestAppLink({
  location,
  className,
  children,
}: {
  location:
    | "header"
    | "hero"
    | "switching_strip"
    | "closing"
    | "footer"
    | (string & {});
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useSyncExternalStore(
    noopSubscribe,
    getRefSnapshot,
    getRefServerSnapshot,
  );

  const href = ref ? getGuestAppUrl(ref) : APP_GUEST_URL;

  function handleClick() {
    try {
      track("app_cta_click", ref ? { location, ref } : { location });
    } catch {
      // Analytics is optional; never block navigation.
    }
  }

  return (
    <a href={href} onClick={handleClick} className={className}>
      {children}
    </a>
  );
}
