import { recordEvidence, savedAttempts } from '../../utils/evidence';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Play, RotateCcw } from 'lucide-react';
import { INCLINED_CHALLENGES } from '../../data/challenges';
import { ChallengeResult, PlayMode, ProgressMap } from '../../types/machines';
import { soundFX } from '../../utils/sound';
import { ChallengeBanner } from '../ChallengeBanner';

interface InclinedPlaneSimProps {
  mode: PlayMode;
  progress: ProgressMap;
  onCompleteChallenge: (id: string, result: ChallengeResult) => void;
}

type MaterialKey = 'gel' | 'fusta' | 'formigo';

const MATERIALS: Record<
  MaterialKey,
  { name: string; mu: number; color: string; stroke: string }
> = {
  gel: { name: 'Gel lliscant', mu: 0.05, color: '#E0F2FE', stroke: '#ad490b' },
  fusta: { name: 'Fusta polida', mu: 0.22, color: '#FEF3C7', stroke: '#B45309' },
  formigo: { name: 'Formigó rugós', mu: 0.45, color: '#E2E8F0', stroke: '#475569' },
};

const G = 9.81;

export const InclinedPlaneSim: React.FC<InclinedPlaneSimProps> = ({
  mode,
  progress,
  onCompleteChallenge,
}) => {
  const [challengeIdx, setChallengeIdx] = useState(0);
  const challenge = INCLINED_CHALLENGES[challengeIdx];

  const [angleDeg, setAngleDeg] = useState(25);
  const [massKg, setMassKg] = useState(40);
  const [targetHeight, setTargetHeight] = useState(2.0);
  const [material, setMaterial] = useState<MaterialKey>('fusta');
  const [pullForce, setPullForce] = useState(220);
  const [isPulling, setIsPulling] = useState(false);
  const [showVectors, setShowVectors] = useState(true);

  const [crateProgress, setCrateProgress] = useState(0.08);
  const [attempts, setAttempts] = useState(0);
  const [solvedNow, setSolvedNow] = useState(false);
  const [earnedStarsNow, setEarnedStarsNow] = useState<1 | 2 | 3>(3);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const physRef = useRef({
    sNorm: 0.08,
    vel: 0,
    hitEnd: false,
  });

  useEffect(() => {
    physRef.current = { sNorm: 0.08, vel: 0, hitEnd: false };
    setCrateProgress(0.08);
    setIsPulling(false);
    setSolvedNow(false);
    setFeedbackMessage(null);

    if (mode === 'repte') {
      setMassKg(challenge.massKg);
      setTargetHeight(challenge.targetHeight);
      setMaterial(challenge.initialMaterial);
      setAngleDeg(challenge.initialAngleDeg);
      setPullForce(challenge.initialPullForce);
      setAttempts(savedAttempts(challenge.id, progress[challenge.id]?.attempts ?? 0, ['Massa (kg)',challenge.massKg]));
    } else {
      setMassKg(40);
      setTargetHeight(2.0);
      setMaterial('fusta');
      setAngleDeg(22);
      setPullForce(240);
      setAttempts(0);
    }
  }, [mode, challengeIdx, challenge]);

  const resetCrate = () => {
    soundFX.playClick();
    physRef.current = { sNorm: 0.08, vel: 0, hitEnd: false };
    setCrateProgress(0.08);
    setIsPulling(false);
    setSolvedNow(false);
    setFeedbackMessage(null);
  };

  const mu = MATERIALS[material].mu;
  const rad = (angleDeg * Math.PI) / 180;
  const weightN = massKg * G;
  const fParallel = weightN * Math.sin(rad);
  const fNormal = weightN * Math.cos(rad);
  const fFriction = mu * fNormal;
  const minForceToPullUp = fParallel + fFriction;
  const rampLengthM = targetHeight / Math.sin(rad);
  const idealAM = rampLengthM / targetHeight;
  const realAM = minForceToPullUp > 0 ? weightN / minForceToPullUp : 1;

  const attemptActive = useRef(false);
  const attemptValues = () => ({'Massa (kg)':massKg, 'Alçada objectiu (m)':targetHeight, 'Angle (°)':angleDeg, Material:material, 'Força aplicada (N)':pullForce, 'Pes (N)':weightN, 'Força paral·lela al pendent (N)':fParallel, 'Fregament (N)':fFriction, 'Força mínima (N)':minForceToPullUp, 'Longitud de la rampa (m)':rampLengthM, 'Avantatge real':realAM, 'Recorregut (%)':Math.max(0,(crateProgress-0.08)/0.84)*100, Intent:attempts});
  const stopAttempt = () => {
    setIsPulling(false);
    if (mode === 'repte' && attemptActive.current && !solvedNow) {
      attemptActive.current = false;
      recordEvidence(challenge.id, false, attemptValues(), canvasRef.current);
    }
  };

  const startPullAttempt = () => {
    if (mode === 'repte' && !solvedNow) {
      attemptActive.current = true;
      recordEvidence(challenge.id, false, {...attemptValues(), Intent:attempts+1}, canvasRef.current);
      setAttempts((a) => a + 1);
      if (pullForce <= minForceToPullUp) {
        soundFX.playError();
        setFeedbackMessage(
          `Amb ${pullForce} N no pot pujar! La gravetat (F∥) i el fregament (Ff) oposen més resistència.`
        );
      } else {
        setFeedbackMessage(null);
      }
    }
    setIsPulling(true);
  };

  const stateRef = useRef({
    angleDeg,
    massKg,
    targetHeight,
    material,
    pullForce,
    isPulling,
    showVectors,
    mode,
    challenge,
    solvedNow,
    attempts,
  });
  stateRef.current = {
    angleDeg,
    massKg,
    targetHeight,
    material,
    pullForce,
    isPulling,
    showVectors,
    mode,
    challenge,
    solvedNow,
    attempts,
  };

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;

      const s = stateRef.current;
      const phys = physRef.current;

      const r = (s.angleDeg * Math.PI) / 180;
      const m = s.massKg;
      const w = m * G;
      const fPar = w * Math.sin(r);
      const fNorm = w * Math.cos(r);
      const fMaxFric = MATERIALS[s.material].mu * fNorm;
      const rampLen = s.targetHeight / Math.sin(r);
      const minUp = fPar + fMaxFric;

      const applied = s.isPulling ? s.pullForce : 0;

      let netForce = 0;
      if (Math.abs(phys.vel) < 0.02) {
        const drive = applied - fPar;
        if (Math.abs(drive) <= fMaxFric) {
          netForce = 0;
          phys.vel = 0;
        } else {
          netForce = drive - Math.sign(drive) * fMaxFric;
        }
      } else {
        const fricDir = -Math.sign(phys.vel);
        netForce = applied - fPar + fricDir * fMaxFric;
      }

      const acc = netForce / m;
      phys.vel += acc * dt * 1.4;
      const ds = (phys.vel * dt) / Math.max(rampLen, 1.5);
      phys.sNorm += ds;

      if (phys.sNorm <= 0.08) {
        phys.sNorm = 0.08;
        if (phys.vel < -0.3) soundFX.playWoodBump();
        phys.vel = 0;
      }
      if (phys.sNorm >= 0.92) {
        phys.sNorm = 0.92;
        phys.vel = 0;
        if (!phys.hitEnd) {
          phys.hitEnd = true;
          soundFX.playClick();
          if (s.mode === 'repte' && !s.solvedNow && s.isPulling) {
            const ch = s.challenge;
          const values = {'Massa (kg)':s.massKg, 'Alçada objectiu (m)':s.targetHeight, 'Angle (°)':s.angleDeg, Material:s.material, 'Força aplicada (N)':s.pullForce, 'Pes (N)':w, 'Força mínima (N)':minUp, 'Longitud de la rampa (m)':rampLen, 'Recorregut (%)':100, Intent:Math.max(1,s.attempts)};
          attemptActive.current = false;
          recordEvidence(ch.id, false, values, canvasRef.current);
            if (s.pullForce > ch.maxEffortForce) {
              soundFX.playError();
              setIsPulling(false);
              setFeedbackMessage(
                `Ha pujat, però has aplicat ${s.pullForce} N i el màxim permès és ${ch.maxEffortForce} N!`
              );
            } else if (ch.kind === 'limit') {
              const tol = ch.limitTolerance ?? 12;
              if (ch.limitMode === 'max-angle') {
                // Find highest possible angle where minUp <= maxEffortForce
                let maxPossibleDeg = 8;
                for (let deg = 8; deg <= 50; deg++) {
                  const rr = (deg * Math.PI) / 180;
                  const req = w * (Math.sin(rr) + MATERIALS[s.material].mu * Math.cos(rr));
                  if (req <= s.pullForce) maxPossibleDeg = deg;
                }
                if (s.angleDeg >= maxPossibleDeg - tol) {
                  const diff = Math.abs(maxPossibleDeg - s.angleDeg);
                  const stars: 1 | 2 | 3 = diff === 0 ? 3 : diff <= 1 ? 2 : 1;
                  setSolvedNow(true);
                  setEarnedStarsNow(stars);
                  setIsPulling(false);
                  setFeedbackMessage(null);
                  soundFX.playSuccess();
                  recordEvidence(ch.id, true, {...values, Estrelles:stars}, canvasRef.current);
              onCompleteChallenge(ch.id, {
                    completed: true,
                    stars,
                    bestMetricLabel: `${s.angleDeg}° (màx. ${maxPossibleDeg}°)`,
                    attempts: Math.max(1, s.attempts),
                  });
                } else {
                  soundFX.playError();
                  setIsPulling(false);
                  setFeedbackMessage(
                    `Puja bé a ${s.angleDeg}°! Però encara pots augmentar més el pendent per trobar l’angle màxim límit.`
                  );
                }
              } else {
                // min-force
                if (s.pullForce <= minUp + tol) {
                  const diff = Math.abs(s.pullForce - minUp);
                  const stars: 1 | 2 | 3 = diff <= 5 ? 3 : diff <= 10 ? 2 : 1;
                  setSolvedNow(true);
                  setEarnedStarsNow(stars);
                  setIsPulling(false);
                  setFeedbackMessage(null);
                  soundFX.playSuccess();
                  recordEvidence(ch.id, true, {...values, Estrelles:stars}, canvasRef.current);
              onCompleteChallenge(ch.id, {
                    completed: true,
                    stars,
                    bestMetricLabel: `${s.pullForce} N (límit ${minUp.toFixed(0)} N)`,
                    attempts: Math.max(1, s.attempts),
                  });
                } else {
                  soundFX.playError();
                  setIsPulling(false);
                  setFeedbackMessage(
                    `Puja fins dalt! Però ${s.pullForce} N és massa sobrat: abaixa P per trobar el valor límit mínim.`
                  );
                }
              }
            } else {
              const stars: 1 | 2 | 3 =
                s.pullForce <= ch.starThresholds.threeStarsMaxForce
                  ? 3
                  : s.pullForce <= ch.starThresholds.twoStarsMaxForce
                  ? 2
                  : 1;
              setSolvedNow(true);
              setEarnedStarsNow(stars);
              setIsPulling(false);
              setFeedbackMessage(null);
              soundFX.playSuccess();
              recordEvidence(ch.id, true, {...values, Estrelles:stars}, canvasRef.current);
              onCompleteChallenge(ch.id, {
                completed: true,
                stars,
                bestMetricLabel: `${s.pullForce} N`,
                attempts: Math.max(1, s.attempts),
              });
            }
          }
        }
      } else {
        phys.hitEnd = false;
      }

      setCrateProgress(phys.sNorm);
      drawCanvas();
      rafId = requestAnimationFrame(step);
    };

    const drawCanvas = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      if (canvas.width !== Math.round(rect.width * dpr) || canvas.height !== Math.round(rect.height * dpr)) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      const W = rect.width;
      const H = rect.height;
      const s = stateRef.current;
      const phys = physRef.current;

      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      const groundY = H - 48;
      const rightX = W - 82;
      const r = (s.angleDeg * Math.PI) / 180;

      const maxRisePx = H - 150;
      const maxRunPx = W - 190;
      const pxPerM = Math.min(
        maxRisePx / Math.max(s.targetHeight, 1.5),
        (maxRunPx * Math.tan(r)) / Math.max(s.targetHeight, 1.5),
        84
      );

      const risePx = s.targetHeight * pxPerM;
      const runPx = Math.min(maxRunPx, risePx / Math.tan(r));
      const actualRisePx = runPx * Math.tan(r);
      const leftX = rightX - runPx;
      const topY = groundY - actualRisePx;

      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(0, groundY, W, H - groundY);
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(W, groundY);
      ctx.stroke();

      const mat = MATERIALS[s.material];
      ctx.fillStyle = mat.color;
      ctx.strokeStyle = mat.stroke;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(leftX, groundY);
      ctx.lineTo(rightX, groundY);
      ctx.lineTo(rightX, topY);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#CBD5E1';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.fillRect(rightX, topY, 48, actualRisePx);
      ctx.strokeRect(rightX, topY, 48, actualRisePx);

      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(rightX + 58, groundY);
      ctx.lineTo(rightX + 58, topY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#0F172A';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`h=${s.targetHeight.toFixed(1)}m`, rightX + 12, topY - 8);

      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(leftX, groundY, 36, -r, 0);
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`${s.angleDeg}°`, leftX + 42, groundY - 8);

      const slopeLenPx = Math.hypot(runPx, actualRisePx);
      const ux = runPx / slopeLenPx;
      const uy = -actualRisePx / slopeLenPx;
      const nx = uy;
      const ny = -ux;

      const finishDist = slopeLenPx * 0.9;
      const fx = leftX + ux * finishDist;
      const fy = groundY + uy * finishDist;
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx, fy);
      ctx.lineTo(fx + nx * 24, fy + ny * 24);
      ctx.stroke();
      ctx.fillStyle = '#059669';
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('META', fx + nx * 32, fy + ny * 32);

      const pulleyX = rightX - 6;
      const pulleyY = topY - 12;
      ctx.fillStyle = '#334155';
      ctx.beginPath();
      ctx.arc(pulleyX, pulleyY, 7, 0, Math.PI * 2);
      ctx.fill();

      const crateDist = slopeLenPx * phys.sNorm;
      const crateBaseX = leftX + ux * crateDist;
      const crateBaseY = groundY + uy * crateDist;
      const crateSize = 42;
      const crateCenterX = crateBaseX + nx * (crateSize / 2);
      const crateCenterY = crateBaseY + ny * (crateSize / 2);

      ctx.strokeStyle = s.isPulling ? '#ad490b' : '#94A3B8';
      ctx.lineWidth = s.isPulling ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(crateCenterX, crateCenterY);
      ctx.lineTo(pulleyX, pulleyY);
      ctx.stroke();

      ctx.save();
      ctx.translate(crateCenterX, crateCenterY);
      ctx.rotate(-r);
      ctx.fillStyle = '#FEF3C7';
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(-crateSize / 2, -crateSize / 2, crateSize, crateSize, 5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#92400E';
      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${s.massKg}kg`, 0, 4);
      ctx.restore();

      if (s.showVectors) {
        const vecScale = 0.16;
        const wLen = Math.min(72, s.massKg * G * vecScale);
        drawVec(ctx, crateCenterX, crateCenterY, crateCenterX, crateCenterY + wLen, '#D97706', `R=${(s.massKg * G).toFixed(0)}N`);

        const nLen = wLen * Math.cos(r);
        drawVec(ctx, crateCenterX, crateCenterY, crateCenterX + nx * nLen, crateCenterY + ny * nLen, '#475569', 'FN');

        if (s.isPulling) {
          const pLen = Math.min(82, s.pullForce * vecScale);
          drawVec(ctx, crateCenterX, crateCenterY, crateCenterX + ux * pLen, crateCenterY + uy * pLen, '#ad490b', `P=${s.pullForce}N`);
        }

        const parLen = wLen * Math.sin(r);
        drawVec(ctx, crateCenterX, crateCenterY, crateCenterX - ux * parLen, crateCenterY - uy * parLen, '#DC2626', 'F∥');
      }

      ctx.fillStyle = '#475569';
      ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`Superfície: ${MATERIALS[s.material].name} (μ = ${MATERIALS[s.material].mu})`, 16, 22);

      ctx.textAlign = 'right';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillStyle = s.isPulling ? '#ad490b' : '#475569';
      ctx.fillText(
        s.isPulling ? `ESTIRANT: ${s.pullForce} N` : 'EN REPÒS / LLISCANT',
        W - 16,
        22
      );

      ctx.restore();
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [onCompleteChallenge]);

  return (
    <div>
      {mode === 'repte' && (
        <ChallengeBanner
          index={challengeIdx}
          total={INCLINED_CHALLENGES.length}
          kind={challenge.kind}
          title={challenge.title}
          description={challenge.description}
          hint={challenge.hint}
          attempts={attempts}
          result={progress[challenge.id]}
          isSolvedNow={solvedNow}
          earnedStarsNow={earnedStarsNow}
          statusMessage={
            challenge.kind === 'limit'
              ? challenge.limitMode === 'max-angle'
                ? `Motor fix: ${challenge.maxEffortForce} N`
                : 'Troba la força límit mínima'
              : `Força màx.: ${challenge.maxEffortForce} N`
          }
          feedbackMessage={feedbackMessage}
          onSelectIndex={setChallengeIdx}
          onResetChallenge={resetCrate}
          onNextChallenge={() => setChallengeIdx((i) => Math.min(INCLINED_CHALLENGES.length - 1, i + 1))}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 xl:col-span-9 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <span className="font-semibold text-slate-900">Descomposició de forces al pla inclinat</span>
              <span aria-hidden="true">·</span>
              <span>Progrés: <strong className="font-mono text-slate-900">{Math.round(((crateProgress - 0.08) / 0.84) * 100)}%</strong></span>
            </div>

            <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={showVectors}
                onChange={(e) => setShowVectors(e.target.checked)}
                className="rounded border-slate-300 text-sky-600 focus:ring-sky-600"
              />
              Mostrar vectors de força
            </label>
          </div>

          <div className="relative w-full h-[420px] xl:h-[500px]">
            <canvas ref={canvasRef} className="w-full h-full block" />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-slate-200 bg-slate-50 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            <div className="p-3.5">
              <div className="text-xs text-slate-500">
                {mode === 'laboratori' ? 'Força mínima (F∥ + Ff)' : 'Pes de la caixa (R)'}
              </div>
              <div className="font-mono text-base font-semibold text-slate-900 mt-0.5">
                {mode === 'laboratori' ? `${minForceToPullUp.toFixed(0)} N` : `${weightN.toFixed(0)} N`}
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-xs text-slate-500">Longitud de rampa (L)</div>
              <div className="font-mono text-base font-semibold text-slate-900 mt-0.5">
                {rampLengthM.toFixed(2)} m
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-xs text-slate-500">Fregament (Ff)</div>
              <div className="font-mono text-base font-semibold text-amber-700 mt-0.5">
                {fFriction.toFixed(0)} N
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-xs text-slate-500">Avantatge Mecànic</div>
              <div className="font-mono text-base font-semibold text-sky-700 mt-0.5">
                {realAM.toFixed(2)}× <span className="text-xs text-slate-400 font-normal">(ideal {idealAM.toFixed(2)}×)</span>
              </div>
            </div>
          </div>
        </div>

        {/* Control Deck */}
        <div className="lg:col-span-4 xl:col-span-3 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Paràmetres de la rampa
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Ajusta l’angle i la força de tracció per comprovar si la caixa puja o rellisca.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onPointerDown={event => {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                startPullAttempt();
              }}
              onPointerUp={stopAttempt}
              onPointerCancel={stopAttempt}
              onKeyDown={event => {
                if (event.key !== ' ' && event.key !== 'Enter') return;
                event.preventDefault();
                if (event.repeat) return;
                startPullAttempt();
              }}
              onKeyUp={event => {
                if (event.key !== ' ' && event.key !== 'Enter') return;
                event.preventDefault();
                stopAttempt();
              }}
              className={`inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                isPulling
                  ? 'bg-sky-700 text-white'
                  : 'bg-sky-600 hover:bg-sky-700 text-white'
              }`}
            >
              {isPulling ? (
                <>
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  Estirant ({pullForce} N)
                </>
              ) : (
                <>
                  <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  Estirar caixa
                </>
              )}
            </button>

            <button
              type="button"
              onClick={resetCrate}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reiniciar
            </button>
          </div>

          {/* Pull Force */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="incline-pull" className="font-medium text-slate-700">
                Força de tracció (P)
              </label>
              <span className="font-mono font-semibold text-sky-700">
                {pullForce} N {mode === 'repte' && challenge.limitMode === 'max-angle' ? '(fixa)' : ''}
              </span>
            </div>
            <input
              id="incline-pull"
              type="range"
              min={40}
              max={500}
              step={5}
              disabled={mode === 'repte' && challenge.limitMode === 'max-angle'}
              value={pullForce}
              onChange={(e) => {
                setPullForce(Number(e.target.value));
                setFeedbackMessage(null);
              }}
              className="w-full workshop-slider disabled:opacity-50"
            />
            {mode === 'repte' && challenge.kind === 'standard' && (
              <div className="text-[0.6875rem] font-mono text-slate-500 flex justify-between">
                <span>Màxim permès: {challenge.maxEffortForce} N</span>
                <span className={pullForce <= challenge.maxEffortForce ? 'text-emerald-700' : 'text-red-600'}>
                  {pullForce <= challenge.maxEffortForce ? 'Dins el límit' : 'Massa força!'}
                </span>
              </div>
            )}
          </div>

          {/* Angle Slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="incline-angle" className="font-medium text-slate-700">
                Angle de la rampa (α)
              </label>
              <span className="font-mono font-semibold text-slate-900">
                {angleDeg}° {mode === 'repte' && challenge.lockedAngleDeg ? '(fix)' : ''}
              </span>
            </div>
            <input
              id="incline-angle"
              type="range"
              min={8}
              max={50}
              step={1}
              disabled={mode === 'repte' && Boolean(challenge.lockedAngleDeg)}
              value={angleDeg}
              onChange={(e) => {
                setAngleDeg(Number(e.target.value));
                setFeedbackMessage(null);
              }}
              className="w-full workshop-slider disabled:opacity-50"
            />
          </div>

          {/* Surface material */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700">
              Material de la superfície (fregament μ)
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(Object.keys(MATERIALS) as MaterialKey[]).map((key) => {
                const locked = mode === 'repte' && challenge.lockedMaterial && challenge.lockedMaterial !== key;
                const active = material === key;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={Boolean(locked)}
                    onClick={() => {
                      soundFX.playClick();
                      setMaterial(key);
                      setFeedbackMessage(null);
                    }}
                    className={`py-2 px-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      active
                        ? 'bg-sky-50 border-sky-600 text-sky-900'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div>{MATERIALS[key].name.split(' ')[0]}</div>
                    <div className="font-mono text-[0.625rem] text-slate-500">μ={MATERIALS[key].mu}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mass & Height in Laboratori */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="incline-mass" className="text-slate-600">Massa de la caixa</label>
                <span className="font-mono text-slate-900">{massKg} kg ({weightN.toFixed(0)} N)</span>
              </div>
              <input
                id="incline-mass"
                type="range"
                min={10}
                max={80}
                step={5}
                disabled={mode === 'repte'}
                value={massKg}
                onChange={(e) => setMassKg(Number(e.target.value))}
                className="w-full workshop-slider disabled:opacity-50"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="incline-height" className="text-slate-600">Altura objectiu (h)</label>
                <span className="font-mono text-slate-900">{targetHeight.toFixed(1)} m</span>
              </div>
              <input
                id="incline-height"
                type="range"
                min={1.2}
                max={2.8}
                step={0.2}
                disabled={mode === 'repte'}
                value={targetHeight}
                onChange={(e) => setTargetHeight(Number(e.target.value))}
                className="w-full workshop-slider disabled:opacity-50"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function drawVec(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  label: string
) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy);
  if (len < 6) return;

  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();

  const ang = Math.atan2(dy, dx);
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - 8 * Math.cos(ang - 0.45), y2 - 8 * Math.sin(ang - 0.45));
  ctx.lineTo(x2 - 8 * Math.cos(ang + 0.45), y2 - 8 * Math.sin(ang + 0.45));
  ctx.closePath();
  ctx.fill();

  ctx.font = '600 10px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(label, x2 + (dx / len) * 14, y2 + (dy / len) * 14);
  ctx.restore();
}
