
import React, { useState, useMemo, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { VERB_DATA, TENSE_NAMES, SUBJECT_FULL_NAMES } from '../constants';
import { DifficultyLevel } from '../App';

type CaseType = 'nor' | 'nor-nork' | 'nor-nori' | 'nor-nori-nork';

const TENSES_BY_LEVEL: Record<DifficultyLevel, string[]> = {
  1: ['oraina', 'iragana'],
  2: ['baldintza', 'hipotetikoa', 'hipotetikoa_oraina', 'hipotetikoa_iragana'],
  3: ['ahalera', 'ahalera_oraina', 'ahalera_iragana', 'ahalera_alegiazkoa', 'ahalera', 'ahalera_iragana_n3k', 'ahalera_alegiazkoa_n3k'],
  4: ['subjuntiboa_oraina', 'subjuntiboa_iragana', 'subjuntiboa_oraina_n3k', 'subjuntiboa_iragana_n3k']
};

interface Props {
  difficulty: DifficultyLevel;
}

const ConjugatorMode: React.FC<Props> = ({ difficulty }) => {
  const [caseType, setCaseType] = useState<CaseType>('nor');
  const [tense, setTense] = useState<string>('oraina');
  
  const [nor, setNor] = useState<string>('ni');
  const [nork, setNork] = useState<string>('nik');
  const [nori, setNori] = useState<string>('niri');
  const [objNum, setObjNum] = useState<'singularra' | 'plurala'>('singularra');

  const [isRevealed, setIsRevealed] = useState(false);
  const [stats, setStats] = useState({ correct: 0, failed: 0 });

  const subjectsNor = ["ni", "hi", "hura", "gu", "zu", "zuek", "haiek"];
  const subjectsNork = ["nik", "hik", "hark", "guk", "zuk", "zuek", "haiek"];
  const indirectNori = ["niri", "hiri", "hari", "guri", "zuri", "zuei", "haiei"];

  const cumulativeTenses = useMemo(() => {
    let tenses: string[] = [];
    for (let i = 1; i <= difficulty; i++) {
      tenses = [...tenses, ...TENSES_BY_LEVEL[i as DifficultyLevel]];
    }
    return Array.from(new Set(tenses));
  }, [difficulty]);

  const availableTenses = useMemo(() => {
    let source: any = {};
    if (caseType === 'nor') source = VERB_DATA.izan.nor;
    else if (caseType === 'nor-nork') source = VERB_DATA.ukan["nor-nork"];
    else if (caseType === 'nor-nori') source = VERB_DATA.izan["nor-nori"];
    else source = VERB_DATA.ukan["nor-nori-nork"];
    
    const keys = Object.keys(source);
    return cumulativeTenses.filter(t => keys.includes(t));
  }, [caseType, cumulativeTenses]);

  useEffect(() => {
    if (availableTenses.length > 0 && !availableTenses.includes(tense)) {
      setTense(availableTenses[0]);
    }
    setIsRevealed(false);
  }, [caseType, availableTenses, difficulty]);

  const result = useMemo(() => {
    try {
      if (caseType === 'nor') return (VERB_DATA.izan.nor[tense] as any)?.[nor];
      if (caseType === 'nor-nork') {
        const data = VERB_DATA.ukan["nor-nork"][tense];
        if (tense === 'oraina' || tense === 'iragana' || tense === 'baldintza') {
          return (data as any)?.[nor]?.[nork];
        } else {
          return (data as any)?.[objNum]?.[nork];
        }
      }
      if (caseType === 'nor-nori') return (VERB_DATA.izan["nor-nori"][tense] as any)?.[nor]?.[nori];
      if (caseType === 'nor-nori-nork') {
        const data = VERB_DATA.ukan["nor-nori-nork"][tense];
        return (data as any)?.[objNum]?.[nori]?.[nork];
      }
    } catch (e) { return null; }
    return null;
  }, [caseType, tense, nor, nork, nori, objNum]);

  const color = useMemo(() => {
    switch (caseType) {
      case 'nor-nork': return 'blue';
      case 'nor-nori': return 'orange';
      case 'nor-nori-nork': return 'purple';
      default: return 'emerald';
    }
  }, [caseType]);

  const handleStatUpdate = (type: 'correct' | 'failed') => {
    setStats(prev => ({ ...prev, [type]: prev[type] + 1 }));
    setIsRevealed(false);
  };

  const statsElement = (
    <div className="flex items-center gap-3 bg-gray-50 px-3 py-1 rounded-full border border-gray-100 shadow-sm">
      <span className="text-emerald-600 font-bold text-[10px]">✅ {stats.correct}</span>
      <div className="w-px h-3 bg-gray-200"></div>
      <span className="text-red-500 font-bold text-[10px]">❌ {stats.failed}</span>
    </div>
  );

  const statsPortal = document.getElementById('stats-placeholder') 
    ? ReactDOM.createPortal(statsElement, document.getElementById('stats-placeholder')!) 
    : null;

  return (
    <div className="max-w-2xl mx-auto space-y-3 animate-in fade-in duration-500 pb-4">
      {statsPortal}

      <section className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <h3 className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Kasua</h3>
            <div className="flex flex-wrap gap-1">
              {(['nor', 'nor-nork', 'nor-nori', 'nor-nori-nork'] as CaseType[]).map(c => (
                <button
                  key={c}
                  onClick={() => setCaseType(c)}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black transition-all border ${caseType === c ? `border-${color}-600 bg-${color}-50 text-${color}-700 shadow-sm` : 'border-gray-50 bg-gray-50 text-gray-400 hover:border-gray-200'}`}
                >
                  {c.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1.5">Denbora</h3>
            <div className="relative">
              <select
                value={tense}
                onChange={(e) => setTense(e.target.value)}
                className={`w-full p-2 rounded-lg text-[10px] font-bold appearance-none bg-gray-50 border border-transparent focus:border-${color}-600 focus:outline-none transition-all text-gray-700 cursor-pointer`}
              >
                {availableTenses.map(t => (
                  <option key={t} value={t}>
                    {TENSE_NAMES[t]?.toUpperCase() || t.replace('_', ' ').toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 space-y-2.5">
        {['nor', 'nor-nork', 'nor-nori'].includes(caseType) && (
          <div className="flex items-center gap-3">
            <p className="text-[9px] font-bold text-gray-400 uppercase w-8">NOR</p>
            <div className="flex flex-wrap gap-1">
              {subjectsNor.map(s => (
                <button key={s} onClick={() => setNor(s)} className={`w-8 h-7 rounded-md text-[9px] font-black transition-all ${nor === s ? `bg-${color}-600 text-white shadow-sm` : 'bg-gray-50 text-gray-400 border border-transparent hover:border-gray-100'}`}>{s.toUpperCase()}</button>
              ))}
            </div>
          </div>
        )}

        {['nor-nori', 'nor-nori-nork'].includes(caseType) && (
          <div className="flex items-center gap-3">
            <p className="text-[9px] font-bold text-gray-400 uppercase w-8">NORI</p>
            <div className="flex flex-wrap gap-1">
              {indirectNori.map(s => (
                <button key={s} onClick={() => setNori(s)} className={`px-2 h-7 rounded-md text-[9px] font-black transition-all ${nori === s ? `bg-${color}-600 text-white shadow-sm` : 'bg-gray-50 text-gray-400 border border-transparent hover:border-gray-100'}`}>{s.toUpperCase()}</button>
              ))}
            </div>
          </div>
        )}

        {['nor-nork', 'nor-nori-nork'].includes(caseType) && (
          <div className="flex items-center gap-3">
            <p className="text-[9px] font-bold text-gray-400 uppercase w-8">NORK</p>
            <div className="flex flex-wrap gap-1">
              {subjectsNork.map(s => (
                <button key={s} onClick={() => setNork(s)} className={`w-8 h-7 rounded-md text-[9px] font-black transition-all ${nork === s ? `bg-${color}-600 text-white shadow-sm` : 'bg-gray-50 text-gray-400 border border-transparent hover:border-gray-100'}`}>{s.toUpperCase()}</button>
              ))}
            </div>
          </div>
        )}

        {((caseType === 'nor-nork' && !['oraina', 'iragana', 'baldintza'].includes(tense)) || caseType === 'nor-nori-nork') && (
          <div className="flex items-center gap-3 pt-1 border-t border-gray-50">
            <p className="text-[9px] font-bold text-gray-400 uppercase w-8">NOR #</p>
            <div className="flex gap-1">
              {(['singularra', 'plurala'] as const).map(n => (
                <button key={n} onClick={() => setObjNum(n)} className={`px-3 h-7 rounded-md text-[9px] font-black transition-all ${objNum === n ? `bg-${color}-600 text-white shadow-sm` : 'bg-gray-50 text-gray-400 border border-transparent hover:border-gray-100'}`}>{n === 'singularra' ? 'HURA' : 'HAIEK'}</button>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="flex justify-center pt-2">
        <div className="perspective-1000 w-full max-w-[260px] aspect-[4/5]">
          <div className={`card-inner relative w-full h-full cursor-pointer ${isRevealed ? 'card-flipped' : ''}`} onClick={() => !isRevealed && setIsRevealed(true)}>
            <div className="card-front absolute w-full h-full bg-white rounded-2xl shadow-md border border-gray-100 flex flex-col items-center justify-center p-4 text-center">
              <div className={`w-10 h-10 rounded-full bg-${color}-50 flex items-center justify-center mb-3`}>
                  <i className={`fas fa-bolt text-lg text-${color}-600`}></i>
              </div>
              <div className="space-y-1 mb-4">
                 <div className="flex gap-1 items-center justify-center flex-wrap">
                    <span className="bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded text-[9px] font-black uppercase">
                      {SUBJECT_FULL_NAMES[nork] || SUBJECT_FULL_NAMES[nor]}
                    </span>
                    {caseType.includes('nori') && <i className="fas fa-arrow-right text-[7px] text-gray-300"></i>}
                    {caseType.includes('nori') && <span className="bg-gray-100 text-gray-700 px-1.5 py-0.5 rounded text-[9px] font-black uppercase">{SUBJECT_FULL_NAMES[nori]}</span>}
                 </div>
                 <p className="text-gray-400 font-bold text-[9px] uppercase tracking-widest">{TENSE_NAMES[tense]}</p>
              </div>
              <span className={`text-[9px] font-black text-${color}-600 uppercase tracking-widest animate-pulse`}>Irakurri emaitza</span>
            </div>
            <div className="card-back absolute w-full h-full bg-white rounded-2xl shadow-lg border-2 border-emerald-500 flex flex-col p-4">
              <div className="flex-1 flex flex-col items-center justify-center">
                 <span className="text-[8px] font-black text-emerald-400 uppercase tracking-widest mb-1 block">Zuzena:</span>
                 <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-2.5 w-full text-center">
                   <h4 className="text-xl font-black text-emerald-700 basque-font truncate">
                     {result || "---"}
                   </h4>
                 </div>
              </div>
              <div className="grid grid-cols-2 gap-2 mt-4">
                <button onClick={(e) => { e.stopPropagation(); handleStatUpdate('correct'); }} className="py-2.5 bg-emerald-600 text-white rounded-lg font-black text-[9px] uppercase tracking-wider flex items-center justify-center gap-2">
                  <i className="fas fa-check"></i> BAI
                </button>
                <button onClick={(e) => { e.stopPropagation(); handleStatUpdate('failed'); }} className="py-2.5 bg-white border border-red-100 text-red-500 rounded-lg font-black text-[9px] uppercase tracking-wider flex items-center justify-center gap-2">
                  <i className="fas fa-times"></i> EZ
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConjugatorMode;
