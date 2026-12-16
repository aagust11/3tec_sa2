import { recordEvidence, savedAttempts } from '../../utils/evidence';
import React, { useEffect, useRef, useState } from 'react';
import { Lock, RotateCw, RotateCcw, Unlock } from 'lucide-react';
import { WINCH_CHALLENGES } from '../../data/challenges';
import { ChallengeResult, PlayMode, ProgressMap } from '../../types/machines';
import { soundFX } from '../../utils/sound';
import { ChallengeBanner } from '../ChallengeBanner';

interface WinchSimProps {
  mode: PlayMode;
  progress: ProgressMap;
  onCompleteChallenge: (id: string, result: ChallengeResult) => void;
}

export const WinchSim: React.FC<WinchSimProps> = ({
  mode,
  progress,
  onCompleteChallenge,
}) => {
  const [challengeIdx, setChallengeIdx] = useState(0);
  const challenge = WINCH_CHALLENGES[challengeIdx];

  const [drumRadiusCm, setDrumRadiusCm] = useState(15);
  const [crankRadiusCm, setCrankRadiusCm] = useState(40);
  const [appliedForce, setAppliedForce] = useState(90);
  const [loadForce, setLoadForce] = useState(240);
  const [targetHeight, setTargetHeight] = useState(3.0);
  const [ratchetEnabled, setRatchetEnabled] = useState(true);
  const [autoCranking, setAutoCranking] = useState(false);

  const [heightM, setHeightM] = useState(0);
  const [turnsCount, setTurnsCount] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [solvedNow, setSolvedNow] = useState(false);
  const [earnedStarsNow, setEarnedStarsNow] = useState<1 | 2 | 3>(3);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const crankDragRef = useRef<{ active: boolean; prevAngle: number; centerX: number; centerY: number }>({
    active: false,
    prevAngle: 0,
    centerX: 0,
    centerY: 0,
  });

  const physRef = useRef({
    theta: 0,
    omega: 0,
    lastTooth: 0,
    reachedTopHandled: false,
  });

  useEffect(() => {
    physRef.current = { theta: 0, omega: 0, lastTooth: 0, reachedTopHandled: false };
    setHeightM(0);
    setTurnsCount(0);
    setAutoCranking(false);
    setSolvedNow(false);
    setFeedbackMessage(null);

    if (mode === 'repte') {
      setDrumRadiusCm(challenge.initialDrumRadiusCm);
      setCrankRadiusCm(challenge.initialCrankRadiusCm);
      setAppliedForce(challenge.initialAppliedForce);
      setLoadForce(challenge.loadForce);
      setTargetHeight(challenge.targetHeight);
      setRatchetEnabled(!challenge.requireRatchet);
      setAttempts(savedAttempts(challenge.id, progress[challenge.id]?.attempts ?? 0, ['Càrrega (N)',challenge.loadForce]));
    } else {
      setDrumRadiusCm(15);
      setCrankRadiusCm(45);
      setAppliedForce(120);
      setLoadForce(300);
      setTargetHeight(3.0);
      setRatchetEnabled(true);
      setAttempts(0);
    }
  }, [mode, challengeIdx, challenge]);

  const resetWinch = () => {
    soundFX.playClick();
    physRef.current = { theta: 0, omega: 0, lastTooth: 0, reachedTopHandled: false };
    setHeightM(0);
    setTurnsCount(0);
    setAutoCranking(false);
    setSolvedNow(false);
    setFeedbackMessage(null);
  };

  const drumRadiusM = drumRadiusCm / 100;
  const crankRadiusM = crankRadiusCm / 100;
  const mechanicalAdvantage = crankRadiusCm / drumRadiusCm;
  const minRequiredForce = loadForce / mechanicalAdvantage;
  const appliedTorque = appliedForce * crankRadiusM;
  const loadTorque = loadForce * drumRadiusM;
  const canTurnForward = appliedTorque > loadTorque;
  const withinMaxLimit = mode !== 'repte' || appliedForce <= challenge.maxEffortForce;

  const circumferenceM = 2 * Math.PI * drumRadiusM;
  const totalTurnsNeeded = targetHeight / circumferenceM;

  const attemptActive = useRef(false);
  const attemptValues = () => ({'Càrrega (N)':loadForce, 'Força aplicada (N)':appliedForce, 'Força mínima (N)':minRequiredForce, 'Radi del tambor (cm)':drumRadiusCm, 'Braç de la maneta (cm)':crankRadiusCm, 'Moment aplicat (N·m)':appliedTorque, 'Moment resistent (N·m)':loadTorque, Trinquet:ratchetEnabled, 'Alçada assolida (m)':heightM, 'Alçada objectiu (m)':targetHeight, Voltes:turnsCount, Intent:attempts});
  const stopAttempt = () => {
    setAutoCranking(false);
    if (mode === 'repte' && attemptActive.current && !solvedNow) {
      attemptActive.current = false;
      recordEvidence(challenge.id, false, attemptValues(), canvasRef.current);
    }
  };

  const registerCrankAttempt = () => {
    if (mode === 'repte' && !solvedNow) {
      attemptActive.current = true;
      recordEvidence(challenge.id, false, {...attemptValues(), Intent:attempts+1}, canvasRef.current);
      setAttempts((a) => a + 1);
      if (!canTurnForward) {
        soundFX.playError();
        setFeedbackMessage(
          `Parell insuficient! Fas ${appliedTorque.toFixed(1)} N·m (P · Rm), però la càrrega fa ${loadTorque.toFixed(1)} N·m (R · r).`
        );
      } else {
        setFeedbackMessage(null);
      }
    } else if (!canTurnForward) {
      soundFX.playError();
    }
  };

  const stateRef = useRef({
    drumRadiusCm,
    crankRadiusCm,
    appliedForce,
    loadForce,
    targetHeight,
    ratchetEnabled,
    autoCranking,
    mode,
    challenge,
    solvedNow,
    canTurnForward,
    withinMaxLimit,
    minRequiredForce,
    appliedTorque,
    loadTorque,
    attempts,
  });
  stateRef.current = {
    drumRadiusCm,
    crankRadiusCm,
    appliedForce,
    loadForce,
    targetHeight,
    ratchetEnabled,
    autoCranking,
    mode,
    challenge,
    solvedNow,
    canTurnForward,
    withinMaxLimit,
    minRequiredForce,
    appliedTorque,
    loadTorque,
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
      const rM = s.drumRadiusCm / 100;
      const maxTheta = s.targetHeight / rM;

      if (s.autoCranking && s.canTurnForward) {
        const excessTorque = s.appliedTorque - s.loadTorque;
        const speed = Math.min(6.2, Math.max(2.2, 2.2 + excessTorque * 0.08));
        phys.omega = speed;
        phys.theta += phys.omega * dt;
      } else if (!crankDragRef.current.active) {
        // Gravity unwinds if ratchet is OFF and not solved (or if cranking with insufficient torque!)
        if ((!s.ratchetEnabled || (s.autoCranking && !s.canTurnForward && !s.ratchetEnabled)) && !s.solvedNow && phys.theta > 0) {
          const unwindAccel = (s.loadForce * rM) / 18;
          phys.omega = Math.max(-7.5, phys.omega - unwindAccel * dt);
          phys.theta += phys.omega * dt;
        } else {
          phys.omega = 0;
        }
      }

      if (phys.theta < 0) {
        phys.theta = 0;
        if (phys.omega < -1) soundFX.playWoodBump();
        phys.omega = 0;
      }
      if (phys.theta >= maxTheta) {
        phys.theta = maxTheta;
        phys.omega = 0;

        if (!phys.reachedTopHandled && s.mode === 'repte' && !s.solvedNow) {
          phys.reachedTopHandled = true;
          const ch = s.challenge;
          const values = {'Càrrega (N)':s.loadForce, 'Força aplicada (N)':s.appliedForce, 'Força mínima (N)':s.minRequiredForce, 'Radi del tambor (cm)':s.drumRadiusCm, 'Braç de la maneta (cm)':s.crankRadiusCm, 'Moment aplicat (N·m)':s.appliedForce*s.crankRadiusCm/100, 'Moment resistent (N·m)':s.loadForce*rM, Trinquet:s.ratchetEnabled, 'Alçada assolida (m)':phys.theta*rM, 'Alçada objectiu (m)':s.targetHeight, Voltes:phys.theta/(2*Math.PI), Intent:Math.max(1,s.attempts)};
          attemptActive.current = false;
          recordEvidence(ch.id, false, values, canvasRef.current);

          if (!s.withinMaxLimit) {
            soundFX.playError();
            setFeedbackMessage(
              `Has pujat la càrrega, però has aplicat ${s.appliedForce} N i el límit és ${ch.maxEffortForce} N!`
            );
          } else if (ch.requireRatchet && !s.ratchetEnabled) {
            soundFX.playError();
            setFeedbackMessage('Recorda activar el trinquet de seguretat abans de completar el repte!');
          } else if (ch.kind === 'limit') {
            const tol = ch.limitTolerance ?? 10;
            if (ch.limitMode === 'min-crank') {
              const reqCrankCm = (s.loadForce * s.drumRadiusCm) / s.appliedForce;
              if (s.crankRadiusCm <= reqCrankCm + tol) {
                const diff = Math.abs(s.crankRadiusCm - reqCrankCm);
                const stars: 1 | 2 | 3 = diff <= 1.2 ? 3 : diff <= 2.2 ? 2 : 1;
                setSolvedNow(true);
                setEarnedStarsNow(stars);
                setAutoCranking(false);
                setFeedbackMessage(null);
                soundFX.playSuccess();
                recordEvidence(ch.id, true, {...values, Estrelles:stars}, canvasRef.current);
              onCompleteChallenge(ch.id, {
                  completed: true,
                  stars,
                  bestMetricLabel: `Rm = ${s.crankRadiusCm} cm`,
                  attempts: Math.max(1, s.attempts),
                });
              } else {
                soundFX.playError();
                setFeedbackMessage(
                  `Funciona! Però amb Rm = ${s.crankRadiusCm} cm vas sobrat: redueix el radi de la maneta per trobar el valor límit mínim.`
                );
              }
            } else {
              // min-force
              if (s.appliedForce <= s.minRequiredForce + tol) {
                const diff = Math.abs(s.appliedForce - s.minRequiredForce);
                const stars: 1 | 2 | 3 = diff <= 4 && s.attempts <= 5 ? 3 : diff <= 8 ? 2 : 1;
                setSolvedNow(true);
                setEarnedStarsNow(stars);
                setAutoCranking(false);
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
                  `Puja perfectament! Però ${s.appliedForce} N no és el límit mínim: abaixa la força fins trobar a partir de quin valor venç el pes.`
                );
              }
            }
          } else {
            const stars: 1 | 2 | 3 =
              s.appliedForce <= ch.starThresholds.threeStarsMaxEffort && s.attempts <= 4
                ? 3
                : s.appliedForce <= ch.starThresholds.twoStarsMaxEffort
                ? 2
                : 1;
            setSolvedNow(true);
            setEarnedStarsNow(stars);
            setAutoCranking(false);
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

      const tooth = Math.floor(phys.theta / (Math.PI / 6));
      if (tooth > phys.lastTooth) {
        soundFX.playRatchetTick(1.0);
      }
      phys.lastTooth = tooth;

      const curH = phys.theta * rM;
      setHeightM(curH);
      setTurnsCount(phys.theta / (Math.PI * 2));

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

      const splitX = W * 0.5;
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(splitX, 16);
      ctx.lineTo(splitX, H - 16);
      ctx.stroke();
      ctx.setLineDash([]);

      // LEFT: SIDE VIEW
      const drumCenterX = splitX * 0.5;
      const drumY = 86;
      const drumWidth = 140;
      const drumHalfH = 12 + (s.drumRadiusCm - 8) * 0.85;

      ctx.fillStyle = '#475569';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Vista lateral: Tambor i càrrega', drumCenterX, 24);

      const wellTopY = H - 165;
      const wellBottomY = H - 24;
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(24, wellTopY, splitX - 48, H - wellTopY);
      ctx.fillStyle = '#F1F5F9';
      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 2;
      ctx.fillRect(drumCenterX - 58, wellTopY, 116, wellBottomY - wellTopY);
      ctx.strokeRect(drumCenterX - 58, wellTopY, 116, wellBottomY - wellTopY);

      const rM = s.drumRadiusCm / 100;
      const liftRatio = Math.min(1, (phys.theta * rM) / Math.max(s.targetHeight, 0.5));
      const travelPx = wellBottomY - 48 - (drumY + drumHalfH + 34);
      const bucketY = wellBottomY - 44 - liftRatio * travelPx;
      const targetLineY = wellBottomY - 44 - travelPx;

      ctx.strokeStyle = '#059669';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(drumCenterX - 72, targetLineY);
      ctx.lineTo(drumCenterX + 72, targetLineY);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#059669';
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`META ${s.targetHeight.toFixed(1)}m`, drumCenterX + 62, targetLineY + 3);

      // Support posts
      ctx.fillStyle = '#334155';
      ctx.fillRect(drumCenterX - drumWidth / 2 - 14, drumY - 12, 14, wellTopY - drumY + 12);
      ctx.fillRect(drumCenterX + drumWidth / 2, drumY - 12, 14, wellTopY - drumY + 12);

      // Axle
      ctx.fillStyle = '#64748B';
      ctx.fillRect(drumCenterX - drumWidth / 2 - 22, drumY - 4, drumWidth + 44, 8);

      // Drum
      ctx.fillStyle = '#FEF3C7';
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(drumCenterX - drumWidth / 2, drumY - drumHalfH, drumWidth, drumHalfH * 2, 4);
      ctx.fill();
      ctx.stroke();

      const wraps = Math.min(15, Math.max(2, Math.floor(phys.theta / (Math.PI * 2)) + 2));
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.5;
      for (let w = 0; w < wraps; w++) {
        const wx = drumCenterX - drumWidth / 2 + 12 + w * 8;
        if (wx > drumCenterX + drumWidth / 2 - 10) break;
        ctx.beginPath();
        ctx.moveTo(wx, drumY - drumHalfH);
        ctx.lineTo(wx + 3, drumY + drumHalfH);
        ctx.stroke();
      }

      // Rope & Bucket
      ctx.strokeStyle = '#78350F';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(drumCenterX, drumY + drumHalfH);
      ctx.lineTo(drumCenterX, bucketY);
      ctx.stroke();

      ctx.fillStyle = '#FDE68A';
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(drumCenterX - 24, bucketY, 48, 40, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#92400E';
      ctx.font = '700 11px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('R', drumCenterX, bucketY + 17);
      ctx.fillText(`${s.loadForce}N`, drumCenterX, bucketY + 32);

      // RIGHT: FRONT CRANK
      const crankCenterX = splitX + (W - splitX) * 0.5;
      const crankCenterY = H * 0.53;
      crankDragRef.current.centerX = crankCenterX;
      crankDragRef.current.centerY = crankCenterY;

      ctx.fillStyle = '#475569';
      ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Vista frontal: Arrossega la maneta en cercle!', crankCenterX, 24);

      const scaleCmToPx = 2.15;
      const drumRadPx = s.drumRadiusCm * scaleCmToPx;
      const crankRadPx = s.crankRadiusCm * scaleCmToPx;

      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(crankCenterX, crankCenterY, crankRadPx, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const teeth = 12;
      const rWheel = drumRadPx + 14;
      ctx.save();
      ctx.translate(crankCenterX, crankCenterY);
      ctx.rotate(phys.theta);
      ctx.fillStyle = '#CBD5E1';
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < teeth; i++) {
        const a1 = (i * Math.PI * 2) / teeth;
        const a2 = ((i + 0.55) * Math.PI * 2) / teeth;
        const x1 = Math.cos(a1) * rWheel;
        const y1 = Math.sin(a1) * rWheel;
        const x2 = Math.cos(a2) * (rWheel - 8);
        const y2 = Math.sin(a2) * (rWheel - 8);
        if (i === 0) ctx.moveTo(x1, y1);
        else ctx.lineTo(x1, y1);
        ctx.lineTo(x2, y2);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FEF3C7';
      ctx.strokeStyle = '#92400E';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, drumRadPx, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(drumRadPx, 0);
      ctx.stroke();
      ctx.restore();

      ctx.save();
      ctx.translate(crankCenterX, crankCenterY - rWheel - 14);
      ctx.rotate(s.ratchetEnabled ? 0.35 : -0.45);
      ctx.fillStyle = s.ratchetEnabled ? '#059669' : '#94A3B8';
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(-4, 0, 18, 8, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = s.ratchetEnabled ? '#059669' : '#64748B';
      ctx.font = '600 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        s.ratchetEnabled ? 'TRINQUET: ACTIU' : 'TRINQUET: LLIURE',
        crankCenterX,
        crankCenterY - rWheel - 24
      );

      const handleX = crankCenterX + Math.cos(phys.theta) * crankRadPx;
      const handleY = crankCenterY + Math.sin(phys.theta) * crankRadPx;

      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(crankCenterX, crankCenterY);
      ctx.lineTo(handleX, handleY);
      ctx.stroke();

      ctx.strokeStyle = '#64748B';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(crankCenterX, crankCenterY);
      ctx.lineTo(handleX, handleY);
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(crankCenterX, crankCenterY, 7, 0, Math.PI * 2);
      ctx.fill();

      const tangAngle = phys.theta + Math.PI / 2;
      const vecLen = 36;
      ctx.strokeStyle = s.canTurnForward ? '#ad490b' : '#DC2626';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(handleX, handleY);
      ctx.lineTo(handleX + Math.cos(tangAngle) * vecLen, handleY + Math.sin(tangAngle) * vecLen);
      ctx.stroke();

      ctx.fillStyle = s.canTurnForward ? '#ad490b' : '#DC2626';
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(handleX, handleY, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 10px "IBM Plex Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('P', handleX, handleY + 4);

      if (!s.canTurnForward) {
        ctx.fillStyle = '#B91C1C';
        ctx.font = '700 11px "IBM Plex Mono", monospace';
        ctx.fillText(
          `BLOQUEJAT: ${s.appliedTorque.toFixed(1)} N·m ≤ ${s.loadTorque.toFixed(1)} N·m`,
          crankCenterX,
          44
        );
      }

      ctx.fillStyle = '#0F172A';
      ctx.font = '600 11px "IBM Plex Mono", monospace';
      ctx.fillText(
        `r = ${s.drumRadiusCm} cm   |   Rm = ${s.crankRadiusCm} cm   |   P = ${s.appliedForce} N`,
        crankCenterX,
        H - 14
      );

      ctx.restore();
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [onCompleteChallenge]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (x < rect.width * 0.46) return;

    const ang = Math.atan2(y - crankDragRef.current.centerY, x - crankDragRef.current.centerX);
    crankDragRef.current.active = true;
    crankDragRef.current.prevAngle = ang;
    e.currentTarget.setPointerCapture(e.pointerId);
    registerCrankAttempt();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!crankDragRef.current.active) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const ang = Math.atan2(y - crankDragRef.current.centerY, x - crankDragRef.current.centerX);
    let delta = ang - crankDragRef.current.prevAngle;

    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;

    crankDragRef.current.prevAngle = ang;

    if (!canTurnForward && delta > 0) return;
    if (ratchetEnabled && delta < 0) return;

    const rM = drumRadiusCm / 100;
    const maxTheta = targetHeight / rM;
    physRef.current.theta = Math.min(maxTheta, Math.max(0, physRef.current.theta + delta));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (crankDragRef.current.active) {
      crankDragRef.current.active = false;
      e.currentTarget.releasePointerCapture(e.pointerId);
      // Permit the final animation frame to score a completed turn.
      requestAnimationFrame(stopAttempt);
    }
  };

  return (
    <div>
      {mode === 'repte' && (
        <ChallengeBanner
          index={challengeIdx}
          total={WINCH_CHALLENGES.length}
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
              ? 'Troba el valor límit'
              : `Força màx.: ${challenge.maxEffortForce} N`
          }
          feedbackMessage={feedbackMessage}
          onSelectIndex={setChallengeIdx}
          onResetChallenge={resetWinch}
          onNextChallenge={() => setChallengeIdx((i) => Math.min(WINCH_CHALLENGES.length - 1, i + 1))}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-8 xl:col-span-9 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <span className="font-semibold text-slate-900">Torn amb cilindre i maneta</span>
              <span aria-hidden="true" className="mx-2 text-slate-400">·</span>
              <span className="text-slate-600">Gira la maneta fent cercles amb el ratolí o mantén el botó</span>
            </div>
            <span className="font-mono font-semibold text-sky-700">P · Rm &gt; R · r</span>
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
              <div className="text-xs text-slate-500">Parell aplicat (P·Rm)</div>
              <div className={`font-mono text-base font-semibold mt-0.5 ${canTurnForward ? 'text-sky-700' : 'text-red-600'}`}>
                {appliedTorque.toFixed(1)} N·m
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-xs text-slate-500">Parell resistent (R·r)</div>
              <div className="font-mono text-base font-semibold text-amber-700 mt-0.5">
                {loadTorque.toFixed(1)} N·m
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-xs text-slate-500">Altura pujada</div>
              <div className="font-mono text-base font-semibold text-slate-900 mt-0.5">
                {heightM.toFixed(2)} / {targetHeight.toFixed(1)} m
              </div>
            </div>
            <div className="p-3.5">
              <div className="text-xs text-slate-500">Voltes · Avantatge</div>
              <div className="font-mono text-base font-semibold text-slate-900 mt-0.5">
                {turnsCount.toFixed(1)}/{totalTurnsNeeded.toFixed(1)} · {mechanicalAdvantage.toFixed(2)}×
              </div>
            </div>
          </div>
        </div>

        {/* Right Controls */}
        <div className="lg:col-span-4 xl:col-span-3 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Força i dimensions del torn
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Si el parell P·Rm no supera R·r, la maneta no pot aixecar la càrrega!
            </p>
          </div>

          {/* Applied force slider */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="winch-force" className="font-medium text-slate-700">
                Força aplicada (P)
              </label>
              <span className="font-mono font-semibold text-sky-700">{appliedForce} N</span>
            </div>
            <input
              id="winch-force"
              type="range"
              min={15}
              max={450}
              step={5}
              value={appliedForce}
              onChange={(e) => {
                setAppliedForce(Number(e.target.value));
                setFeedbackMessage(null);
              }}
              className="w-full workshop-slider"
            />
            <div className="text-[0.6875rem] font-mono flex justify-between text-slate-500">
              <span>Estat: {canTurnForward ? 'Supera càrrega' : 'Bloquejat'}</span>
              {mode === 'repte' && challenge.kind === 'standard' && (
                <span className={withinMaxLimit ? 'text-emerald-700' : 'text-red-600'}>
                  Límit: {challenge.maxEffortForce} N
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onPointerDown={event => {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                setAutoCranking(true); registerCrankAttempt();
              }}
              onPointerUp={stopAttempt}
              onPointerCancel={stopAttempt}
              onKeyDown={event => {
                if (event.key !== ' ' && event.key !== 'Enter') return;
                event.preventDefault();
                if (event.repeat) return;
                setAutoCranking(true); registerCrankAttempt();
              }}
              onKeyUp={event => {
                if (event.key !== ' ' && event.key !== 'Enter') return;
                event.preventDefault();
                stopAttempt();
              }}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white transition-colors cursor-pointer"
            >
              <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
              Girar maneta
            </button>

            <button
              type="button"
              onClick={resetWinch}
              className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Reiniciar
            </button>
          </div>

          {/* Ratchet toggle */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-700">
              Trinquet antiretorn
            </span>
            <button
              type="button"
              onClick={() => {
                soundFX.playClick();
                setRatchetEnabled((v) => !v);
              }}
              className={`w-full py-2.5 px-3 rounded-lg text-xs font-semibold border flex items-center justify-between transition-colors cursor-pointer ${
                ratchetEnabled
                  ? 'bg-emerald-50 border-emerald-600 text-emerald-900'
                  : 'bg-slate-50 border-slate-300 text-slate-700'
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {ratchetEnabled ? (
                  <Lock className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                ) : (
                  <Unlock className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                )}
                {ratchetEnabled ? 'Trinquet activat' : 'Trinquet lliure'}
              </span>
              <span className="font-mono text-[0.6875rem]">{ratchetEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          {/* Crank radius */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="winch-crank" className="font-medium text-slate-700">
                Radi de la maneta (Rm)
              </label>
              <span className="font-mono font-semibold text-sky-700">
                {crankRadiusCm} cm {mode === 'repte' && challenge.lockedCrankRadiusCm ? '(fix)' : ''}
              </span>
            </div>
            <input
              id="winch-crank"
              type="range"
              min={20}
              max={mode === 'repte' && challenge.maxCrankRadiusCm ? challenge.maxCrankRadiusCm : 65}
              step={1}
              disabled={mode === 'repte' && Boolean(challenge.lockedCrankRadiusCm)}
              value={crankRadiusCm}
              onChange={(e) => {
                setCrankRadiusCm(Number(e.target.value));
                setFeedbackMessage(null);
              }}
              className="w-full workshop-slider disabled:opacity-50"
            />
          </div>

          {/* Drum radius */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="winch-drum" className="font-medium text-slate-700">
                Radi del tambor (r)
              </label>
              <span className="font-mono font-semibold text-amber-700">
                {drumRadiusCm} cm {mode === 'repte' && challenge.lockedDrumRadiusCm ? '(fix)' : ''}
              </span>
            </div>
            <input
              id="winch-drum"
              type="range"
              min={8}
              max={28}
              step={1}
              disabled={mode === 'repte' && Boolean(challenge.lockedDrumRadiusCm)}
              value={drumRadiusCm}
              onChange={(e) => {
                setDrumRadiusCm(Number(e.target.value));
                setFeedbackMessage(null);
              }}
              className="w-full workshop-slider disabled:opacity-50"
            />
          </div>

          {/* Load in Sandbox */}
          <div className="pt-2 border-t border-slate-100 space-y-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="winch-load" className="font-medium text-slate-700">
                Pes de la càrrega (R)
              </label>
              <span className="font-mono font-semibold text-slate-900">
                {loadForce} N {mode === 'repte' ? '(fix)' : ''}
              </span>
            </div>
            <input
              id="winch-load"
              type="range"
              min={100}
              max={600}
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
