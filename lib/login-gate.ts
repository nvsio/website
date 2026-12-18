export async function resolveLoginGate(
  cookieAuthToken: string | undefined,
  verifyAuthToken: (token: string) => Promise<unknown>,
): Promise<
  | { props: Record<string, never> }
  | {
      props: Record<string, never>;
      redirect: { destination: "/dashboard"; permanent: false };
    }
> {
  if (!cookieAuthToken) return { props: {} };

  try {
    const claims = await verifyAuthToken(cookieAuthToken);
    // Use this result to pass props to a page for server rendering or to drive redirects!
    // ref https://nextjs.org/docs/pages/api-reference/functions/get-server-side-props
    console.log({ claims });

    return {
      props: {},
      redirect: { destination: "/dashboard", permanent: false },
    };
  } catch {
    return { props: {} };
  }
}
