import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const AdBanner: React.FC = () => {
  return (
    <View style={styles.banner}>
      <Text style={styles.adText}>[ ADVERTISEMENT - ADS ]</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: { height: 60, backgroundColor: '#050a10', justifyContent: 'center', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#1e293b' },
  adText: { color: '#475569', fontSize: 10, letterSpacing: 2 }
});

export default AdBanner;