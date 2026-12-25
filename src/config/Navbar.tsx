export interface NavItem {
  label: string;
  /**
   * A route on this site. Absolute URLs are accepted and render as a plain
   * anchor, which leaves the app rather than routing inside it.
   */
  href: string;
}

/** The resume route on the site. Also the page the resume host serves. */
const RESUME_ROUTE = '/resume';

/**
 * Single source of truth for site navigation: the header and the footer map
 * over this one array. The docks have their own list, because each entry there
 * needs an icon (NavDock).
 */
export const navbarConfig = {
  /**
   * No "Home" entry: the name on the left already links to the root, so a Home
   * item next to it would be a second control for one target.
   *
   * Resume is a route on this site, not the subdomain. `resume.mehfooj.dev`
   * exists so the bare address renders a resume for a recruiter who types it
   * into a browser, and it still serves the same page, but navigation that
   * points there hands someone a second origin to reason about for no gain. On
   * the resume host this entry is resolved to the site's own copy by
   * `HostLink`, so it never points at the host the visitor is standing on.
   */
  navItems: [
    { label: 'Experience', href: '/#experience' },
    { label: 'Projects', href: '/#projects' },
    { label: 'Stack', href: '/#stack' },
    { label: 'GitHub', href: '/#github' },
    { label: 'Contact', href: '/#contact' },
    { label: 'Resume', href: RESUME_ROUTE },
  ] as NavItem[],
};

/**
 * The nav for the host being served.
 *
 * On the resume host the resume is the entire site, so an entry for it would be
 * a control for the page already on screen. Dropping it leaves the list honest
 * about where the visitor is.
 */
export function navItemsForHost(onResumeHost: boolean): NavItem[] {
  if (!onResumeHost) return navbarConfig.navItems;
  return navbarConfig.navItems.filter((item) => item.href !== RESUME_ROUTE);
}

export type NavbarConfig = typeof navbarConfig;
