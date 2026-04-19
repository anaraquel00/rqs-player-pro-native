import 'react-native-gesture-handler';
import React from 'react';
import { createDrawerNavigator, DrawerContentComponentProps } from '@react-navigation/drawer'; // 🛡️ Importamos o TIPO aqui
import { NavigationContainer } from '@react-navigation/native';
import { ThemeProvider } from './src/contexts/ThemeContext';
import PlayerScreen from './src/components/PlayerScreen';
import SidebarMenu from './src/components/SidebarMenu';
import { StatusBar } from 'expo-status-bar';
import EqualizerScreen from './src/components/EqualizerScreen';
import LibraryScreen from './src/components/LibraryScreen';

const Drawer = createDrawerNavigator();

export default function App() {
  return (
    <ThemeProvider>
      <NavigationContainer>
        <StatusBar style="light" />
        <Drawer.Navigator 
  drawerContent={(props) => <SidebarMenu {...props} />}
  screenOptions={{ headerShown: false, drawerStyle: { width: '75%' } }}
>
  <Drawer.Screen name="Player" component={PlayerScreen} />
  <Drawer.Screen name="Library" component={LibraryScreen} />
  <Drawer.Screen name="Equalizer" component={EqualizerScreen} />
</Drawer.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  );
}