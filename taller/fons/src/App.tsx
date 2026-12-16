import { ChallengeRegister, RegisterEntry } from './components/ChallengeRegister';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { RotateCcw, Star, Volume2, VolumeX } from 'lucide-react';
import { FormulaGuideModal } from './components/FormulaGuideModal';
import { TopBar } from './components/TopBar';
import { InclinedPlaneSim } from './components/simulations/InclinedPlaneSim';
import { LeverClassesGame } from './components/simulations/LeverClassesGame';
import { LeverSim } from './components/simulations/LeverSim';
import { PulleySim } from './components/simulations/PulleySim';
import { WinchSim } from './components/simulations/WinchSim';
import {
  BUILDER_PROMPTS,
  INCLINED_CHALLENGES,
  LEVER_CHALLENGES,
  LEVER_OBJECTS,
  PULLEY_CHALLENGES,
  WINCH_CHALLENGES,
} from './data/challenges';
import { ChallengeResult, MachineTab, PlayMode, ProgressMap } from './types/machines';
import { soundFX } from './utils/sound';

const STORAGE_KEY = 'taller_maquines_progress_v2';

const TAB_TITLES: Record<MachineTab, { heading: string; lead: string }> = {
  palanques: {
    heading: 'Palanques i llei de l’equilibri',
    lead: 'Experimenta amb el fulcre, els braços i la força aplicada per entendre els tres gèneres de palanca.',
  },
  generes: {
    heading: 'Gèneres de les palanques en objectes reals',
    lead: 'Localitza el fulcre (F), la resistència (R) i la potència (P) en eines quotidianes i classifica-les.',
  },
  'pla-inclinat': {
    heading: 'Pla inclinat i fregament',
    lead: 'Redueix l’esforç de pujada modificant el pendent i comprova l’efecte del material sobre el fregament.',
  },
  politges: {
    heading: 'Politges simples i polispasts',
    lead: 'Combina politges fixes i mòbils, ajusta la força aplicada i descobreix a partir de quin valor aixeca la càrrega.',
  },
  torn: {
    heading: 'Torn amb cilindre i maneta',
    lead: 'Gira la maneta en cercle, ajusta la força aplicada i els radis i comprova quan venç el pes de la càrrega.',
  },
};

const entries: Record<MachineTab, RegisterEntry[]> = {
  palanques:LEVER_CHALLENGES,
  generes:[
    ...LEVER_OBJECTS.map(object=>({id:'genere-'+object.id,title:object.name,
      description:'Marca el fulcre (F), la resistència (R) i el punt d’aplicació de la força (P). Indica el gènere de la palanca.'})),
    ...BUILDER_PROMPTS.map((item,i)=>({id:'builder-'+i,title:`Muntatge ${i+1}`,description:item.prompt})),
  ],
  'pla-inclinat':INCLINED_CHALLENGES,
  politges:PULLEY_CHALLENGES,
  torn:WINCH_CHALLENGES,
};

const query = new URLSearchParams(location.search);
const requestedTab = query.get('joc');
const initialTab = Object.hasOwn(entries,requestedTab ?? '') ? requestedTab as MachineTab : 'palanques';
const embedded = query.get('integrat') === '1' && window.parent !== window;

export default function App() {
  const [activeTab, setActiveTab] = useState<MachineTab>(initialTab);
  const [playMode, setPlayMode] = useState<PlayMode>('repte');
  const [guideOpen, setGuideOpen] = useState(false);
  const [muted, setMuted] = useState(false);

  const [progress, setProgress] = useState<ProgressMap>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as ProgressMap) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors
    }
  }, [progress]);

  const handleCompleteChallenge = useCallback(
    (id: string, result: ChallengeResult) => {
      setProgress((prev) => {
        const existing = prev[id];
        const bestStars = existing
          ? (Math.max(existing.stars, result.stars) as 1 | 2 | 3)
          : result.stars;
        const attemptCount = result.attempts ?? existing?.attempts ?? 1;
        const prevBestAttempts = existing?.bestAttempts;
        const bestAttempts =
          prevBestAttempts !== undefined
            ? Math.min(prevBestAttempts, attemptCount)
            : attemptCount;

        return {
          ...prev,
          [id]: {
            completed: true,
            stars: bestStars,
            bestMetricLabel: result.bestMetricLabel ?? existing?.bestMetricLabel,
            attempts: attemptCount,
            bestAttempts,
          },
        };
      });
    },
    []
  );

  const handleResetProgress = () => {
    if (!window.confirm('Vols reiniciar les estrelles i el progrés del joc? Les últimes comprovacions es conservaran al registre.')) return;
    soundFX.playClick();
    setProgress({});
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
  };

  const toggleMute = () => {
    const next = !muted;
    soundFX.muted = next;
    setMuted(next);
    if (!next) soundFX.playClick();
  };

  const stats = useMemo(() => {
    const challengeIds = [
      ...LEVER_CHALLENGES.map((c) => c.id),
      ...INCLINED_CHALLENGES.map((c) => c.id),
      ...PULLEY_CHALLENGES.map((c) => c.id),
      ...WINCH_CHALLENGES.map((c) => c.id),
      ...entries.generes.map(item=>item.id),
    ];
    let completed = 0;
    let stars = 0;
    let totalAttempts = 0;
    challengeIds.forEach((id) => {
      const entry = progress[id];
      if (entry?.completed) {
        completed += 1;
        stars += entry.stars;
      }
      if (entry?.attempts) {
        totalAttempts += entry.attempts;
      }
    });
    return {
      completed,
      total: challengeIds.length,
      stars,
      maxStars: challengeIds.length * 3,
      totalAttempts,
    };
  }, [progress]);

  const currentInfo = TAB_TITLES[activeTab];

  return (
    <div className="flex flex-col bg-[#F6F8FB] text-[#0F172A]">
      <TopBar
        activeTab={activeTab}
        onSelectTab={(tab) => {
          soundFX.playClick();
          if (embedded) {
            window.parent.postMessage({type:'sa2-reptes-route',tab},location.origin);
          } else {
            const url = new URL(location.href);
            url.searchParams.set('joc',tab);
            history.replaceState(null,'',url);
            setActiveTab(tab);
          }
        }}
        onOpenGuide={() => {
          soundFX.playClick();
          setGuideOpen(true);
        }}
      />

      <main className="flex-1 max-w-[1920px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-5">
        {/* Workspace Header & Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-5">
          <div className="space-y-1 max-w-3xl">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              {currentInfo.heading}
            </h1>
            <p className="text-sm text-slate-600">{currentInfo.lead}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <a href="#registre" className="text-sm font-semibold text-sky-700 underline">Ves al registre</a>
            {/* Unboxed Progress Metadata */}
            <div className="flex items-center gap-2 text-xs text-slate-600 mr-1">
              <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-900">
                <Star className="w-3.5 h-3.5 text-amber-500" fill="currentColor" aria-hidden="true" />
                {stats.stars}/{stats.maxStars}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">
                {stats.completed}/{stats.total} reptes fets
              </span>
              {stats.totalAttempts > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-slate-500">
                    {stats.totalAttempts} intents
                  </span>
                </>
              )}
            </div>

            {activeTab !== 'generes' && (
              <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-lg">
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setPlayMode('repte');
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    playMode === 'repte'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Mode Repte
                </button>
                <button
                  type="button"
                  onClick={() => {
                    soundFX.playClick();
                    setPlayMode('laboratori');
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    playMode === 'laboratori'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Laboratori Lliure
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={toggleMute}
              aria-label={muted ? 'Activar so' : 'Silenciar so'}
              title={muted ? 'Activar so' : 'Silenciar so'}
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>

            {(stats.completed > 0 || stats.totalAttempts > 0) && (
              <button
                type="button"
                onClick={handleResetProgress}
                aria-label="Reiniciar progrés"
                title="Reiniciar tot el progrés"
                className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-red-600 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Active Interactive Simulation */}
        {activeTab === 'palanques' && (
          <LeverSim
            mode={playMode}
            progress={progress}
            onCompleteChallenge={handleCompleteChallenge}
          />
        )}

        {activeTab === 'generes' && (
          <LeverClassesGame
            progress={progress}
            onCompleteItem={handleCompleteChallenge}
          />
        )}

        {activeTab === 'pla-inclinat' && (
          <InclinedPlaneSim
            mode={playMode}
            progress={progress}
            onCompleteChallenge={handleCompleteChallenge}
          />
        )}

        {activeTab === 'politges' && (
          <PulleySim
            mode={playMode}
            progress={progress}
            onCompleteChallenge={handleCompleteChallenge}
          />
        )}

        {activeTab === 'torn' && (
          <WinchSim
            mode={playMode}
            progress={progress}
            onCompleteChallenge={handleCompleteChallenge}
          />
        )}
      <ChallengeRegister key={activeTab} title={currentInfo.heading} entries={entries[activeTab]} />
      </main>

      <footer className="border-t border-slate-200 bg-white mt-8">
        <div className="max-w-[1920px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Taller de Màquines Simples · Física i Tecnologia interactiva</span>
          <span>Palanques · Gèneres · Pla inclinat · Politges i polispasts · Torn amb maneta</span>
        </div>
      </footer>

      <FormulaGuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </div>
  );
}
