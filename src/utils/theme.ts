import { ThemeMode, ThemeColors } from '../types';

// MODE A: BROKLIN (ORDER)
// Aesthetic: Server room, Data, Cyan, Glassmorphism
export const BROKLIN_THEME: ThemeColors = {
  primary: '#00F0FF',
  background: '#050a10',
  backgroundImage: 'public/assets/dark_cyberpunk.jpg', // Server room
  accent: '#FFFFFF',
  text: '#00F0FF',
  subText: '#94a3b8',
  border: 'rgba(0, 240, 255, 0.3)',
  glow: '0 0 20px rgba(0, 240, 255, 0.4)',
  buttonBg: 'rgba(0, 240, 255, 0.1)',
  barColor: '#00F0FF',
  fontHeading: '"Rajdhani", sans-serif',
  fontBody: '"Chakra Petch", sans-serif',
  albumArt: 'public/assets/ep_digital-ghost.png', // Cyber skull vibe
  artistName: 'Broklin Garpeter',
  artistTagline: 'CTO, Tech Lead',
};

// MODE B: JONAH (CHAOS)
// Aesthetic: Rust, Fire, Gears, Industrial
export const JONAH_THEME: ThemeColors = {
  primary: '#FF4500',
  background: '#1a0500',
  backgroundImage: 'public/assets/apocalyptic_sludge_metal.jpg', // Fire/Rust texture
  accent: '#FFaa00',
  text: '#FF4500',
  subText: '#a16207',
  border: '#5c1c05',
  glow: '0 0 15px rgba(255, 69, 0, 0.6)',
  buttonBg: 'rgba(50, 10, 0, 0.6)',
  barColor: '#FF4500',
  fontHeading: '"Black Ops One", cursive',
  fontBody: '"Special Elite", cursive',
  albumArt: 'public/assets/industrial_archive.png', // Glitch/Grunge
  artistName: 'Jonah Cyperfield',
  artistTagline: 'Head of Sound Design',
};

export const getThemeColors = (mode: ThemeMode): ThemeColors => {
  return mode === 'BROKLIN' ? BROKLIN_THEME : JONAH_THEME;
};