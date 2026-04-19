import React, { useEffect, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';

const Visualizer: React.FC<{ isPlaying: boolean }> = ({ isPlaying }) => {
  const { colors, mode } = useTheme();
  const barCount = 15;
  const [heights, setHeights] = useState<number[]>(new Array(barCount).fill(5));

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isPlaying) {
      timer = setInterval(() => {
        setHeights(new Array(barCount).fill(0).map(() => Math.floor(Math.random() * 40) + 10));
      }, 150);
    } else {
      setHeights(new Array(barCount).fill(5));
    }
    return () => clearInterval(timer);
  }, [isPlaying]);

  return (
    <View style={styles.container}>
      {heights.map((h, i) => (
        <View
          key={i}
          style={{
            height: h,
            width: 8,
            backgroundColor: colors.primary,
            borderRadius: mode === 'BROKLIN' ? 2 : 0,
            opacity: 0.8,
            shadowColor: colors.primary,
            shadowOpacity: mode === 'BROKLIN' ? 0.5 : 0,
            shadowRadius: 5
          }}
        />
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { height: 60, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 4, marginBottom: 15 }
});

export default Visualizer;