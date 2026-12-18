type FetchLike = (
  input: string,
  init?: { headers?: Record<string, string> },
) => Promise<{ json: () => Promise<any> }>;

export async function requestServerTokenVerification(
  accessToken: string | null | undefined,
  fetchImpl: FetchLike = fetch,
): Promise<any> {
  const result = await fetchImpl("/api/verify", {
    headers: {
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined),
    },
  });

  return await result.json();
}
