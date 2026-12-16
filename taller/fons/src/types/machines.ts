export type MachineTab =
  | 'palanques'
  | 'generes'
  | 'pla-inclinat'
  | 'politges'
  | 'torn';

export type PlayMode = 'repte' | 'laboratori';

export type LeverClass = 1 | 2 | 3;

export type ChallengeKind = 'standard' | 'limit';

export interface ChallengeResult {
  completed: boolean;
  stars: 1 | 2 | 3;
  bestMetricLabel?: string;
  attempts?: number;
  bestAttempts?: number;
}

export type ProgressMap = Record<string, ChallengeResult>;

export interface LeverChallenge {
  id: string;
  kind: ChallengeKind;
  title: string;
  description: string;
  hint: string;
  requiredClass?: LeverClass;
  resistanceForce: number; // N
  maxEffortForce: number; // N
  /** For 'limit' challenges: user must find the minimum required effort within tolerance of equilibrium */
  limitToleranceRatio?: number;
  lockFulcrum?: boolean;
  lockPositions?: boolean;
  initialFulcrum: number; // m from left [0.4..5.6]
  initialResistancePos: number; // m
  initialEffortPos: number; // m
  initialEffortForce: number; // N
  initialEffortDirection: 'down' | 'up';
  starThresholds: {
    threeStarsMaxEffort: number;
    twoStarsMaxEffort: number;
  };
}

export interface InclinedChallenge {
  id: string;
  kind: ChallengeKind;
  title: string;
  description: string;
  hint: string;
  massKg: number;
  targetHeight: number; // m
  maxEffortForce: number; // N
  /** For 'limit' challenges: tolerance in N above minimum force (or deg below max angle) */
  limitMode?: 'min-force' | 'max-angle';
  limitTolerance?: number;
  lockedMaterial?: 'gel' | 'fusta' | 'formigo';
  lockedAngleDeg?: number;
  initialMaterial: 'gel' | 'fusta' | 'formigo';
  initialAngleDeg: number;
  initialPullForce: number;
  starThresholds: {
    threeStarsMaxForce: number;
    twoStarsMaxForce: number;
  };
}

export type PulleyMode =
  | 'fixa'
  | 'mobil'
  | 'factorial-4'
  | 'factorial-6'
  | 'exponencial-2'
  | 'exponencial-3';

export interface PulleyChallenge {
  id: string;
  kind: ChallengeKind;
  title: string;
  description: string;
  hint: string;
  loadForce: number; // N
  maxEffortForce: number; // N
  targetLiftHeight: number; // m
  requiredModeCategory?: 'fixa' | 'mobil' | 'factorial' | 'exponencial';
  lockedMode?: PulleyMode;
  initialMode: PulleyMode;
  initialAppliedForce: number; // N
  limitToleranceN?: number;
}

export interface WinchChallenge {
  id: string;
  kind: ChallengeKind;
  title: string;
  description: string;
  hint: string;
  loadForce: number; // N
  maxEffortForce: number; // N
  targetHeight: number; // m
  maxCrankRadiusCm?: number;
  lockedDrumRadiusCm?: number;
  lockedCrankRadiusCm?: number;
  initialDrumRadiusCm: number;
  initialCrankRadiusCm: number;
  initialAppliedForce: number; // N
  requireRatchet?: boolean;
  limitMode?: 'min-force' | 'min-crank';
  limitTolerance?: number;
  starThresholds: {
    threeStarsMaxEffort: number;
    twoStarsMaxEffort: number;
  };
}

export interface LeverObjectItem {
  id: string;
  name: string;
  leverClass: LeverClass;
  summary: string;
  physicsExplanation: string;
  svgType:
    | 'tisores'
    | 'carreto'
    | 'pinces'
    | 'trencanous'
    | 'balanci'
    | 'canya'
    | 'grapadora'
    | 'rem'
    | 'brac';
  points: {
    F: { x: number; y: number; label: string };
    R: { x: number; y: number; label: string };
    P: { x: number; y: number; label: string };
  };
}
