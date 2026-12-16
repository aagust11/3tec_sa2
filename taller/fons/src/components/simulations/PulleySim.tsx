import { recordEvidence, savedAttempts } from '../../utils/evidence';
import React, { useEffect, useRef, useState } from 'react';
import { ArrowDown, RotateCcw } from 'lucide-react';
import { PULLEY_CHALLENGES } from '../../data/challenges';
import { ChallengeResult, PlayMode, ProgressMap, PulleyMode } from '../../types/machines';
import { soundFX } from '../../utils/sound';
import { ChallengeBanner } from '../ChallengeBanner';

interface PulleySimProps {
  mode: PlayMode;
  progress: ProgressMap;
  onCompleteChallenge: (id: string, result: ChallengeResult) => void;
}

const PULLEY_CONFIGS: Record<
  PulleyMode,
  {
    label: string;
    category: 'fixa' | 'mobil' | 'factorial' | 'exponencial';
    am: number;
    formula: string;
    desc: string;
  }
> = {
  fixa: {
    label: 'Politja fixa',
    category: 'fixa',
    am: 1,
    formula: 'P = R',
    desc: '1 politja fixa al sostre. Només canvia el sentit de la força (AM = 1).',
  },
  mobil: {
    label: 'Politja mòbil',
    category: 'mobil',
    am: 2,
    formula: 'P = R / 2',
    desc: '2 trams de corda sostenen la càrrega. Redueix l’esforç a la meitat (AM = 2).',
  },
  'factorial-4': {
    label: 'Polispast factorial (4)',
    category: 'factorial',
    am: 4,
    formula: 'P = R / 4',
    desc: '2 politges fixes + 2 mòbils amb una sola corda contínua (4 trams actius).',
  },
  'factorial-6': {
    label: 'Polispast factorial (6)',
    category: 'factorial',
    am: 6,
    formula: 'P = R / 6',
    desc: '3 politges fixes + 3 mòbils amb una sola corda (6 trams actius).',
  },
  'exponencial-2': {
    label: 'Polispast exponencial (2 mòbils)',
    category: 'exponencial',
    am: 4,
    formula: 'P = R / 2² = R / 4',
    desc: 'Cada politja mòbil divideix la força a la meitat en cascada.',
  },
  'exponencial-3': {
    label: 'Polispast exponencial (3 mòbils)',
    category: 'exponencial',
    am: 8,
    formula: 'P = R / 2³ = R / 8',
    desc: '3 politges mòbils en sèrie multipliquen la força per 8!',
  },
};

export const PulleySim: React.FC<PulleySimProps> = ({
  mode,
  progress,
  onCompleteChallenge,
}) => {
  const [challengeIdx, setChallengeIdx] = useState(0);
  const challenge = PULLEY_CHALLENGES[challengeIdx];

  const [pulleyMode, setPulleyMode] = useState<PulleyMode>('mobil');
  const [loadForce, setLoadForce] = useState(240);
  const [appliedForce, setAppliedForce] = useState(140);
  const [targetLiftM, setTargetLiftM] = useState(2.0);
  const [isPulling, setIsPulling] = useState(false);

  const [liftHeightM, setLiftHeightM] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [solvedNow, setSolvedNow] = useState(false);
  const [earnedStarsNow, setEarnedStarsNow] = useState<1 | 2 | 3>(3);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragRopeRef = useRef<{ active: boolean; lastY: number }>({ active: false, lastY: 0 });
  const physRef = useRef({
    liftM: 0,
    velM: 0,
    wheelAngle: 0,
    reachedTopHandled: false,
  });

  useEffect(() => {
    physRef.current = { liftM: 0, velM: 0, wheelAngle: 0, reachedTopHandled: false };
    setLiftHeightM(0);
    setIsPulling(false);
    setSolvedNow(false);
    setFeedbackMessage(null);

    if (mode === 'repte') {
      setPulleyMode(challenge.initialMode);
      setLoadForce(challenge.loadForce);
      setTargetLiftM(challenge.targetLiftHeight);
      setAppliedForce(challenge.initialAppliedForce);
      setAttempts(savedAttempts(challenge.id, progress[challenge.id]?.attempts ?? 0, ['Càrrega (N)',challenge.loadForce]));
    } else {
      setPulleyMode('factorial-4');
      setLoadForce(400);
      setTargetLiftM(2.2);
      setAppliedForce(120);
      setAttempts(0);
    }
  }, [mode, challengeIdx, challenge]);

  const resetLift = () => {
    soundFX.playClick();
    physRef.current = { liftM: 0, velM: 0, wheelAngle: 0, reachedTopHandled: false };
    setLiftHeightM(0);
    setIsPulling(false);
    setSolvedNow(false);
    setFeedbackMessage(null);
  };

  const cfg = PULLEY_CONFIGS[pulleyMode];
  const minRequiredForce = loadForce / cfg.am;
  const effectiveUpwardForce = appliedForce * cfg.am;
  const canPhysicallyLift = effectiveUpwardForce > loadForce;
  const withinMaxLimit = mode !== 'repte' || appliedForce <= challenge.maxEffortForce;
  const ropePulledM = liftHeightM * cfg.am;

  const attemptActive = useRef(false);
  const attemptValues = () => ({'Càrrega (N)':loadForce, 'Muntatge':pulleyMode, 'Força aplicada (N)':appliedForce, 'Força mínima (N)':minRequiredForce, 'Força útil (N)':effectiveUpwardForce, 'Avantatge mecànic':cfg.am, 'Alçada assolida (m)':liftHeightM, 'Alçada objectiu (m)':targetLiftM, 'Corda estirada (m)':ropePulledM, Intent:attempts});
  const stopAttempt = () => {
    setIsPulling(false);
    if (mode === 'repte' && attemptActive.current && !solvedNow) {
      attemptActive.current = false;
      recordEvidence(challenge.id, false, attemptValues(), canvasRef.current);
    }
  };

  const registerPullAttempt = () => {
    if (mode === 'repte' && !solvedNow) {
      attemptActive.current = true;
      recordEvidence(challenge.id, false, {...attemptValues(), Intent:attempts+1}, canvasRef.current);
      setAttempts((a) => a + 1);
      if (!canPhysicallyLift) {
        soundFX.playError();
        setFeedbackMessage(
          `Amb ${appliedForce} N només generes ${effectiveUpwardForce} N d’impuls (P × AM), insuficient per aixecar ${loadForce} N!`
        );
      } else {
        setFeedbackMessage(null);
      }
    } else if (!canPhysicallyLift) {
      soundFX.playError();
    }
  };

  const stateRef = useRef({
    pulleyMode,
    loadForce,
    appliedForce,
    targetLiftM,
    isPulling,
    mode,
    challenge,
    solvedNow,
    cfg,
    minRequiredForce,
    canPhysicallyLift,
    withinMaxLimit,
    attempts,
  });
  stateRef.current = {
    pulleyMode,
    loadForce,
    appliedForce,
    targetLiftM,
    isPulling,
    mode,
    challenge,
    solvedNow,
    cfg,
    minRequiredForce,
    canPhysicallyLift,
    withinMaxLimit,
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

      const massEq = Math.max(s.loadForce / 9.81, 8);
      if (s.isPulling && s.canPhysicallyLift) {
        const netLiftForce = s.appliedForce * s.cfg.am - s.loadForce;
        const accel = Math.min(3.5, Math.max(0.35, (netLiftForce / massEq) * 0.45));
        phys.velM = Math.min(1.4, phys.velM + accel * dt);
      } else if (!dragRopeRef.current.active) {
        if (!s.solvedNow && phys.liftM > 0) {
          phys.velM = Math.max(-1.4, phys.velM - 2.6 * dt);
        } else {
          phys.velM = 0;
        }
      }

      phys.liftM += phys.velM * dt;
      if (phys.liftM <= 0) {
        phys.liftM = 0;
        phys.velM = 0;
      }

      if (phys.liftM >= s.targetLiftM) {
        phys.liftM = s.targetLiftM;
        phys.velM = 0;

        if (!phys.reachedTopHandled && s.mode === 'repte' && !s.solvedNow) {
          phys.reachedTopHandled = true;
          const ch = s.challenge;
          const values = {'Càrrega (N)':s.loadForce, 'Muntatge':s.pulleyMode, 'Força aplicada (N)':s.appliedForce, 'Força mínima (N)':s.minRequiredForce, 'Força útil (N)':s.appliedForce*s.cfg.am, 'Avantatge mecànic':s.cfg.am, 'Alçada assolida (m)':phys.liftM, 'Alçada objectiu (m)':s.targetLiftM, 'Corda estirada (m)':phys.liftM*s.cfg.am, Intent:Math.max(1,s.attempts)};
          attemptActive.current = false;
          recordEvidence(ch.id, false, values, canvasRef.current);
          const catOk =
            !ch.requiredModeCategory || s.cfg.category === ch.requiredModeCategory;

          if (!catOk) {
            soundFX.playError();
            setFeedbackMessage(
              `Has arribat a dalt, però aquest repte demana un sistema de tipus ${ch.requiredModeCategory}.`
            );
          } else if (!s.withinMaxLimit) {
            soundFX.playError();
            setFeedbackMessage(
              `La càrrega ha pujat, però has aplicat ${s.appliedForce} N i el màxim permès és ${ch.maxEffortForce} N!`
            );
          } else if (ch.kind === 'limit') {
            const tol = ch.limitToleranceN ?? 12;
            if (s.appliedForce <= s.minRequiredForce + tol) {
              const diff = Math.abs(s.appliedForce - s.minRequiredForce);
              const stars: 1 | 2 | 3 = diff <= 4 && s.attempts <= 5 ? 3 : diff <= 8 ? 2 : 1;
              setSolvedNow(true);
              setEarnedStarsNow(stars);
              setIsPulling(false);
              setFeedbackMessage(null);
              soundFX.playSuccess();
              recordEvidence(ch.id, true, {...values, Estrelles:stars}, canvasRef.current);
              onCompleteChallenge(ch.id, {
                completed: true,
                stars,
                bestMetricLabel: `${s.appliedForce} N (límit ${s.minRequiredForce.toFixed(0)} N)`,
                attempts: Math.max(1, s.attempts),
              });
            } else {
              soundFX.playError();
              setFeedbackMessage(
                `Funciona i puja! Però ${s.appliedForce} N no és el valor límit mínim: baixa la força fins trobar a partir de quin valor exacte comença a pujar.`
              );
            }
          } else {
            const stars: 1 | 2 | 3 = s.attempts <= 2 ? 3 : s.attempts <= 4 ? 2 : 1;
            setSolvedNow(true);
            setEarnedStarsNow(stars);
            setIsPulling(false);
            setFeedbackMessage(null);
            soundFX.playSuccess();
            recordEvidence(ch.id, true, {...values, Estrelles:stars}, canvasRef.current);
              onCompleteChallenge(ch.id, {
              completed: true,
              stars,
              bestMetricLabel: `${s.appliedForce} N`,
              attempts: Math.max(1, s.attempts),
            });
          }
        }
      } else {
        phys.reachedTopHandled = false;
      }

      phys.wheelAngle += phys.velM * s.cfg.am * dt * 2.5;
      setLiftHeightM(phys.liftM);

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

      const ceilingY = 38;
      const groundY = H - 36;
      const liftRatio = phys.liftM / Math.max(s.targetLiftM, 0.5);
      const maxTravelPx = groundY - ceilingY - 168;
      const loadBottomY = groundY - liftRatio * maxTravelPx;
      const loadSize = 50;
      const loadTopY = loadBottomY - loadSize;

      // Ceiling beam
      ctx.fillStyle = '#334155';
      ctx.fillRect(36, 18, W - 72, 20);

      // Target dashed line
      const targetLineY = groundY - maxTravelPx;
      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(48, targetLineY);
      ctx.lineTo(W - 48, targetLineY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#059669';
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`ALTURA OBJECTIU (${s.targetLiftM.toFixed(1)} m)`, 54, targetLineY - 6);

      // Ground
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(0, groundY, W, H - groundY);
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(W, groundY);
      ctx.stroke();

      const centerX = W * 0.42;
      const pullX = W * 0.74;

      const drawWheel = (cx: number, cy: number, radius: number, angle: number, fixed: boolean) => {
        ctx.strokeStyle = '#475569';
        ctx.lineWidth = 3;
        ctx.beginPath();
        if (fixed) {
          ctx.moveTo(cx, ceilingY);
          ctx.lineTo(cx, cy);
        } else {
          ctx.moveTo(cx, cy);
          ctx.lineTo(cx, cy + radius + 12);
        }
        ctx.stroke();

        ctx.fillStyle = '#E2E8F0';
        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(angle);
        ctx.strokeStyle = '#64748B';
        ctx.lineWidth = 1.5;
        for (let i = 0; i < 4; i++) {
          ctx.rotate(Math.PI / 4);
          ctx.beginPath();
          ctx.moveTo(-radius + 4, 0);
          ctx.lineTo(radius - 4, 0);
          ctx.stroke();
        }
        ctx.restore();

        ctx.fillStyle = '#0F172A';
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fill();
      };

      const drawLoadCrate = (cx: number) => {
        ctx.fillStyle = '#FEF3C7';
        ctx.strokeStyle = '#D97706';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.roundRect(cx - loadSize / 2, loadTopY, loadSize, loadSize, 6);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#92400E';
        ctx.font = '700 12px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('R', cx, loadTopY + 20);
        ctx.fillText(`${s.loadForce}N`, cx, loadTopY + 36);
      };

      const handleDrop = Math.min(groundY - 42, 126 + liftRatio * 145);

      if (s.pulleyMode === 'fixa') {
        const py = 74;
        const r = 22;
        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(centerX - r, loadTopY);
        ctx.lineTo(centerX - r, py);
        ctx.arc(centerX, py, r, Math.PI, 0, false);
        ctx.lineTo(centerX + r, handleDrop);
        ctx.stroke();

        drawWheel(centerX, py, r, phys.wheelAngle, true);
        drawLoadCrate(centerX - r);
        drawPullHandle(ctx, centerX + r, handleDrop, s.appliedForce, s.canPhysicallyLift);
      } else if (s.pulleyMode === 'mobil') {
        const fixedX = centerX + 58;
        const fixedY = 68;
        const mobX = centerX;
        const mobY = loadTopY - 36;
        const r = 20;

        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(mobX - r, ceilingY);
        ctx.lineTo(mobX - r, mobY);
        ctx.arc(mobX, mobY, r, Math.PI, 0, true);
        ctx.lineTo(fixedX - r, fixedY);
        ctx.arc(fixedX, fixedY, r, Math.PI, 0, false);
        ctx.lineTo(fixedX + r, handleDrop);
        ctx.stroke();

        drawWheel(mobX, mobY, r, phys.wheelAngle, false);
        drawWheel(fixedX, fixedY, r, phys.wheelAngle, true);
        drawLoadCrate(mobX);
        drawPullHandle(ctx, fixedX + r, handleDrop, s.appliedForce, s.canPhysicallyLift);
      } else if (s.pulleyMode === 'factorial-4' || s.pulleyMode === 'factorial-6') {
        const pairs = s.pulleyMode === 'factorial-4' ? 2 : 3;
        const topY = 66;
        const botY = loadTopY - 36;
        const r = 15;
        const spacing = 36;
        const startX = centerX - ((pairs - 1) * spacing) / 2;

        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(startX - r, ceilingY);
        for (let i = 0; i < pairs; i++) {
          const px = startX + i * spacing;
          ctx.lineTo(px - r, botY);
          ctx.lineTo(px + r, topY);
        }
        ctx.lineTo(pullX, topY);
        ctx.lineTo(pullX, handleDrop);
        ctx.stroke();

        for (let i = 0; i < pairs; i++) {
          const px = startX + i * spacing;
          drawWheel(px, topY, r, phys.wheelAngle, true);
          drawWheel(px, botY, r, phys.wheelAngle, false);
        }
        drawWheel(pullX - 12, topY, 12, phys.wheelAngle, true);

        ctx.strokeStyle = '#1E293B';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(startX - 8, botY + r + 10);
        ctx.lineTo(startX + (pairs - 1) * spacing + 8, botY + r + 10);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(centerX, botY + r + 10);
        ctx.lineTo(centerX, loadTopY);
        ctx.stroke();

        drawLoadCrate(centerX);
        drawPullHandle(ctx, pullX, handleDrop, s.appliedForce, s.canPhysicallyLift);
      } else {
        const stages = s.pulleyMode === 'exponencial-2' ? 2 : 3;
        const r = 15;
        const baseY = loadTopY - 34;

        ctx.strokeStyle = '#78350F';
        ctx.lineWidth = 2.2;

        let curX = centerX - 36;
        let curY = baseY;

        for (let i = 0; i < stages; i++) {
          ctx.beginPath();
          ctx.moveTo(curX - r, ceilingY);
          ctx.lineTo(curX - r, curY);
          ctx.arc(curX, curY, r, Math.PI, 0, true);
          const nextX = curX + 48;
          const nextY = curY - 34;
          if (i < stages - 1) {
            ctx.lineTo(nextX, nextY + r + 10);
          } else {
            ctx.lineTo(pullX - 14, 62);
            ctx.lineTo(pullX, handleDrop);
          }
          ctx.stroke();

          drawWheel(curX, curY, r, phys.wheelAngle * (1 / Math.pow(2, i)), false);
          if (i === 0) {
            drawLoadCrate(curX);
          }
          curX = nextX;
          curY = nextY;
        }
        drawWheel(pullX - 14, 62, 13, phys.wheelAngle, true);
        drawPullHandle(ctx, pullX, handleDrop, s.appliedForce, s.canPhysicallyLift);
      }

      // Status banner inside canvas when force isn't enough
      if (s.isPulling && !s.canPhysicallyLift) {
        ctx.fillStyle = '#B91C1C';
        ctx.font = '700 12px "IBM Plex Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillText(
          `FORÇA INSUFICIENT: ${s.appliedForce} N × ${s.cfg.am} = ${s.appliedForce * s.cfg.am} N < ${s.loadForce} N`,
          W - 18,
          58
        );
      }

      ctx.fillStyle = '#0F172A';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`Altura càrrega: ${phys.liftM.toFixed(2)} m`, 16, H - 14);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ad490b';
      ctx.fillText(`Corda estirada: ${(phys.liftM * s.cfg.am).toFixed(2)} m (${s.cfg.am}×)`, W - 16, H - 14);

      ctx.restore();
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [onCompleteChallenge]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dragRopeRef.current = { active: true, lastY: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsPulling(true);
    registerPullAttempt();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRopeRef.current.active) return;
    const dy = e.clientY - dragRopeRef.current.lastY;
    dragRopeRef.current.lastY = e.clientY;
    if (dy > 0 && canPhysicallyLift) {
      physRef.current.liftM = Math.min(targetLiftM, physRef.current.liftM + dy * 0.008);
      soundFX.playRatchetTick(1.2);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragRopeRef.current.active) {
      dragRopeRef.current.active = false;
      e.currentTarget.releasePointerCapture(e.pointerId);
      stopAttempt();
    }
  };

  return (
    <div>
      {mode === 'repte' && (
        <ChallengeBanner
          index={challengeIdx}
          total={PULLEY_CHALLENGES.length}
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
              ? 'Troba la força límit mínima'
              : `Força màx.: ${challenge.maxEffortForce} N`
          }
          feedbackMessage={feedbackMessage}
          onSelectIndex={setChallengeIdx}
          onResetChallenge={resetLift}
          onNextChallenge={() => setChallengeIdx((i) => Math.min(PULLEY_CHALLENGES.length - 1, i + 1))}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 xl:col-span-9 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <span className="font-semibold text-slate-900">{cfg.label}</span>
              <span aria-hidden="true" className="mx-2 text-slate-400">·</span>
              <span className="text-slate-600">{cfg.desc}</span>
            </div>
            <span className="font-mono font-semibold text-sky-700">{cfg.formula}</span>
          </div>

          <div className="relative w-full h-[420px] xl:h-[500px]">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-full block touch-none cursor-grab active:cursor-grabbing"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 border-t border-slate-200 bg-slate-50 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
            <div className="p-3.5">
              <div className="text-xs text-slate-500">Força que apliques (P)</div>
              <div className={`font-mono text-base font-semibold mt-0.5 ${canPhysicallyLift ? 'text-sky-700' : 'text-red-600'}`}>
                {appliedForce} N
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-xs text-slate-500">Impuls real (P × AM)</div>
              <div className={`font-mono text-base font-semibold mt-0.5 ${canPhysicallyLift ? 'text-emerald-700' : 'text-red-600'}`}>
                {effectiveUpwardForce} N / {loadForce} N
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-xs text-slate-500">Altura assolida</div>
              <div className="font-mono text-base font-semibold text-slate-900 mt-0.5">
                {liftHeightM.toFixed(2)} / {targetLiftM.toFixed(1)} m
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-xs text-slate-500">
                {mode === 'laboratori' ? 'Límit teòric (R / AM)' : 'Corda recollida'}
              </div>
              <div className="font-mono text-base font-semibold text-slate-900 mt-0.5">
                {mode === 'laboratori'
                  ? `${minRequiredForce.toFixed(0)} N`
                  : `${ropePulledM.toFixed(2)} m`}
              </div>
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="lg:col-span-4 xl:col-span-3 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Força i configuració
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Tria el muntatge, ajusta quanta força fas (P) i mantén premut per estirar!
            </p>
          </div>

          {/* Applied force slider (editable by student!) */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="pulley-applied" className="font-medium text-slate-700">
                Força aplicada (P)
              </label>
              <span className="font-mono font-semibold text-sky-700">{appliedForce} N</span>
            </div>
            <input
              id="pulley-applied"
              type="range"
              min={20}
              max={600}
              step={5}
              value={appliedForce}
              onChange={(e) => {
                setAppliedForce(Number(e.target.value));
                setFeedbackMessage(null);
              }}
              className="w-full workshop-slider"
            />
            <div className="flex items-center justify-between text-[0.6875rem] font-mono text-slate-500">
              <span>Impuls total: {appliedForce} × {cfg.am} = {effectiveUpwardForce} N</span>
              <span className={canPhysicallyLift ? 'text-emerald-700' : 'text-red-600'}>
                {canPhysicallyLift ? 'Pot pujar' : 'No pot'}
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onPointerDown={event => {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                setIsPulling(true); registerPullAttempt();
              }}
              onPointerUp={stopAttempt}
              onPointerCancel={stopAttempt}
              onKeyDown={event => {
                if (event.key !== ' ' && event.key !== 'Enter') return;
                event.preventDefault();
                if (event.repeat) return;
                setIsPulling(true); registerPullAttempt();
              }}
              onKeyUp={event => {
                if (event.key !== ' ' && event.key !== 'Enter') return;
                event.preventDefault();
                stopAttempt();
              }}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white transition-colors cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              Estirar corda
            </button>

            <button
              type="button"
              onClick={resetLift}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reiniciar
            </button>
          </div>

          {/* Pulley Configuration selector */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700">
              Tipus de muntatge
            </span>
            <div className="space-y-1.5">
              {(Object.keys(PULLEY_CONFIGS) as PulleyMode[]).map((key) => {
                const item = PULLEY_CONFIGS[key];
                const active = pulleyMode === key;
                const locked = mode === 'repte' && challenge.lockedMode && challenge.lockedMode !== key;
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={Boolean(locked)}
                    onClick={() => {
                      soundFX.playClick();
                      setPulleyMode(key);
                      setFeedbackMessage(null);
                      physRef.current = { liftM: 0, velM: 0, wheelAngle: 0, reachedTopHandled: false };
                      setLiftHeightM(0);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg border text-xs transition-colors flex items-center justify-between cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      active
                        ? 'bg-sky-50 border-sky-600 text-slate-900 font-semibold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span>{item.label}</span>
                    <span className="font-mono text-slate-500">AM = {item.am}×</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Load force in sandbox */}
          <div className="pt-2 border-t border-slate-100 space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="pulley-load" className="font-medium text-slate-700">
                Càrrega (R)
              </label>
              <span className="font-mono font-semibold text-amber-700">
                {loadForce} N {mode === 'repte' ? '(fixa)' : ''}
              </span>
            </div>
            <input
              id="pulley-load"
              type="range"
              min={80}
              max={800}
              step={20}
              disabled={mode === 'repte'}
              value={loadForce}
              onChange={(e) => setLoadForce(Number(e.target.value))}
              className="w-full workshop-slider disabled:opacity-50"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

function drawPullHandle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  effortN: number,
  ok: boolean
) {
  ctx.save();
  ctx.fillStyle = ok ? '#ad490b' : '#DC2626';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x - 16, y, 32, 22, 6);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 10px "IBM Plex Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('↓ P', x, y + 14);

  ctx.fillStyle = ok ? '#913c08' : '#B91C1C';
  ctx.font = '700 11px "IBM Plex Mono", monospace';
  ctx.fillText(`${effortN.toFixed(0)} N`, x, y + 36);
  ctx.restore();
}
