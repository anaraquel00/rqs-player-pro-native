import React, { useState, useRef, useEffect } from 'react';
import { 
  View, Text, Image, TouchableOpacity, StyleSheet, 
  Dimensions, ImageBackground, SafeAreaView 
} from 'react-native';
import Slider from '@react-native-community/slider';
import { 
  Play, Pause, SkipBack, SkipForward, 
  ListMusic, SlidersHorizontal, Settings, 
  Disc 
} from 'lucide-react-native';
import { useTheme } from '../contexts/ThemeContext';
import Visualizer from './Visualizer';

const { width } = Dimensions.get('window');

const PlayerScreen: React.FC = () => {
  const { mode, colors, toggleTheme } = useTheme();
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(65);
  const DURATION = 215;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Camada de Background com Efeito Lore */}
      <ImageBackground 
        source={{ uri: colors.backgroundImage }}
        style={StyleSheet.absoluteFill}
        imageStyle={{ 
          opacity: 0.4,
          transform: [{ scale: 1.1 }],
        }}
        blurRadius={mode === 'BROKLIN' ? 2 : 5}
      >
        <View style={[StyleSheet.absoluteFill, { 
          backgroundColor: mode === 'BROKLIN' ? 'rgba(0,0,0,0.4)' : 'rgba(26,5,0,0.6)' 
        }]} />

        {/* Toggle de Modo (ORDER vs CHAOS) */}
        <View style={styles.toggleContainer}>
          <TouchableOpacity 
            onPress={toggleTheme}
            style={[styles.segmentedControl, { 
              backgroundColor: mode === 'BROKLIN' ? 'rgba(0,240,255,0.1)' : 'rgba(255,69,0,0.1)',
              borderColor: colors.border
            }]}
          >
            <View style={[styles.indicator, { 
              left: mode === 'BROKLIN' ? 4 : (width * 0.6) / 2,
              backgroundColor: colors.primary,
              shadowColor: colors.glow
            }]} />
            <Text style={[styles.toggleText, { color: mode === 'BROKLIN' ? '#000' : colors.primary, opacity: mode === 'BROKLIN' ? 1 : 0.4 }]}>ORDER</Text>
            <Text style={[styles.toggleText, { color: mode === 'JONAH' ? '#fff' : colors.primary, opacity: mode === 'JONAH' ? 1 : 0.4 }]}>CHAOS</Text>
          </TouchableOpacity>
        </View>

        {/* Capa do Álbum */}
        <View style={styles.albumArtContainer}>
          <View style={[styles.artFrame, { 
            borderColor: colors.border,
            borderRadius: mode === 'BROKLIN' ? 20 : 0,
            shadowColor: colors.glow,
            elevation: mode === 'BROKLIN' ? 10 : 0
          }]}>
            <Image source={{ uri: colors.albumArt }} style={[styles.albumArt, { borderRadius: mode === 'BROKLIN' ? 18 : 0 }]} />
          </View>
        </View>

        {/* Info da Faixa */}
        <View style={styles.trackInfo}>
          <Text style={[styles.trackTitle, { color: '#FFF', fontFamily: colors.fontHeading }]}>Neon Necrosis</Text>
          <Text style={[styles.artistName, { color: colors.primary, fontFamily: colors.fontBody }]}>{colors.artistName}</Text>
        </View>

        {/* Visualizer & Controls */}
        <View style={styles.controlsSection}>
          <Visualizer isPlaying={isPlaying} />
          
          <Slider
            style={{width: '100%', height: 40}}
            minimumValue={0}
            maximumValue={DURATION}
            value={progress}
            minimumTrackTintColor={colors.primary}
            maximumTrackTintColor="rgba(255,255,255,0.2)"
            thumbTintColor={colors.primary}
          />
          
          <View style={styles.timeRow}>
            <Text style={styles.timeText}>{formatTime(progress)}</Text>
            <Text style={styles.timeText}>{formatTime(DURATION)}</Text>
          </View>

          <View style={styles.playbackButtons}>
            <TouchableOpacity><SkipBack size={32} color={colors.accent} /></TouchableOpacity>
            
            <TouchableOpacity 
              onPress={() => setIsPlaying(!isPlaying)}
              style={[styles.playButton, { 
                backgroundColor: colors.buttonBg, 
                borderColor: colors.primary,
                borderRadius: mode === 'BROKLIN' ? 50 : 8
              }]}
            >
              {isPlaying ? <Pause size={40} color={colors.primary} /> : <Play size={40} color={colors.primary} />}
            </TouchableOpacity>

            <TouchableOpacity><SkipForward size={32} color={colors.accent} /></TouchableOpacity>
          </View>
        </View>
      </ImageBackground>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  toggleContainer: { alignItems: 'center', marginTop: 20 },
  segmentedControl: { width: width * 0.6, height: 45, borderRadius: 25, borderWidth: 1, flexDirection: 'row', alignItems: 'center', padding: 4 },
  indicator: { position: 'absolute', width: '48%', height: '85%', borderRadius: 20, shadowOpacity: 0.8, shadowRadius: 5 },
  toggleText: { flex: 1, textAlign: 'center', fontSize: 10, fontWeight: 'bold' },
  albumArtContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  artFrame: { width: '100%', aspectRatio: 1, borderWidth: 1, overflow: 'hidden' },
  albumArt: { width: '100%', height: '100%' },
  trackInfo: { alignItems: 'center', marginBottom: 30 },
  trackTitle: { fontSize: 28, textAlign: 'center' },
  artistName: { fontSize: 14, letterSpacing: 2, marginTop: 5 },
  controlsSection: { paddingHorizontal: 30, paddingBottom: 40 },
  timeRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: -10 },
  timeText: { color: 'rgba(255,255,255,0.5)', fontSize: 10 },
  playbackButtons: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', marginTop: 20 },
  playButton: { width: 80, height: 80, justifyContent: 'center', alignItems: 'center', borderWidth: 1 }
});

export default PlayerScreen;