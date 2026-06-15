export const premiumCheckoutPath = "/checkout?product=premium-predictions";
export const premiumAuthSessionKey = "wcmi-authenticated";

const authStorageKeys = [
  premiumAuthSessionKey,
  "wcmi-auth-token",
  "authToken",
  "accessToken",
  "access_token",
  "token",
];

export function hasClientAuthSession() {
  if (typeof window === "undefined") {
    return false;
  }

  return authStorageKeys.some((key) => {
    try {
      const value = window.localStorage?.getItem(key) ?? window.sessionStorage?.getItem(key);
      return value === "true" || Boolean(value && value !== "false" && value !== "0");
    } catch {
      return false;
    }
  });
}

export function getPremiumUnlockHref() {
  if (hasClientAuthSession()) {
    return premiumCheckoutPath;
  }

  return `/login?next=${encodeURIComponent(premiumCheckoutPath)}`;
}

export function setClientAuthSession(token?: string) {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage?.setItem(premiumAuthSessionKey, "true");
    if (token) {
      window.localStorage?.setItem("wcmi-auth-token", token);
    }
  } catch {
    try {
      window.sessionStorage?.setItem(premiumAuthSessionKey, "true");
      if (token) {
        window.sessionStorage?.setItem("wcmi-auth-token", token);
      }
    } catch {
      // Storage may be unavailable in private/restricted contexts.
    }
  }
}

export function getSafeNextPath(rawNext: string | null, fallback = "/") {
  if (!rawNext) {
    return fallback;
  }

  if (!rawNext.startsWith("/") || rawNext.startsWith("//") || rawNext.includes("://")) {
    return fallback;
  }

  return rawNext;
}
