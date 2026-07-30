/**
 * EthioXplore — Design Tokens
 * Source: tokens.css + index.html component library
 * Import everywhere you need colors, fonts, spacing.
 */

export const Colors = {
  // ── Brand ──
  forest:      '#0B3D2E',
  forestDark:  '#082e20',
  forestMid:   '#1a5c42',
  forestLight: '#e6f7f0',
  teal:        '#1FA78A',
  tealLight:   '#e0f5f0',
  gold:        '#D4A017',
  goldLight:   '#fef7e0',
  cream:       '#F5EFE6',   // light mode page background
  charcoal:    '#0D1117',

  // ── Text ──
  textPrimary:   '#0D1117',
  textSecondary: '#444444',
  textMuted:     '#888888',
  textHint:      '#aaaaaa',

  // ── Surfaces ──
  surface:  '#ffffff',
  pageBg:   '#f8f4ef',
  border:   '#ede8e0',

  // ── Status ──
  danger:   '#e74c3c',
  dangerBg: '#feecec',
  success:  '#1FA78A',
  warning:  '#D4A017',

  // ── Dark mode specific ──
  darkBg:         '#0B3D2E',   // deep forest green page bg
  darkCard:        'rgba(255,255,255,0.08)',
  darkInput:       'rgba(255,255,255,0.10)',
  darkInputBorder: 'rgba(255,255,255,0.12)',
  darkText:        '#ffffff',
  darkSubText:     'rgba(255,255,255,0.7)',
  darkPlaceholder: 'rgba(255,255,255,0.45)',
  darkBtnGreen:    '#2ECC71',   // bright green button in dark mode

  // ── Social buttons ──
  socialLight: '#ffffff',
  socialDark:  'rgba(255,255,255,0.12)',
};

export const Radius = {
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  xxl:  28,
  pill: 50,   // fully rounded buttons
};

export const Fonts = {
  // Install: npx expo install @expo-google-fonts/playfair-display @expo-google-fonts/dm-sans
  display:     'PlayfairDisplay_700Bold',
  displayItal: 'PlayfairDisplay_600SemiBold_Italic',
  body:        'DMSans_400Regular',
  bodyMedium:  'DMSans_500Medium',
  bodySemiBold:'DMSans_600SemiBold',
};

export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.10,
    shadowRadius: 20,
    elevation: 5,
  },
};