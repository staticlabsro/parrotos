import { localStorageStore } from "../../lib/store-utils/local-storage";
import { sessionStorageStore } from "../../lib/store-utils/session-storage";

/**
 * Shell layout state.
 *
 * The sidebar is one surface shared by every route inside a project, so its
 * open state and width survive navigation. They are stored per browser rather
 * than per session: a collapsed sidebar is a workflow preference, not a
 * transient view state.
 */
export const SHELL_SIDEBAR_DEFAULTS = {
  open: true,
  width: 268,
  minWidth: 220,
  maxWidth: 380,
} as const;

/** Below this width the sidebar overlays the content instead of pushing it. */
export const SHELL_NARROW_BREAKPOINT = 900;

// Session-scoped: the narrow-viewport drawer starts closed, and that must not
// follow the user back to a desktop window.
export const shellSidebarOpen = sessionStorageStore<boolean>(
  // v2: earlier sessions stored the automatic collapse from a narrow viewport,
  // so they must start from the default after the narrow-width fix.
  "shell-sidebar-open-v2",
  SHELL_SIDEBAR_DEFAULTS.open,
);

export const shellSidebarWidth = localStorageStore<number>(
  "shell-sidebar-width",
  SHELL_SIDEBAR_DEFAULTS.width,
);
