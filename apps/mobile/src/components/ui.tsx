import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import type { ComponentProps, PropsWithChildren } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];
export function Icon({ name, size = 22, color = colors.text }: { name: IconName; size?: number; color?: ComponentProps<typeof Ionicons>['color'] }) {
  return <Ionicons name={name} size={size} color={color} />;
}
export function Page({ children }: PropsWithChildren) {
  const insets = useSafeAreaInsets();
  return <ScrollView style={s.page} contentContainerStyle={[s.pageContent, { paddingTop: insets.top + 16, paddingBottom: insets.bottom + 32 }]} keyboardShouldPersistTaps="handled">{children}</ScrollView>;
}
export function Button({ label, onPress, icon, tone = 'primary', disabled = false, style, accessibilityLabel }: {
  label: string; onPress?: () => void; icon?: IconName; tone?: 'primary' | 'secondary' | 'ghost'; disabled?: boolean;
  style?: StyleProp<ViewStyle>; accessibilityLabel?: string;
}) {
  const foreground = tone === 'primary' ? colors.background : colors.text;
  return <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel ?? label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [s.button, tone === 'primary' ? s.primary : tone === 'secondary' ? s.secondary : s.ghost, disabled && { opacity: 0.5 }, pressed && { opacity: 0.78 }, style]}>
    {icon && <Icon name={icon} size={19} color={foreground} />}<Text style={[s.buttonText, { color: foreground }]}>{label}</Text>
  </Pressable>;
}
export function IconButton({ icon, label, onPress, selected = false }: { icon: IconName; label: string; onPress: () => void; selected?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} onPress={onPress} style={({ pressed }) => [s.iconButton, pressed && { opacity: 0.65 }]}><Icon name={icon} color={selected ? colors.accent : colors.text} /></Pressable>;
}
export function Chip({ label, selected = false, onPress }: { label: string; selected?: boolean; onPress?: () => void }) {
  return <Pressable accessibilityRole={onPress ? 'button' : undefined} accessibilityState={{ selected }} onPress={onPress} style={[s.chip, selected && s.chipActive]}><Text style={[s.chipText, selected && { color: colors.background }]}>{label}</Text></Pressable>;
}
export function Heading({ children, eyebrow }: PropsWithChildren<{ eyebrow?: string }>) {
  return <View style={s.heading}>{eyebrow && <Text style={s.eyebrow}>{eyebrow}</Text>}<Text accessibilityRole="header" style={s.title}>{children}</Text></View>;
}
export function Section({ title, children }: PropsWithChildren<{ title: string }>) {
  return <View style={s.section}><Text accessibilityRole="header" style={s.sectionTitle}>{title}</Text>{children}</View>;
}
export function BackButton() {
  return <IconButton icon="arrow-back" label="Go back" onPress={() => router.canGoBack() ? router.back() : router.replace('/')} />;
}
export function EmptyState({ icon, title, description, action }: { icon: IconName; title: string; description: string; action?: { label: string; onPress: () => void } }) {
  return <View style={s.empty}><View style={s.emptyIcon}><Icon name={icon} color={colors.accent} size={30} /></View><Text style={s.emptyTitle}>{title}</Text><Text style={s.emptyDescription}>{description}</Text>{action && <Button label={action.label} onPress={action.onPress} tone="secondary" />}</View>;
}
export const s = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  pageContent: { paddingHorizontal: 22, gap: 24, width: '100%', maxWidth: 960, alignSelf: 'center' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  between: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  body: { fontSize: 15, lineHeight: 24, color: colors.muted },
  small: { fontSize: 12, lineHeight: 18, color: colors.muted },
  title: { fontSize: 34, fontWeight: '700', lineHeight: 40, letterSpacing: -1.3, color: colors.text },
  heading: { gap: 8 }, eyebrow: { fontSize: 11, fontWeight: '700', color: colors.accent, letterSpacing: 2 },
  section: { gap: 15 }, sectionTitle: { fontSize: 21, fontWeight: '600', letterSpacing: -0.5, color: colors.text },
  button: { minHeight: 50, paddingVertical: 14, paddingHorizontal: 20, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9 },
  buttonText: { fontSize: 14, fontWeight: '700' },
  primary: { backgroundColor: colors.accent }, secondary: { backgroundColor: colors.elevated, borderWidth: 1, borderColor: colors.border }, ghost: { backgroundColor: 'transparent' },
  iconButton: { width: 46, height: 46, borderRadius: 23, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.surface },
  chip: { paddingHorizontal: 17, paddingVertical: 10, borderRadius: 30, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.surface },
  chipActive: { backgroundColor: colors.lime, borderColor: colors.lime }, chipText: { fontSize: 12, fontWeight: '600', color: colors.muted },
  empty: { paddingVertical: 38, gap: 16, alignItems: 'center' }, emptyIcon: { width: 76, height: 76, borderRadius: 38, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.accentDark },
  emptyTitle: { fontSize: 22, fontWeight: '600', color: colors.text, textAlign: 'center' }, emptyDescription: { fontSize: 14, lineHeight: 23, color: colors.muted, maxWidth: 320, textAlign: 'center' },
  panel: { borderRadius: 20, padding: 22, gap: 14, backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border },
});
