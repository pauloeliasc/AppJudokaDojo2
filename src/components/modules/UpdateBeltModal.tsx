import React, { useState, useEffect } from 'react';
import { Award, Check, Loader2, X, ArrowUpRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { profilesApi } from '../../services/firestoreService';
import { getBeltOptions, getBeltStyle, getNextBelt } from '../../config/belts';
import { cn } from '../../lib/utils';

interface UpdateBeltModalProps {
  isOpen: boolean;
  onClose: () => void;
  profileId: string;
  memberName: string;
  currentGrade?: string;
  lastPromotionDate?: string;
  onUpdated?: (newGrade: string, newPromotionDate: string) => void;
}

export default function UpdateBeltModal({
  isOpen,
  onClose,
  profileId,
  memberName,
  currentGrade,
  lastPromotionDate,
  onUpdated,
}: UpdateBeltModalProps) {
  const [selectedGrade, setSelectedGrade] = useState(currentGrade || 'Branca');
  const [promotionDate, setPromotionDate] = useState(
    lastPromotionDate || new Date().toISOString().split('T')[0]
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setSelectedGrade(currentGrade || 'Branca');
      setPromotionDate(lastPromotionDate || new Date().toISOString().split('T')[0]);
      setError('');
    }
  }, [isOpen, currentGrade, lastPromotionDate]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const nextSuggestedBelt = getNextBelt(currentGrade);
  const beltOptions = getBeltOptions(currentGrade);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileId || profileId === 'undefined') {
      setError('Perfil não identificado. Tente recarregar a página.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const normalizedDate = promotionDate || new Date().toISOString().split('T')[0];
      await profilesApi.update(profileId, {
        currentGrade: selectedGrade,
        lastPromotionDate: normalizedDate,
      });
      onUpdated?.(selectedGrade, normalizedDate);
      onClose();
    } catch (err: any) {
      console.error('Erro ao atualizar faixa:', err);
      setError(err?.message || 'Não foi possível atualizar a faixa.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[130] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Atualizar Faixa"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.18, ease: 'easeOut' }}
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl shadow-2xl border border-slate-200 overflow-hidden max-h-[90dvh] flex flex-col safe-bottom"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base font-bold text-slate-900 truncate">Atualizar Faixa</h3>
                  <p className="text-xs text-slate-500 truncate">{memberName}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Fechar"
                className="min-w-[44px] min-h-[44px] rounded-xl hover:bg-slate-100 text-slate-500 flex items-center justify-center transition-colors cursor-pointer touch-manipulation"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5">
              {nextSuggestedBelt && nextSuggestedBelt !== selectedGrade && (
                <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-100 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 block">
                      Próxima Graduação Sugerida
                    </span>
                    <span className="text-sm font-bold text-indigo-950 truncate block">
                      Faixa {nextSuggestedBelt}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedGrade(nextSuggestedBelt);
                      setPromotionDate(new Date().toISOString().split('T')[0]);
                    }}
                    className="min-h-[40px] px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer touch-manipulation"
                  >
                    <span>Selecionar</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div>
                <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 block">
                  Selecione a Nova Faixa
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {beltOptions.map((belt) => {
                    const style = getBeltStyle(belt);
                    const isSelected = selectedGrade.toLowerCase() === belt.toLowerCase();
                    return (
                      <button
                        key={belt}
                        type="button"
                        onClick={() => setSelectedGrade(belt)}
                        className={cn(
                          'min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-all cursor-pointer touch-manipulation',
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-500/20'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                        )}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className={cn(
                              'w-4 h-4 rounded-md shrink-0 relative overflow-hidden flex items-center justify-end',
                              style.swatchClass
                            )}
                          >
                            {style.tipClass && (
                              <span className={cn('w-1.5 h-full block', style.tipClass)} />
                            )}
                          </span>
                          <span className="text-xs font-bold text-slate-800 leading-tight truncate">
                            {belt}
                          </span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-indigo-600 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="belt-promotion-date"
                  className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5 block"
                >
                  Data da Graduação
                </label>
                <input
                  id="belt-promotion-date"
                  type="date"
                  value={promotionDate}
                  onChange={(e) => setPromotionDate(e.target.value)}
                  className="w-full min-h-[44px] bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm font-semibold text-slate-800 outline-none"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  {error}
                </div>
              )}

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 min-h-[48px] rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm transition-colors cursor-pointer touch-manipulation"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 min-h-[48px] rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-indigo-600/20 transition-colors disabled:opacity-50 cursor-pointer touch-manipulation"
                >
                  {saving ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Salvando...</span>
                    </>
                  ) : (
                    <span>Salvar Faixa</span>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
