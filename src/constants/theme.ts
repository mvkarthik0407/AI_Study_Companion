export interface ThemePalette {
  background: string;
  surface: string;
  surfaceElevated: string;
  surfaceHighlight: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primarySoft: string;
  accent: string;
  accentSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  danger: string;
  dangerSoft: string;
  border: string;
  tabBar: string;
  isDark: boolean;
}

export const DarkTheme: ThemePalette = {
  background: '#090D16',
  surface: '#111827',
  surfaceElevated: '#1A2333',
  surfaceHighlight: '#243044',
  text: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#64748B',
  primary: '#6366F1',
  primarySoft: 'rgba(99, 102, 241, 0.16)',
  accent: '#22D3EE',
  accentSoft: 'rgba(34, 211, 238, 0.15)',
  success: '#10B981',
  successSoft: 'rgba(16, 185, 129, 0.15)',
  warning: '#F59E0B',
  warningSoft: 'rgba(245, 158, 11, 0.15)',
  danger: '#EF4444',
  dangerSoft: 'rgba(239, 68, 68, 0.15)',
  border: 'rgba(148, 163, 184, 0.14)',
  tabBar: '#0F1522',
  isDark: true,
};

export const LightTheme: ThemePalette = {
  background: '#F4F7FB',
  surface: '#FFFFFF',
  surfaceElevated: '#F8FAFC',
  surfaceHighlight: '#EEF2FF',
  text: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  primary: '#4F46E5',
  primarySoft: 'rgba(79, 70, 229, 0.10)',
  accent: '#0891B2',
  accentSoft: 'rgba(8, 145, 178, 0.10)',
  success: '#059669',
  successSoft: 'rgba(5, 150, 105, 0.12)',
  warning: '#D97706',
  warningSoft: 'rgba(217, 119, 6, 0.12)',
  danger: '#DC2626',
  dangerSoft: 'rgba(220, 38, 38, 0.12)',
  border: 'rgba(15, 23, 42, 0.08)',
  tabBar: '#FFFFFF',
  isDark: false,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
};

export const Radius = {
  sm: 10,
  md: 16,
  lg: 22,
  full: 999,
};
