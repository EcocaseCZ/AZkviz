
import React, { useState, useCallback, useEffect } from 'react';
import { Team, TileState } from './types';
import { generateInitialBoard, TEAM_NAMES, TEAM_COLORS } from './constants';
import { checkWinCondition } from './utils/gameLogic';
import Tile from './components/Tile';
import QuestionModal from './components/QuestionModal';

const App: React.FC = () => {
  const [board, setBoard] = useState<TileState[]>(generateInitialBoard());
  const [currentTurn, setCurrentTurn] = useState<Team.TEAM_1 | Team.TEAM_2>(Team.TEAM_1);
  const [winner, setWinner] = useState<Team | null>(null);
  const [selectedTile, setSelectedTile] = useState<TileState | null>(null);
  const [showWinCelebration, setShowWinCelebration] = useState(false);

  const handleTileClick = (tile: TileState) => {
    if (winner || selectedTile) return;
    setSelectedTile(tile);
  };

  const handleQuestionClose = (result: 'correct' | 'wrong' | 'neutral') => {
    if (!selectedTile) return;

    const newStatus = result === 'correct' ? currentTurn : Team.NEUTRAL;
    
    const newBoard = board.map(t => 
      t.id === selectedTile.id ? { ...t, status: newStatus } : t
    );

    setBoard(newBoard);
    setSelectedTile(null);

    // Check for win
    if (result === 'correct' && checkWinCondition(currentTurn, newBoard)) {
      setWinner(currentTurn);
      setShowWinCelebration(true);
      return;
    }

    // Toggle turn
    setCurrentTurn(currentTurn === Team.TEAM_1 ? Team.TEAM_2 : Team.TEAM_1);
  };

  const resetGame = () => {
    setBoard(generateInitialBoard());
    setCurrentTurn(Team.TEAM_1);
    setWinner(null);
    setSelectedTile(null);
    setShowWinCelebration(false);
  };

  // Group tiles by row for rendering
  const rows: TileState[][] = [];
  for (let i = 0; i < 7; i++) {
    rows.push(board.filter(t => t.row === i));
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      {/* Header / HUD */}
      <div className="w-full max-w-4xl flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div className={`p-4 rounded-2xl transition-all duration-500 border-b-4 ${currentTurn === Team.TEAM_1 ? 'border-orange-500 scale-110 shadow-xl shadow-orange-500/20' : 'border-transparent opacity-50'}`}>
          <div className="text-xs uppercase font-black tracking-widest text-orange-400">Na tahu</div>
          <div className="text-2xl font-black text-white">{TEAM_NAMES[Team.TEAM_1]}</div>
        </div>

        <div className="text-center">
          <h1 className="text-5xl font-black italic tracking-tighter text-yellow-500 drop-shadow-[0_0_15px_rgba(234,179,8,0.5)]">AZ KVÍZ</h1>
          <p className="text-slate-400 font-bold uppercase text-xs tracking-[0.3em] mt-1">Týmová Bitva</p>
        </div>

        <div className={`p-4 rounded-2xl transition-all duration-500 border-b-4 text-right ${currentTurn === Team.TEAM_2 ? 'border-blue-500 scale-110 shadow-xl shadow-blue-500/20' : 'border-transparent opacity-50'}`}>
          <div className="text-xs uppercase font-black tracking-widest text-blue-400">Na tahu</div>
          <div className="text-2xl font-black text-white">{TEAM_NAMES[Team.TEAM_2]}</div>
        </div>
      </div>

      {/* Game Board */}
      <div className="hex-grid mb-12 select-none">
        {rows.map((row, rIdx) => (
          <div key={rIdx} className="hex-row">
            {row.map(tile => (
              <Tile 
                key={tile.id} 
                tile={tile} 
                onClick={handleTileClick} 
                isCurrentTurn={!winner} 
              />
            ))}
          </div>
        ))}
      </div>

      {/* Footer Info */}
      {!winner && (
        <div className="text-center text-slate-500 max-w-md">
          <p className="text-sm font-medium">
            Propojte <span className="text-white font-bold">všechny tři strany</span> pyramidy svým týmovým polem.
            Kliknutím na písmeno vygenerujete otázku pomocí Gemini AI.
          </p>
        </div>
      )}

      {/* Question Modal */}
      {selectedTile && (
        <QuestionModal 
          tile={selectedTile} 
          team={currentTurn} 
          onClose={handleQuestionClose} 
        />
      )}

      {/* Win Modal */}
      {showWinCelebration && winner && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4">
          <div className={`text-center p-12 rounded-3xl border-8 ${winner === Team.TEAM_1 ? 'border-orange-500 shadow-[0_0_50px_rgba(249,115,22,0.5)]' : 'border-blue-500 shadow-[0_0_50px_rgba(59,130,246,0.5)]'}`}>
            <h2 className="text-6xl font-black mb-4 uppercase italic">Vítězství!</h2>
            <p className="text-4xl font-bold mb-8">
              Tým <span className={winner === Team.TEAM_1 ? 'text-orange-500' : 'text-blue-500'}>
                {TEAM_NAMES[winner].toUpperCase()}
              </span> ovládl pyramidu!
            </p>
            <button 
              onClick={resetGame}
              className="bg-yellow-500 hover:bg-yellow-400 text-black px-12 py-4 rounded-full text-2xl font-black transition-transform active:scale-90"
            >
              HRÁT ZNOVU
            </button>
          </div>
        </div>
      )}

      {winner && !showWinCelebration && (
        <button 
          onClick={resetGame}
          className="mt-4 text-slate-500 hover:text-white font-bold uppercase text-xs tracking-widest"
        >
          Nová Hra
        </button>
      )}
    </div>
  );
};

export default App;
