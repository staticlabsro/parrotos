import type { Page } from "@sveltejs/kit";

/**
 * The titlebar band names the section you are in, never the project, the
 * organization or the document: the project owns the sidebar header, and the
 * document (a dashboard, a conversation) renders its own title in the page.
 * Repeating any of them in the band reads as a duplicate.
 */
export function projectPageTitle(page: Page, fallback: string): string {
  const id = page.route.id ?? "";

  if (id.includes("/-/ai")) return "Agent";
  if (id.includes("/-/dashboards")) return "Dashboards";
  if (id.includes("/-/reports")) return "Reports";
  if (id.includes("/-/alerts")) return "Alerts";
  if (id.includes("/-/status")) return "Status";
  if (id.includes("/-/settings")) return "Settings";
  if (id.includes("/-/edit")) return "Editing";
  if (id === "/[organization]/[project]") return "Home";

  return fallback;
}

export function orgPageTitle(page: Page, fallback: string): string {
  const id = page.route.id ?? "";

  if (id.includes("/-/users")) return "People";
  if (id.includes("/-/settings")) return "Settings";
  if (id === "/[organization]") return "Projects";

  return fallback;
}
