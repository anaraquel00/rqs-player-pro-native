import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions, ImageBackground, SafeAreaView } from 'react-native';
import Slider from '@react-native-community/slider';
import { Play, Pause, SkipBack, SkipForward, Menu } from 'lucide-react-native';
import { useTheme } from '../contexts/ThemeContext';
import Visualizer from './Visualizer';

const { width } = Dimensions.get('window');

const PlayerScreen = ({ navigation, track, isPlaying, onTogglePlay, onNext, onPrev }: any) => {
  const { mode, colors, toggleTheme } = useTheme();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <ImageBackground source={{ uri: colors.backgroundImage }} style={StyleSheet.absoluteFill} imageStyle={{ opacity: 0.4 }} blurRadius={mode === 'BROKLIN' ? 2 : 5}>
        <View style={[StyleSheet.absoluteFill, { backgroundColor: mode === 'BROKLIN' ? 'rgba(0,0,0,0.4)' : 'rgba(26,5,0,0.6)' }]} />

        <TouchableOpacity onPress={() => navigation.openDrawer()} style={styles.menuButton}>
          <Menu size={28} color={colors.primary} />
        </TouchableOpacity>

        <View style={styles.toggleContainer}>
          <TouchableOpacity onPress={toggleTheme} style={[styles.segmentedControl, { borderColor: colors.border }]}>
            <View style={[styles.indicator, { left: mode === 'BROKLIN' ? 4 : (width * 0.6) / 2, backgroundColor: colors.primary }]} />
            <Text style={[styles.toggleText, { color: mode === 'BROKLIN' ? '#000' : colors.primary }]}>ORDER</Text>
            <Text style={[styles.toggleText, { color: mode === 'JONAH' ? '#fff' : colors.primary }]}>CHAOS</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.albumArtContainer}>
           <Image source={{ uri: colors.albumArt }} style={[styles.albumArt, { borderRadius: mode === 'BROKLIN' ? 18 : 0, borderColor: colors.border, borderWidth: 1 }]} />
        </View>

        <View style={styles.trackInfo}>
          <Text style={[styles.trackTitle, { color: '#FFF', fontFamily: colors.fontHeading }]}>{track?.title || 'STANDBY'}</Text>
          <Text style={[styles.artistName, { color: colors.primary }]}>{track?.artist || 'READY FOR UPLOAD'}</Text>
        </View>

        <View style={styles.controlsSection}>
          <Visualizer isPlaying={isPlaying} />
          <Slider style={{width: '100%', height: 40}} minimumTrackTintColor={colors.primary} thumbTintColor={colors.primary} />
          
          <View style={styles.playbackButtons}>
            <TouchableOpacity onPress={onPrev}><SkipBack size={32} color={colors.accent} /></TouchableOpacity>
            <TouchableOpacity onPress={onTogglePlay} style={[styles.playButton, { borderColor: colors.primary }]}>
              {isPlaying ? <Pause size={40} color={colors.primary} /> : <Play size={40} color={colors.primary} />}
            </TouchableOpacity>
            <TouchableOpacity onPress={onNext}><SkipForward size={32} color={colors.accent} /></TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  menuButton: { position: 'absolute', top: 50, left: 20, zIndex: 100, padding: 10 },
  toggleContainer: { alignItems: 'center', marginTop: 20 },
  segmentedControl: { width: width * 0.6, height: 45, borderRadius: 25, borderWidth: 1, flexDirection: 'row', alignItems: 'center', padding: 4 },
  indicator: { position: 'absolute', width: '48%', height: '85%', borderRadius: 20 },
  toggleText: { flex: 1, textAlign: 'center', fontSize: 10, fontWeight: 'bold' },
  albumArtContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  albumArt: { width: 250, height: 250 },
  trackInfo: { alignItems: 'center', marginBottom: 30 },
  trackTitle: { fontSize: 24, textAlign: 'center' },
  artistName: { fontSize: 14, letterSpacing: 2 },
  controlsSection: { paddingHorizontal: 30, paddingBottom: 40 },
  playbackButtons: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', marginTop: 20 },
  playButton: { width: 80, height: 80, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderRadius: 40 }
});

export default PlayerScreen;