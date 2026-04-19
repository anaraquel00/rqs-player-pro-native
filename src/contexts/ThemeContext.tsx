import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeMode, ThemeContextType } from '../types';
import { getThemeColors } from '../utils/theme';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>('BROKLIN');

  // Carrega a preferência salva no "disco" do celular
  useEffect(() => {
    const loadTheme = async () => {
      const savedMode = await AsyncStorage.getItem('@rqs_theme_mode');
      if (savedMode) setMode(savedMode as ThemeMode);
    };
    loadTheme();
  }, []);

  const toggleTheme = async () => {
    const newMode = mode === 'BROKLIN' ? 'JONAH' : 'BROKLIN';
    setMode(newMode);
    await AsyncStorage.setItem('@rqs_theme_mode', newMode);
  };

  const colors = getThemeColors(mode);

  return (
    <ThemeContext.Provider value={{ mode, colors, toggleTheme }}>
      {/* View é a "div" do Android. Flex: 1 garante que ocupa a tela toda */}
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        {children}
      </View>
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within a ThemeProvider');
  return context;
};