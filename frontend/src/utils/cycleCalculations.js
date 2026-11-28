// Cycle calculation and intelligence utilities

export const PHASES = {
  menstrual: {
    name: 'Menstrual',
    key: 'menstrual',
    color: '#FB7185', // Rose
    bg: '#F8E8EE',
    lightBorder: '#F3C5D3',
    textColor: '#BE123C',
    innerSeason: 'Inner Winter',
    summary: 'Rest, replenish iron, and honor your lower energy levels.',
  },
  follicular: {
    name: 'Follicular',
    key: 'follicular',
    color: '#34D399', // Sage Green
    bg: '#E4EFE7',
    lightBorder: '#C2DEC9',
    textColor: '#047857',
    innerSeason: 'Inner Spring',
    summary: 'Rising estrogen brings sharper focus, optimism, and endurance.',
  },
  ovulatory: {
    name: 'Ovulatory',
    key: 'ovulatory',
    color: '#A78BFA', // Soft Lavender
    bg: '#EDE9FE',
    lightBorder: '#DDD6FE',
    textColor: '#6D28D9',
    innerSeason: 'Inner Summer',
    summary: 'Peak vitality, social charisma, and high conception fertility.',
  },
  luteal: {
    name: 'Luteal',
    key: 'luteal',
    color: '#FBBF24', // Warm Amber
    bg: '#FEF3C7',
    lightBorder: '#FDE68A',
    textColor: '#B45309',
    innerSeason: 'Inner Autumn',
    summary: 'Progesterone rises; focus on grounding meals and restorative sleep.',
  },
};

export function formatDate(d) {
  if (typeof d === 'string') return d;
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function parseDate(str) {
  if (!str) return new Date();
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(d, days) {
  const result = new Date(d);
  result.setDate(result.getDate() + days);
  return result;
}

export function diffDays(d1, d2) {
  const t1 = new Date(d1.getFullYear(), d1.getMonth(), d1.getDate()).getTime();
  const t2 = new Date(d2.getFullYear(), d2.getMonth(), d2.getDate()).getTime();
  return Math.round((t1 - t2) / (1000 * 60 * 60 * 24));
}

export function formatFriendlyDate(d) {
  const dateObj = typeof d === 'string' ? parseDate(d) : d;
  return dateObj.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function calculateCycleState(profile, targetDate = new Date()) {
  const today = typeof targetDate === 'string' ? parseDate(targetDate) : targetDate;
  const cycleLength = profile?.cycle_length || 28;
  const periodLength = profile?.period_length || 5;
  const cycleType = profile?.cycle_type || 'regular';
  const mode = profile?.mode || 'track';

  let lastPeriod = profile?.last_period_date 
    ? parseDate(profile.last_period_date) 
    : addDays(today, -12);

  const daysSinceStart = diffDays(today, lastPeriod);
  
  // Calculate cycle day (1-indexed)
  const cycleDay = daysSinceStart >= 0 
    ? (daysSinceStart % cycleLength) + 1 
    : 1;

  // Ovulation offset (standard luteal phase is ~14 days)
  let ovulationOffset = cycleLength - 14;
  if (ovulationOffset < periodLength + 2) {
    ovulationOffset = periodLength + 4;
  }

  const nextPeriodPredicted = addDays(lastPeriod, cycleLength);
  const ovulationDate = addDays(lastPeriod, ovulationOffset);
  const fertileStart = addDays(ovulationDate, -5);
  const fertileEnd = addDays(ovulationDate, 1);

  // Phase Determination
  let phaseInfo;
  if (cycleDay <= periodLength) {
    phaseInfo = PHASES.menstrual;
  } else if (cycleDay < ovulationOffset - 1) {
    phaseInfo = PHASES.follicular;
  } else if (cycleDay <= ovulationOffset + 1) {
    phaseInfo = PHASES.ovulatory;
  } else {
    phaseInfo = PHASES.luteal;
  }

  // Pregnancy chance
  const isInFertileWindow = today >= fertileStart && today <= fertileEnd;
  let pregnancyChance = 'Low';
  let chanceScore = 20;

  if (isInFertileWindow) {
    if (formatDate(today) === formatDate(ovulationDate)) {
      pregnancyChance = 'Peak';
      chanceScore = 95;
    } else if (Math.abs(diffDays(today, ovulationDate)) <= 2) {
      pregnancyChance = 'High';
      chanceScore = 80;
    } else {
      pregnancyChance = 'Medium';
      chanceScore = 55;
    }
  } else if (cycleDay <= periodLength) {
    pregnancyChance = 'Very Low';
    chanceScore = 5;
  } else if (phaseInfo.key === 'luteal') {
    pregnancyChance = 'Low';
    chanceScore = 15;
  } else {
    pregnancyChance = 'Medium';
    chanceScore = 40;
  }

  // Irregular / PCOS logic vs Regular logic
  let statusText = '';
  let daysMessage = '';
  let isSupportiveCheckin = false;
  let predictionRange = null;

  if (cycleType === 'irregular') {
    const windowStart = addDays(lastPeriod, Math.max(cycleLength - 4, periodLength + 10));
    const windowEnd = addDays(lastPeriod, cycleLength + 7);
    const daysUntilWindow = diffDays(windowStart, today);

    predictionRange = {
      start: formatDate(windowStart),
      end: formatDate(windowEnd),
      label: `${formatFriendlyDate(windowStart)} – ${formatFriendlyDate(windowEnd)}`,
    };

    if (today > windowEnd) {
      isSupportiveCheckin = true;
      const overdueDays = diffDays(today, windowEnd);
      statusText = 'Your body follows its own rhythm. Irregularity is common and natural.';
      daysMessage = `In gentle check-in window (+${overdueDays}d past typical range)`;
    } else if (today >= windowStart) {
      statusText = 'Expected window: Your period may arrive any day now.';
      daysMessage = 'Within expected window';
    } else {
      statusText = `Expected window: ${predictionRange.label}`;
      daysMessage = `~${daysUntilWindow} days until expected window`;
    }
  } else {
    const daysUntil = diffDays(nextPeriodPredicted, today);
    predictionRange = {
      start: formatDate(nextPeriodPredicted),
      end: formatDate(nextPeriodPredicted),
      label: formatFriendlyDate(nextPeriodPredicted),
    };

    if (daysUntil > 0) {
      statusText = `${daysUntil} days until next period`;
      daysMessage = `${daysUntil} days to go`;
    } else if (daysUntil === 0) {
      statusText = 'Period expected today';
      daysMessage = 'Expected today';
    } else {
      isSupportiveCheckin = true;
      const late = Math.abs(daysUntil);
      statusText = `${late} days past estimated date. Take a breath and check in with yourself.`;
      daysMessage = `${late} days past estimate`;
    }
  }

  // Generate Daily Phase Cards
  const phaseCards = getPhaseCards(phaseInfo.key, mode, cycleDay, pregnancyChance);

  return {
    today: formatDate(today),
    cycle_day: cycleDay,
    cycle_length: cycleLength,
    period_length: periodLength,
    cycle_type: cycleType,
    mode,
    phase: phaseInfo.name,
    phase_key: phaseInfo.key,
    phase_color: phaseInfo.color,
    phase_bg: phaseInfo.bg,
    phase_text: phaseInfo.textColor,
    inner_season: phaseInfo.innerSeason,
    pregnancy_chance: pregnancyChance,
    chance_score: chanceScore,
    next_period_date: formatDate(nextPeriodPredicted),
    ovulation_date: formatDate(ovulationDate),
    fertile_window: {
      start: formatDate(fertileStart),
      end: formatDate(fertileEnd),
      is_in_window: isInFertileWindow,
    },
    prediction_range: predictionRange,
    status_text: statusText,
    days_message: daysMessage,
    is_supportive_checkin: isSupportiveCheckin,
    phase_cards: phaseCards,
  };
}

export function getPhaseCards(phaseKey, mode, cycleDay, pregnancyChance) {
  const cards = [];

  if (phaseKey === 'menstrual') {
    cards.push({
      category: 'Nutrition & Iron',
      title: 'Warm Soups & Magnesium Nourishment',
      description: 'Replenish red blood cell stores with dark leafy greens, pumpkin seeds, and warm lentil broths. Warm cacao provides magnesium to soothe uterine contractions.',
      icon: 'Apple',
      bg: 'bg-[#F8E8EE]',
      accent: '#E11D48',
    });
    cards.push({
      category: 'Energy & Movement',
      title: 'Restorative Rest & Gentle Strolls',
      description: 'Estrogen and progesterone are at their lowest baseline. Prioritize 8+ hours of sleep, restorative yin yoga, and gentle walks over high-intensity workouts.',
      icon: 'Moon',
      bg: 'bg-[#FAFAFA]',
      accent: '#6B7280',
    });
    cards.push({
      category: 'Mind & Intuition',
      title: 'Inner Winter Reflection',
      description: 'Your brain hemisphere communication is at its peak synchronization. A wonderful time for journaling, mindful reflection, and quiet evening comfort.',
      icon: 'Heart',
      bg: 'bg-[#EDE9FE]',
      accent: '#7C3AED',
    });
  } else if (phaseKey === 'follicular') {
    cards.push({
      category: 'Energy & Stamina',
      title: 'Estrogen Surge & Rising Stamina',
      description: 'Rising estrogen stimulates serotonin and dopamine. You will naturally feel sharper, more social, and motivated to tackle creative or challenging projects.',
      icon: 'Zap',
      bg: 'bg-[#E4EFE7]',
      accent: '#10B981',
    });
    cards.push({
      category: 'Gut & Metabolism',
      title: 'Cruciferous Greens & Lean Protein',
      description: 'Support your liver as it processes estrogen. Enjoy broccoli sprouts, kimchi, avocado, pumpkin seeds, and clean wild proteins.',
      icon: 'Sparkles',
      bg: 'bg-[#FAFAFA]',
      accent: '#059669',
    });
    cards.push({
      category: 'Skin Vitality',
      title: 'Peak Hydration & Barrier Glow',
      description: 'Estrogen enhances natural collagen synthesis and moisture retention. Your skin barrier is at its most resilient state this week.',
      icon: 'Sun',
      bg: 'bg-[#F8E8EE]',
      accent: '#FB7185',
    });
  } else if (phaseKey === 'ovulatory') {
    if (mode === 'ttc') {
      cards.push({
        category: 'Conception Window',
        title: `Fertility Status: ${pregnancyChance} Chance`,
        description: 'Cervical fluid transitions to clear, slippery egg-white texture to aid sperm motility. This is the optimal 24–48 hour window for conception.',
        icon: 'Flame',
        bg: 'bg-[#EDE9FE]',
        accent: '#8B5CF6',
      });
    }
    cards.push({
      category: 'Peak Vitality',
      title: 'Peak Verbal & Social Fluency',
      description: 'Luteinizing hormone (LH) and testosterone briefly spike alongside estrogen. You may feel especially communicative, charismatic, and confident.',
      icon: 'Smile',
      bg: 'bg-[#E4EFE7]',
      accent: '#10B981',
    });
    cards.push({
      category: 'Hydration & Zinc',
      title: 'Ovary Support & Electrolytes',
      description: 'Support follicle rupture and hydration with mineral-rich coconut water, berries, and zinc-dense foods like sesame seeds and chickpeas.',
      icon: 'Droplet',
      bg: 'bg-[#F8E8EE]',
      accent: '#F43F5E',
    });
  } else {
    // Luteal
    cards.push({
      category: 'Progesterone Balance',
      title: 'Slow Carbs & B6 Vitamins',
      description: 'Progesterone elevates metabolic resting rate by ~100-250 kcal/day. Prevent blood sugar dips with roasted sweet potatoes, oats, walnuts, and vitamin B6.',
      icon: 'Coffee',
      bg: 'bg-[#FEF3C7]',
      accent: '#D97706',
    });
    cards.push({
      category: 'Gentle Movement',
      title: 'Pilates & Steady-State Walks',
      description: 'Your resting core temperature rises ~0.5°F. Swap intense HIIT for steady-state pilates, swimming, or calming twilight walks.',
      icon: 'Activity',
      bg: 'bg-[#FAFAFA]',
      accent: '#4B5563',
    });
    cards.push({
      category: 'Emotional Serenity',
      title: 'Decompress & Soothe the Senses',
      description: 'A natural dip in serotonin as menstruation approaches can heighten sensitivity. Create a soothing evening routine with chamomile tea and soft lighting.',
      icon: 'Shield',
      bg: 'bg-[#EDE9FE]',
      accent: '#7C3AED',
    });
  }

  if (mode === 'perimenopause') {
    cards.unshift({
      category: 'Perimenopause Care',
      title: 'Hormonal Transition Support',
      description: 'Focus on temperature regulation and adrenal support. Magnesium glycinate and calming breathwork can soften nighttime warmth and mood fluctuations.',
      icon: 'Thermometer',
      bg: 'bg-[#E4EFE7]',
      accent: '#059669',
    });
  }

  return cards;
}

// Generate realistic 3-month sample logs for offline localStorage
export function generateOfflineSampleData(lastPeriodDateStr, cycleLen = 28, periodLen = 5) {
  const currentLastPeriod = parseDate(lastPeriodDateStr);
  const today = new Date();
  const logs = {};

  const cycleStarts = [
    addDays(currentLastPeriod, -cycleLen * 2),
    addDays(currentLastPeriod, -cycleLen),
    currentLastPeriod,
  ];

  cycleStarts.forEach((start) => {
    // 1. Menstrual phase
    for (let d = 0; d < periodLen; d++) {
      const logDate = addDays(start, d);
      if (logDate > today) continue;
      const dateStr = formatDate(logDate);
      const flow = d === 0 ? 'heavy' : (d === 1 || d === 2) ? 'medium' : d === 3 ? 'light' : 'spotting';
      const bbt = 97.4 + (d * 0.05);
      const symptoms = d <= 1 ? ['cramps', 'fatigue', 'backache'] : d === 2 ? ['cramps', 'bloating'] : ['bloating'];
      const moods = d <= 1 ? ['sensitive', 'low_energy'] : ['calm'];

      logs[dateStr] = {
        date: dateStr,
        flow,
        mood: moods,
        symptoms,
        discharge: d < 3 ? 'sticky' : 'dry',
        bbt: parseFloat(bbt.toFixed(2)),
        bbt_unit: 'F',
        notes: d === 0 ? 'Mild cramping in the morning. Herbal peppermint tea helped a lot.' : '',
        sexual_activity: 'none',
        ovulation_test: 'not_taken',
      };
    }

    // 2. Follicular phase
    const folEnd = cycleLen - 14;
    for (let d = periodLen; d < folEnd; d++) {
      const logDate = addDays(start, d);
      if (logDate > today) continue;
      if (d % 2 === 0 || d >= folEnd - 2) {
        const dateStr = formatDate(logDate);
        const bbt = 97.3 + (d * 0.02);
        logs[dateStr] = {
          date: dateStr,
          flow: 'none',
          mood: ['happy', 'calm'],
          symptoms: [],
          discharge: d > 8 ? 'creamy' : 'dry',
          bbt: parseFloat(bbt.toFixed(2)),
          bbt_unit: 'F',
          notes: 'Energy levels feel wonderful today. Went for an energetic walk.',
          sexual_activity: d > 8 ? 'protected' : 'none',
          ovulation_test: 'not_taken',
        };
      }
    }

    // 3. Ovulation
    for (let d = folEnd; d < cycleLen - 10; d++) {
      const logDate = addDays(start, d);
      if (logDate > today) continue;
      const isOvulationDay = d === folEnd;
      const dateStr = formatDate(logDate);
      const bbt = isOvulationDay ? 97.2 : 97.9;
      logs[dateStr] = {
        date: dateStr,
        flow: 'none',
        mood: ['happy'],
        symptoms: isOvulationDay ? ['tender_breasts'] : [],
        discharge: isOvulationDay ? 'egg_white' : 'creamy',
        bbt: parseFloat(bbt.toFixed(2)),
        bbt_unit: 'F',
        notes: isOvulationDay ? 'Peak cervical mucus observed.' : '',
        sexual_activity: isOvulationDay ? 'unprotected' : 'protected',
        ovulation_test: isOvulationDay ? 'positive' : 'negative',
      };
    }

    // 4. Luteal phase
    for (let d = cycleLen - 10; d < cycleLen; d++) {
      const logDate = addDays(start, d);
      if (logDate > today) continue;
      const dateStr = formatDate(logDate);
      const bbt = 98.1 + ((d % 3) * 0.08);
      const daysBeforeNext = cycleLen - d;
      let symptoms = [];
      let moods = ['calm'];

      if (daysBeforeNext <= 3) {
        symptoms = ['fatigue', 'tender_breasts', 'bloating'];
        moods = daysBeforeNext === 2 ? ['anxious', 'irritable'] : ['sensitive', 'low_energy'];
      } else if (d % 2 === 1) {
        symptoms = ['acne'];
        moods = ['happy'];
      }

      logs[dateStr] = {
        date: dateStr,
        flow: 'none',
        mood: moods,
        symptoms,
        discharge: daysBeforeNext > 2 ? 'sticky' : 'dry',
        bbt: parseFloat(bbt.toFixed(2)),
        bbt_unit: 'F',
        notes: daysBeforeNext === 2 ? 'Craving dark chocolate. Resting early tonight.' : '',
        sexual_activity: 'none',
        ovulation_test: 'not_taken',
      };
    }
  });

  return logs;
}
