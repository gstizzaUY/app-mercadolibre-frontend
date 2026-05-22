import { createTheme } from '@mui/material/styles';

const FONT = "'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

const typography = {
  fontFamily: FONT,
  h1: { fontWeight: 700, fontSize: '3.5rem' },
  h2: { fontWeight: 700, fontSize: '3rem' },
  h3: { fontWeight: 600, fontSize: '2.25rem' },
  h4: { fontWeight: 600, fontSize: '1.5rem' },
  h5: { fontWeight: 600, fontSize: '1.25rem' },
  h6: { fontWeight: 600, fontSize: '1.05rem' },
  subtitle1: { fontWeight: 500, fontSize: '0.95rem' },
  subtitle2: { fontWeight: 600, fontSize: '0.875rem' },
  body1: { fontSize: '0.875rem', fontWeight: 400 },
  body2: { fontSize: '0.8rem', fontWeight: 500 },
  button: { fontWeight: 500 },
  caption: { fontSize: '0.75rem' },
  overline: { fontWeight: 600, letterSpacing: '0.08em', fontSize: '0.7rem' },
};

const sharedComponents = {
  MuiButton: {
    styleOverrides: {
      root: {
        textTransform: 'none',
        borderRadius: 6,
        fontWeight: 500,
      },
    },
  },
  MuiChip: {
    styleOverrides: {
      root: { borderRadius: 6 },
    },
  },
  MuiCard: {
    styleOverrides: {
      root: { borderRadius: 10 },
    },
  },
  MuiListItemButton: {
    styleOverrides: {
      root: { borderRadius: 6, margin: '1px 4px' },
    },
  },
  MuiPaper: {
    styleOverrides: {
      root: { backgroundImage: 'none' },
    },
  },
};

export const mdTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0F172A',         // Slate-900 — negro legible para títulos y botones
      light: '#1E293B',        // Slate-800
      dark: '#020617',         // Slate-950
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#6E56CF',         // Supabase secondary purple
      contrastText: '#ffffff',
    },
    background: {
      default: '#F9FAFB',      // Supabase --background-dash-canvas light
      paper: '#FFFFFF',        // Supabase --background-surface-75 (pure white)
    },
    text: {
      primary: '#1A1A1A',      // Supabase --foreground-default light (~gray-1200)
      secondary: '#717171',    // Supabase --foreground-lighter light (0% 43.9%)
    },
    divider: '#DFDFDF',        // Supabase --border-default light (0% 87.5%)
    error: { main: '#E54D2E' },
    warning: { main: '#E07B16' },
    success: { main: '#3ECF8E' },
    info: { main: '#3B82F6' },
  },
  typography,
  shape: { borderRadius: 8 },
  components: sharedComponents,
});

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#3ECF8E',         // Supabase brand green
      light: '#63D9A2',
      dark: '#26A96D',
      contrastText: '#0A0A0A',
    },
    secondary: {
      main: '#6E56CF',         // Supabase secondary purple
      contrastText: '#ffffff',
    },
    background: {
      default: '#121212',      // Supabase --background-dash-canvas dark (0% 7.1%)
      paper: '#1F1F1F',        // Supabase --background-surface-100 dark (0% 12.2%)
    },
    text: {
      primary: '#FAFAFA',      // Supabase --foreground-default dark (0% 98%)
      secondary: '#B4B4B4',    // Supabase --foreground-light dark (0% 70.6%)
    },
    divider: '#2E2E2E',        // Supabase --border-default dark (0% 18%)
    error: { main: '#EF4444' },
    warning: { main: '#F59E0B' },
    success: { main: '#3ECF8E' },
    info: { main: '#60A5FA' },
  },
  typography,
  shape: { borderRadius: 8 },
  components: {
    ...sharedComponents,
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderColor: '#2E2E2E',  // Supabase --border-default dark
        },
      },
    },
  },
});
