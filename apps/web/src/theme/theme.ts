import { theme, type ThemeConfig } from 'antd';

export type ThemePreference = 'auto' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export function resolveTheme(
  preference: ThemePreference,
  systemPrefersDark: boolean,
): ResolvedTheme {
  if (preference === 'auto') return systemPrefersDark ? 'dark' : 'light';
  return preference;
}

/** Mirrors the custom properties in global.css (studio workbench tokens); keep both in sync. */
export const palette = {
  light: {
    bg: '#f5f6f8',
    raised: '#ffffff',
    hover: '#eceff3',
    text: '#161b22',
    faint: '#6a7480',
    border: '#d9dee5',
    accent: '#1d4ed8',
    accentSolid: '#1d4ed8',
    accentSoft: '#e8effe',
    danger: '#b42318',
    ok: '#1f7a47',
  },
  dark: {
    bg: '#101418',
    raised: '#171c22',
    hover: '#20262f',
    text: '#e8ecf1',
    faint: '#8b96a4',
    border: '#2a323d',
    accent: '#6ea0ff',
    accentSolid: '#2b63e0',
    accentSoft: '#1b2d52',
    danger: '#ff7b72',
    ok: '#4cc38a',
  },
} as const;

export const bodyFontStack =
  "'Segoe UI Variable Text', 'Segoe UI', system-ui, -apple-system, Roboto, sans-serif";

export function antdTheme(resolved: ResolvedTheme): ThemeConfig {
  const colors = palette[resolved];
  return {
    algorithm: resolved === 'dark' ? theme.darkAlgorithm : theme.defaultAlgorithm,
    token: {
      colorPrimary: colors.accentSolid,
      colorLink: colors.accent,
      colorError: colors.danger,
      colorSuccess: colors.ok,
      colorBgBase: colors.bg,
      colorBgContainer: colors.raised,
      colorBgElevated: colors.raised,
      colorTextBase: colors.text,
      colorBorder: colors.border,
      colorBorderSecondary: colors.border,
      // Ant Design's default placeholder is far below readable contrast on these grounds.
      colorTextPlaceholder: colors.faint,
      fontFamily: bodyFontStack,
      fontSize: 15,
      borderRadius: 6,
      // Phone first: tap targets of at least 44 px (SPEC.md §11).
      controlHeight: 44,
      controlHeightLG: 48,
      boxShadow: 'none',
      boxShadowSecondary: 'none',
    },
    components: {
      Button: { primaryShadow: 'none', defaultShadow: 'none', dangerShadow: 'none' },
      // Segment items are the control height minus the track padding.
      // The chosen segment: its own fill plus the accent text, readable in both themes.
      Segmented: {
        controlHeight: 48,
        trackBg: colors.hover,
        itemSelectedBg: colors.accentSoft,
        itemSelectedColor: colors.accent,
      },
    },
  };
}
