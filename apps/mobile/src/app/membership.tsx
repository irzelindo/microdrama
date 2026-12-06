import { router } from 'expo-router';
import { Text, View } from 'react-native';
import { BackButton, Button, Heading, Icon, Page, s } from '../components/ui';
import { colors } from '../theme';

export default function MembershipScreen() {
  return <Page><BackButton /><View style={{ alignSelf: 'flex-start', padding: 18, borderRadius: 20, backgroundColor: colors.accentDark }}><Icon name="sparkles" size={32} color={colors.accent} /></View><Heading eyebrow="THE NEXT CHAPTER">A world of stories.{`\n`}One membership.</Heading><Text style={s.body}>We’re building a collection of original illustrated fiction, with new chapters worth coming back for.</Text>
    <View style={s.panel}>{['The full collection of released stories', 'New chapters as they arrive', 'English captions and original voice performances'].map((item) => <View style={s.row} key={item}><Icon name="checkmark-circle-outline" color={colors.lime} /><Text style={[s.body, { flex: 1, color: colors.text }]}>{item}</Text></View>)}</View>
    <View style={s.panel}><Text style={s.eyebrow}>PLANNED MONTHLY MEMBERSHIP</Text><Text style={s.title}>US$4.99<Text style={{ fontSize: 15, color: colors.muted }}> / month</Text></Text><Text style={s.body}>An early pricing proposal. Final pricing and availability will be confirmed at launch.</Text><View style={{ height: 1, backgroundColor: colors.border }} /><Text style={[s.body, { color: colors.lime }]}>Memberships are not available yet.</Text><Text style={s.small}>There is no checkout or charge in this preview. Explore the free opening chapters while the collection is in production.</Text></View>
    <Button label="Explore the free chapters" icon="play" onPress={() => router.replace('/series/tomorrow-has-my-voice')} />
  </Page>;
}
