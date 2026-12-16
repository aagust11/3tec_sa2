import { builderSnapshot, recordEvidence, savedAttempts } from '../../utils/evidence';
import React, { useMemo, useState } from 'react';
import { CheckCircle2, Play, RotateCcw, Sparkles, XCircle } from 'lucide-react';
import { LEVER_OBJECTS, BUILDER_PROMPTS } from '../../data/challenges';
import { ChallengeResult, LeverClass, LeverObjectItem, ProgressMap } from '../../types/machines';
import { soundFX } from '../../utils/sound';

interface LeverClassesGameProps {
  progress: ProgressMap;
  onCompleteItem: (id: string, result: ChallengeResult) => void;
}

type RoleKey = 'F' | 'R' | 'P';
const roleLabel = (role: RoleKey) => ({F:'Fulcre',R:'R',P:'F'})[role];

export const LeverClassesGame: React.FC<LeverClassesGameProps> = ({
  progress,
  onCompleteItem,
}) => {
  const [subMode, setSubMode] = useState<'explorer' | 'builder'>('explorer');
  const [selectedObjId, setSelectedObjId] = useState<string>(LEVER_OBJECTS[0].id);

  // Interactive anatomy state for Explorer
  const [activeTool, setActiveTool] = useState<RoleKey>('F');
  const [assignedHotspots, setAssignedHotspots] = useState<Partial<Record<RoleKey, RoleKey>>>({});
  const [guessedClass, setGuessedClass] = useState<LeverClass | null>(null);
  const [verifiedState, setVerifiedState] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [animateAction, setAnimateAction] = useState(false);
  const [objAttempts, setObjAttempts] = useState<Record<string, number>>({});

  // Builder / Rapid Challenge state
  const [builderRound, setBuilderRound] = useState(0);
  const [slots, setSlots] = useState<[RoleKey | null, RoleKey | null, RoleKey | null]>([
    null,
    null,
    null,
  ]);
  const [builderFeedback, setBuilderFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [streak, setStreak] = useState(0);

  const selectedObj = useMemo(
    () => LEVER_OBJECTS.find((o) => o.id === selectedObjId) || LEVER_OBJECTS[0],
    [selectedObjId]
  );

  const handleSelectObject = (id: string) => {
    soundFX.playClick();
    setSelectedObjId(id);
    setAssignedHotspots({});
    setGuessedClass(null);
    setVerifiedState('idle');
    setActiveTool('F');
    setAnimateAction(false);
  };

  // Hotspot click: maps actualRole (where user clicked on SVG) -> activeTool (what label user placed there)
  const handleHotspotClick = (actualRole: RoleKey) => {
    soundFX.playClick();
    setVerifiedState('idle');
    setAssignedHotspots((prev) => {
      const next = { ...prev };
      // Remove activeTool from any previous hotspot so each F, R, P is unique
      (Object.keys(next) as RoleKey[]).forEach((k) => {
        if (next[k] === activeTool) delete next[k];
      });
      next[actualRole] = activeTool;
      return next;
    });

    // Advance activeTool automatically for smooth flow
    if (activeTool === 'F') setActiveTool('R');
    else if (activeTool === 'R') setActiveTool('P');
  };

  const handleRevealSolution = () => {
    soundFX.playClick();
    setAssignedHotspots({ F: 'F', R: 'R', P: 'P' });
    setGuessedClass(selectedObj.leverClass);
    setVerifiedState('correct');
    setAnimateAction(true);
    setTimeout(() => setAnimateAction(false), 900);
  };

  const handleVerifyExplorer = () => {
    const spotsOk = assignedHotspots.F === 'F' && assignedHotspots.R === 'R' && assignedHotspots.P === 'P';
    const classOk = guessedClass === selectedObj.leverClass;
    const id = `genere-${selectedObj.id}`;
    const nextAttempts = (objAttempts[selectedObj.id] ?? savedAttempts(id,progress[id]?.attempts)) + 1;
    const stars = nextAttempts === 1 ? 3 : nextAttempts === 2 ? 2 : 1;
    recordEvidence(id, spotsOk && classOk, {
      Intent:nextAttempts, ...(spotsOk && classOk ? {Estrelles:stars} : {}),
      Objecte:selectedObj.name, 'Punt del fulcre':assignedHotspots.F ?? null,
      'Punt de la resistència':assignedHotspots.R ?? null, 'Punt de la força':assignedHotspots.P ?? null,
      'Gènere triat':guessedClass, 'Identificació dels punts correcta':spotsOk,
      'Gènere correcte':classOk,
    }, document.querySelector<SVGSVGElement>('svg[data-lever-object]'));
    setObjAttempts((prev) => ({ ...prev, [selectedObj.id]: nextAttempts }));

    const allPlaced =
      assignedHotspots.F !== undefined &&
      assignedHotspots.R !== undefined &&
      assignedHotspots.P !== undefined;
    if (!allPlaced || guessedClass === null) {
      soundFX.playError();
      setVerifiedState('wrong');
      return;
    }

    if (spotsOk && classOk) {
      soundFX.playSuccess();
      setVerifiedState('correct');
      setAnimateAction(true);
      setTimeout(() => setAnimateAction(false), 900);
      onCompleteItem(`genere-${selectedObj.id}`, {
        completed: true,
        stars,
        bestMetricLabel: `${selectedObj.leverClass}r gènere`,
        attempts: nextAttempts,
      });
    } else {
      soundFX.playError();
      setVerifiedState('wrong');
    }
  };

  const triggerTestAnimation = () => {
    soundFX.playClick();
    setAnimateAction(true);
    setTimeout(() => setAnimateAction(false), 850);
  };

  // Builder challenge prompts
  const builderPrompts = BUILDER_PROMPTS;

  const currentBuilder = builderPrompts[builderRound % builderPrompts.length];

  const handleAssignBuilderSlot = (slotIdx: number, role: RoleKey) => {
    soundFX.playClick();
    setBuilderFeedback('idle');
    setSlots((prev) => {
      const next: [RoleKey | null, RoleKey | null, RoleKey | null] = [...prev];
      for (let i = 0; i < 3; i++) {
        if (next[i] === role) next[i] = null;
      }
      next[slotIdx] = role;
      return next;
    });
  };

  const checkBuilder = () => {
    const expected = (['F','R','P'] as const)[currentBuilder.targetClass-1];
    const id = `builder-${builderRound % builderPrompts.length}`;
    const attempts = savedAttempts(id,progress[id]?.attempts) + 1;
    const ok = slots.every(Boolean) && slots[1] === expected;
    recordEvidence(id, ok, {
      Esquerra:slots[0] && roleLabel(slots[0]), Centre:slots[1] && roleLabel(slots[1]), Dreta:slots[2] && roleLabel(slots[2]), Intent:attempts,
      ...(ok ? {Estrelles:3} : {}),
    }, builderSnapshot(slots.map(role=>role && roleLabel(role))));

    if (ok) {
      soundFX.playSuccess();
      setBuilderFeedback('correct');
      const nextStreak = streak + 1;
      setStreak(nextStreak);
      onCompleteItem(id, {
        completed: true,
        stars: 3,
        attempts,
      });
    } else {
      soundFX.playError();
      setBuilderFeedback('wrong');
      setStreak(0);
    }
  };

  const nextBuilderRound = () => {
    soundFX.playClick();
    setBuilderRound((r) => r + 1);
    setSlots([null, null, null]);
    setBuilderFeedback('idle');
  };

  const completedCount = LEVER_OBJECTS.filter(
    (o) => progress[`genere-${o.id}`]?.completed
  ).length;

  return (
    <div className="space-y-5">
      {/* Sub-mode switcher */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            Laboratori dels Gèneres de les Palanques
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Identifica el fulcre, la resistència (R) i la força aplicada (F) en objectes quotidians ·{' '}
            <span className="font-mono font-semibold text-slate-800">
              {completedCount} / {LEVER_OBJECTS.length} objectes resolts
            </span>
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setSubMode('explorer');
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subMode === 'explorer'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Explorador d’objectes (9)
          </button>
          <button
            type="button"
            onClick={() => {
              soundFX.playClick();
              setSubMode('builder');
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subMode === 'builder'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Repte de muntatge
          </button>
        </div>
      </div>

      {subMode === 'explorer' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Object selector sidebar */}
          <div className="lg:col-span-4 xl:col-span-3 bg-white border border-slate-200 rounded-xl p-3 space-y-1.5">
            <div className="px-2 py-1.5 text-xs font-semibold text-slate-500">
              Escull una màquina quotidiana
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-1 gap-1.5">
              {LEVER_OBJECTS.map((item) => {
                const isSelected = item.id === selectedObj.id;
                const isDone = progress[`genere-${item.id}`]?.completed;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectObject(item.id)}
                    className={`w-full text-left px-3 py-2.5 rounded-lg border transition-colors flex items-center justify-between gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-sky-50 border-sky-600 text-slate-900'
                        : 'bg-white border-transparent hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="text-sm font-medium truncate">{item.name}</span>
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-label="Resolt" />
                    ) : (
                      <span className="text-[0.6875rem] font-mono text-slate-400 shrink-0">Pendent</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Interactive SVG Blueprint & Identification Panel */}
          <div className="lg:col-span-8 xl:col-span-9 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-slate-900">
                  {selectedObj.name}
                </h3>
                <p className="text-xs text-slate-600 mt-0.5">{selectedObj.summary}</p>
              </div>
              <button
                type="button"
                onClick={triggerTestAnimation}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Accionar mecanisme
              </button>
            </div>

            {/* Interactive SVG Canvas */}
            <div className="p-5 bg-[#F8FAFC] border-b border-slate-200">
              <div className="max-w-xl mx-auto">
                <svg data-lever-object
                  viewBox="0 0 320 180"
                  className="w-full h-auto select-none bg-white border border-slate-200 rounded-xl"
                >
                  {/* Subtle drafting grid */}
                  <defs>
                    <pattern id="leverGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#F1F5F9" strokeWidth="1" />
                    </pattern>
                  </defs>
                  <rect width="320" height="180" fill="url(#leverGrid)" />

                  {/* Machine schematic art */}
                  <ObjectIllustration svgType={selectedObj.svgType} active={animateAction} />

                  {/* 3 Interactive Hotspots */}
                  {(['F', 'R', 'P'] as RoleKey[]).map((actualRole) => {
                    const pt = selectedObj.points[actualRole];
                    const placed = assignedHotspots[actualRole];
                    const isVerifiedCorrect = verifiedState === 'correct';
                    const isWrongSpot =
                      verifiedState === 'wrong' && placed && placed !== actualRole;

                    const fill =
                      placed === 'F'
                        ? '#1E293B'
                        : placed === 'R'
                        ? '#D97706'
                        : placed === 'P'
                        ? '#ad490b'
                        : '#FFFFFF';

                    const stroke = isWrongSpot
                      ? '#DC2626'
                      : isVerifiedCorrect
                      ? '#059669'
                      : placed
                      ? '#FFFFFF'
                      : '#475569';

                    return (
                      <g
                        key={actualRole}
                        onClick={() => handleHotspotClick(actualRole)}
                        className="cursor-pointer"
                        role="button"
                        tabIndex={0}
                        aria-label={`Punt interactiu: ${pt.label}`}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleHotspotClick(actualRole);
                          }
                        }}
                      >
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={18}
                          fill="transparent"
                        />
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r={13}
                          fill={fill}
                          stroke={stroke}
                          strokeWidth={placed ? 2.5 : 2}
                          strokeDasharray={placed ? undefined : '3 2'}
                        />
                        <text
                          x={pt.x}
                          y={pt.y + 4}
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="700"
                          fontFamily="IBM Plex Mono, monospace"
                          fill={placed ? '#FFFFFF' : '#475569'}
                        >
                          {placed ?? '?'}
                        </text>
                        {isVerifiedCorrect && (
                          <text
                            x={pt.x}
                            y={pt.y + 26}
                            textAnchor="middle"
                            fontSize="9"
                            fontWeight="600"
                            fontFamily="Plus Jakarta Sans, sans-serif"
                            fill="#0F172A"
                          >
                            {pt.label}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </svg>
              </div>
            </div>

            {/* Step 1 & Step 2 Controls */}
            <div className="p-5 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Step 1: Select label to place */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-800">
                    1. Tria una etiqueta i clica sobre els 3 punts (?) del dibuix:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { key: 'F', label: 'Fulcre', color: 'bg-slate-900 text-white' },
                        { key: 'R', label: 'R · Resistència', color: 'bg-amber-600 text-white' },
                        { key: 'P', label: 'F · Força', color: 'bg-sky-600 text-white' },
                      ] as const
                    ).map((tool) => {
                      const active = activeTool === tool.key;
                      return (
                        <button
                          key={tool.key}
                          type="button"
                          onClick={() => {
                            soundFX.playClick();
                            setActiveTool(tool.key);
                          }}
                          className={`px-3 py-2 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                            active
                              ? `${tool.color} border-transparent ring-2 ring-offset-1 ring-slate-400`
                              : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          {tool.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 2: Classify lever class */}
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-800">
                    2. Quin gènere de palanca és?
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {([1, 2, 3] as LeverClass[]).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => {
                          soundFX.playClick();
                          setVerifiedState('idle');
                          setGuessedClass(c);
                        }}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          guessedClass === c
                            ? 'bg-sky-50 border-sky-600 text-sky-900'
                            : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {c}r gènere
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleVerifyExplorer}
                    className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                  >
                    Comprovar resposta
                  </button>
                  <button
                    type="button"
                    onClick={handleRevealSolution}
                    className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    Veure solució
                  </button>
                </div>

                {verifiedState === 'correct' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                    Correcte! {selectedObj.leverClass}r gènere identificat.
                  </span>
                )}
                {verifiedState === 'wrong' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600">
                    <XCircle className="w-4 h-4" aria-hidden="true" />
                    Revisa on has situat el fulcre, R, F o el gènere seleccionat.
                  </span>
                )}
              </div>

              {verifiedState === 'correct' && (
                <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 leading-relaxed">
                  <strong>Explicació física:</strong> {selectedObj.physicsExplanation}
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Builder Challenge Mode */
        <div className="bg-white border border-slate-200 rounded-xl p-6 max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-mono font-semibold text-slate-800">
              Muntatge #{builderRound + 1}
            </span>
            <span className="inline-flex items-center gap-1 font-mono font-semibold text-amber-700">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Ratxa d’encerts: {streak}
            </span>
          </div>

          <div>
            <h3 className="font-display text-xl font-semibold text-slate-900">
              {currentBuilder.prompt}
            </h3>
            <p className="text-xs text-slate-600 mt-1">
              Assigna el fulcre, R (resistència) i F (força aplicada) a les tres posicions de la barra. Recorda que el gènere depèn de quin element queda al mig!
            </p>
          </div>

          {/* 3-slot schematic bar */}
          <div className="bg-[#F8FAFC] border border-slate-200 rounded-xl p-6">
            <div className="builder-slots relative flex items-center justify-between gap-4 max-w-xl mx-auto">
              <div
                aria-hidden="true"
                className="absolute left-8 right-8 top-1/2 -translate-y-1/2 h-3 bg-slate-700 rounded"
              />
              {[0, 1, 2].map((slotIdx) => {
                const val = slots[slotIdx];
                return (
                  <div
                    key={slotIdx}
                    className="relative z-10 flex flex-col items-center gap-2 bg-white border border-slate-200 rounded-xl p-3 w-36 shadow-sm"
                  >
                    <span className="text-[0.6875rem] font-medium text-slate-500">
                      {slotIdx === 0 ? 'Extrem esquerre' : slotIdx === 1 ? 'Centre (Clau)' : 'Extrem dret'}
                    </span>
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-mono text-lg font-bold border-2 ${
                        val === 'F'
                          ? 'bg-slate-900 text-white border-slate-900'
                          : val === 'R'
                          ? 'bg-amber-600 text-white border-amber-600'
                          : val === 'P'
                          ? 'bg-sky-600 text-white border-sky-600'
                          : 'bg-slate-50 text-slate-400 border-dashed border-slate-300'
                      }`}
                    >
                      {val ? roleLabel(val) : '?'}
                    </div>
                    <div className="flex gap-1">
                      {(['F', 'R', 'P'] as RoleKey[]).map((role) => (
                        <button
                          key={roleLabel(role)}
                          type="button"
                          onClick={() => handleAssignBuilderSlot(slotIdx, role)}
                          className={`px-2 py-1 text-xs font-mono font-semibold rounded border cursor-pointer transition-colors ${
                            val === role
                              ? 'bg-slate-900 text-white border-slate-900'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {roleLabel(role)}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={checkBuilder}
                className="px-4 py-2 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                Comprovar muntatge
              </button>
              <button
                type="button"
                onClick={() => {
                  setSlots([null, null, null]);
                  setBuilderFeedback('idle');
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                Netejar
              </button>
            </div>

            {builderFeedback === 'correct' && (
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  Molt bé! És una palanca de {currentBuilder.targetClass}r gènere.
                </span>
                <button
                  type="button"
                  onClick={nextBuilderRound}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors cursor-pointer"
                >
                  Següent repte
                </button>
              </div>
            )}

            {builderFeedback === 'wrong' && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600">
                <XCircle className="w-4 h-4" aria-hidden="true" />
                Recorda: 1r gènere: fulcre al mig · 2n gènere: R al mig · 3r gènere: F al mig.
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const ObjectIllustration: React.FC<{
  svgType: LeverObjectItem['svgType'];
  active: boolean;
}> = ({ svgType, active }) => {
  switch (svgType) {
    case 'tisores':
      return (
        <g>
          <g style={{ transformOrigin: '164px 90px', transform: active ? 'rotate(-10deg)' : 'rotate(0deg)', transition: 'transform 260ms ease' }}>
            <path d="M 60 66 L 266 96 L 266 86 L 78 62 Z" fill="#94A3B8" stroke="#334155" strokeWidth="2" />
            <circle cx="60" cy="66" r="18" fill="none" stroke="#ad490b" strokeWidth="5" />
          </g>
          <g style={{ transformOrigin: '164px 90px', transform: active ? 'rotate(10deg)' : 'rotate(0deg)', transition: 'transform 260ms ease' }}>
            <path d="M 60 114 L 266 84 L 266 94 L 78 118 Z" fill="#CBD5E1" stroke="#334155" strokeWidth="2" />
            <circle cx="60" cy="114" r="18" fill="none" stroke="#ad490b" strokeWidth="5" />
          </g>
          <circle cx="164" cy="90" r="6" fill="#1E293B" />
        </g>
      );

    case 'carreto':
      return (
        <g style={{ transformOrigin: '66px 132px', transform: active ? 'rotate(-8deg)' : 'rotate(0deg)', transition: 'transform 300ms ease' }}>
          {/* Ground */}
          <line x1="20" y1="150" x2="300" y2="150" stroke="#CBD5E1" strokeWidth="2" />
          {/* Leg */}
          <path d="M 210 100 L 222 148 L 204 148" fill="none" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          {/* Tray */}
          <path d="M 86 72 L 202 72 L 184 114 L 106 114 Z" fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" />
          {/* Frame handle */}
          <path d="M 66 132 L 108 106 L 284 72" fill="none" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
          {/* Wheel */}
          <circle cx="66" cy="132" r="18" fill="#E2E8F0" stroke="#1E293B" strokeWidth="4" />
          <circle cx="66" cy="132" r="5" fill="#1E293B" />
        </g>
      );

    case 'pinces':
      return (
        <g>
          <path
            d={active ? 'M 46 90 Q 155 68 278 88' : 'M 46 90 Q 155 58 278 82'}
            fill="none"
            stroke="#475569"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <path
            d={active ? 'M 46 90 Q 155 112 278 92' : 'M 46 90 Q 155 122 278 98'}
            fill="none"
            stroke="#475569"
            strokeWidth="5"
            strokeLinecap="round"
          />
          <circle cx="282" cy="90" r="6" fill="#F59E0B" />
        </g>
      );

    case 'trencanous':
      return (
        <g>
          <path
            d={active ? 'M 56 90 L 268 74' : 'M 56 90 L 268 62'}
            fill="none"
            stroke="#334155"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d={active ? 'M 56 90 L 268 106' : 'M 56 90 L 268 118'}
            fill="none"
            stroke="#334155"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <ellipse cx="132" cy="90" rx="18" ry="13" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
          <circle cx="56" cy="90" r="7" fill="#1E293B" />
        </g>
      );

    case 'balanci':
      return (
        <g>
          <line x1="24" y1="148" x2="296" y2="148" stroke="#CBD5E1" strokeWidth="2" />
          <polygon points="160,112 138,148 182,148" fill="#1E293B" />
          <g style={{ transformOrigin: '160px 112px', transform: active ? 'rotate(-10deg)' : 'rotate(6deg)', transition: 'transform 350ms ease' }}>
            <rect x="44" y="102" width="232" height="12" rx="4" fill="#475569" />
            <rect x="48" y="74" width="24" height="28" rx="3" fill="#FEF3C7" stroke="#D97706" strokeWidth="2" />
            <circle cx="264" cy="86" r="12" fill="#E0F2FE" stroke="#ad490b" strokeWidth="2" />
          </g>
        </g>
      );

    case 'canya':
      return (
        <g style={{ transformOrigin: '46px 128px', transform: active ? 'rotate(-10deg)' : 'rotate(0deg)', transition: 'transform 300ms ease' }}>
          <path d="M 42 132 Q 150 96 276 54" fill="none" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
          <line x1="276" y1="54" x2="276" y2="132" stroke="#64748B" strokeWidth="1.5" strokeDasharray="3 2" />
          <ellipse cx="276" cy="140" rx="16" ry="8" fill="#F59E0B" stroke="#92400E" strokeWidth="2" />
        </g>
      );

    case 'grapadora':
      return (
        <g>
          <rect x="52" y="114" width="218" height="14" rx="4" fill="#334155" />
          <g style={{ transformOrigin: '58px 112px', transform: active ? 'rotate(8deg)' : 'rotate(0deg)', transition: 'transform 220ms ease' }}>
            <path d="M 52 108 L 266 94 L 266 72 L 56 88 Z" fill="#ad490b" opacity="0.22" stroke="#0F172A" strokeWidth="2" />
          </g>
          <rect x="252" y="108" width="12" height="6" fill="#D97706" />
        </g>
      );

    case 'rem':
      return (
        <g>
          <path d="M 20 132 Q 160 124 300 132" fill="none" stroke="#0EA5E9" strokeWidth="3" />
          <rect x="120" y="90" width="54" height="24" rx="4" fill="#E2E8F0" stroke="#475569" strokeWidth="2" />
          <g style={{ transformOrigin: '146px 92px', transform: active ? 'rotate(-14deg)' : 'rotate(0deg)', transition: 'transform 300ms ease' }}>
            <line x1="60" y1="70" x2="264" y2="124" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
            <ellipse cx="262" cy="123" rx="22" ry="8" transform="rotate(15 262 123)" fill="#B45309" />
          </g>
        </g>
      );

    case 'brac':
      return (
        <g>
          <path d="M 64 40 L 64 118" stroke="#94A3B8" strokeWidth="18" strokeLinecap="round" />
          <g style={{ transformOrigin: '64px 118px', transform: active ? 'rotate(-18deg)' : 'rotate(0deg)', transition: 'transform 300ms ease' }}>
            <path d="M 64 118 L 256 108" stroke="#CBD5E1" strokeWidth="16" strokeLinecap="round" />
            <path d="M 76 58 Q 108 86 118 108" fill="none" stroke="#ad490b" strokeWidth="6" strokeLinecap="round" />
            <circle cx="262" cy="108" r="14" fill="#FEF3C7" stroke="#D97706" strokeWidth="2.5" />
          </g>
        </g>
      );
  }
};
