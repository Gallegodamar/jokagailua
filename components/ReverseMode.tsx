
import React, { useState, useMemo, useEffect, useCallback } from 'react';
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

interface VerbConfig {
  caseType: CaseType;
  tense: string;
  nor: string;
  nork: string;
  nori: string;
  objNum: 'singularra' | 'plurala';
}

interface Props {
  difficulty: DifficultyLevel;
}

const ReverseMode: React.FC<Props> = ({ difficulty }) => {
  const [targetVerb, setTargetVerb] = useState("");
  const [correctConfig, setCorrectConfig] = useState<VerbConfig | null>(null);
  
  const [caseType, setCaseType] = useState<CaseType>('nor');
  const [tense, setTense] = useState<string>('oraina');
  const [nor, setNor] = useState<string>('ni');
  const [nork, setNork] = useState<string>('nik');
  const [nori, setNori] = useState<string>('niri');
  const [objNum, setObjNum] = useState<'singularra' | 'plurala'>('singularra');

  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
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
  }, [caseType, availableTenses]);

  const pickRandomVerb = useCallback(() => {
    const cases: CaseType[] = ['nor', 'nor-nork', 'nor-nori', 'nor-nori-nork'];
    const randomCase = cases[Math.floor(Math.random() * cases.length)];
    
    let source: any;
    if (randomCase === 'nor') source = VERB_DATA.izan.nor;
    else if (randomCase === 'nor-nork') source = VERB_DATA.ukan["nor-nork"];
    else if (randomCase === 'nor-nori') source = VERB_DATA.izan["nor-nori"];
    else source = VERB_DATA.ukan["nor-nori-nork"];

    const keys = Object.keys(source);
    const allowedTenses = cumulativeTenses.filter(t => keys.includes(t));
    
    if (allowedTenses.length === 0) return pickRandomVerb();
    
    const randomTense = allowedTenses[Math.floor(Math.random() * allowedTenses.length)];
    const tenseData = source[randomTense];

    let verb = "";
    let config: VerbConfig = {
      caseType: randomCase,
      tense: randomTense,
      nor: 'ni', nork: 'nik', nori: 'niri', objNum: 'singularra'
    };

    try {
      if (randomCase === 'nor') {
        config.nor = subjectsNor[Math.floor(Math.random() * subjectsNor.length)];
        verb = tenseData[config.nor];
      } else if (randomCase === 'nor-nork') {
        config.nork = subjectsNork[Math.floor(Math.random() * subjectsNork.length)];
        if (['oraina', 'iragana', 'baldintza'].includes(randomTense)) {
          config.nor = subjectsNor[Math.floor(Math.random() * subjectsNor.length)];
          verb = tenseData[config.nor][config.nork];
        } else {
          config.objNum = Math.random() > 0.5 ? 'singularra' : 'plurala';
          verb = tenseData[config.objNum][config.nork];
        }
      } else if (randomCase === 'nor-nori') {
        config.nor = subjectsNor[Math.floor(Math.random() * subjectsNor.length)];
        config.nori = indirectNori[Math.floor(Math.random() * indirectNori.length)];
        verb = tenseData[config.nor][config.nori];
      } else {
        config.objNum = Math.random() > 0.5 ? 'singularra' : 'plurala';
        config.nori = indirectNori[Math.floor(Math.random() * indirectNori.length)];
        config.nork = subjectsNork[Math.floor(Math.random() * subjectsNork.length)];
        verb = tenseData[config.objNum][config.nori][config.nork];
      }
    } catch (e) { return pickRandomVerb(); }

    if (!verb || verb === "---") return pickRandomVerb();
    setTargetVerb(verb);
    setCorrectConfig(config);
    setFeedback(null);
  }, [cumulativeTenses]);

  useEffect(() => {
    pickRandomVerb();
  }, [difficulty, pickRandomVerb]);

  const handleCheck = () => {
    let calculatedVerb = "";
    try {
        if (caseType === 'nor') calculatedVerb = (VERB_DATA.izan.nor[tense] as any)?.[nor];
        else if (caseType === 'nor-nork') {
          const data = VERB_DATA.ukan["nor-nork"][tense];
          calculatedVerb = (['oraina', 'iragana', 'baldintza'].includes(tense)) ? (data as any)?.[nor]?.[nork] : (data as any)?.[objNum]?.[nork];
        }
        else if (caseType === 'nor-nori') calculatedVerb = (VERB_DATA.izan["nor-nori"][tense] as any)?.[nor]?.[nori];
        else calculatedVerb = (VERB_DATA.ukan["nor-nori-nork"][tense] as any)?.[objNum]?.[nori]?.[nork];
    } catch (e) {}

    if (calculatedVerb === targetVerb) {
      setFeedback('correct');
      setStats(s => ({ ...s, correct: s.correct + 1 }));
    } else {
      setFeedback('wrong');
      setStats(s => ({ ...s, failed: s.failed + 1 }));
    }
  };

  const handleReveal = () => {
    if (!correctConfig) return;
    setCaseType(correctConfig.caseType);
    setTense(correctConfig.tense);
    setNor(correctConfig.nor);
    setNork(correctConfig.nork);
    setNori(correctConfig.nori);
    setObjNum(correctConfig.objNum);
    setFeedback(null);
  };

  const color = useMemo(() => {
    switch (caseType) {
      case 'nor-nork': return 'blue';
      case 'nor-nori': return 'orange';
      case 'nor-nori-nork': return 'purple';
      default: return 'emerald';
    }
  }, [caseType]);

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

      <div className="bg-white p-6 rounded-3xl shadow-md border border-gray-100 text-center relative overflow-hidden">
        <div className={`absolute top-0 left-0 w-1 h-full bg-${color}-600`}></div>
        <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Identifikatu adizki hau:</p>
        <h2 className={`text-4xl font-black text-${color}-700 basque-font mb-2`}>{targetVerb.toUpperCase()}</h2>
        {feedback && (
          <div className={`text-[10px] font-bold uppercase tracking-widest ${feedback === 'correct' ? 'text-emerald-500' : 'text-red-500'} animate-bounce`}>
            {feedback === 'correct' ? '¡Oso ondo!' : 'Saiatu berriro!'}
          </div>
        )}
      </div>

      <section className="bg-white p-3 rounded-2xl shadow-sm border border-gray-100 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <h3 className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Kasua</h3>
            <div className="flex flex-wrap gap-1">
              {(['nor', 'nor-nork', 'nor-nori', 'nor-nori-nork'] as CaseType[]).map(c => (
                <button
                  key={c}
                  onClick={() => { setCaseType(c); setFeedback(null); }}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black transition-all border ${caseType === c ? `border-${color}-600 bg-${color}-50 text-${color}-700 shadow-sm` : 'border-gray-50 bg-gray-50 text-gray-400 hover:border-gray-200'}`}
                >
                  {c.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
          <div className="flex-1">
            <h3 className="text-[9px] font-black text-gray-400 uppercase tracking-widest mb-1">Denbora</h3>
            <select
                value={tense}
                onChange={(e) => { setTense(e.target.value); setFeedback(null); }}
                className={`w-full p-2 rounded-lg text-[10px] font-bold bg-gray-50 border border-transparent focus:border-${color}-600 focus:outline-none transition-all text-gray-700 cursor-pointer`}
              >
                {availableTenses.map(t => (
                  <option key={t} value={t}>{TENSE_NAMES[t]?.toUpperCase() || t.replace('_', ' ').toUpperCase()}</option>
                ))}
              </select>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-gray-50">
           {['nor', 'nor-nork', 'nor-nori'].includes(caseType) && (
              <div className="flex items-center gap-2">
                <p className="text-[9px] font-bold text-gray-400 uppercase w-8">NOR</p>
                <div className="flex flex-wrap gap-1">
                  {subjectsNor.map(s => (
                    <button key={s} onClick={() => {setNor(s); setFeedback(null);}} className={`w-8 h-7 rounded-md text-[9px] font-black transition-all ${nor === s ? `bg-${color}-600 text-white` : 'bg-gray-50 text-gray-400'}`}>{s.toUpperCase()}</button>
                  ))}
                </div>
              </div>
            )}
            
            {['nor-nori', 'nor-nori-nork'].includes(caseType) && (
              <div className="flex items-center gap-2">
                <p className="text-[9px] font-bold text-gray-400 uppercase w-8">NORI</p>
                <div className="flex flex-wrap gap-1">
                  {indirectNori.map(s => (
                    <button key={s} onClick={() => {setNori(s); setFeedback(null);}} className={`px-2 h-7 rounded-md text-[9px] font-black transition-all ${nori === s ? `bg-${color}-600 text-white` : 'bg-gray-50 text-gray-400'}`}>{s.toUpperCase()}</button>
                  ))}
                </div>
              </div>
            )}

            {['nor-nork', 'nor-nori-nork'].includes(caseType) && (
              <div className="flex items-center gap-2">
                <p className="text-[9px] font-bold text-gray-400 uppercase w-8">NORK</p>
                <div className="flex flex-wrap gap-1">
                  {subjectsNork.map(s => (
                    <button key={s} onClick={() => {setNork(s); setFeedback(null);}} className={`w-8 h-7 rounded-md text-[9px] font-black transition-all ${nork === s ? `bg-${color}-600 text-white` : 'bg-gray-50 text-gray-400'}`}>{s.toUpperCase()}</button>
                  ))}
                </div>
              </div>
            )}

            {((caseType === 'nor-nork' && !['oraina', 'iragana', 'baldintza'].includes(tense)) || caseType === 'nor-nori-nork') && (
              <div className="flex items-center gap-2 pt-1">
                <p className="text-[9px] font-bold text-gray-400 uppercase w-8">OBJ #</p>
                <div className="flex gap-1">
                  {['singularra', 'plurala'].map(n => (
                    <button key={n} onClick={() => {setObjNum(n as any); setFeedback(null);}} className={`px-3 h-7 rounded-md text-[9px] font-black transition-all ${objNum === n ? `bg-${color}-600 text-white` : 'bg-gray-50 text-gray-400'}`}>{n === 'singularra' ? 'HURA' : 'HAIEK'}</button>
                  ))}
                </div>
              </div>
            )}
        </div>
      </section>

      <div className="flex gap-2">
        <button onClick={handleCheck} className={`flex-[2] py-4 bg-${color}-600 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-${color}-100 transform active:scale-95 transition-all`}>
          Egiaztatu
        </button>
        <button onClick={handleReveal} className="flex-1 py-4 bg-gray-100 text-gray-500 rounded-2xl font-black text-[9px] uppercase tracking-widest border border-gray-200 transform active:scale-95 transition-all">
          Erakutsi
        </button>
        {feedback === 'correct' && (
          <button onClick={pickRandomVerb} className="px-6 py-4 bg-gray-900 text-white rounded-2xl font-black text-xs uppercase tracking-widest transform active:scale-95 transition-all">
            <i className="fas fa-arrow-right"></i>
          </button>
        )}
      </div>
    </div>
  );
};

export default ReverseMode;
