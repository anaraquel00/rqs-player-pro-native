import 'react-native-gesture-handler';
import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { ThemeProvider } from './src/contexts/ThemeContext';
import { Audio } from 'expo-av';
import { StatusBar } from 'expo-status-bar';

import PlayerScreen from './src/components/PlayerScreen';
import LibraryScreen from './src/components/LibraryScreen';
import SidebarMenu from './src/components/SidebarMenu';
import EqualizerScreen from './src/components/EqualizerScreen';

const Drawer = createDrawerNavigator();

export default function App() {
  const [tracks, setTracks] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  // 🚀 O BYPASS DO SISTEMA OPERACIONAL (Background Audio)
  useEffect(() => {
    const blindarMotorDeAudio = async () => {
      try {
        await Audio.setAudioModeAsync({
          staysActiveInBackground: true, // 🛡️ IMPEDE O CELULAR DE MATAR O APP
          playsInSilentModeIOS: true,    // 🛡️ TOCA MESMO NO MUDO DO IPHONE
          shouldDuckAndroid: true,       // 🛡️ ABAIXA O VOLUME SE CHEGAR NOTIFICAÇÃO
          playThroughEarpieceAndroid: false,
        });
        console.log("[INFRAESTRUTURA] Permissão de Background ATIVADA!");
      } catch (e) {
        console.error("Erro ao blindar o motor:", e);
      }
    };
    blindarMotorDeAudio();
  }, []);

  // 🚀 MOTOR CENTRAL COM CONTINUIDADE GAPLESS (Passagem automática)
  const playTrack = async (index: number) => {
    if (index < 0 || index >= tracks.length) return;
    
    try {
      if (sound) await sound.unloadAsync(); // Limpa o tubo de escape
      
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: tracks[index].uri },
        { shouldPlay: true }
      );
      
      setSound(newSound);
      setCurrentIndex(index);
      setIsPlaying(true);

      // A CONTINUIDADE: Se a música acabar, ele engata a próxima sozinho!
      newSound.setOnPlaybackStatusUpdate((status: any) => {
        if (status.didJustFinish) {
          const proximaFaixa = (index + 1) % tracks.length;
          playTrack(proximaFaixa);
        }
      });
    } catch (e) { console.error("Falha na Injeção:", e); }
  };

  const togglePlay = async () => {
    if (!sound) return;
    if (isPlaying) await sound.pauseAsync();
    else await sound.playAsync();
    setIsPlaying(!isPlaying);
  };

  // 🚀 LÓGICA BLINDADA DE PULAR FAIXA
  const nextTrack = async () => {
    if (tracks.length === 0) return; // Se não tem música, ignora
    if (tracks.length === 1 && sound) {
      // Se só upou 1 música, pular pra frente apenas reinicia ela do zero
      await sound.setPositionAsync(0);
      return;
    }
    const nextIdx = (currentIndex + 1) % tracks.length;
    playTrack(nextIdx);
  };

  const prevTrack = async () => {
    if (tracks.length === 0) return;
    if (tracks.length === 1 && sound) {
      await sound.setPositionAsync(0);
      return;
    }
    const prevIdx = (currentIndex - 1 + tracks.length) % tracks.length;
    playTrack(prevIdx);
  };

  return (
    <ThemeProvider>
      <NavigationContainer>
        <StatusBar style="light" />
        <Drawer.Navigator 
          drawerContent={(props) => <SidebarMenu {...props} />}
          screenOptions={{ headerShown: false, drawerStyle: { width: '75%' } }}
        >
          {/* O PLAYER AGORA RECEBE AS FUNÇÕES DE PULO BLINDADAS */}
          <Drawer.Screen name="Player">
            {(props) => <PlayerScreen {...props} 
              track={tracks[currentIndex]} 
              isPlaying={isPlaying}
              onTogglePlay={togglePlay}
              onNext={nextTrack}
              onPrev={prevTrack}
            />}
          </Drawer.Screen>

          <Drawer.Screen name="Library">
            {(props) => <LibraryScreen {...props} 
              tracks={tracks}
              setTracks={setTracks}
              onSelectTrack={(index: number) => {
                playTrack(index);
                props.navigation.navigate('Player');
              }}
            />}
          </Drawer.Screen>
          
          <Drawer.Screen name="Equalizer" component={EqualizerScreen} />
        </Drawer.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  );
}