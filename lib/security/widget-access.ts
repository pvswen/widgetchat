import type { NextRequest } from "next/server";

export function normalizeDomain(value: string) {
  const trimmed = value.trim().toLowerCase();

  if (!trimmed) {
    return "";
  }

  if (trimmed === "*") {
    return "*";
  }

  const withoutProtocol = trimmed.replace(/^https?:\/\//, "");
  const withoutPath = withoutProtocol.split("/")[0] ?? "";
  const withoutPort = withoutPath.split(":")[0] ?? "";

  return withoutPort.replace(/^\*\./, "").replace(/^\.+/, "");
}

export function parseAllowedDomains(value: string) {
  return Array.from(
    new Set(
      value
        .split(/[\n,; ]+/)
        .map(normalizeDomain)
        .filter(Boolean),
    ),
  ).slice(0, 20);
}

export function getRequestOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (origin) {
    return origin;
  }

  const referer = request.headers.get("referer");

  if (!referer) {
    return null;
  }

  try {
    return new URL(referer).origin;
  } catch {
    return null;
  }
}

export function getHostFromOrigin(origin: string | null) {
  if (!origin) {
    return null;
  }

  try {
    return new URL(origin).hostname.toLowerCase();
  } catch {
    return null;
  }
}

export function isOriginAllowed(allowedDomains: string[], origin: string | null) {
  const domains = allowedDomains.map(normalizeDomain).filter(Boolean);

  if (!domains.length || domains.includes("*")) {
    return true;
  }

  const host = getHostFromOrigin(origin);

  if (!host) {
    return false;
  }

  return domains.some((domain) => host === domain || host.endsWith(`.${domain}`));
}

export function formatAllowedDomains(domains: string[]) {
  return domains.join("\n");
}
