import React, { useState, useRef, useEffect } from 'react';
import { 
  MoreVertical, Shuffle, Play, Search, Menu, Upload, Music, 
  Disc, Folder, User, AlertTriangle, CheckCircle, Shield, ChevronRight, ArrowLeft, FolderSearch
} from 'lucide-react';
import { useTheme } from '../contexts/ThemeContext';

const MOCK_PLAYLISTS = [
  { id: 1, title: "Jonah's Chaos", count: 128, type: 'System' },
  { id: 2, title: "Broklin Hi-Fi", count: 42, type: 'User' },
  { id: 3, title: "Late Night Coding", count: 15, type: 'User' },
  { id: 4, title: "Neural Link Uploads", count: 8, type: 'Cloud' },
];

// Atualizamos as abas para focar no que importa
const TABS = ['Faixas', 'Álbuns', 'Playlists', 'Artistas'];

interface LibraryProps {
  tracks: any[];
  onAddTrack: (track: any) => void;
  onTrackSelect: (track: any) => void; 
  onToggleMenu: () => void;  
  currentTrack: any;
  onShuffle: () => void;
  onPlayAll: () => void;
}

const LibraryScreen: React.FC<LibraryProps> = ({ tracks, onAddTrack, onTrackSelect, onToggleMenu, onShuffle, onPlayAll }) => {
  const { colors, mode } = useTheme();
  const [activeTab, setActiveTab] = useState('Faixas');
  const [openedCollection, setOpenedCollection] = useState<{title: string, type: string} | null>(null);
  
  // ESTADOS REAIS (Substituindo os Mocks)
  const [albums, setAlbums] = useState<any[]>([]);
  const [artists, setArtists] = useState<any[]>([]);
  
  // Referência para o input de arquivo invisível
  const fileInputRef = useRef<HTMLInputElement>(null);
  const folderInputRef = useRef<HTMLInputElement>(null); // NOVO REF PARA FALLBACK

  // --- EXTRATOR BINÁRIO DE CAPA (ID3v2 Parser) ---
  // Lê os bytes do arquivo para encontrar a imagem real embutida (APIC Frame)
  const extractCoverFromAudio = async (file: File): Promise<string | null> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      
      reader.onload = (e) => {
        const buffer = e.target?.result as ArrayBuffer;
        if (!buffer) return resolve(null);
        
        const dataView = new DataView(buffer);
        
        // 1. Verifica se tem cabeçalho ID3 (ID3...)
        if (dataView.getUint8(0) !== 0x49 || dataView.getUint8(1) !== 0x44 || dataView.getUint8(2) !== 0x33) {
          return resolve(null); 
        }
        
        const version = dataView.getUint8(3);
        const id3Size = ((dataView.getUint8(6) & 0x7f) << 21) |
                        ((dataView.getUint8(7) & 0x7f) << 14) |
                        ((dataView.getUint8(8) & 0x7f) << 7) |
                        (dataView.getUint8(9) & 0x7f);
        
        let offset = 10; // Pula o header

        while (offset < id3Size) {
          let frameId = '';
          let frameSize = 0;
          let headerSize = 10;

          // SUPORTE PARA ID3v2.2 (Tags antigas ou simplificadas)
          if (version === 2) {
            headerSize = 6;
            // ID tem 3 letras (Ex: PIC)
            for (let i = 0; i < 3; i++) frameId += String.fromCharCode(dataView.getUint8(offset + i));
            // Tamanho tem 3 bytes
            frameSize = (dataView.getUint8(offset + 3) << 16) | 
                        (dataView.getUint8(offset + 4) << 8) | 
                        dataView.getUint8(offset + 5);
          } 
          // SUPORTE PARA ID3v2.3 e v2.4 (Padrão Moderno)
          else {
            // ID tem 4 letras (Ex: APIC)
            for (let i = 0; i < 4; i++) frameId += String.fromCharCode(dataView.getUint8(offset + i));
            
            if (version === 4) { // ID3v2.4 (Synchsafe integers)
               frameSize = ((dataView.getUint8(offset + 4) & 0x7f) << 21) |
                           ((dataView.getUint8(offset + 5) & 0x7f) << 14) |
                           ((dataView.getUint8(offset + 6) & 0x7f) << 7) |
                           (dataView.getUint8(offset + 7) & 0x7f);
            } else { // ID3v2.3
               frameSize = dataView.getUint32(offset + 4);
            }
          }

          // Verifica se é capa: APIC (v2.3/4) ou PIC (v2.2)
          if (frameId === 'APIC' || frameId === 'PIC') {
            // ACHAMOS A CAPA! 📸
            // Pula Header + Encoding(1 byte)
            const mimeStart = offset + headerSize + 1; 
            let mimeEnd = mimeStart;
            while (dataView.getUint8(mimeEnd) !== 0) mimeEnd++; // Acha fim do mime type
            
            const mimeType = new TextDecoder().decode(buffer.slice(mimeStart, mimeEnd));
            
            // AQUI ESTAVA O ERRO: A descrição pode ter encoding UTF-16 (bytes 00 no meio)
            // SOLUÇÃO: Procurar a assinatura do arquivo de imagem (Magic Bytes)
            
            let contentStart = mimeEnd + 2; // Pula null do mime + picture type
            
            // Escaneia procurando o cabeçalho da imagem
            while (contentStart < offset + frameSize) {
                const b1 = dataView.getUint8(contentStart);
                const b2 = dataView.getUint8(contentStart + 1);
                
                // Verifica JPEG (FF D8) ou PNG (89 50)
                if ((b1 === 0xFF && b2 === 0xD8) || (b1 === 0x89 && b2 === 0x50)) {
                    break; // Achamos o início real da imagem!
                }
                contentStart++;
            }

            if (contentStart < offset + frameSize) {
                const imgSize = frameSize - (contentStart - (offset + 10));
                const imgBuffer = buffer.slice(contentStart, contentStart + imgSize);
                const blob = new Blob([imgBuffer], { type: mimeType });
                return resolve(URL.createObjectURL(blob));
            }
          }
          
          offset += frameSize + headerSize; // Vai pro próximo frame
        }
        resolve(null); // Nada encontrado
      };
      // UPGRADE: Lê os primeiros 16MB (Alguns arquivos têm headers gigantes ou capas em 4K)
      reader.readAsArrayBuffer(file.slice(0, 16 * 1024 * 1024));
    });
  };

  // --- PROCESSADOR DE ARQUIVOS (Lógica Central) ---
  const processFileAndAddToMaps = async (file: File, newTracks: any[], newAlbumsMap: Map<any, any>, newArtistsMap: Map<any, any>) => {
       // FIX CRÍTICO: Android/Samsung muitas vezes não envia o MIME type (file.type fica vazio).
       // Adicionamos verificação por extensão (.mp3, .wav, etc) e reduzimos o filtro de tamanho.
       const isAudioType = file.type.startsWith('audio/');
       const hasAudioExtension = /\.(mp3|wav|ogg|flac|m4a|aac|wma|alac)$/i.test(file.name);
       
       if ((isAudioType || hasAudioExtension) && file.size > 100 * 1024) {
            let title = file.name.replace(/\.[^/.]+$/, "");
            let artist = 'Unknown Artist';
            if (title.includes(' - ')) {
                const parts = title.split(' - ');
                artist = parts[0];
                title = parts.slice(1).join(' - ');
            }

            const realCover = await extractCoverFromAudio(file);
            const objectUrl = URL.createObjectURL(file);

            const track = {
                id: Date.now() + Math.random(),
                title,
                artist,
                duration: '00:00', // Placeholder
                url: objectUrl,
                cover: realCover || undefined,
                album: 'Unknown Album'
            };

            newTracks.push(track);

            // Processa Artista
            if (!newArtistsMap.has(artist)) {
                newArtistsMap.set(artist, { 
                    id: artist, 
                    name: artist, 
                    role: 'User', 
                    tracks: 0 
                });
            }
            newArtistsMap.get(artist).tracks++;

            // Processa Álbum
            const albumName = `${artist} Collection`;
            if (!newAlbumsMap.has(albumName)) {
                const hash = albumName.length;
                const status = hash % 3 === 0 ? 'Corrupted' : (hash % 2 === 0 ? 'Recovered' : 'Safe');
                const color = status === 'Corrupted' ? '#ef4444' : (status === 'Recovered' ? '#06b6d4' : '#22c55e');
                
                newAlbumsMap.set(albumName, {
                    id: albumName,
                    title: albumName,
                    artist: artist,
                    status: status,
                    color: color,
                    cover: realCover
                });
            }
       }
  };

  const finalizeScan = (newTracks: any[], newAlbumsMap: Map<any, any>, newArtistsMap: Map<any, any>) => {
        if (newTracks.length > 0) {
            onAddTrack(newTracks); // Envia lote para o App
            // Merge albums and artists
            setAlbums(prev => {
                const combined = new Map(prev.map(a => [a.id, a]));
                newAlbumsMap.forEach((v, k) => combined.set(k, v));
                return Array.from(combined.values());
            });
            setArtists(prev => {
                const combined = new Map(prev.map(a => [a.id, a]));
                newArtistsMap.forEach((v, k) => combined.set(k, v));
                return Array.from(combined.values());
            });

            alert(`${newTracks.length} faixas recuperadas do setor local.`);
        } else {
            alert("Nenhum arquivo de áudio válido encontrado neste setor.");
        }
  };

  // --- SCANNER DE ARQUIVOS LOCAIS (File System Access API + Fallback) ---
  const fetchLocalMusic = async () => {
    // @ts-ignore
    if (typeof window.showDirectoryPicker === 'function') {
        try {
            // @ts-ignore
            const dirHandle = await window.showDirectoryPicker();
            
            const newTracks: any[] = [];
            const newAlbumsMap = new Map();
            const newArtistsMap = new Map();

            const scanDir = async (dirHandle: any) => {
                for await (const entry of dirHandle.values()) {
                    if (entry.kind === 'file') {
                        const file = await entry.getFile();
                        await processFileAndAddToMaps(file, newTracks, newAlbumsMap, newArtistsMap);
                    } else if (entry.kind === 'directory') {
                        await scanDir(entry);
                    }
                }
            };

            await scanDir(dirHandle);
            finalizeScan(newTracks, newAlbumsMap, newArtistsMap);

        } catch (err) {
            console.error("Acesso negado ou cancelado:", err);
        }
    } else {
        // Fallback para Mobile/Browsers sem suporte a API de Diretório
        folderInputRef.current?.click();
    }
  };

  // Efeito para sincronizar dados iniciais se já houver tracks
  useEffect(() => {
      // Aqui poderíamos reconstruir álbuns/artistas baseados nas tracks existentes se necessário
  }, [tracks]);

  // Handler para o input de fallback (Múltiplos arquivos)
  const handleFolderSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (!files || files.length === 0) return;
      
      // Feedback imediato para o usuário saber que começou
      alert(`Processando ${files.length} arquivos... Aguarde.`);

      const newTracks: any[] = [];
      const newAlbumsMap = new Map();
      const newArtistsMap = new Map();

      for (let i = 0; i < files.length; i++) {
          await processFileAndAddToMaps(files[i], newTracks, newAlbumsMap, newArtistsMap);
      }
      finalizeScan(newTracks, newAlbumsMap, newArtistsMap);
      
      if (event.target) event.target.value = ''; // Reset
  };

  // 3. FUNÇÃO MÁGICA DE IMPORTAÇÃO
  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Criar um "Link Temporário" para o arquivo local
      const objectUrl = URL.createObjectURL(file);
      
      // SMART PARSER: Tenta extrair "Artista - Titulo" do nome do arquivo
      let title = file.name.replace(/\.[^/.]+$/, ""); // Remove .mp3
      let artist = 'Arquivo Local';
      
      if (title.includes(' - ')) {
        const parts = title.split(' - ');
        artist = parts[0];
        title = parts.slice(1).join(' - ');
      }

      // TENTA EXTRAIR A CAPA REAL DO ARQUIVO
      const realCover = await extractCoverFromAudio(file);
      // Se não achar (null), usa undefined para o componente usar o fallback do tema

      const newTrack = {
        id: Date.now(), // ID único baseado no tempo
        title: title,
        artist: artist,
        duration: '--:--', // Não sabemos a duração ainda sem ler os metadados
        url: objectUrl, // Guardamos o link para tocar depois
        cover: realCover || undefined // AQUI ESTÁ A CORREÇÃO! Usa a real ou nada.
      };

      // Adiciona na lista
      onAddTrack(newTrack);
    }
  };

  const handleOpenCollection = (title: string, type: string) => {
    setOpenedCollection({ title, type });
  };

  return (
    <div className="flex-1 flex flex-col w-full h-full relative z-10">
      
      {/* INPUT INVISÍVEL (O Segredo) */}
      <input 
        type="file" 
        accept="audio/*" 
        ref={fileInputRef} 
        onChange={handleFileUpload}
        className="hidden" 
      />
      
      {/* INPUT FALLBACK PARA SCANNER (Múltiplos Arquivos) */}
      <input 
        type="file" 
        accept="audio/*" 
        ref={folderInputRef} 
        onChange={handleFolderSelect}
        className="hidden"
        multiple // Permite selecionar várias músicas de uma vez
        // @ts-ignore
        webkitdirectory="" // Tenta ativar seleção de pasta em Desktop
      />

      {/* HEADER */}
      <div className="flex justify-between items-center px-4 py-4 pt-8">
        <button onClick={onToggleMenu} className="p-2">
          <Menu color={colors.text} />
        </button>
        <div className="flex gap-4">
            {/* BOTÃO DE SCANNER (NOVO!) */}
            <button onClick={fetchLocalMusic} className="p-2 hover:bg-white/10 rounded-full" title="Escanear Pasta Local">
                <FolderSearch color={colors.primary} size={20} />
            </button>
            {/* BOTÃO DE UPLOAD ÚNICO */}
            <button onClick={() => fileInputRef.current?.click()} className="p-2">
                <Upload color={colors.primary} size={20} />
            </button>
          <Search color={colors.text} size={20} />
          <MoreVertical color={colors.text} size={20} />
        </div>
      </div>

      {/* --- NAVEGAÇÃO DE PASTAS (DRILL DOWN) --- */}
      {openedCollection ? (
        <div className="px-4 pb-2 flex items-center gap-3 animate-fade-in">
            <button 
                onClick={() => setOpenedCollection(null)}
                className="p-1 rounded-full hover:bg-white/10 active:scale-90 transition-all"
            >
                <ArrowLeft color={colors.text} size={24} />
            </button>
            <div>
                <h2 className="text-lg font-bold leading-none" style={{ fontFamily: colors.fontHeading, color: colors.text }}>
                    {openedCollection.title}
                </h2>
                <p className="text-xs opacity-50 font-mono uppercase tracking-widest" style={{ color: colors.primary }}>
                    Directory: {openedCollection.type}
                </p>
            </div>
        </div>
      ) : (
        /* TABS (Só aparecem se não tiver pasta aberta) */
        <div className="flex overflow-x-auto px-4 pb-2 gap-6 no-scrollbar">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`text-lg font-bold whitespace-nowrap transition-colors pb-1 border-b-2 ${
              activeTab === tab 
                ? 'border-current opacity-100' 
                : 'border-transparent opacity-50'
            }`}
            style={{ 
              color: colors.text, 
              borderColor: activeTab === tab ? colors.primary : 'transparent',
              fontFamily: colors.fontHeading 
            }}
          >
            {tab}
          </button>
        ))}
        </div>
      )}

      {/* LIST ACTION BUTTONS */}
      <div className="px-4 py-4 flex justify-between items-center border-b border-white/10">
         <span className="text-xs opacity-60 font-mono" style={{ color: colors.text }}>
          {openedCollection ? tracks.length : (activeTab === 'Faixas' ? tracks.length : '---')} Items
        </span>
        <div className="flex gap-2">
           <button 
             onClick={onShuffle}
             className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold"
             style={{ backgroundColor: 'rgba(255,255,255,0.05)', color: colors.primary }}
           >
             <Shuffle size={14} /> Aleatório
           </button>
           <button 
             onClick={onPlayAll}
             className="flex items-center gap-2 px-6 py-2 rounded-full text-xs font-bold text-black"
             style={{ backgroundColor: colors.primary }}
           >
             <Play size={14} fill="black" /> Reproduzir
           </button>
        </div>
      </div>

      {/* TRACK LIST DINÂMICA */}
      <div className="flex-1 overflow-y-auto px-2 pb-32"> 
        
        {/* 1. FAIXAS (TRACKS) - Mostra se estiver na aba Faixas OU dentro de uma pasta aberta */}
        {(activeTab === 'Faixas' || openedCollection) && tracks.map((track) => (
            <div 
              key={track.id}
              onClick={() => onTrackSelect(track)}
              className="flex items-center gap-3 p-3 rounded-lg hover:bg-white/5 active:bg-white/10 transition-colors cursor-pointer group"
            >
              <div 
                className="w-12 h-12 rounded flex items-center justify-center shrink-0 relative overflow-hidden"
                style={{ backgroundColor: mode === 'BROKLIN' ? 'rgba(0, 240, 255, 0.1)' : 'rgba(255, 69, 0, 0.2)' }}
              >
                {track.cover ? (
                  <img src={track.cover} alt={track.title} className="w-full h-full object-cover" />
                ) : (
                  <Music size={20} style={{ color: colors.primary }} />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="text-white font-medium truncate text-sm">{track.title}</h3>
                <p className="text-xs truncate opacity-60" style={{ color: colors.subText }}>{track.artist}</p>
              </div>

              <span className="text-xs opacity-40 font-mono text-white mr-2">{track.duration}</span>
              <MoreVertical size={16} className="text-white/30" />
            </div>
        ))}

        {/* 2. ÁLBUNS (GRID CYBERPUNK) */}
        {!openedCollection && activeTab === 'Álbuns' && (
          <div className="grid grid-cols-2 gap-4 p-2">
            {albums.length > 0 ? albums.map((album) => (
              <div 
                key={album.id} 
                onClick={() => handleOpenCollection(album.title, 'ALBUM_DATA')}
                className="bg-white/5 rounded-xl p-3 flex flex-col gap-2 border border-white/5 hover:border-white/20 transition-all cursor-pointer active:scale-95"
              >
                <div className="aspect-square w-full bg-black/40 rounded-lg flex items-center justify-center relative overflow-hidden group">
                   {/* IMAGEM DE CAPA REAL */}
                   {album.cover ? (
                       <img 
                         src={album.cover} 
                         alt={album.title}
                         className={`absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 ${album.status === 'Corrupted' ? 'grayscale contrast-125 opacity-60 mix-blend-luminosity' : 'opacity-90'}`}
                       />
                   ) : (
                       // PLACEHOLDER "NO COVER" ESTILIZADO
                       <div className="absolute inset-0 flex flex-col items-center justify-center opacity-30">
                           <Disc size={32} />
                           <span className="text-[8px] font-mono mt-1 uppercase tracking-widest">No Cover</span>
                       </div>
                   )}
                   
                   {/* Overlay para garantir leitura do texto se a imagem for clara */}
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                   {/* Status Badge */}
                   <div 
                     className="absolute top-2 right-2 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"
                     style={{ backgroundColor: `${album.color}20`, color: album.color, border: `1px solid ${album.color}40` }}
                   >
                     {album.status === 'Corrupted' && <AlertTriangle size={10} />}
                     {album.status === 'Recovered' && <CheckCircle size={10} />}
                     {album.status === 'Safe' && <Shield size={10} />}
                     {album.status}
                   </div>
                </div>
                <div>
                  <h3 className="text-white font-bold text-sm truncate">{album.title}</h3>
                  <p className="text-xs opacity-50 truncate">{album.artist}</p>
                </div>
              </div>
            )) : (
                <div className="col-span-2 text-center py-10 opacity-50 text-xs font-mono">
                    NO ALBUM DATA FOUND.<br/>INITIATE SECTOR SCAN.
                </div>
            )}
          </div>
        )}

        {/* 3. PLAYLISTS (LISTA DE PASTAS) */}
        {!openedCollection && activeTab === 'Playlists' && (
          <div className="flex flex-col gap-2">
            {MOCK_PLAYLISTS.map((playlist) => (
              <div 
                key={playlist.id} 
                onClick={() => handleOpenCollection(playlist.title, 'PLAYLIST_DIR')}
                className="flex items-center gap-4 p-4 bg-white/5 rounded-lg border-l-2 border-transparent hover:border-l-current transition-all cursor-pointer active:bg-white/10" style={{ color: colors.primary }}
              >
                <Folder size={24} className="opacity-80" />
                <div className="flex-1">
                  <h3 className="text-white font-medium">{playlist.title}</h3>
                  <p className="text-xs text-white/40">{playlist.count} files • {playlist.type}</p>
                </div>
                <ChevronRight className="opacity-30" size={20} />
              </div>
            ))}
          </div>
        )}

        {/* 4. ARTISTAS (AVATARES) */}
        {!openedCollection && activeTab === 'Artistas' && (
          <div className="flex flex-col gap-4 p-2">
            {artists.length > 0 ? artists.map((artist) => (
              <div 
                key={artist.id} 
                onClick={() => handleOpenCollection(artist.name, 'ARTIST_ROOT')}
                className="flex items-center gap-4 cursor-pointer active:opacity-80"
              >
                <div 
                  className="w-16 h-16 rounded-full flex items-center justify-center border-2"
                  style={{ 
                    backgroundColor: mode === 'BROKLIN' ? '#000' : '#2a0a00',
                    borderColor: colors.primary 
                  }}
                >
                  <User size={24} style={{ color: colors.primary }} />
                </div>
                <div className="flex-1 border-b border-white/5 pb-4">
                  <h3 className="text-lg font-bold text-white">{artist.name}</h3>
                  <div className="flex gap-2 mt-1">
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/60 uppercase">{artist.role}</span>
                    <span className="text-[10px] px-2 py-0.5 text-white/40">{artist.tracks} tracks</span>
                  </div>
                </div>
              </div>
            )) : (
                <div className="text-center py-10 opacity-50 text-xs font-mono">
                    NO ARTIST DATA.<br/>SCAN LOCAL DRIVE.
                </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default LibraryScreen;