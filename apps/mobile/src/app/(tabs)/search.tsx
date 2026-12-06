import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { StoryCard } from '../../components/StoryCard';
import { Chip, EmptyState, Heading, Icon, IconButton, Page, s } from '../../components/ui';
import { searchSeries } from '../../lib/catalogue';
import type { Genre } from '../../types/content';
import { colors } from '../../theme';

export default function SearchScreen() {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState<Genre | 'All'>('All');
  const results = searchSeries(query, genre);
  return <Page><Heading eyebrow="FIND YOUR NEXT ESCAPE">Explore stories</Heading>
    <View style={e.search}><Icon name="search" color={colors.muted} size={19} /><TextInput accessibilityLabel="Search stories" placeholder="A title, a feeling, a little mystery…" placeholderTextColor={colors.muted} value={query} onChangeText={setQuery} autoCorrect={false} returnKeyType="search" style={e.input} />{query.length > 0 && <IconButton icon="close" label="Clear search" onPress={() => setQuery('')} />}</View>
    <View style={s.wrap}>{(['All', 'Mystery', 'Romance', 'Thriller'] as const).map((item) => <Chip key={item} label={item} selected={genre === item} onPress={() => setGenre(item)} />)}</View>
    {results.length ? <View style={e.grid}>{results.map((series) => <View key={series.id} style={e.gridItem}><StoryCard series={series} /></View>)}</View> : <EmptyState icon="search-outline" title="A different kind of mystery" description="We couldn’t find that story. Try another title or explore a different genre." action={{ label: 'Show all stories', onPress: () => { setQuery(''); setGenre('All'); } }} />}
  </Page>;
}
const e = StyleSheet.create({
  search: { flexDirection: 'row', gap: 10, alignItems: 'center', backgroundColor: colors.surface, borderRadius: 15, borderWidth: 1, borderColor: colors.border, paddingLeft: 15, paddingRight: 6, minHeight: 57 }, input: { flex: 1, color: colors.text, minWidth: 0, paddingVertical: 17, fontSize: 13 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 16 }, gridItem: { flexBasis: 145, flexGrow: 1, maxWidth: 290 },
});
