export type DashboardAccess = "loading" | "redirect" | "allow";

export function resolveDashboardAccess(
  ready: boolean,
  authenticated: boolean,
): DashboardAccess {
  if (!ready) return "loading";
  if (!authenticated) return "redirect";
  return "allow";
}
