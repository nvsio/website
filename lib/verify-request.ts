import { readPrivyTokenCookie, resolveAuthToken } from "./privy-token";

export type AuthVerificationRequest = {
  headers: { authorization?: string | undefined };
  cookies: Partial<Record<string, string>>;
};

export type AuthVerificationResult<TClaims> =
  | { status: 200; body: { claims: TClaims } }
  | { status: 401; body: { error: string } };

export async function handleAuthVerification<TClaims>(
  req: AuthVerificationRequest,
  verifyAuthToken: (token: string) => Promise<TClaims>,
): Promise<AuthVerificationResult<TClaims>> {
  const authToken = resolveAuthToken(
    req.headers.authorization,
    readPrivyTokenCookie(req.cookies),
  );
  if (!authToken) {
    return { status: 401, body: { error: "Missing auth token" } };
  }

  try {
    const claims = await verifyAuthToken(authToken);
    return { status: 200, body: { claims } };
  } catch (e: any) {
    return { status: 401, body: { error: e.message } };
  }
}
