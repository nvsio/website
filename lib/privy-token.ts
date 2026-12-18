export const PRIVY_TOKEN_COOKIE = "privy-token";

export function readPrivyTokenCookie(
  cookies: Partial<Record<string, string>> | undefined,
): string | undefined {
  return cookies?.[PRIVY_TOKEN_COOKIE];
}

export function resolveAuthToken(
  authorizationHeader: string | undefined,
  cookieToken: string | undefined,
): string | undefined {
  const headerAuthToken = authorizationHeader?.replace(/^Bearer /, "");
  return cookieToken || headerAuthToken;
}
