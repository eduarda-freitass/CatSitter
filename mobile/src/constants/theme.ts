
import '@/global.css';

import { Platform } from 'react-native';

export const Colors = {
  light: {
    text: '#310B52',
    background: '#FCF9FF',
    backgroundElement: '#F1E8FF',
    backgroundSelected: '#E5D5FA',
    textSecondary: '#806B91',
    primary: '#673AB7',
    secondary: '#EC75AC',
    border: '#E8DDF2',
    white: '#FFFFFF',
    error: '#D94B65',
    success: '#3A986B',
  },
  dark: {
    text: '#FCF9FF',
    background: '#21132D',
    backgroundElement: '#352343',
    backgroundSelected: '#49305D',
    textSecondary: '#C5B3D4',
    primary: '#B18AE8',
    secondary: '#F18FBD',
    border: '#49305D',
    white: '#FFFFFF',
    error: '#FF8296',
    success: '#70D6A3',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    sans: 'system-ui',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const BottomTabInset = Platform.select({
  ios: 50,
  android: 80,
}) ?? 0;

export const MaxContentWidth = 800;
