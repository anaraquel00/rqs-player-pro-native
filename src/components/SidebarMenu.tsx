import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Image } from 'react-native';
import { 
  Home, Library, SlidersHorizontal, Settings, 
  Info, ShieldAlert, LogOut, User 
} from 'lucide-react-native';
import { useTheme } from '../contexts/ThemeContext';

const SidebarMenu: React.FC<any> = (props) => {
  const { colors, mode } = useTheme();

  const menuItems = [
    { label: 'Início', icon: Home, target: 'Player' },
    { label: 'Biblioteca', icon: Library, target: 'Library' },
    { label: 'Equalizador', icon: SlidersHorizontal, target: 'Equalizer' },
    { label: 'Configurações', icon: Settings, target: 'Settings' },
  ];

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header do Menu - Perfil da Princesa Neon / Tech Lead */}
      <View style={[styles.header, { borderBottomColor: colors.border }]}>
        <View style={[styles.avatarContainer, { borderColor: colors.primary }]}>
          <Image 
            source={{ uri: 'https://images.unsplash.com/photo-1614728263952-84ea256f9679?q=80&w=200' }} 
            style={styles.avatar} 
          />
        </View>
        <Text style={[styles.userName, { color: colors.text, fontFamily: colors.fontHeading }]}>
          {mode === 'BROKLIN' ? 'ANA RAQUEL' : 'ANOMALIA_01'}
        </Text>
        <Text style={[styles.userRole, { color: colors.subText }]}>
          Tech Lead | Blue Team
        </Text>
      </View>

      {/* Itens do Menu */}
      <View style={styles.menuList}>
        {menuItems.map((item, index) => (
          <TouchableOpacity 
            key={index} 
            style={styles.menuItem}
            onPress={() => props.navigation.navigate(item.target)}
          >
            <item.icon size={22} color={colors.primary} style={styles.icon} />
            <Text style={[styles.menuText, { color: colors.accent, fontFamily: colors.fontBody }]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Rodapé do Menu - Lore e Status */}
      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <TouchableOpacity style={styles.footerItem}>
          <ShieldAlert size={18} color={colors.subText} />
          <Text style={[styles.footerText, { color: colors.subText }]}>Protocolo RQS</Text>
        </TouchableOpacity>
        <Text style={styles.versionText}>v1.0.4-beta</Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  header: { paddingVertical: 30, alignItems: 'center', borderBottomWidth: 1, marginBottom: 20 },
  avatarContainer: { width: 80, height: 80, borderRadius: 40, borderWidth: 2, padding: 3, marginBottom: 15 },
  avatar: { width: '100%', height: '100%', borderRadius: 40 },
  userName: { fontSize: 20, letterSpacing: 1 },
  userRole: { fontSize: 10, letterSpacing: 2, marginTop: 4, textTransform: 'uppercase' },
  menuList: { flex: 1 },
  menuItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 15, marginBottom: 5 },
  icon: { marginRight: 15 },
  menuText: { fontSize: 16, letterSpacing: 1 },
  footer: { marginTop: 30, paddingTop: 20, borderTopWidth: 1 },
  footerItem: { flexDirection: 'row', alignItems: 'center', gap: 10, opacity: 0.6 },
  footerText: { fontSize: 12 },
  versionText: { fontSize: 9, color: 'rgba(255,255,255,0.2)', marginTop: 15, textAlign: 'center' }
});

export default SidebarMenu;