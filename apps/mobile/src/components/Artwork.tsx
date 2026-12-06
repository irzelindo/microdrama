import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';
import type { ArtworkVariant } from '../types/content';
import { Icon } from './ui';

/** Local procedural artwork keeps the pilot usable without external images or unlicensed media. */
export function Artwork({ variant, height = 270 }: { variant: ArtworkVariant; height?: number }) {
  const palette = variant === 'tomorrow' ? ['#3C365E', '#151923', '#14151B'] as const : variant === 'letters' ? ['#744D51', '#302030', '#1D1922'] as const : ['#2C5353', '#142F31', '#101D24'] as const;
  return <LinearGradient colors={palette} style={[a.canvas, { height }]} accessible={false}>
    <View style={[a.halo, variant === 'letters' && { backgroundColor: '#D9A58A' }, variant === 'floor' && { backgroundColor: '#82B5A2' }]} />
    <View style={a.grainLine} />
    {variant === 'tomorrow' ? <View style={a.door}><View style={a.doorInner}><View style={a.doorKnob} /></View><View style={a.light} /></View>
      : variant === 'letters' ? <View style={a.envelope}><Icon name="mail-outline" size={100} color="#E9C7B3" /></View>
      : <View style={a.floors}>{[0, 1, 2, 3, 4].map((floor) => <View key={floor} style={[a.floor, floor === 2 && { borderColor: '#9AC8AA', backgroundColor: '#376159' }]} />)}</View>}
    <LinearGradient colors={['transparent', '#0C0C10']} style={a.fade} />
  </LinearGradient>;
}
const a = StyleSheet.create({
  canvas: { width: '100%', overflow: 'hidden', alignItems: 'center', justifyContent: 'center', borderRadius: 18 },
  halo: { position: 'absolute', width: 230, height: 230, borderRadius: 120, top: -30, right: -20, backgroundColor: '#A28BC4', opacity: 0.16 },
  grainLine: { position: 'absolute', height: '170%', width: 1, backgroundColor: '#DFD6F3', opacity: 0.1, transform: [{ rotate: '32deg' }] },
  door: { width: 100, height: '75%', borderWidth: 2, borderColor: '#9486BD', transform: [{ perspective: 600 }, { rotateY: '-12deg' }], backgroundColor: '#181624', elevation: 10 },
  doorInner: { flex: 1, margin: 8, borderWidth: 1, borderColor: '#514663', justifyContent: 'center', alignItems: 'flex-end', padding: 8 },
  doorKnob: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#C8B3D7' },
  light: { position: 'absolute', right: -8, top: 0, height: '100%', width: 6, backgroundColor: '#E9C7AC', opacity: 0.7 },
  envelope: { padding: 18, borderWidth: 1, borderColor: '#BA8C80', transform: [{ rotate: '-13deg' }], backgroundColor: '#68464B' },
  floors: { width: 116, gap: 8, transform: [{ rotate: '-9deg' }] }, floor: { height: 28, borderWidth: 1, borderColor: '#477A75', backgroundColor: '#1D3C3D' },
  fade: { position: 'absolute', bottom: 0, height: '50%', width: '100%' },
});
