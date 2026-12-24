export const color = {
  bg: '#F2EFE8',
  surface: '#FFFFFF',
  ink: '#16131F',
  muted: '#625E6B',
  white: '#FFFFFF',
  shade: 'rgba(0,0,0,0.28)',
  card: '#221D45',
  cardText: '#C4BFE0',
  cardSoft: 'rgba(255,255,255,0.13)',
  tag: '#FFD84D',
  tagInk: '#241A00',
  coral: '#FF7A59',
  skeleton: '#E3DFD5',
};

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
