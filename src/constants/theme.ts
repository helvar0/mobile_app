/**
 * EasyMarket palette, taken from front_pwa/src/assets/css/Colors.scss (master)
 * with oklch values converted to hex, so web and mobile share one brand.
 * The app is light-mode only (app.json `userInterfaceStyle: "light"`).
 */

export const Palette = {
  green900: '#0D542B',
  green800: '#016630',
  green700: '#008236',
  green600: '#00A63E',
  green500: '#00C950',
  green400: '#05DF72',
  lime500: '#88C057',
  orange900: '#7E2A0C',
  orange800: '#9F2D00',
  orange500: '#FF6900',
  orange400: '#FF9F43',
  stone50: '#F9F7F2',
  neutral800: '#262626',
  neutral500: '#737373',
  neutral300: '#D4D4D4',
  red700: '#C10007',
  red600: '#E7000B',
  red50: '#FFF5F5',
  white: '#FFFFFF',
} as const;

export const Colors = {
  text: Palette.neutral800,
  textSecondary: Palette.neutral500,
  background: Palette.stone50,
  backgroundElement: Palette.white,
  border: Palette.neutral300,
  primary: Palette.green700,
  primaryPressed: Palette.green900,
  onPrimary: Palette.white,
  accent: Palette.orange400,
  link: Palette.green700,
  danger: Palette.red600,
  dangerBackground: Palette.red50,
} as const;

export type ThemeColors = typeof Colors;

/** Kept as a hook so screens don't change if a dark theme is added later. */
export function useThemeColors(): ThemeColors {
  return Colors;
}

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  field: 12,
  button: 14,
} as const;

export const MaxContentWidth = 480;
