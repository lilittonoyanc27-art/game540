/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  X, 
  ChevronRight, 
  CheckCircle2, 
  XCircle, 
  BookOpen, 
  Play, 
  RotateCcw,
  Volume2,
  TableProperties
} from 'lucide-react';
import { SPANISH_PRONUNCIATION_RULES, VOCABULARY_WORDS, type WordPair } from './data';

// --- Utility Functions ---
const shuffleArray = <T,>(array: T[]): T[] => {
  return [...array].sort(() => Math.random() - 0.5);
};

// --- Components ---

const GrammarTip = ({ rule }: { rule: typeof SPANISH_PRONUNCIATION_RULES[0] }) => (
  <motion.div 
    initial={{ opacity: 0, y: -20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white rounded-2xl p-4 text-gray-800 shadow-lg border-l-8 border-yellow-400 mb-6"
  >
    <div className="flex items-start gap-3">
      <div className="bg-yellow-400 p-2 rounded-full mt-1">
        <BookOpen size={18} className="text-white" />
      </div>
      <div>
        <h4 className="font-bold text-lg leading-tight">{rule.title}</h4>
        <p className="text-sm text-gray-600 mt-1">{rule.description}</p>
        <div className="mt-2 flex flex-wrap gap-2">
           {rule.examples.map((ex, i) => (
             <span key={i} className="text-xs bg-gray-100 px-2 py-1 rounded-md border border-gray-200">
               <span className="font-bold">{ex.original}</span>: {ex.translation}
             </span>
           ))}
        </div>
      </div>
    </div>
  </motion.div>
);

export default function App() {
  const [view, setView] = useState<'menu' | 'matching' | 'finished'>('menu');
  const [hearts, setHearts] = useState(10);
  
  // Matching Game State
  const [selectedSpa, setSelectedSpa] = useState<number | null>(null);
  const [selectedArm, setSelectedArm] = useState<number | null>(null);
  const [matchedIds, setMatchedIds] = useState<Set<number>>(new Set());
  const [matchingWords, setMatchingWords] = useState<{ spa: WordPair[], arm: WordPair[] }>({ spa: [], arm: [] });

  // Initialize matching game
  const startMatching = () => {
    const spa = shuffleArray(VOCABULARY_WORDS);
    const arm = shuffleArray(VOCABULARY_WORDS);
    setMatchingWords({ spa, arm });
    setMatchedIds(new Set());
    setSelectedSpa(null);
    setSelectedArm(null);
    setHearts(10);
    setView('matching');
  };

  const handleMatch = (id: number, type: 'spa' | 'arm') => {
    if (type === 'spa') {
      if (selectedSpa === id) setSelectedSpa(null);
      else setSelectedSpa(id);
    } else {
      if (selectedArm === id) setSelectedArm(null);
      else setSelectedArm(id);
    }
  };

  useEffect(() => {
    if (selectedSpa !== null && selectedArm !== null) {
      if (selectedSpa === selectedArm) {
        setMatchedIds(prev => new Set(prev).add(selectedSpa));
        setSelectedSpa(null);
        setSelectedArm(null);
      } else {
        // Wrong match feedback
        setHearts(h => Math.max(0, h - 1));
        const timer = setTimeout(() => {
          setSelectedSpa(null);
          setSelectedArm(null);
        }, 800);
        return () => clearTimeout(timer);
      }
    }
  }, [selectedSpa, selectedArm]);

  useEffect(() => {
    if (hearts === 0) {
      setTimeout(() => {
        alert("Խաղն ավարտվեց! Փորձենք նորից:");
        startMatching();
      }, 500);
    }
  }, [hearts]);

  useEffect(() => {
    if (matchedIds.size === VOCABULARY_WORDS.length && VOCABULARY_WORDS.length > 0) {
      setView('finished');
    }
  }, [matchedIds]);

  const progress = (matchedIds.size / VOCABULARY_WORDS.length) * 100;

  return (
    <div className="min-h-screen bg-[#24A1DE] text-white font-sans selection:bg-blue-300 overflow-hidden flex flex-col">
      {/* Main Container */}
      <div className="flex-1 w-full max-w-2xl mx-auto flex flex-col p-4">
        
        {/* Header */}
        <header className="flex items-center gap-4 mb-4">
          <button 
            onClick={() => setView('menu')}
            className="p-1 hover:bg-white/20 rounded-full transition-colors"
          >
            <X size={28} />
          </button>
          
          <div className="flex-1">
             <div className="w-full h-3 bg-gray-200/20 rounded-full overflow-hidden">
                <motion.div 
                  className="h-full bg-blue-400"
                  animate={{ width: `${progress}%` }}
                />
              </div>
          </div>

          <div className="flex items-center gap-1.5 bg-white/20 px-3 py-1.5 rounded-full font-bold">
            <Heart className="text-red-400 fill-red-400" size={20} />
            <span>{hearts}</span>
          </div>
        </header>

        {/* Views */}
        <main className="flex-1 flex flex-col pt-4">
          <AnimatePresence mode="wait">
            {view === 'menu' && (
              <motion.div 
                key="menu"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1 flex flex-col items-center justify-center text-center space-y-8"
              >
                <div className="w-32 h-32 bg-white rounded-3xl flex items-center justify-center shadow-2xl rotate-3">
                  <TableProperties size={64} className="text-[#24A1DE]" />
                </div>
                <div>
                  <h1 className="text-4xl font-extrabold mb-2">Բառերի համընկնում</h1>
                  <p className="opacity-80 text-lg">Իմացիր իսպաներեն բառերը</p>
                </div>

                <div className="w-full">
                  <button 
                    onClick={startMatching}
                    className="w-full py-5 bg-[#FFC800] text-blue-900 rounded-2xl font-bold text-2xl shadow-lg border-b-4 border-yellow-600 hover:scale-[1.02] active:scale-95 transition-all"
                  >
                    Սկսել խաղը
                  </button>
                </div>
              </motion.div>
            )}

            {view === 'matching' && (
              <motion.div 
                key="matching"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex-1 flex flex-col h-full overflow-hidden"
              >
                {/* Spanish Stress Theory visible at top */}
                <GrammarTip rule={SPANISH_PRONUNCIATION_RULES[1]} />
                
                <h2 className="text-2xl font-extrabold text-center mb-6">Համապատասխանեցրեք բառերը</h2>
                
                <div className="flex-1 overflow-y-auto px-1 pb-20 custom-scrollbar">
                  <div className="grid grid-cols-2 gap-4">
                    {/* Spanish Column */}
                    <div className="space-y-3">
                      {matchingWords.spa.map((word) => (
                        <motion.button
                          key={`spa-${word.id}`}
                          onClick={() => !matchedIds.has(word.id) && handleMatch(word.id, 'spa')}
                          className={`w-full py-3 px-4 rounded-xl font-medium border-b-4 transition-all min-h-[60px] flex items-center justify-center text-center
                            ${matchedIds.has(word.id) 
                              ? 'bg-gray-200/20 border-transparent text-gray-400 opacity-30 cursor-default' 
                              : selectedSpa === word.id
                                ? 'bg-blue-100 border-blue-400 text-[#24A1DE] scale-95'
                                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 shadow-sm'
                            }
                          `}
                        >
                          {word.id === selectedSpa && selectedArm !== null && selectedSpa !== selectedArm ? (
                            <motion.span animate={{ x: [-2, 2, -2, 2, 0] }} transition={{ duration: 0.4 }}>{word.spanish}</motion.span>
                          ) : word.spanish}
                        </motion.button>
                      ))}
                    </div>

                    {/* Armenian Column */}
                    <div className="space-y-3">
                      {matchingWords.arm.map((word) => (
                        <motion.button
                          key={`arm-${word.id}`}
                          onClick={() => !matchedIds.has(word.id) && handleMatch(word.id, 'arm')}
                          className={`w-full py-3 px-4 rounded-xl font-medium border-b-4 transition-all min-h-[60px] flex items-center justify-center text-center
                            ${matchedIds.has(word.id) 
                              ? 'bg-gray-200/20 border-transparent text-gray-400 opacity-30 cursor-default' 
                              : selectedArm === word.id
                                ? 'bg-blue-100 border-blue-400 text-[#24A1DE] scale-95'
                                : 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50 shadow-sm'
                            }
                          `}
                        >
                           {word.id === selectedArm && selectedSpa !== null && selectedSpa !== selectedArm ? (
                            <motion.span animate={{ x: [-2, 2, -2, 2, 0] }} transition={{ duration: 0.4 }}>{word.armenian}</motion.span>
                          ) : word.armenian}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {view === 'finished' && (
              <motion.div 
                key="finished"
                className="flex-1 flex flex-col items-center justify-center text-center space-y-6"
              >
                <div className="text-7xl">🎉</div>
                <h1 className="text-4xl font-extrabold">Գերազանց է!</h1>
                <p className="text-xl opacity-80">Դուք սովորեցիք բոլոր բառերը:</p>
                <button 
                  onClick={() => setView('menu')}
                  className="w-full py-4 bg-white text-[#24A1DE] rounded-2xl font-bold text-xl shadow-lg hover:bg-gray-100 transition-all font-sans"
                >
                  Կրկնել
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}
