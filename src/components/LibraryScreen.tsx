import React from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity } from 'react-native';
import { Music, Play, MoreVertical } from 'lucide-react-native';
import { useTheme } from '../contexts/ThemeContext';

const LibraryScreen: React.FC = () => {
  const { colors, mode } = useTheme();

  const MOCK_TRACKS = [
    { id: '1', title: 'Neon Necrosis', artist: 'Broklin Garpeter', duration: '3:45' },
    { id: '2', title: 'Cyber-Glitch Protocol', artist: 'Jonah Cyperfield', duration: '4:20' },
    { id: '3', title: 'Synth Soul', artist: 'RaQuel Synths', duration: '5:12' },
    // O sistema lerá arquivos locais/remotos futuramente
  ];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.header, { color: colors.primary, fontFamily: colors.fontHeading }]}>BIBLIOTECA_RQS</Text>
      
      <FlatList
        data={MOCK_TRACKS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity style={[styles.trackItem, { borderBottomColor: colors.border }]}>
            <View style={[styles.artPlaceholder, { backgroundColor: colors.buttonBg, borderColor: colors.primary }]}>
              <Music size={20} color={colors.primary} />
            </View>
            <View style={styles.trackDetails}>
              <Text style={[styles.trackTitle, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.trackArtist, { color: colors.subText }]}>{item.artist}</Text>
            </View>
            <Text style={[styles.duration, { color: colors.subText }]}>{item.duration}</Text>
            <MoreVertical size={20} color={colors.subText} />
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  header: { fontSize: 24, marginBottom: 30, letterSpacing: 4 },
  trackItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 0.5 },
  artPlaceholder: { width: 50, height: 50, borderRadius: 4, borderWidth: 1, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  trackDetails: { flex: 1 },
  trackTitle: { fontSize: 16, fontWeight: 'bold' },
  trackArtist: { fontSize: 12, marginTop: 2 },
  duration: { fontSize: 12, marginRight: 15 }
});

export default LibraryScreen;