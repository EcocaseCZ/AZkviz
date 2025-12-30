
import React, { useState, useEffect } from 'react';
import { TileState, QuestionData, Team } from '../types';
import { fetchQuestion } from '../services/geminiService';

interface QuestionModalProps {
  tile: TileState;
  team: Team;
  onClose: (result: 'correct' | 'wrong' | 'neutral') => void;
}

const QuestionModal: React.FC<QuestionModalProps> = ({ tile, team, onClose }) => {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<QuestionData | null>(null);
  const [userInput, setUserInput] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [showResult, setShowResult] = useState<'none' | 'success' | 'fail'>('none');

  useEffect(() => {
    const load = async () => {
      const question = await fetchQuestion(tile.letter);
      setData(question);
      setLoading(false);
    };
    load();
  }, [tile.letter]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!data || showResult !== 'none') return;

    // Basic normalization for Czech characters and casing
    const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim();
    
    if (normalize(userInput) === normalize(data.answer)) {
      setShowResult('success');
      setTimeout(() => onClose('correct'), 1500);
    } else {
      setShowResult('fail');
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-slate-800 p-8 rounded-2xl border border-slate-700 shadow-2xl text-center max-w-md w-full">
          <div className="animate-spin w-12 h-12 border-4 border-yellow-500 border-t-transparent rounded-full mx-auto mb-4"></div>
          <p className="text-xl font-semibold">Gemini připravuje otázku pro písmeno {tile.letter}...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className={`bg-slate-800 p-8 rounded-2xl border-4 ${team === Team.TEAM_1 ? 'border-orange-500' : 'border-blue-500'} shadow-2xl max-w-xl w-full`}>
        <div className="flex justify-between items-start mb-6">
          <h2 className="text-3xl font-black uppercase tracking-tighter">
            Písmeno <span className="text-yellow-400">{tile.letter}</span>
          </h2>
          <div className={`px-4 py-1 rounded-full text-sm font-bold uppercase ${team === Team.TEAM_1 ? 'bg-orange-500' : 'bg-blue-500'}`}>
            Tým {team === Team.TEAM_1 ? 'Oranžový' : 'Modrý'}
          </div>
        </div>

        <p className="text-xl mb-8 leading-relaxed font-medium text-slate-200 italic">
          "{data?.question}"
        </p>

        {showResult === 'none' ? (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                autoFocus
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                placeholder="Vaše odpověď..."
                className="w-full bg-slate-900 border-2 border-slate-700 rounded-xl px-6 py-4 text-2xl focus:border-yellow-500 outline-none transition-all uppercase font-bold text-center"
              />
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-1 bg-yellow-500 hover:bg-yellow-400 text-black font-black py-4 rounded-xl text-xl transition-all active:scale-95"
              >
                ODPOVĚDĚT
              </button>
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="px-6 bg-slate-700 hover:bg-slate-600 font-bold rounded-xl transition-all"
              >
                💡 Nápověda
              </button>
            </div>

            {showHint && (
              <p className="text-center text-slate-400 animate-bounce">
                Nápověda: {data?.hint}
              </p>
            )}

            <button
              type="button"
              onClick={() => onClose('neutral')}
              className="w-full text-slate-500 hover:text-slate-300 text-sm mt-4 font-semibold"
            >
              VZDÁT OTÁZKU (POLÍČKO ZČERNÁ)
            </button>
          </form>
        ) : (
          <div className="text-center py-10 animate-pulse">
            {showResult === 'success' ? (
              <div>
                <span className="text-6xl mb-4 block">✅</span>
                <p className="text-4xl font-black text-green-500">SPRÁVNĚ!</p>
                <p className="text-xl mt-2 text-slate-400">Odpověď: {data?.answer}</p>
              </div>
            ) : (
              <div>
                <span className="text-6xl mb-4 block">❌</span>
                <p className="text-4xl font-black text-red-500">ŠPATNĚ!</p>
                <p className="text-xl mt-2 text-slate-400">Správná odpověď byla: <span className="text-white">{data?.answer}</span></p>
                <button
                  onClick={() => onClose('neutral')}
                  className="mt-8 bg-slate-700 px-8 py-3 rounded-full font-bold hover:bg-slate-600 transition-all"
                >
                  POKRAČOVAT (POLÍČKO ZČERNÁ)
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default QuestionModal;
