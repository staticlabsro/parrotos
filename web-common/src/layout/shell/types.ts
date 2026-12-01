import type { Component } from "svelte";

/**
 * One destination in the app rail.
 *
 * The rail is the app's frame, not its content: it holds the handful of
 * destinations that exist for every project (dashboards, the agent, alerts)
 * and the ones that exist for the whole account (help, settings). Anything
 * scoped to a single project or file belongs in the sidebar.
 */
export type RailItem = {
  id: string;
  label: string;
  /** A lucide-svelte icon component. */
  icon: Component<any>;
  href?: string;
  active?: boolean;
  disabled?: boolean;
};
