import React from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { 
  X, Folder, Settings, Sliders, Clock, Palette, 
  LayoutGrid, Ban, Volume2, Mic, Music, Disc
} from 'lucide-react';

interface SidebarMenuProps {
  isOpen: boolean;
  onOpenEQ: () => void;
  onClose: () => void;
}

const SidebarMenu: React.FC<SidebarMenuProps> = ({ isOpen, onClose, onOpenEQ }) => {
  const { colors, mode } = useTheme();

  const menuItems = [
    { icon: Folder, label: 'Coleção' },
    { icon: Settings, label: 'Definições' },
    { icon: Sliders, label: 'Equalizador', badge: 'Normal' }, // Com badge lateral
    { icon: Clock, label: 'Desligamento automático' },
    { icon: Palette, label: 'Tema' },
    { icon: LayoutGrid, label: 'Widgets' },
    { icon: Ban, label: 'Eliminar os anúncios', highlight: true }, // Item Premium
    { icon: Volume2, label: 'Booster de Volume', ad: true },
    { icon: Mic, label: 'Gravador de Voz', ad: true },
    { icon: Music, label: 'Toques para celular Grátis', ad: true },
  ];

  return (
    <>
      {/* 1. OVERLAY (Fundo escuro que fecha o menu ao clicar) */}
      <div 
        className={`fixed inset-0 bg-black/80 backdrop-blur-sm z-50 transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        onClick={onClose}
      />

      {/* 2. O DRAWER (A Gaveta Lateral) */}
      <div 
        className={`
          fixed top-0 left-0 bottom-0 w-[80%] max-w-[320px] z-50 
          transform transition-transform duration-300 ease-out shadow-2xl
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
        `}
        style={{ backgroundColor: colors.background, borderRight: `1px solid ${colors.border}` }}
      >
        {/* HEADER DO MENU */}
        <div className="p-6 flex items-center justify-between border-b border-white/10">
          <div>
            <h2 className="text-xl font-bold text-white tracking-wide" style={{ fontFamily: colors.fontHeading }}>
              RQS Player
            </h2>
            <p className="text-xs opacity-60" style={{ color: colors.primary }}>v1.0.4 - Alpha</p>
          </div>
          {/* Logo animado / Botão Fechar */}
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10 text-white/50">
            <X size={24} />
          </button>
        </div>

        {/* LISTA DE ITENS */}
        <div className="overflow-y-auto h-full pb-20 pt-4">
          {menuItems.map((item, index) => (
            <div 
              key={index}
              onClick={() => {
           if (item.label === 'Equalizador') {
               onOpenEQ();
               onClose(); // Fecha o menu
           }
            }}
              className="group flex items-center gap-4 px-6 py-4 cursor-pointer transition-colors hover:bg-white/5 active:bg-white/10"
            >
              {/* Ícone */}
              <item.icon 
                size={22} 
                className={item.highlight ? 'animate-pulse' : ''}
                style={{ color: item.highlight ? colors.primary : colors.subText }} 
              />
              
              {/* Texto */}
              <div className="flex-1 text-sm font-medium text-white/90">
                {item.label}
              </div>

              {/* Badges (AD ou Info) */}
              {item.badge && <span className="text-xs opacity-40 font-mono">{item.badge}</span>}
              {item.ad && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/10 text-white/40 border border-white/5">
                  AD
                </span>
              )}
            </div>
          ))}
        </div>

        {/* EFEITOS ESPECIAIS DE FUNDO (DECORAÇÃO) */}
        {mode === 'BROKLIN' && (
           <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-cyan-900/20 to-transparent pointer-events-none" />
        )}
        {mode === 'JONAH' && (
           <div className="absolute bottom-0 right-0 p-4 pointer-events-none opacity-20">
              <Disc size={120} className="text-orange-600 animate-spin-slow" />
           </div>
        )}
      </div>
    </>
  );
};

export default SidebarMenu;