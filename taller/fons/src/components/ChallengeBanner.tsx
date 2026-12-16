import { emphasized } from '../data/variants';
import React, { useState } from 'react';
import { CheckCircle2, ChevronRight, HelpCircle, RotateCcw, Star } from 'lucide-react';
import { ChallengeKind, ChallengeResult } from '../types/machines';

interface ChallengeBannerProps {
  index: number;
  total: number;
  kind?: ChallengeKind;
  title: string;
  description: string;
  hint: string;
  attempts: number;
  result?: ChallengeResult;
  isSolvedNow: boolean;
  earnedStarsNow?: 1 | 2 | 3;
  statusMessage?: string;
  feedbackMessage?: string | null;
  onSelectIndex: (idx: number) => void;
  onResetChallenge: () => void;
  onNextChallenge: () => void;
}

export const ChallengeBanner: React.FC<ChallengeBannerProps> = ({
  index,
  total,
  kind = 'standard',
  title,
  description,
  hint,
  attempts,
  result,
  isSolvedNow,
  earnedStarsNow,
  statusMessage,
  feedbackMessage,
  onSelectIndex,
  onResetChallenge,
  onNextChallenge,
}) => {
  const [showHint, setShowHint] = useState(false);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 sm:p-5 mb-5">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5 max-w-4xl">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 font-medium">
            <span className="font-mono text-slate-800 font-semibold">
              Repte {index + 1} / {total}
            </span>
            <span aria-hidden="true">·</span>
            <span className={kind === 'limit' ? 'text-sky-700 font-semibold' : 'text-slate-600'}>
              {kind === 'limit' ? 'Repte de valor límit' : 'Repte pràctic'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono text-slate-700">
              Intents: {attempts}
            </span>
            <span aria-hidden="true">·</span>
            {isSolvedNow ? (
              <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Superat{earnedStarsNow ? ` (${earnedStarsNow}★)` : ''}
              </span>
            ) : result?.completed ? (
              <span className="inline-flex items-center gap-1 text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                Completat ({result.stars}★{result.bestAttempts ? ` · mín. ${result.bestAttempts} intents` : ''})
              </span>
            ) : (
              <span>En curs</span>
            )}
            {statusMessage && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-slate-700 font-mono">{statusMessage}</span>
              </>
            )}
          </div>

          <h2 className="font-display text-lg sm:text-xl font-semibold text-slate-900">
            {title}
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">{emphasized(description).map((part,i) => i % 2 ? <strong key={i}>{part}</strong> : part)}</p>

          {feedbackMessage && !isSolvedNow && (
            <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2 mt-2">
              {feedbackMessage}
            </p>
          )}

          {showHint && (
            <p className="text-xs text-sky-900 bg-sky-50 border border-sky-200 rounded-lg px-3 py-2 mt-2">
              <strong className="font-semibold">Pista física:</strong> {hint}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg mr-1">
            {Array.from({ length: total }).map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  setShowHint(false);
                  onSelectIndex(i);
                }}
                aria-label={`Anar al repte ${i + 1}`}
                className={`w-8 h-8 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer ${
                  i === index
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            {showHint ? 'Amagar pista' : 'Pista'}
          </button>

          <button
            type="button"
            onClick={onResetChallenge}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            Reiniciar
          </button>

          {isSolvedNow && index < total - 1 && (
            <button
              type="button"
              onClick={() => {
                setShowHint(false);
                onNextChallenge();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Següent repte
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {isSolvedNow && earnedStarsNow && (
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-800">
          <div className="flex items-center gap-2 font-medium">
            <span>Puntuació obtinguda:</span>
            <span className="inline-flex items-center gap-0.5 text-amber-500">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className="w-4 h-4"
                  fill={s <= earnedStarsNow ? 'currentColor' : 'none'}
                  aria-hidden="true"
                />
              ))}
            </span>
            <span className="font-mono text-emerald-700">· Resolt en {attempts} intents</span>
          </div>
          <span className="font-mono text-emerald-700">
            Progrés desat automàticament
          </span>
        </div>
      )}
    </div>
  );
};
