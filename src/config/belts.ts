export const JUDO_BELTS = [
  'Branca',
  'Branca ponta cinza',
  'Cinza',
  'Cinza ponta azul',
  'Azul',
  'Azul ponta amarela',
  'Amarela',
  'Amarela ponta laranja',
  'Laranja',
  'Verde',
  'Roxa',
  'Marrom',
  'Preta',
  'Preta - 1º Dan',
  'Preta - 2º Dan',
  'Preta - 3º Dan',
  'Preta - 4º Dan',
  'Preta - 5º Dan',
  'Coral',
  'Vermelha',
] as const;

export interface BeltStyle {
  badgeClass: string;
  swatchClass: string;
  tipClass?: string;
}

export function getBeltStyle(grade?: string): BeltStyle {
  const g = (grade || 'Branca').toLowerCase().trim();

  if (g.includes('branca') && g.includes('cinza')) {
    return {
      badgeClass: 'bg-slate-100 text-slate-800 border-slate-300',
      swatchClass: 'bg-white border border-slate-300',
      tipClass: 'bg-slate-400',
    };
  }
  if (g.includes('branca')) {
    return {
      badgeClass: 'bg-white text-slate-800 border-slate-300',
      swatchClass: 'bg-white border border-slate-300',
    };
  }
  if (g.includes('cinza') && g.includes('azul')) {
    return {
      badgeClass: 'bg-slate-200 text-slate-800 border-slate-400',
      swatchClass: 'bg-slate-400',
      tipClass: 'bg-blue-600',
    };
  }
  if (g.includes('cinza')) {
    return {
      badgeClass: 'bg-slate-200 text-slate-800 border-slate-400',
      swatchClass: 'bg-slate-400',
    };
  }
  if (g.includes('azul') && g.includes('amarela')) {
    return {
      badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
      swatchClass: 'bg-blue-600',
      tipClass: 'bg-yellow-400',
    };
  }
  if (g.includes('azul')) {
    return {
      badgeClass: 'bg-blue-50 text-blue-800 border-blue-200',
      swatchClass: 'bg-blue-600',
    };
  }
  if (g.includes('amarela') && g.includes('laranja')) {
    return {
      badgeClass: 'bg-amber-50 text-amber-900 border-amber-300',
      swatchClass: 'bg-yellow-400',
      tipClass: 'bg-orange-500',
    };
  }
  if (g.includes('amarela')) {
    return {
      badgeClass: 'bg-yellow-50 text-yellow-900 border-yellow-300',
      swatchClass: 'bg-yellow-400',
    };
  }
  if (g.includes('laranja')) {
    return {
      badgeClass: 'bg-orange-50 text-orange-800 border-orange-200',
      swatchClass: 'bg-orange-500',
    };
  }
  if (g.includes('verde')) {
    return {
      badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      swatchClass: 'bg-emerald-600',
    };
  }
  if (g.includes('roxa')) {
    return {
      badgeClass: 'bg-purple-50 text-purple-800 border-purple-200',
      swatchClass: 'bg-purple-600',
    };
  }
  if (g.includes('marrom')) {
    return {
      badgeClass: 'bg-amber-950/10 text-amber-950 border-amber-900/25',
      swatchClass: 'bg-amber-900',
    };
  }
  if (g.includes('coral')) {
    return {
      badgeClass: 'bg-red-50 text-red-900 border-red-200',
      swatchClass: 'bg-red-600',
      tipClass: 'bg-white',
    };
  }
  if (g.includes('vermelha')) {
    return {
      badgeClass: 'bg-red-600 text-white border-red-700',
      swatchClass: 'bg-red-600',
    };
  }
  if (g.includes('preta') || g.includes('dan')) {
    return {
      badgeClass: 'bg-slate-900 text-white border-slate-900',
      swatchClass: 'bg-slate-900',
    };
  }

  return {
    badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    swatchClass: 'bg-indigo-500',
  };
}

export function getNextBelt(currentGrade?: string): string | null {
  const normalized = (currentGrade || 'Branca').toLowerCase().trim();
  const idx = JUDO_BELTS.findIndex((b) => b.toLowerCase() === normalized);
  if (idx >= 0 && idx < JUDO_BELTS.length - 1) {
    return JUDO_BELTS[idx + 1];
  }
  return null;
}

export function getBeltOptions(currentGrade?: string): string[] {
  const base: string[] = [...JUDO_BELTS];
  if (
    currentGrade &&
    currentGrade.trim() &&
    !base.some((b) => b.toLowerCase() === currentGrade.toLowerCase().trim())
  ) {
    return [currentGrade, ...base];
  }
  return base;
}
