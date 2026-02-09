
import React, { useState } from 'react';
import Layout from './components/Layout';
import ConjugatorMode from './components/ConjugatorMode';
import ReverseMode from './components/ReverseMode';

export type DifficultyLevel = 1 | 2 | 3 | 4;

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'flashcard' | 'identify'>('flashcard');
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(1);

  return (
    <Layout>
      <div className="flex flex-col items-center gap-3 mb-4">
        {/* Modu hautatzailea */}
        <div className="bg-gray-100 p-1 rounded-xl flex gap-1 shadow-inner">
          <button 
            onClick={() => setActiveTab('flashcard')}
            className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${activeTab === 'flashcard' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <i className="fas fa-layer-group mr-2"></i>Flashcards
          </button>
          <button 
            onClick={() => setActiveTab('identify')}
            className={`px-4 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all ${activeTab === 'identify' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <i className="fas fa-search mr-2"></i>Identifikatu
          </button>
        </div>

        {/* Maila hautatzailea */}
        <div className="flex items-center gap-2">
          <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest mr-1">Maila:</span>
          <div className="flex gap-1">
            {([1, 2, 3, 4] as DifficultyLevel[]).map((l) => (
              <button
                key={l}
                onClick={() => setDifficulty(l)}
                className={`w-7 h-7 rounded-lg text-[10px] font-black transition-all border-2 ${difficulty === l ? 'border-emerald-600 bg-emerald-600 text-white' : 'border-gray-100 bg-white text-gray-400 hover:border-gray-200'}`}
              >
                {l}
              </button>
            ))}
          </div>
          <p className="text-[9px] font-bold text-gray-400 ml-2 uppercase italic">
            {difficulty === 1 && "Oraina / Iragana"}
            {difficulty === 2 && "Baldintza / Hipot."}
            {difficulty === 3 && "Ahalera"}
            {difficulty === 4 && "Subjuntiboa"}
          </p>
        </div>
      </div>
      
      {activeTab === 'flashcard' ? 
        <ConjugatorMode difficulty={difficulty} /> : 
        <ReverseMode difficulty={difficulty} />
      }
    </Layout>
  );
};

export default App;
