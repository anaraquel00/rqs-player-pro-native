import { ThemeMode, ThemeColors } from '../types';

export const BROKLIN_THEME: ThemeColors = {
  primary: '#00F0FF',
  background: '#050a10',
  backgroundImage: 'https://images.unsplash.com/photo-1558494949-ef526b0042a0?q=80&w=2668',
  accent: '#FFFFFF',
  text: '#00F0FF',
  subText: '#94a3b8',
  border: 'rgba(0, 240, 255, 0.3)',
  glow: '#00F0FF66', // Hex com alpha para o Android
  buttonBg: 'rgba(0, 240, 255, 0.1)',
  barColor: '#00F0FF',
  fontHeading: 'Rajdhani-Bold', // Nome da fonte carregada
  fontBody: 'ChakraPetch-Regular',
  albumArt: 'https://images.unsplash.com/photo-1620641788427-b9652963b863?q=80&w=2574',
  artistName: 'Broklin Garpeter',
  artistTagline: 'CTO, Tech Lead',
};

export const JONAH_THEME: ThemeColors = {
  primary: '#FF4500',
  background: '#1a0500',
  backgroundImage: 'https://images.unsplash.com/photo-1563297123-5e929b93229b?q=80&w=2670',
  accent: '#FFaa00',
  text: '#FF4500',
  subText: '#a16207',
  border: '#5c1c05',
  glow: '#FF450099',
  buttonBg: 'rgba(50, 10, 0, 0.6)',
  barColor: '#FF4500',
  fontHeading: 'BlackOpsOne-Regular',
  fontBody: 'SpecialElite-Regular',
  albumArt: 'https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=2670',
  artistName: 'Jonah Cyperfield',
  artistTagline: 'Head of Sound Design',
};

export const getThemeColors = (mode: ThemeMode): ThemeColors => {
  return mode === 'BROKLIN' ? BROKLIN_THEME : JONAH_THEME;
};