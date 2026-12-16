import { recordEvidence, savedAttempts } from '../../utils/evidence';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, CheckCircle2, AlertTriangle } from 'lucide-react';
import { LEVER_CHALLENGES } from '../../data/challenges';
import { ChallengeResult, LeverClass, PlayMode, ProgressMap } from '../../types/machines';
import { soundFX } from '../../utils/sound';
import { ChallengeBanner } from '../ChallengeBanner';

interface LeverSimProps {
  mode: PlayMode;
  progress: ProgressMap;
  onCompleteChallenge: (id: string, result: ChallengeResult) => void;
}

const BEAM_LENGTH_M = 6.0;
const MAX_ANGLE_RAD = (22 * Math.PI) / 180;

function detectLeverClass(xF: number, xR: number, xP: number): {
  leverClass: LeverClass | null;
  name: string;
  rule: string;
} {
  const eps = 0.08;
  if (Math.abs(xF - xR) < eps || Math.abs(xF - xP) < eps || Math.abs(xR - xP) < eps) {
    return {
      leverClass: null,
      name: 'Elements superposats',
      rule: 'Separa F, R i P al llarg de la barra per formar una palanca vàlida.',
    };
  }
  const fBetween = (xF > xR && xF < xP) || (xF > xP && xF < xR);
  if (fBetween) {
    return {
      leverClass: 1,
      name: 'Palanca de 1r gènere',
      rule: 'El fulcre (F) és entre la resistència (R) i la potència (P).',
    };
  }
  const rBetween = (xR > xF && xR < xP) || (xR > xP && xR < xF);
  if (rBetween) {
    return {
      leverClass: 2,
      name: 'Palanca de 2n gènere',
      rule: 'La resistència (R) és entre el fulcre (F) i la potència (P). Sempre té AM > 1.',
    };
  }
  return {
    leverClass: 3,
    name: 'Palanca de 3r gènere',
    rule: 'La potència (P) és entre el fulcre (F) i la resistència (R). Sempre té AM < 1.',
  };
}

export const LeverSim: React.FC<LeverSimProps> = ({
  mode,
  progress,
  onCompleteChallenge,
}) => {
  const [challengeIdx, setChallengeIdx] = useState(0);
  const challenge = LEVER_CHALLENGES[challengeIdx];

  const [xF, setXF] = useState(3.0);
  const [xR, setXR] = useState(1.5);
  const [xP, setXP] = useState(4.5);
  const [resistanceForce, setResistanceForce] = useState(300);
  const [effortForce, setEffortForce] = useState(150);
  const [effortDir, setEffortDir] = useState<'down' | 'up'>('down');

  const [attempts, setAttempts] = useState(0);
  const [solvedNow, setSolvedNow] = useState(false);
  const [earnedStarsNow, setEarnedStarsNow] = useState<1 | 2 | 3 | undefined>(undefined);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [angleDeg, setAngleDeg] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragTargetRef = useRef<'F' | 'R' | 'P' | null>(null);

  const simRef = useRef({
    theta: 0,
    omega: 0,
    hitStop: false,
  });

  useEffect(() => {
    simRef.current = { theta: 0, omega: 0, hitStop: false };
    setSolvedNow(false);
    setEarnedStarsNow(undefined);
    setFeedbackMessage(null);
    setAngleDeg(0);

    if (mode === 'repte') {
      setXF(challenge.initialFulcrum);
      setXR(challenge.initialResistancePos);
      setXP(challenge.initialEffortPos);
      setResistanceForce(challenge.resistanceForce);
      setEffortForce(challenge.initialEffortForce);
      setEffortDir(challenge.initialEffortDirection);
      setAttempts(savedAttempts(challenge.id, progress[challenge.id]?.attempts ?? 0, ['Càrrega (N)',challenge.resistanceForce]));
    } else {
      setXF(3.0);
      setXR(1.5);
      setXP(4.5);
      setResistanceForce(300);
      setEffortForce(300);
      setEffortDir('down');
      setAttempts(0);
    }
  }, [mode, challengeIdx, challenge]);

  const resetChallenge = () => {
    soundFX.playClick();
    simRef.current = { theta: 0, omega: 0, hitStop: false };
    setSolvedNow(false);
    setEarnedStarsNow(undefined);
    setFeedbackMessage(null);
    if (mode === 'repte') {
      setXF(challenge.initialFulcrum);
      setXR(challenge.initialResistancePos);
      setXP(challenge.initialEffortPos);
      setResistanceForce(challenge.resistanceForce);
      setEffortForce(challenge.initialEffortForce);
      setEffortDir(challenge.initialEffortDirection);
    }
  };

  const applyPreset = (type: LeverClass) => {
    if (mode === 'repte' && challenge.lockPositions) return;
    soundFX.playClick();
    simRef.current.omega = 0;
    simRef.current.theta = 0;
    setFeedbackMessage(null);
    if (type === 1) {
      setXF(3.0);
      setXR(1.2);
      setXP(4.8);
      setEffortDir('down');
    } else if (type === 2) {
      setXF(0.6);
      setXR(2.2);
      setXP(5.2);
      setEffortDir('up');
    } else {
      setXF(0.6);
      setXP(2.4);
      setXR(5.2);
      setEffortDir('up');
    }
  };

  const bR = Math.abs(xR - xF);
  const bP = Math.abs(xP - xF);
  const classInfo = useMemo(() => detectLeverClass(xF, xR, xP), [xF, xR, xP]);

  const torqueR = (xR - xF) * resistanceForce;
  const dirSign = effortDir === 'down' ? 1 : -1;
  const torqueP = (xP - xF) * effortForce * dirSign;
  const netTorque0 = torqueR + torqueP;

  const mechanicalAdvantage = bR > 0.01 ? bP / bR : 0;
  const requiredPForBalance = bP > 0.05 ? (resistanceForce * bR) / bP : Infinity;
  const opposingTorques = torqueR * torqueP < 0;

  const handleVerifyChallenge = () => {
    if (mode !== 'repte' || solvedNow) return;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);
    const values = {
      'Posició del fulcre (m)':xF, 'Posició de la càrrega (m)':xR, 'Posició de la força (m)':xP,
      'Braç de la càrrega (m)':bR, 'Braç de la força (m)':bP, 'Càrrega (N)':resistanceForce,
      'Força aplicada (N)':effortForce, 'Sentit de la força':effortDir==='up'?'Amunt':'Avall',
      'Gènere':classInfo.leverClass, 'Moment de la càrrega (N·m)':torqueR,
      'Moment de la força (N·m)':torqueP, 'Avantatge mecànic':mechanicalAdvantage,
      'Força d’equilibri (N)':Number.isFinite(requiredPForBalance)?requiredPForBalance:null, 'Intent':nextAttempts,
    };
    recordEvidence(challenge.id, false, values, canvasRef.current);

    if (classInfo.leverClass === null) {
      soundFX.playError();
      setFeedbackMessage('Separa F, R i P al llarg de la barra per formar una palanca.');
      return;
    }

    if (challenge.requiredClass && classInfo.leverClass !== challenge.requiredClass) {
      soundFX.playError();
      setFeedbackMessage(
        `Has construït una palanca de ${classInfo.leverClass}r gènere, però aquest repte demana una de ${challenge.requiredClass}r gènere.`
      );
      return;
    }

    if (!opposingTorques) {
      soundFX.playError();
      setFeedbackMessage('P i R fan girar la palanca en el mateix sentit! Canvia el sentit de la potència.');
      return;
    }

    if (effortForce > challenge.maxEffortForce) {
      soundFX.playError();
      setFeedbackMessage(
        `Has aplicat ${effortForce} N, però el màxim permès en aquest repte és ${challenge.maxEffortForce} N.`
      );
      return;
    }

    const magR = Math.abs(torqueR);
    const magP = Math.abs(torqueP);

    if (challenge.kind === 'limit') {
      const tol = challenge.limitToleranceRatio ?? 0.08;
      if (magP < magR * 0.97) {
        soundFX.playError();
        setFeedbackMessage(
          `Encara no pot vèncer la càrrega! El moment de P (${magP.toFixed(0)} N·m) és menor que el de R (${magR.toFixed(0)} N·m).`
        );
        return;
      }
      if (magP > magR * (1 + tol)) {
        soundFX.playError();
        setFeedbackMessage(
          `Aixeca la càrrega, però ${effortForce} N és massa força! Redueix P per trobar el valor límit mínim exacte.`
        );
        return;
      }
    } else {
      // Standard equilibrium check
      const balanced = Math.abs(magP - magR) / Math.max(magR, 10) <= 0.06;
      const lifted = challenge.id === 'lever-6' && magP >= magR * 0.96;
      if (!balanced && !lifted) {
        soundFX.playError();
        setFeedbackMessage(
          magP < magR
            ? `Falta força o braç de potència: τP (${magP.toFixed(0)} N·m) < τR (${magR.toFixed(0)} N·m).`
            : `Massa força! Redueix P o ajusta els braços fins equilibrar τP (${magP.toFixed(0)} N·m) amb τR (${magR.toFixed(0)} N·m).`
        );
        return;
      }
    }

    const stars: 1 | 2 | 3 =
      effortForce <= challenge.starThresholds.threeStarsMaxEffort && nextAttempts <= 3
        ? 3
        : effortForce <= challenge.starThresholds.twoStarsMaxEffort
        ? 2
        : 1;

    setSolvedNow(true);
    setEarnedStarsNow(stars);
    setFeedbackMessage(null);
    soundFX.playSuccess();
    recordEvidence(challenge.id, true, {...values, Estrelles:stars}, canvasRef.current);
    onCompleteChallenge(challenge.id, {
      completed: true,
      stars,
      bestMetricLabel: `${effortForce} N`,
      attempts: nextAttempts,
    });
  };

  const stateRef = useRef({
    xF,
    xR,
    xP,
    resistanceForce,
    effortForce,
    effortDir,
  });
  stateRef.current = {
    xF,
    xR,
    xP,
    resistanceForce,
    effortForce,
    effortDir,
  };

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const step = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.04);
      lastTime = now;

      const s = stateRef.current;
      const phys = simRef.current;

      const cosT = Math.cos(phys.theta);
      const tR = (s.xR - s.xF) * s.resistanceForce * cosT;
      const tP = (s.xP - s.xF) * s.effortForce * (s.effortDir === 'down' ? 1 : -1) * cosT;
      const netTau = tR + tP;

      const inertia = 380 + s.resistanceForce * Math.pow(s.xR - s.xF, 2) * 0.45 + 120;
      const alpha = netTau / inertia;

      phys.omega += alpha * dt * 2.2;
      phys.omega *= Math.exp(-3.4 * dt);
      phys.theta += phys.omega * dt;

      if (phys.theta > MAX_ANGLE_RAD) {
        phys.theta = MAX_ANGLE_RAD;
        if (Math.abs(phys.omega) > 0.25 && !phys.hitStop) {
          soundFX.playWoodBump();
          phys.hitStop = true;
        }
        phys.omega = 0;
      } else if (phys.theta < -MAX_ANGLE_RAD) {
        phys.theta = -MAX_ANGLE_RAD;
        if (Math.abs(phys.omega) > 0.25 && !phys.hitStop) {
          soundFX.playWoodBump();
          phys.hitStop = true;
        }
        phys.omega = 0;
      } else {
        phys.hitStop = false;
      }

      setAngleDeg(Math.round(((phys.theta * 180) / Math.PI) * 10) / 10);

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
      const phys = simRef.current;

      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1;
      const gridStep = 28;
      for (let gx = 0; gx < W; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, H);
        ctx.stroke();
      }
      for (let gy = 0; gy < H; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      const marginX = 64;
      const beamPxLen = W - marginX * 2;
      const pxPerM = beamPxLen / BEAM_LENGTH_M;
      const groundY = H - 48;
      const pivotY = H * 0.56;
      const pivotX = marginX + s.xF * pxPerM;

      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(0, groundY, W, H - groundY);
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, groundY);
      ctx.lineTo(W, groundY);
      ctx.stroke();

      const triTopY = pivotY + 10;
      const triWidth = 34;
      ctx.fillStyle = '#1E293B';
      ctx.beginPath();
      ctx.moveTo(pivotX, triTopY);
      ctx.lineTo(pivotX - triWidth, groundY);
      ctx.lineTo(pivotX + triWidth, groundY);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '600 13px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('F', pivotX, groundY - 12);

      ctx.save();
      ctx.translate(pivotX, pivotY);
      ctx.rotate(phys.theta);

      const leftPx = -s.xF * pxPerM;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.08)';
      ctx.fillRect(leftPx, -7, beamPxLen, 18);

      ctx.fillStyle = '#334155';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(leftPx, -10, beamPxLen, 20, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#CBD5E1';
      ctx.font = '500 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      for (let m = 0; m <= BEAM_LENGTH_M + 0.001; m += 0.5) {
        const tx = leftPx + m * pxPerM;
        const isWhole = Math.abs(m - Math.round(m)) < 0.01;
        ctx.strokeStyle = isWhole ? '#F8FAFC' : '#94A3B8';
        ctx.lineWidth = isWhole ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(tx, -10);
        ctx.lineTo(tx, isWhole ? 0 : -4);
        ctx.stroke();
        if (isWhole) {
          ctx.fillText(`${m}m`, tx, 7);
        }
      }

      ctx.fillStyle = '#F8FAFC';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      const drawArmLine = (posM: number, color: string, label: string, yOffset: number) => {
        const dx = (posM - s.xF) * pxPerM;
        if (Math.abs(dx) < 12) return;
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.moveTo(0, yOffset);
        ctx.lineTo(dx, yOffset);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = color;
        ctx.font = '600 11px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(label, dx / 2, yOffset - 5);
      };

      drawArmLine(s.xR, '#D97706', `bR = ${Math.abs(s.xR - s.xF).toFixed(1)} m`, 32);
      drawArmLine(s.xP, '#ad490b', `bP = ${Math.abs(s.xP - s.xF).toFixed(1)} m`, 50);

      const rPx = (s.xR - s.xF) * pxPerM;
      const crateSize = Math.min(54, Math.max(32, 26 + s.resistanceForce / 22));
      ctx.fillStyle = '#FEF3C7';
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(rPx - crateSize / 2, -10 - crateSize, crateSize, crateSize, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#92400E';
      ctx.font = '700 12px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('R', rPx, -10 - crateSize / 2 - 2);
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(`${s.resistanceForce}N`, rPx, -10 - crateSize / 2 + 13);

      const rArrowLen = Math.min(56, Math.max(24, s.resistanceForce / 10));
      drawForceArrow(ctx, rPx, -10 - crateSize - 4, rPx, -10 - crateSize - 4 - rArrowLen, '#D97706', true);

      const pPx = (s.xP - s.xF) * pxPerM;
      const pArrowLen = Math.min(72, Math.max(26, s.effortForce / 7));

      ctx.fillStyle = '#ad490b';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(pPx, 0, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      if (s.effortDir === 'down') {
        drawForceArrow(ctx, pPx, -18 - pArrowLen, pPx, -14, '#ad490b', false);
        ctx.fillStyle = '#913c08';
        ctx.font = '700 12px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`P = ${s.effortForce} N ↓`, pPx, -24 - pArrowLen);
      } else {
        drawForceArrow(ctx, pPx, -14, pPx, -18 - pArrowLen, '#ad490b', false);
        ctx.fillStyle = '#913c08';
        ctx.font = '700 12px "IBM Plex Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`P = ${s.effortForce} N ↑`, pPx, -24 - pArrowLen);
      }

      ctx.restore();

      ctx.fillStyle = '#475569';
      ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Arrossega F (fulcre), R (càrrega) o P (potència) directament sobre la barra', 16, 22);

      const isBalancedNow =
        Math.abs(netTauLabel(s.xF, s.xR, s.xP, s.resistanceForce, s.effortForce, s.effortDir)) <
          Math.max(s.resistanceForce * Math.abs(s.xR - s.xF) * 0.055, 8) &&
        s.xR !== s.xF &&
        s.xP !== s.xF &&
        ((s.xR - s.xF) * s.resistanceForce) *
          ((s.xP - s.xF) * s.effortForce * (s.effortDir === 'down' ? 1 : -1)) <
          0;

      ctx.textAlign = 'right';
      ctx.font = '600 12px "IBM Plex Mono", monospace';
      ctx.fillStyle = isBalancedNow ? '#059669' : '#475569';
      ctx.fillText(
        isBalancedNow ? '● EQUILIBRI ASSOLIT' : `ANGLE: ${((phys.theta * 180) / Math.PI).toFixed(1)}°`,
        W - 16,
        22
      );

      ctx.restore();
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  const getMeterFromPointer = (clientX: number): number => {
    const canvas = canvasRef.current;
    if (!canvas) return 3;
    const rect = canvas.getBoundingClientRect();
    const marginX = 64;
    const beamPxLen = rect.width - marginX * 2;
    const rawM = ((clientX - rect.left - marginX) / beamPxLen) * BEAM_LENGTH_M;
    return Math.round(Math.min(5.8, Math.max(0.2, rawM)) * 10) / 10;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (mode === 'repte' && challenge.lockPositions) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const m = getMeterFromPointer(e.clientX);
    const yRel = (e.clientY - rect.top) / rect.height;

    const distF = Math.abs(m - xF) - (yRel > 0.58 ? 0.15 : 0);
    const distR = Math.abs(m - xR);
    const distP = Math.abs(m - xP);
    const minDist = Math.min(distF, distR, distP);

    if (minDist > 0.65) return;

    if (minDist === distF && !(mode === 'repte' && challenge.lockFulcrum)) {
      dragTargetRef.current = 'F';
    } else if (minDist === distP) {
      dragTargetRef.current = 'P';
    } else {
      dragTargetRef.current = 'R';
    }
    canvas.setPointerCapture(e.pointerId);
    soundFX.playClick();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const target = dragTargetRef.current;
    if (!target) return;
    const m = getMeterFromPointer(e.clientX);
    setFeedbackMessage(null);
    if (target === 'F') {
      setXF(Math.min(5.5, Math.max(0.5, m)));
    } else if (target === 'R') {
      setXR(m);
    } else if (target === 'P') {
      setXP(m);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (dragTargetRef.current) {
      dragTargetRef.current = null;
      canvasRef.current?.releasePointerCapture(e.pointerId);
    }
  };

  const positionsLocked = mode === 'repte' && Boolean(challenge.lockPositions);

  return (
    <div>
      {mode === 'repte' && (
        <ChallengeBanner
          index={challengeIdx}
          total={LEVER_CHALLENGES.length}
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
              ? 'Troba la potència límit mínima'
              : `Força màx.: ${challenge.maxEffortForce} N`
          }
          feedbackMessage={feedbackMessage}
          onSelectIndex={setChallengeIdx}
          onResetChallenge={resetChallenge}
          onNextChallenge={() => setChallengeIdx((i) => Math.min(LEVER_CHALLENGES.length - 1, i + 1))}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 xl:col-span-9 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-slate-900">{classInfo.name}</span>
              <span aria-hidden="true" className="text-slate-400">·</span>
              <span className="text-slate-600">{classInfo.rule}</span>
            </div>

            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
              {([1, 2, 3] as LeverClass[]).map((c) => (
                <button
                  key={c}
                  type="button"
                  disabled={positionsLocked}
                  onClick={() => applyPreset(c)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    classInfo.leverClass === c
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {c}r gènere
                </button>
              ))}
            </div>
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
              <div className="text-xs text-slate-500">Moment Resistència (R·bR)</div>
              <div className="font-mono text-base font-semibold text-amber-700 mt-0.5">
                {(resistanceForce * bR).toFixed(0)} N·m
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-xs text-slate-500">Moment Potència (P·bP)</div>
              <div className="font-mono text-base font-semibold text-sky-700 mt-0.5">
                {(effortForce * bP).toFixed(0)} N·m
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-xs text-slate-500">Avantatge Mecànic</div>
              <div className="font-mono text-base font-semibold text-slate-900 mt-0.5">
                {mechanicalAdvantage.toFixed(2)}×
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-xs text-slate-500">
                {mode === 'laboratori' ? 'Potència d’equilibri' : 'Relació de braços (bP / bR)'}
              </div>
              <div className="font-mono text-base font-semibold text-slate-900 mt-0.5">
                {mode === 'laboratori'
                  ? Number.isFinite(requiredPForBalance)
                    ? `${requiredPForBalance.toFixed(0)} N`
                    : '—'
                  : `${bP.toFixed(1)} m / ${bR.toFixed(1)} m`}
              </div>
            </div>
          </div>
        </div>

        {/* Right Control Deck */}
        <div className="lg:col-span-4 xl:col-span-3 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Controls de la palanca
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Ajusta les distàncies i la força aplicada per comprovar la llei: P · bP = R · bR
            </p>
          </div>

          {!opposingTorques && classInfo.leverClass !== null && (
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" aria-hidden="true" />
              <span>
                P i R fan girar la barra en el mateix sentit. Canvia la direcció de P!
              </span>
            </div>
          )}

          {/* Effort Force slider */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="lever-effort-force" className="font-medium text-slate-700">
                Potència aplicada (P)
              </label>
              <span className="font-mono font-semibold text-sky-700">{effortForce} N</span>
            </div>
            <input
              id="lever-effort-force"
              type="range"
              min={15}
              max={600}
              step={5}
              value={effortForce}
              onChange={(e) => {
                setEffortForce(Number(e.target.value));
                setFeedbackMessage(null);
              }}
              className="w-full workshop-slider"
            />
            {mode === 'repte' && challenge.kind === 'standard' && (
              <div className="text-[0.6875rem] font-mono text-slate-500 flex justify-between">
                <span>Límit del repte: {challenge.maxEffortForce} N</span>
                <span className={effortForce <= challenge.maxEffortForce ? 'text-emerald-700' : 'text-red-600'}>
                  {effortForce <= challenge.maxEffortForce ? 'Dins el límit' : 'Supera el límit'}
                </span>
              </div>
            )}
          </div>

          {/* Verify Challenge CTA */}
          {mode === 'repte' && (
            <button
              type="button"
              onClick={handleVerifyChallenge}
              className="w-full py-2.5 px-4 rounded-lg text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Comprovar repte
            </button>
          )}

          {/* Direction toggle */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700">
              Sentit de la força (P)
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setEffortDir('down');
                  setFeedbackMessage(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  effortDir === 'down'
                    ? 'bg-sky-50 border-sky-600 text-sky-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                Avall
              </button>
              <button
                type="button"
                onClick={() => {
                  soundFX.playClick();
                  setEffortDir('up');
                  setFeedbackMessage(null);
                }}
                className={`inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  effortDir === 'up'
                    ? 'bg-sky-50 border-sky-600 text-sky-900'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                Amunt
              </button>
            </div>
          </div>

          {/* Resistance force */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="lever-res-force" className="font-medium text-slate-700">
                Resistència (R)
              </label>
              <span className="font-mono font-semibold text-amber-700">
                {resistanceForce} N {mode === 'repte' ? '(fixa)' : ''}
              </span>
            </div>
            <input
              id="lever-res-force"
              type="range"
              min={50}
              max={700}
              step={10}
              disabled={mode === 'repte'}
              value={resistanceForce}
              onChange={(e) => setResistanceForce(Number(e.target.value))}
              className="w-full workshop-slider disabled:opacity-50"
            />
          </div>

          {/* Fine Position Sliders */}
          <div className="pt-2 border-t border-slate-100 space-y-3">
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="pos-f" className="text-slate-600">Posició fulcre (F)</label>
                <span className="font-mono text-slate-900">{xF.toFixed(1)} m</span>
              </div>
              <input
                id="pos-f"
                type="range"
                min={0.5}
                max={5.5}
                step={0.1}
                disabled={positionsLocked || (mode === 'repte' && challenge.lockFulcrum)}
                value={xF}
                onChange={(e) => setXF(Number(e.target.value))}
                className="w-full workshop-slider disabled:opacity-50"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="pos-r" className="text-slate-600">Posició càrrega (R)</label>
                <span className="font-mono text-amber-700">{xR.toFixed(1)} m</span>
              </div>
              <input
                id="pos-r"
                type="range"
                min={0.2}
                max={5.8}
                step={0.1}
                disabled={positionsLocked}
                value={xR}
                onChange={(e) => setXR(Number(e.target.value))}
                className="w-full workshop-slider disabled:opacity-50"
              />
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <label htmlFor="pos-p" className="text-slate-600">Posició potència (P)</label>
                <span className="font-mono text-sky-700">{xP.toFixed(1)} m</span>
              </div>
              <input
                id="pos-p"
                type="range"
                min={0.2}
                max={5.8}
                step={0.1}
                disabled={positionsLocked}
                value={xP}
                onChange={(e) => setXP(Number(e.target.value))}
                className="w-full workshop-slider disabled:opacity-50"
              />
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-xs flex items-center justify-between text-slate-600">
            <span>Inclinació: <strong className="font-mono text-slate-900">{angleDeg}°</strong></span>
            {Math.abs(netTorque0) < 15 && opposingTorques ? (
              <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                En equilibri
              </span>
            ) : (
              <span className="font-mono text-slate-500">Δτ = {netTorque0.toFixed(0)} N·m</span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

function netTauLabel(
  xF: number,
  xR: number,
  xP: number,
  R: number,
  P: number,
  dir: 'down' | 'up'
): number {
  const tR = (xR - xF) * R;
  const tP = (xP - xF) * P * (dir === 'down' ? 1 : -1);
  return tR + tP;
}

function drawForceArrow(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  fromTopToBottom: boolean
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 3;

  const startY = fromTopToBottom ? Math.min(y1, y2) : y1;
  const endY = fromTopToBottom ? Math.max(y1, y2) : y2;

  ctx.beginPath();
  ctx.moveTo(x1, startY);
  ctx.lineTo(x2, endY);
  ctx.stroke();

  const dir = endY >= startY ? 1 : -1;
  ctx.beginPath();
  ctx.moveTo(x2, endY);
  ctx.lineTo(x2 - 5, endY - dir * 8);
  ctx.lineTo(x2 + 5, endY - dir * 8);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
