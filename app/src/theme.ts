import type { Story } from './feed';

export const color = {
  bg: '#F2EFE8',
  surface: '#FFFFFF',
  ink: '#16131F',
  muted: '#625E6B',
  white: '#FFFFFF',
  onColor: '#ECEAFF',
  shade: 'rgba(0,0,0,0.28)',
  tag: '#FFD84D',
  tagInk: '#241A00',
  coral: '#FF7A59',
  skeleton: '#E3DFD5',
};

// One card colour per topic, each dark enough for white text.
const topicColors: Record<string, string> = {
  'model-release': '#4B3FD6',
  ai: '#00705F',
  startups: '#B83A0B',
  gadgets: '#B0175C',
};
export const colorFor = (story: Story) => topicColors[story.topics[0]] ?? '#1D4ED8';

export const font = {
  medium: 'PlusJakartaSans_500Medium',
  bold: 'PlusJakartaSans_700Bold',
  heavy: 'PlusJakartaSans_800ExtraBold',
};

export const type = {
  brand: { fontFamily: font.heavy, fontSize: 24, lineHeight: 30, letterSpacing: -0.6, color: color.ink },
  headline: { fontFamily: font.heavy, fontSize: 27, lineHeight: 32, letterSpacing: -0.7, color: color.ink },
  title: { fontFamily: font.bold, fontSize: 15, lineHeight: 21, color: color.ink },
  body: { fontFamily: font.medium, fontSize: 15, lineHeight: 23, color: color.muted },
  small: { fontFamily: font.medium, fontSize: 13, lineHeight: 19, color: color.muted },
  label: { fontFamily: font.bold, fontSize: 14, lineHeight: 20, color: color.ink },
} as const;
