export const color = {
  emerald: '#00412E',
  sage: '#96BF8A',
  alabaster: '#E8EAE5',
  white: '#FFFFFF',
  pine: '#2D5A47',
  skeleton: '#F2F3F0',
  skeletonAccent: '#DAE9D6',
};

export const font = {
  headline: 'Gelasio_700Bold',
  body: 'PTSans_400Regular',
  bold: 'PTSans_700Bold',
  mono: 'PTMono_400Regular',
};

export const type = {
  brand: { fontFamily: font.headline, fontSize: 22, lineHeight: 28, color: color.emerald },
  headline: { fontFamily: font.headline, fontSize: 26, lineHeight: 32, color: color.emerald },
  title: { fontFamily: font.bold, fontSize: 16, lineHeight: 22, color: color.emerald },
  body: { fontFamily: font.body, fontSize: 16, lineHeight: 24, color: color.pine },
  small: { fontFamily: font.body, fontSize: 14, lineHeight: 20, color: color.pine },
  label: { fontFamily: font.bold, fontSize: 14, lineHeight: 20, color: color.emerald },
  mono: { fontFamily: font.mono, fontSize: 12, lineHeight: 16, letterSpacing: 0.6, color: color.pine },
} as const;
