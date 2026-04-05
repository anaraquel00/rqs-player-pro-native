export type ThemeMode = 'BROKLIN' | 'JONAH';

export interface ThemeColors {
  primary: string;
  background: string; // Hex fallback
  backgroundImage: string; // URL
  accent: string;
  text: string;
  subText: string;
  border: string;
  glow: string;
  buttonBg: string;
  barColor: string;
  fontHeading: string;
  fontBody: string;
  albumArt: string;
  artistTagline: string;
  artistName: string;
}

export interface ThemeContextType {
  mode: ThemeMode;
  colors: ThemeColors;
  toggleTheme: () => void;
}

export interface Track {
  title: string;
  artist: string;
  albumArtUrl: string;
  duration: number; // in seconds
}