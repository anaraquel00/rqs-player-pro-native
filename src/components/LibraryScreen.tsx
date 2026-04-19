import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity } from 'react-native';
import { Music, Upload, MoreVertical, Menu } from 'lucide-react-native';
import * as DocumentPicker from 'expo-document-picker';
import { useTheme } from '../contexts/ThemeContext';

const LibraryScreen = ({ navigation, tracks, setTracks, onSelectTrack }: any) => {
  const { colors, mode } = useTheme();

  const injetarMusicaNativa = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({ type: 'audio/*', copyToCacheDirectory: true });
      if (!result.canceled && result.assets) {
        const file = result.assets[0];
        const nova = {
          id: Date.now().toString(),
          title: file.name.replace(/\.[^/.]+$/, ""),
          artist: 'Upload Local',
          uri: file.uri
        };
        setTracks([...tracks, nova]);
      }
    } catch (err) { console.error(err); }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.headerRow}>
        <TouchableOpacity onPress={() => navigation.openDrawer()}>
          <Menu size={28} color={colors.primary} />
        </TouchableOpacity>
        <Text style={[styles.header, { color: colors.primary, fontFamily: colors.fontHeading }]}>BIBLIOTECA_RQS</Text>
        <TouchableOpacity onPress={injetarMusicaNativa}>
          <Upload size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>
      
      <FlatList
        data={tracks}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <TouchableOpacity 
            style={[styles.trackItem, { borderBottomColor: colors.border }]}
            onPress={() => onSelectTrack(index)}
          >
            <View style={[styles.artPlaceholder, { backgroundColor: colors.buttonBg, borderColor: colors.primary }]}>
              <Music size={20} color={colors.primary} />
            </View>
            <View style={styles.trackDetails}>
              <Text style={[styles.trackTitle, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.trackArtist, { color: colors.subText }]}>{item.artist}</Text>
            </View>
            <MoreVertical size={20} color={colors.subText} />
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 30 },
  header: { fontSize: 20, letterSpacing: 4 },
  trackItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 0.5 },
  artPlaceholder: { width: 50, height: 50, borderRadius: 4, borderWidth: 1, justifyContent: 'center', alignItems: 'center', marginRight: 15 },
  trackDetails: { flex: 1 },
  trackTitle: { fontSize: 16, fontWeight: 'bold' },
  trackArtist: { fontSize: 12, marginTop: 2 }
});

export default LibraryScreen;