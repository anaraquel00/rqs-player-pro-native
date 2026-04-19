import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import Slider from '@react-native-community/slider';
import { useTheme } from '../contexts/ThemeContext';

const EqualizerScreen: React.FC = () => {
  const { colors } = useTheme();
  const bands = ['60Hz', '230Hz', '910Hz', '4kHz', '14kHz'];
  const [values, setValues] = useState([0, 0, 0, 0, 0]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.header, { color: colors.primary, fontFamily: colors.fontHeading }]}>AUDIO_EQUALIZER</Text>
      
      <View style={styles.eqContainer}>
        {bands.map((band, index) => (
          <View key={index} style={styles.bandContainer}>
            <Text style={[styles.bandLabel, { color: colors.subText }]}>{band}</Text>
            <View style={styles.sliderWrapper}>
              <Slider
  style={{ 
    width: 250, 
    height: 40,
    // 🛡️ O segredo está aqui: o transform deve morar dentro do style
    transform: [{ rotate: '-90deg' }] 
  }}
  minimumValue={-12}
  maximumValue={12}
  value={values[index]}
  onValueChange={(val) => {
    const newValues = [...values];
    newValues[index] = val;
    setValues(newValues);
  }}
  minimumTrackTintColor={colors.primary}
  thumbTintColor={colors.primary}
 />
            </View>
            <Text style={[styles.valueLabel, { color: colors.primary }]}>{Math.round(values[index])}dB</Text>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  header: { fontSize: 24, marginBottom: 50, letterSpacing: 4 },
  eqContainer: { flexDirection: 'row', justifyContent: 'space-around', flex: 1 },
  bandContainer: { alignItems: 'center', height: 300 },
  sliderWrapper: { height: 250, width: 40, justifyContent: 'center' },
  bandLabel: { fontSize: 10, marginBottom: 10 },
  valueLabel: { fontSize: 12, marginTop: 10, fontWeight: 'bold' }
});

export default EqualizerScreen;