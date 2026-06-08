import { createTheme } from '@mui/material/styles';

const FONT = "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Noto Sans', Helvetica, Arial, sans-serif, 'Apple Color Emoji', 'Segoe UI Emoji'";

const typography = {
  fontFamily: FONT,
  h1: { fontWeight: 600, fontSize: '2rem', letterSpacing: '-0.02em', lineHeight: 1.25 },
  h2: { fontWeight: 600, fontSize: '1.5rem', letterSpacing: '-0.01em', lineHeight: 1.25 },
  h3: { fontWeight: 600, fontSize: '1.25rem', lineHeight: 1.25 },
  h4: { fontWeight: 600, fontSize: '1rem', lineHeight: 1.25 },
  h5: { fontWeight: 600, fontSize: '0.875rem', lineHeight: 1.25 },
  h6: { fontWeight: 600, fontSize: '0.75rem', lineHeight: 1.25 },
  subtitle1: { fontWeight: 400, fontSize: '0.875rem', lineHeight: 1.5 },
  subtitle2: { fontWeight: 600, fontSize: '0.75rem', lineHeight: 1.5 },
  body1: { fontSize: '0.875rem', fontWeight: 400, lineHeight: 1.5 },
  body2: { fontSize: '0.75rem', fontWeight: 400, lineHeight: 1.5 },
  button: { fontWeight: 500, fontSize: '0.875rem', textTransform: 'none', lineHeight: '20px' },
  caption: { fontSize: '0.75rem', fontWeight: 400, lineHeight: 1.5 },
  overline: { fontWeight: 600, letterSpacing: '0.04em', fontSize: '0.75rem', textTransform: 'uppercase', lineHeight: 1.5 },
};

const sharedComponents = {
  MuiButton: {
    styleOverrides: {
      root: {
        textTransform: 'none',
        borderRadius: 6,
        fontWeight: 500,
        fontSize: '0.875rem',
        padding: '5px 16px',
        lineHeight: '20px',
      },
    },
  },
  MuiChip: {
    styleOverrides: {
      root: { borderRadius: 6, fontWeight: 500 },
    },
  },
  MuiListItemButton: {
    styleOverrides: {
      root: { borderRadius: 6, margin: '1px 4px' },
    },
  },
  MuiPaper: {
    styleOverrides: {
      root: {
        backgroundImage: 'none',
        boxShadow: 'none',
      },
    },
  },
  MuiOutlinedInput: {
    styleOverrides: {
      root: { borderRadius: 6 },
    },
  },
  MuiTooltip: {
    styleOverrides: {
      tooltip: {
        fontSize: '0.75rem',
        borderRadius: 6,
      },
    },
  },
};

// ── GitHub Light Theme ──────────────────────────────────────────────
// Colors from GitHub Primer: https://primer.style/foundations/color

export const mdTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#0969da',
      light: '#54aeff',
      dark: '#0550ae',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#8250df',
      light: '#a371f7',
      dark: '#5a32a3',
      contrastText: '#ffffff',
    },
    background: {
      default: '#f6f8fa',
      paper: '#ffffff',
    },
    text: {
      primary: '#1F2328',
      secondary: '#656d76',
      disabled: '#8c959f',
    },
    divider: '#d0d7de',
    error: { main: '#cf222e', light: '#ff8182', dark: '#a40e26' },
    warning: { main: '#9a6700', light: '#e3b341', dark: '#694600' },
    success: { main: '#1a7f37', light: '#4ac26b', dark: '#0f5323' },
    info: { main: '#0969da' },
    action: {
      hover: '#f3f4f6',
      selected: '#e8f0fe',
      focus: '#d0d7de',
    },
  },
  typography,
  shape: { borderRadius: 6 },
  components: {
    ...sharedComponents,
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          border: '1px solid #d0d7de',
          boxShadow: 'none',
        },
      },
    },
  },
});

// ── GitHub Dark Theme ───────────────────────────────────────────────
// Colors from GitHub Primer dark colorblind / dark default

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#58a6ff',
      light: '#79c0ff',
      dark: '#388bfd',
      contrastText: '#0d1117',
    },
    secondary: {
      main: '#bc8cff',
      light: '#d2a8ff',
      dark: '#8957e5',
      contrastText: '#0d1117',
    },
    background: {
      default: '#0d1117',
      paper: '#161b22',
    },
    text: {
      primary: '#e6edf3',
      secondary: '#8b949e',
      disabled: '#484f58',
    },
    divider: '#30363d',
    error: { main: '#f85149', light: '#ff7b72', dark: '#da3633' },
    warning: { main: '#d29922', light: '#e3b341', dark: '#9e6a03' },
    success: { main: '#3fb950', light: '#56d364', dark: '#238636' },
    info: { main: '#58a6ff' },
    action: {
      hover: '#1c2128',
      selected: '#1c3a5c',
      focus: '#30363d',
    },
  },
  typography,
  shape: { borderRadius: 6 },
  components: {
    ...sharedComponents,
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          border: '1px solid #30363d',
          boxShadow: 'none',
        },
      },
    },
  },
});
