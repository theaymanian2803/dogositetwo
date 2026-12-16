import { DEFAULT_ACCENT, DEFAULT_INK, contrastRatio, sanitizeHex } from "@/lib/theme";
import type { MegaItem, StoreHeader, StoreSettings } from "@/lib/store-settings";
import type { CategoryOption } from "@/lib/storefront";

export type NavItem = {
  id: string;
  label: string;
  href: string;
  columns: MegaItem["columns"];
  featured: MegaItem["featured"];
};

/** Only a real hex may reach a style attribute; everything else is "inherit". */
function hex(value: string | undefined): string {
  return sanitizeHex(value ?? "", "");
}

/**
 * The colour a header surface should use over a chosen background. The admin's
 * own text colour wins when it is readable; otherwise white or the theme ink is
 * picked, so a dark background can never make the navigation disappear.
 */
function readableOn(background: string, preferred: string): string {
  if (contrastRatio(preferred, background) >= 4.5) return preferred;
  return ["#ffffff", DEFAULT_INK, "#111111"].reduce(
    (best, candidate) =>
      contrastRatio(candidate, background) > contrastRatio(best, background) ? candidate : best,
    "#ffffff",
  );
}

export type HeaderTheme = { ink?: string; accent?: string };

/** Admin-built menu first; otherwise Shop all, catalog categories and Contact. */
export function headerNavItems(
  settings: Pick<StoreSettings, "store_megamenu">,
  categories: CategoryOption[],
): NavItem[] {
  const configured = settings.store_megamenu?.items ?? [];
  if (configured.length > 0) {
    return configured.map((item) => ({
      id: item.id,
      label: item.label,
      href: item.href,
      columns: item.columns,
      featured: item.featured,
    }));
  }

  return [
    { id: "shop", label: "Shop all", href: "/shop", columns: [], featured: [] },
    ...categories.map((category) => ({
      id: `category-${category.slug}`,
      label: category.name,
      href: `/shop?category=${encodeURIComponent(category.slug)}`,
      columns: [],
      featured: [],
    })),
    {
      id: "contact",
      label: "Contact",
      href: "/pages/contact",
      columns: [],
      featured: [],
    },
  ];
}

/**
 * Header appearance â†’ CSS custom properties. Empty colours are omitted so the
 * stylesheet falls back to the theme token instead of a hex. When a custom
 * background is set without a paired text colour, a readable colour is derived.
 */
export function headerCssVars(
  header: StoreHeader,
  theme: HeaderTheme = {},
): Record<string, string> {
  const vars: Record<string, string> = {};
  const ink = sanitizeHex(theme.ink, DEFAULT_INK);
  const accent = sanitizeHex(theme.accent, DEFAULT_ACCENT);

  const background = hex(header.background);
  if (background) vars["--paw-header-bg"] = background;

  const navColor = hex(header.text);
  if (navColor) vars["--paw-nav-color"] = navColor;
  else if (background) vars["--paw-nav-color"] = readableOn(background, ink);

  const activeColor = hex(header.active);
  if (activeColor) vars["--paw-nav-active"] = activeColor;
  else if (background) vars["--paw-nav-active"] = readableOn(background, accent);

  const iconColor = hex(header.icon);
  if (iconColor) vars["--paw-icon-color"] = iconColor;
  else if (background) vars["--paw-icon-color"] = readableOn(background, ink);

  const logoColor = hex(header.logo);
  if (logoColor) vars["--paw-logo-color"] = logoColor;
  else if (background) vars["--paw-logo-color"] = readableOn(background, ink);

  const announcementBackground = hex(header.announcementBackground);
  if (announcementBackground) vars["--paw-announcement-bg"] = announcementBackground;
  const announcementText = hex(header.announcementText);
  if (announcementText) vars["--paw-announcement-text"] = announcementText;
  else if (announcementBackground) {
    vars["--paw-announcement-text"] = readableOn(announcementBackground, "#ffffff");
  }

  const panelBackground = hex(header.panelBackground);
  if (panelBackground) vars["--paw-panel-bg"] = panelBackground;
  const panelText = hex(header.panelText);
  if (panelText) vars["--paw-panel-text"] = panelText;
  else if (panelBackground) vars["--paw-panel-text"] = readableOn(panelBackground, ink);

  if (header.navFont) vars["--paw-nav-font"] = `"${header.navFont}", system-ui, sans-serif`;
  if (header.navSize > 0) vars["--paw-nav-size"] = `${header.navSize}px`;
  if (header.navTracking > 0) vars["--paw-nav-tracking"] = `${header.navTracking}em`;
  if (header.logoSize > 0) vars["--paw-logo-size"] = `${header.logoSize}px`;
  if (header.iconSize > 0) vars["--paw-icon-size"] = `${header.iconSize}px`;
  return vars;
}
