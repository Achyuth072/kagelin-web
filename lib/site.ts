export const SITE_URL = "https://kagelin.app";
export const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "https://app.kagelin.app";
export const APP_GUEST_URL = `${APP_URL}/?start=guest`;
export const APP_SIGNUP_URL = `${APP_URL}/signup`;
export const APP_VERSION = process.env.NEXT_PUBLIC_APP_VERSION || "";

export function getGuestAppUrl(ref?: string | null): string {
  const trimmed = ref?.trim();
  if (!trimmed) return APP_GUEST_URL;
  return `${APP_GUEST_URL}&ref=${encodeURIComponent(trimmed)}`;
}
