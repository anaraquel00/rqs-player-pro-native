import React, { createContext, useContext, useState, ReactNode } from 'react';
import { ThemeMode, ThemeContextType } from '../types';
import { getThemeColors } from '../utils/theme';

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>('BROKLIN');

  const toggleTheme = () => {
    setMode((prevMode) => (prevMode === 'BROKLIN' ? 'JONAH' : 'BROKLIN'));
  };

  const colors = getThemeColors(mode);

  if (!colors) {
    return <div style={{ padding: 20, color: 'red' }}>Erro: Cores do tema não encontradas. Verifique se utils/theme.ts está correto.</div>;
  }

  return (
    <ThemeContext.Provider value={{ mode, colors, toggleTheme }}>
      <div 
        style={{ backgroundColor: colors.background, color: colors.text }}
        className="flex-1 flex flex-col w-full h-full transition-colors duration-300"
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
};

export const useTheme = (): ThemeContextType => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};