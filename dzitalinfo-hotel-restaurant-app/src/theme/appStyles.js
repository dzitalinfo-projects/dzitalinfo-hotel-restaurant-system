import { StyleSheet } from 'react-native';
import { fonts, radii, spacing } from './theme';

export const appStyles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: spacing.md,
    gap: spacing.md,
  },

  // ---------- Typography ----------
  heading: {
    fontFamily: fonts.extraBold,
    fontSize: 28,
    letterSpacing: -0.5,
  },
  title: {
    fontFamily: fonts.extraBold,
    fontSize: 20,
    letterSpacing: -0.2,
  },
  sectionTitle: {
    fontFamily: fonts.semiBold,
    fontSize: 16,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  caption: {
    fontFamily: fonts.regular,
    fontSize: 12,
    letterSpacing: 0.2,
  },

  // ---------- Cards ----------
  // For dark mode, override inline: { shadowColor: theme.shadow }
  card: {
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    gap: spacing.sm,
    shadowColor: '#14284B',
    shadowOpacity: 0.08,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 3,
  },

  // ---------- Layout ----------
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm + 4,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },

  // ---------- Inputs ----------
  // Apply focus state inline: borderColor = theme.primary, borderWidth = 1.5
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderRadius: radii.sm + 2,
    paddingHorizontal: spacing.sm + 4,
    paddingVertical: spacing.sm + 2,
    fontFamily: fonts.regular,
    fontSize: 14,
  },

  // ---------- Buttons ----------
  primaryBtn: {
    minHeight: 48,
    paddingVertical: 11,
    paddingHorizontal: 20,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtn: {
    minHeight: 48,
    paddingVertical: 11,
    paddingHorizontal: 20,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outlineBtn: {
    minHeight: 48,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  smallActionBtn: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnText: {
    fontFamily: fonts.semiBold,
    fontSize: 14,
  },
  disabledBtn: {
    opacity: 0.45,
  },
  // Use inside <Pressable style={({ pressed }) => [..., pressed && appStyles.pressed]}>
  pressed: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },

  // ---------- Chips / badges ----------
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.pill,
    alignSelf: 'flex-start',
  },
  chipText: {
    fontFamily: fonts.semiBold,
    fontSize: 12,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.sm - 2,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontFamily: fonts.semiBold,
    fontSize: 11,
  },
});