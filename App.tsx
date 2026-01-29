
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { GameState, GameView, WorldId, Position, BlockShape, GridCell } from './types';
import { WORLD_THEMES, GRID_SIZE } from './constants';
import { createEmptyGrid, canPlaceBlock, placeBlock, clearFullLines, checkGameOver, getRandomBlocks } from './gameLogic';
import { Block } from './components/Block';
import { WorldMap } from './components/WorldMap';
import { soundManager } from './SoundManager';
import { Settings2, RotateCcw, X, Crown, Play, LayoutGrid, Globe, ShoppingBag, Sparkles } from 'lucide-react';

const App: React.FC = () => {
  const [view, setView] = useState<GameView>('splash');
  const [splashStage, setSplashStage] = useState(1);
  const [scorePopups, setScorePopups] = useState<{ id: number, x: number, y: number, value: number }[]>([]);
  const [boardPulse, setBoardPulse] = useState(false);
  
  const [gameState, setGameState] = useState<GameState>({
    grid: createEmptyGrid(),
    tray: [null, null, null], 
    score: 0,
    highScore: parseInt(localStorage.getItem('blocks-blast-high-score') || '0'),
    gems: 150,
    xp: 0,
    level: 1,
    combo: 0,
    streak: 0,
    isGameOver: false,
    currentWorld: WorldId.FOREST,
    unlockedWorlds: [WorldId.FOREST],
    activeSkin: 'default',
    settings: { sound: true, music: true, vibration: true, colorBlind: false }
  });

  const [draggingBlock, setDraggingBlock] = useState<{ block: BlockShape, trayIndex: number } | null>(null);
  const [dragPos, setDragPos] = useState<Position>({ x: 0, y: 0 });
  const [ghostPos, setGhostPos] = useState<Position | null>(null);
  const boardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const runSplash = async () => {
      const STAGE_DURATION = 4000; // Exactly 4 seconds per page
      soundManager.init();
      soundManager.playStudioChime(); 
      await new Promise(r => setTimeout(r, STAGE_DURATION));
      
      setSplashStage(2); 
      soundManager.playIconBell(); 
      await new Promise(r => setTimeout(r, STAGE_DURATION));
      
      setSplashStage(3); 
      soundManager.playLogoSparkle(); 
      await new Promise(r => setTimeout(r, STAGE_DURATION));
      
      setView('menu'); 
    };
    runSplash();
  }, []);

  const startGame = useCallback(() => {
    soundManager.init();
    if (gameState.settings.music) {
      soundManager.playGameStartFanfare();
      // Ambient BGM logic removed per request
    }

    const initialBlocks = getRandomBlocks(0);
    setGameState(prev => ({
      ...prev,
      grid: createEmptyGrid(),
      tray: initialBlocks,
      score: 0,
      combo: 0,
      streak: 0,
      isGameOver: false
    }));
    setView('playing');
  }, [gameState.settings.music]);

  const finalizePlacement = () => {
    if (!draggingBlock) return;
    
    if (ghostPos) {
      const { block, trayIndex } = draggingBlock;
      const newGrid = placeBlock(gameState.grid, block, ghostPos.y, ghostPos.x);
      const { grid: clearedGrid, clearedCount } = clearFullLines(newGrid);

      const placedCells = block.shape.flat().filter(s => s === 1).length;
      let scoreGain = placedCells * 10;

      if (clearedCount > 0) {
        scoreGain += clearedCount * 100 * (gameState.combo + 1);
        soundManager.playClear();
        setBoardPulse(true);
        setTimeout(() => setBoardPulse(false), 200);

        const popupId = Date.now();
        setScorePopups(prev => [...prev, { id: popupId, x: dragPos.x, y: dragPos.y - 120, value: scoreGain }]);
        setTimeout(() => setScorePopups(prev => prev.filter(p => p.id !== popupId)), 800);
      } else {
        soundManager.playClick();
      }

      const nextTray = [...gameState.tray];
      nextTray[trayIndex] = null;
      
      // Instant refill check
      const remainingCount = nextTray.filter(b => b !== null).length;
      const finalTray = remainingCount === 0 ? getRandomBlocks(gameState.score + scoreGain) : nextTray;

      setGameState(prev => {
        const newScore = prev.score + scoreGain;
        const newHighScore = Math.max(prev.highScore, newScore);
        if (newHighScore > prev.highScore) {
          localStorage.setItem('blocks-blast-high-score', newHighScore.toString());
        }
        return {
          ...prev,
          grid: clearedGrid,
          tray: finalTray,
          score: newScore,
          highScore: newHighScore,
          combo: clearedCount > 0 ? prev.combo + 1 : 0,
          isGameOver: checkGameOver(clearedGrid, finalTray)
        };
      });
    }
    setDraggingBlock(null);
    setGhostPos(null);
  };

  useEffect(() => {
    const handleMove = (e: PointerEvent) => {
      if (!draggingBlock) return;
      setDragPos({ x: e.clientX, y: e.clientY });
      if (boardRef.current) {
        const rect = boardRef.current.getBoundingClientRect();
        const cellSize = rect.width / GRID_SIZE;
        const gx = Math.floor((e.clientX - rect.left) / cellSize);
        const gy = Math.floor((e.clientY - rect.top - (cellSize * 3)) / cellSize);
        if (Number.isFinite(gx) && Number.isFinite(gy) && canPlaceBlock(gameState.grid, draggingBlock.block, gy, gx)) {
          setGhostPos({ x: gx, y: gy });
        } else {
          setGhostPos(null);
        }
      }
    };
    const handleUp = () => { if (draggingBlock) finalizePlacement(); };
    if (draggingBlock) {
      window.addEventListener('pointermove', handleMove);
      window.addEventListener('pointerup', handleUp);
    }
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [draggingBlock, ghostPos, gameState.grid]);

  const handlePointerDown = (e: React.PointerEvent, block: BlockShape, trayIndex: number) => {
    if (gameState.isGameOver) return;
    soundManager.init();
    setDraggingBlock({ block, trayIndex });
    setDragPos({ x: e.clientX, y: e.clientY });
  };

  const worldTheme = WORLD_THEMES[gameState.currentWorld] || WORLD_THEMES[WorldId.FOREST];

  return (
    <div className={`fixed inset-0 ${worldTheme.bg} flex flex-col touch-none select-none overflow-hidden font-sans text-white`}>
      <style>{`
        @keyframes score-float { 
          0% { transform: translateY(0) scale(0.5); opacity: 0; }
          20% { opacity: 1; transform: translateY(-20px) scale(1.2); }
          100% { transform: translateY(-100px) scale(1); opacity: 0; }
        }
        .animate-score-float { animation: score-float 0.8s forwards cubic-bezier(0.18, 0.89, 0.32, 1.28); }
        
        @keyframes marquee-scroll {
          0% { transform: translateX(100vw); }
          100% { transform: translateX(-100%); }
        }
        .animate-marquee {
          animation: marquee-scroll 4s linear infinite;
        }

        .diamond-bg {
          width: 80px; height: 80px; transform: rotate(45deg);
          background: rgba(77, 166, 255, 0.2);
          border: 2px solid rgba(255, 255, 255, 0.3);
          box-shadow: 0 0 20px rgba(77, 166, 255, 0.4);
        }
        .glow-dot {
          width: 4px; height: 4px; background: white; border-radius: 50%;
          position: absolute; opacity: 0.4; box-shadow: 0 0 8px white;
        }
      `}</style>

      {/* SPLASH VIEW */}
      {view === 'splash' && (
        <div className="absolute inset-0 bg-[#0a1128] flex flex-col items-center justify-center z-[10000] overflow-hidden">
          {splashStage === 1 && (
            <div className="flex flex-col items-center animate-in fade-in duration-1000">
              <Crown size={80} className="text-amber-400 mb-6" />
              <h2 className="text-xl font-black tracking-[0.5em] opacity-30">NEXUS STUDIOS</h2>
            </div>
          )}
          {splashStage === 2 && (
            <div className="flex flex-col items-center animate-in fade-in duration-1000">
              <Sparkles size={100} className="text-[#4DA6FF] animate-pulse" />
              <div className="mt-8 text-white/40 font-black tracking-widest text-xs">LOADING ADVENTURE</div>
            </div>
          )}
          {splashStage === 3 && (
            <div className="w-full relative h-32 flex items-center">
              <h1 className="text-7xl font-black italic whitespace-nowrap animate-marquee absolute">
                BLOCKS <span className="text-[#4DA6FF]">BLAST</span>
              </h1>
            </div>
          )}
        </div>
      )}

      {/* MAIN MENU */}
      {view === 'menu' && (
        <div className="absolute inset-0 bg-[#0a1128] flex flex-col items-center justify-center p-10 z-[9000] animate-in fade-in duration-1000">
           <div className="mb-24 text-center">
             <h1 className="text-7xl font-black italic tracking-tighter mb-4 uppercase drop-shadow-2xl">BLOCKS <span className="text-[#4DA6FF]">BLAST</span></h1>
             <p className="text-white/20 font-bold uppercase tracking-[0.5em] text-xs">Premium Puzzle Experience</p>
           </div>
           <button onClick={startGame} className="bg-white text-[#0a1128] px-24 py-8 rounded-full font-black text-3xl flex items-center gap-4 active:scale-95 transition-all shadow-2xl">
             <Play fill="currentColor" size={36} /> START
           </button>
        </div>
      )}

      {/* GAMEPLAY HUD & BOARD */}
      {(view === 'playing' || view === 'map' || view === 'shop') && (
        <div className="flex-1 flex flex-col w-full h-full">
          {/* HUD BAR */}
          <div className="h-32 shrink-0 px-6 pt-4 flex items-center justify-between z-10 relative">
            <div className="flex items-center gap-2 bg-black/30 px-4 py-2 rounded-2xl border border-white/10">
              <Crown size={20} className="text-amber-400" />
              <span className="text-xl font-black italic tabular-nums">{gameState.highScore}</span>
            </div>
            
            <div className="flex items-center justify-center absolute left-1/2 -translate-x-1/2 top-4">
              <div className="diamond-bg absolute" />
              <span className="relative text-6xl font-black italic tracking-tighter tabular-nums drop-shadow-lg z-10">
                {gameState.score}
              </span>
            </div>

            <button onClick={() => setView('settings')} className="bg-white/10 p-4 rounded-3xl active:scale-90 border border-white/10 shadow-lg">
              <Settings2 size={28} />
            </button>
          </div>

          {/* BOARD AREA */}
          <div className="flex-1 flex flex-col items-center justify-center px-4 py-2 overflow-hidden">
            <div 
              ref={boardRef}
              className={`aspect-square w-full max-w-[420px] rounded-[44px] p-4 ${worldTheme.gridColor} backdrop-blur-3xl border-[8px] border-white/10 grid grid-cols-8 grid-rows-8 gap-1.5 shadow-[0_40px_80px_rgba(0,0,0,0.9)] relative transition-transform duration-200 ${boardPulse ? 'scale-[1.02]' : 'scale-100'}`}
            >
              {/* Glow Dots */}
              <div className="glow-dot top-2 left-2" /><div className="glow-dot top-2 right-2" />
              <div className="glow-dot bottom-2 left-2" /><div className="glow-dot bottom-2 right-2" />
              
              {gameState.grid.map((row, r) => row.map((cell, c) => (
                <div 
                  key={`${r}-${c}`} 
                  className={`rounded-[10px] relative transition-all duration-300 ${cell ? 'shadow-[inset_2px_2px_4px_rgba(255,255,255,0.3)] z-10' : 'bg-black/20'}`}
                  style={{ backgroundColor: cell?.color || 'transparent' }}
                >
                  {cell && <div className="absolute top-[10%] left-[10%] w-[60%] h-[30%] bg-white/20 rounded-full blur-[2px]" />}
                </div>
              )))}

              {ghostPos && draggingBlock && (
                <div className="absolute inset-0 p-4 grid grid-cols-8 grid-rows-8 gap-1.5 pointer-events-none z-20">
                  {draggingBlock.block.shape.map((row, r) => row.map((cell, c) => cell === 1 && (
                    <div key={`${r}-${c}`} className="bg-white/20 rounded-[10px] border-2 border-white/40 animate-pulse" 
                         style={{ gridRow: ghostPos.y + r + 1, gridColumn: ghostPos.x + c + 1 }} />
                  )))}
                </div>
              )}
            </div>
          </div>

          {/* BLOCK TRAY - GUARANTEED VISIBILITY */}
          <div className="h-60 shrink-0 bg-black/40 backdrop-blur-[40px] border-t border-white/10 px-4 flex justify-around items-center gap-4 pb-20">
            {gameState.tray.map((block, i) => (
              <div key={i} className="flex-1 h-36 flex items-center justify-center bg-white/5 rounded-[36px] border border-white/5 relative active:scale-95 transition-all">
                {block && (
                  <div className="flex items-center justify-center w-full h-full p-2">
                    <Block block={block} scale={0.7} onDragStart={(e) => handlePointerDown(e, block, i)} />
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* BOTTOM NAVIGATION */}
          <div className="fixed bottom-0 left-0 right-0 h-20 bg-black/90 backdrop-blur-2xl border-t border-white/5 flex justify-around items-center px-4 pb-4 z-[5000]">
            <button onClick={() => setView('playing')} className={`flex flex-col items-center gap-1 ${view === 'playing' ? 'text-[#4DA6FF] scale-110' : 'text-white/30'}`}>
              <LayoutGrid size={24} /> <span className="text-[10px] font-black tracking-widest uppercase">PLAY</span>
            </button>
            <button onClick={() => setView('map')} className={`flex flex-col items-center gap-1 ${view === 'map' ? 'text-[#4DA6FF] scale-110' : 'text-white/30'}`}>
              <Globe size={24} /> <span className="text-[10px] font-black tracking-widest uppercase">WORLD</span>
            </button>
            <button onClick={() => setView('shop')} className={`flex flex-col items-center gap-1 ${view === 'shop' ? 'text-[#4DA6FF] scale-110' : 'text-white/30'}`}>
              <ShoppingBag size={24} /> <span className="text-[10px] font-black tracking-widest uppercase">SHOP</span>
            </button>
          </div>
        </div>
      )}

      {/* DRAG OVERLAY */}
      {draggingBlock && (
        <div className="fixed pointer-events-none z-[11000]" style={{ left: dragPos.x, top: dragPos.y, transform: 'translate(-50%, -180%) scale(1.2)' }}>
          <Block block={draggingBlock.block} scale={1.2} isDragging />
        </div>
      )}

      {/* POPUP SCORES */}
      {scorePopups.map(p => (
        <div key={p.id} className="fixed pointer-events-none font-black text-4xl text-[#4DA6FF] italic drop-shadow-xl z-[12000] animate-score-float" style={{ left: p.x, top: p.y }}>
          +{p.value}
        </div>
      ))}

      {/* WORLD MAP MODAL */}
      {view === 'map' && <WorldMap gameState={gameState} onSelectWorld={(id) => { setGameState(prev => ({ ...prev, currentWorld: id })); setView('playing'); }} onBack={() => setView('playing')} />}
      
      {/* SETTINGS MODAL */}
      {view === 'settings' && (
        <div className="fixed inset-0 bg-[#0a1128]/95 backdrop-blur-xl p-10 z-[13000] flex flex-col animate-in fade-in duration-300">
          <div className="flex justify-between items-center mb-12">
            <h2 className="text-4xl font-black italic uppercase tracking-tighter">SETTINGS</h2>
            <button onClick={() => setView('playing')} className="bg-white/10 p-5 rounded-full"><X /></button>
          </div>
          <div className="space-y-6">
            {[
              { label: 'Sound FX', key: 'sound', action: (v: boolean) => soundManager.updateSettings(v, gameState.settings.music) },
              { label: 'Music', key: 'music', action: (v: boolean) => {
                  soundManager.updateSettings(gameState.settings.sound, v);
                  // BGM Logic removed
                } 
              }
            ].map(item => (
              <div key={item.key} className="bg-white/5 p-8 rounded-[40px] flex justify-between items-center border border-white/5">
                <span className="font-black italic text-2xl">{item.label}</span>
                <button 
                  onClick={() => {
                    const newV = !gameState.settings[item.key as 'sound' | 'music'];
                    setGameState(p => ({...p, settings: {...p.settings, [item.key]: newV}}));
                    item.action(newV);
                  }} 
                  className={`w-16 h-9 rounded-full relative transition-all ${gameState.settings[item.key as 'sound' | 'music'] ? 'bg-[#4DA6FF]' : 'bg-white/10'}`}
                >
                  <div className={`absolute top-1.5 w-6 h-6 bg-white rounded-full transition-all ${gameState.settings[item.key as 'sound' | 'music'] ? 'right-1.5' : 'left-1.5'}`} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GAME OVER SCREEN */}
      {gameState.isGameOver && (
        <div className="fixed inset-0 bg-[#0a1128]/98 backdrop-blur-3xl z-[20000] flex flex-col items-center justify-center p-10 animate-in zoom-in duration-500">
           <div className="w-24 h-24 bg-red-500/10 rounded-[44px] flex items-center justify-center mb-10 border-2 border-red-500/20 shadow-2xl">
              <X className="text-red-500" size={56} />
           </div>
           <h2 className="text-7xl font-black italic tracking-tighter mb-6 text-center">OUT OF MOVES</h2>
           <button onClick={startGame} className="w-full max-w-xs bg-white text-[#0a1128] h-24 rounded-full font-black text-3xl flex items-center justify-center gap-4 active:scale-95 shadow-2xl">
              <RotateCcw size={32} /> REPLAY
           </button>
        </div>
      )}
    </div>
  );
};

export default App;
