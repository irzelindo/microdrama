import { router } from 'expo-router';
import { useState } from 'react';
import { Modal, StyleSheet, Text, View } from 'react-native';
import { Button, Heading, Icon, Page, s } from '../../components/ui';
import { useLibrary } from '../../lib/library';
import { colors } from '../../theme';

export default function ProfileScreen() {
  const { state, clearHistory } = useLibrary();
  const [confirm, setConfirm] = useState(false);
  const completed = Object.values(state.progress).filter((item) => item.completed).length;
  return <Page><Heading eyebrow="YOUR LITTLE ESCAPE">Your space</Heading>
    <View style={s.panel}><View style={s.row}><View style={p.avatar}><Icon name="person-outline" color={colors.accent} size={29} /></View><View style={{ gap: 5 }}><Text style={s.sectionTitle}>Welcome, story lover.</Text><Text style={s.small}>Exploring as a guest</Text></View></View><Text style={s.body}>The first chapters are yours to explore. No account needed.</Text></View>
    <View style={s.row}><View style={[s.panel, { flex: 1 }]}><Text style={p.stat}>{state.savedIds.length}</Text><Text style={s.small}>saved stories</Text></View><View style={[s.panel, { flex: 1 }]}><Text style={p.stat}>{completed}</Text><Text style={s.small}>chapters finished</Text></View></View>
    <View style={s.panel}><Text style={s.eyebrow}>A NEW CHAPTER IS COMING</Text><Text style={s.sectionTitle}>More stories. More escapes.</Text><Text style={s.body}>Get to know our plans for the full collection.</Text><Button tone="secondary" label="About membership" icon="sparkles-outline" onPress={() => router.push('/membership')} /></View>
    <View style={s.panel}><Text style={s.sectionTitle}>On this device</Text><Text style={s.body}>Bookmarks and watch history stay on this device. This preview does not create an account or send viewing activity to a server.</Text><Button tone="ghost" label="Clear watch history" icon="trash-outline" disabled={Object.keys(state.progress).length === 0} onPress={() => setConfirm(true)} /></View>
    <Text style={s.small}>Microdrama · Early access 0.1{`\n`}Original fiction in English. Storyboard previews and optional device narration.</Text>
    <Modal visible={confirm} transparent animationType="fade" onRequestClose={() => setConfirm(false)}><View style={p.overlay}><View style={[s.panel, { maxWidth: 390, width: '100%' }]}><Text style={s.sectionTitle}>Clear watch history?</Text><Text style={s.body}>Your playback progress will be removed from this device. Your saved stories will stay.</Text><Button label="Keep my history" onPress={() => setConfirm(false)} /><Button tone="secondary" label="Clear history" onPress={() => { clearHistory(); setConfirm(false); }} /></View></View></Modal>
  </Page>;
}
const p = StyleSheet.create({ avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: colors.accentDark, alignItems: 'center', justifyContent: 'center' }, stat: { fontSize: 32, fontWeight: '700', color: colors.text }, overlay: { flex: 1, backgroundColor: '#000000AA', alignItems: 'center', justifyContent: 'center', padding: 24 } });
