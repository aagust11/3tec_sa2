import React from 'react';
import { X } from 'lucide-react';

interface FormulaGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export const FormulaGuideModal: React.FC<FormulaGuideModalProps> = ({
  open,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="guide-title"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[88vh] flex flex-col overflow-hidden shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 id="guide-title" className="font-display text-xl font-bold text-slate-900">
            Guia de Física: Màquines Simples
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tancar guia"
            className="p-2 text-slate-500 hover:text-slate-900 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6 text-sm text-slate-700 leading-relaxed">
          <section className="space-y-2">
            <h3 className="font-display text-base font-semibold text-slate-900">
              1. Principi general i Avantatge Mecànic (AM)
            </h3>
            <p>
              Una màquina simple no crea energia: redueix la força necessària (
              <strong className="text-sky-700">Força aplicada, F</strong>) per vèncer una càrrega (
              <strong className="text-amber-700">Resistència, R</strong>) a canvi d’augmentar la
              distància recorreguda (<em>W = F · dF = R · dR</em>).
            </p>
            <div className="font-mono text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-900">
              AM = R / F &nbsp;&nbsp;|&nbsp;&nbsp; Si AM &gt; 1: guanyem força &nbsp;&nbsp;|&nbsp;&nbsp; Si AM &lt; 1: guanyem velocitat o precisió
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="font-display text-base font-semibold text-slate-900">
              2. Palanques i els tres gèneres
            </h3>
            <p>
              En equilibri, el moment de la potència iguala el moment de la resistència respecte del fulcre (F):
            </p>
            <div className="font-mono text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-900">
              F · dF = R · dR
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <div className="font-semibold text-slate-900">1r gènere (F al mig)</div>
                <p className="text-xs text-slate-600 mt-1">
                  El fulcre és entre F i R. Segons on sigui el fulcre, l’AM pot ser major, igual o menor que 1. Ex.: tisores, balancí, rem.
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <div className="font-semibold text-slate-900">2n gènere (R al mig)</div>
                <p className="text-xs text-slate-600 mt-1">
                  La resistència és entre el fulcre i F. Com que dF &gt; dR sempre, sempre té AM &gt; 1. Ex.: carretó, trencanous.
                </p>
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
                <div className="font-semibold text-slate-900">3r gènere (F al mig)</div>
                <p className="text-xs text-slate-600 mt-1">
                  La potència s’aplica entre F i R. Sempre té AM &lt; 1, però dona precisió i recorregut. Ex.: pinces, braç, canya.
                </p>
              </div>
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="font-display text-base font-semibold text-slate-900">
              3. Pla inclinat
            </h3>
            <p>
              En una rampa d’angle <em>α</em> (o altura <em>h</em> i longitud <em>L</em>) amb coeficient de fregament <em>μ</em>:
            </p>
            <div className="font-mono text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-900">
              F∥ = m · g · sin(α) &nbsp;&nbsp;|&nbsp;&nbsp; FN = m · g · cos(α) &nbsp;&nbsp;|&nbsp;&nbsp; Ff = μ · FN &nbsp;&nbsp;|&nbsp;&nbsp; F ≥ F∥ + Ff
            </div>
          </section>

          <section className="space-y-2">
            <h3 className="font-display text-base font-semibold text-slate-900">
              4. Politges i polispasts
            </h3>
            <ul className="list-disc pl-5 space-y-1 text-slate-600">
              <li>
                <strong className="text-slate-900">Politja fixa:</strong>{' '}
                <span className="font-mono text-slate-800">F = R</span> (AM = 1). Només canvia la direcció de la força.
              </li>
              <li>
                <strong className="text-slate-900">Politja mòbil:</strong>{' '}
                <span className="font-mono text-slate-800">F = R / 2</span> (AM = 2). Estires el doble de corda.
              </li>
              <li>
                <strong className="text-slate-900">Polispast factorial:</strong>{' '}
                <span className="font-mono text-slate-800">F = R / n</span> (on <em>n</em> és el nombre total de politges o trams de corda).
              </li>
              <li>
                <strong className="text-slate-900">Polispast exponencial:</strong>{' '}
                <span className="font-mono text-slate-800">F = R / 2ⁿ</span> (on <em>n</em> és el nombre de politges mòbils).
              </li>
            </ul>
          </section>

          <section className="space-y-2">
            <h3 className="font-display text-base font-semibold text-slate-900">
              5. Torn amb maneta
            </h3>
            <p>
              És un cilindre de radi <em>r</em> unit a una maneta de radi <em>Rm</em>. L’equilibri de moments segueix la llei de la palanca rotacional:
            </p>
            <div className="font-mono text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-900">
              F · Rm = R · r &nbsp;&nbsp;⇒&nbsp;&nbsp; F = R · (r / Rm) &nbsp;&nbsp;|&nbsp;&nbsp; AM = Rm / r
            </div>
          </section>
        </div>

        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            Entès, tornar al taller
          </button>
        </div>
      </div>
    </div>
  );
};
