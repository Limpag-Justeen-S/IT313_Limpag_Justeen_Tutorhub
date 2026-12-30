
import { Platform, type ViewStyle } from 'react-native';

export const colors = {
  navy: '#101010',
  navyDeep: '#080808',
  navySoft: '#292929',
  primary: '#FF7900',
  accent: '#33200F',
  background: '#101010',
  surface: '#1C1C1C',
  border: '#333333',
  text: '#F5F5F5',
  textMuted: '#ffffff',
  textOnNavy: '#FFFFFF',
  textOnNavyMuted: '#D0D0D0',
  success: '#22C55E',
  successSoft: '#14291C',
  danger: '#EF4444',
  field: '#252525',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 18,
  xl: 26,
  xxl: 36,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

export const typography = {
  title: 26,
  heading: 19,
  body: 15,
  small: 13,
  tiny: 11,
} as const;

/** Platform specific card shadow. */
export const cardShadow: ViewStyle =
  Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors.navyDeep,
      shadowOpacity: 0.3,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 7 },
    },
    android: { elevation: 3 },
    default: {},
  }) ?? {};

/** Platform specific shadow for pressed / floating elements. */
export const raisedShadow: ViewStyle =
  Platform.select<ViewStyle>({
    ios: {
      shadowColor: colors.primary,
      shadowOpacity: 0.18,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 9 },
    },
    android: { elevation: 6 },
    default: {},
  }) ?? {};
