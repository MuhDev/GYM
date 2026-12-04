const GymTraining = (() => {
  const WORKOUT_DAYS = [
    {
      id: 'sat',
      label: 'السبت',
      tag: 'دفع',
      title: 'السبت — دفع (Push)',
      subtitle: 'صدر + أكتاف + ترايسبس • 45–50 دقيقة حديد + 20 دقيقة مشي مائل',
      exercises: [
        { id: 'sat-1', ar: 'ضغط صدر عالي بالدامبل', en: 'Incline Dumbbell Press', sets: '3×8-10', rest: 90, hasWeight: true },
        { id: 'sat-2', ar: 'تفتيح صدر بالجهاز', en: 'Pec Deck Machine Chest Fly', sets: '3×12', rest: 60, hasWeight: true },
        { id: 'sat-3', ar: 'ضغط أكتاف جالس بالجهاز', en: 'Seated Shoulder Press Machine', sets: '3×10-12', rest: 90, hasWeight: true },
        { id: 'sat-4', ar: 'رفرفة جانبي بالدامبل', en: 'Dumbbell Lateral Raise', sets: '3×15', rest: 60, hasWeight: true },
        { id: 'sat-5', ar: 'دفع ترايسبس بالحبل', en: 'Cable Tricep Rope Pushdown', sets: '3×12-15', rest: 60, hasWeight: true },
        { id: 'sat-6', ar: 'مشي مائل على السير', en: 'Incline Treadmill Walk', sets: '20 دقيقة | ميلان 6-10%', rest: 0, hasWeight: false, isCardio: true }
      ]
    },
    {
      id: 'sun',
      label: 'الأحد',
      tag: 'سحب',
      title: 'الأحد — سحب (Pull)',
      subtitle: 'ظهر + أكتاف خلفية + بايسبس • 45–50 دقيقة حديد + 20 دقيقة مشي مائل',
      exercises: [
        { id: 'sun-1', ar: 'سحب علوي للظهر', en: 'Lat Pulldown', sets: '3×8-10', rest: 90, hasWeight: true },
        { id: 'sun-2', ar: 'سحب أرضي جالس بالكيبل', en: 'Seated Cable Row', sets: '3×10-12', rest: 90, hasWeight: true },
        { id: 'sun-3', ar: 'سحب وجه بالحبل للأكتاف الخلفية', en: 'Cable Face Pull', sets: '3×15', rest: 60, hasWeight: true },
        { id: 'sun-4', ar: 'بايسبس مطرقة بالدامبل', en: 'Dumbbell Hammer Curl', sets: '3×10-12', rest: 60, hasWeight: true },
        { id: 'sun-5', ar: 'بايسبس بالبار', en: 'Barbell Bicep Curl', sets: '3×10', rest: 60, hasWeight: true },
        { id: 'sun-6', ar: 'مشي مائل على السير', en: 'Incline Treadmill Walk', sets: '20 دقيقة | ميلان 6-10%', rest: 0, hasWeight: false, isCardio: true }
      ]
    },
    {
      id: 'mon',
      label: 'الإثنين',
      tag: 'أرجل',
      title: 'الإثنين — أرجل (Legs)',
      subtitle: 'تركيز على الجزء السفلي والبطن لرفع الحرق الأسبوعي',
      exercises: [
        { id: 'mon-1', ar: 'دفع أرجل بالجهاز', en: 'Leg Press Machine', sets: '3×10-12', rest: 120, hasWeight: true },
        { id: 'mon-2', ar: 'رفعة رومانية بالدامبل', en: 'Dumbbell Romanian Deadlift', sets: '3×10-12', rest: 90, hasWeight: true },
        { id: 'mon-3', ar: 'رفرفة أرجل أمامي', en: 'Leg Extension Machine', sets: '3×12', rest: 60, hasWeight: true },
        { id: 'mon-4', ar: 'بطات واقف', en: 'Standing Calf Raise', sets: '3×15', rest: 60, hasWeight: true },
        { id: 'mon-5', ar: 'تمرين بطن بلانك أو كرنش', en: 'Plank Cable Crunch', sets: '3 جلسات', rest: 60, hasWeight: true }
      ]
    },
    {
      id: 'tue',
      label: 'الثلاثاء',
      tag: 'راحة نشطة',
      title: 'الثلاثاء — راحة نشطة',
      subtitle: 'بدون حديد اليوم — ركز على إكمال خطواتك وتنشيط الاستشفاء',
      exercises: [
        { id: 'tue-1', ar: 'يوم خطوات فقط', en: 'Active Recovery Walking', sets: 'هدف 10,000 خطوة (في النادي أو خارجه)', rest: 0, hasWeight: false, isCardio: true },
        { id: 'tue-2', ar: 'إطالة خفيفة للجسم', en: 'Full Body Stretching Routine', sets: '10 دقائق', rest: 0, hasWeight: false, isCardio: true }
      ]
    },
    {
      id: 'wed',
      label: 'الأربعاء',
      tag: 'علوي شامل',
      title: 'الأربعاء — علوي شامل (Upper)',
      subtitle: 'حصة مركزة وسريعة للجزء العلوي + 25 دقيقة مشي مائل',
      exercises: [
        { id: 'wed-1', ar: 'بنش برس بالجهاز', en: 'Chest Press Machine', sets: '3×10', rest: 90, hasWeight: true },
        { id: 'wed-2', ar: 'سحب ظهر علوي بقبضة ضيقة', en: 'Close-Grip Lat Pulldown', sets: '3×10', rest: 90, hasWeight: true },
        { id: 'wed-3', ar: 'رفرفة أكتاف جانبي', en: 'Dumbbell Lateral Raise', sets: '3×15', rest: 60, hasWeight: true },
        { id: 'wed-4', ar: 'سوبر ست بايسبس وترايسبس', en: 'Bicep and Tricep Superset', sets: '3×12', rest: 60, hasWeight: true },
        { id: 'wed-5', ar: 'مشي مائل على السير', en: 'Incline Treadmill Walk', sets: '25 دقيقة | ميلان 6-10%', rest: 0, hasWeight: false, isCardio: true }
      ]
    },
    {
      id: 'thu',
      label: 'الخميس',
      tag: 'سفلي + بطن',
      title: 'الخميس — سفلي + بطن (Lower)',
      subtitle: 'ختام الأسبوع بتمارين أرجل وبطن + 25 دقيقة مشي مائل',
      exercises: [
        { id: 'thu-1', ar: 'سكوات هاك أو سميث', en: 'Hack Squat Smith Machine Squat', sets: '3×10', rest: 120, hasWeight: true },
        { id: 'thu-2', ar: 'ثني أرجل خلفي بالجهاز', en: 'Lying Seated Leg Curl', sets: '3×12', rest: 90, hasWeight: true },
        { id: 'thu-3', ar: 'مشي لانجز بالدامبل', en: 'Dumbbell Walking Lunges', sets: '3×10 لكل رجل', rest: 90, hasWeight: true },
        { id: 'thu-4', ar: 'تمرين بطن', en: 'Ab Crunch Leg Raise', sets: '3×15', rest: 60, hasWeight: true },
        { id: 'thu-5', ar: 'مشي مائل على السير', en: 'Incline Treadmill Walk', sets: '25 دقيقة | ميلان 6-10%', rest: 0, hasWeight: false, isCardio: true }
      ]
    },
    {
      id: 'fri',
      label: 'الجمعة',
      tag: 'راحة',
      title: 'الجمعة — استشفاء كامل',
      subtitle: 'راحة تامة للعضلات والمفاصل استعداداً للأسبوع الجديد',
      exercises: [
        { id: 'fri-1', ar: 'استشفاء كامل ونوم كافٍ', en: 'Full Recovery', sets: 'راحة تامة ومشي خفيف حسب الرغبة', rest: 0, hasWeight: false, isCardio: true, noLink: true }
      ]
    }
  ];
  const muscles = {
    chest: 'الصدر', back: 'الظهر', frontDelts: 'الأكتاف الأمامية',
    sideDelts: 'الأكتاف الجانبية', rearDelts: 'الأكتاف الخلفية',
    triceps: 'الترايسبس', biceps: 'البايسبس', quads: 'الفخذ الأمامي',
    hamstrings: 'الفخذ الخلفي', glutes: 'الأرداف', calves: 'السمانة', core: 'البطن'
  };

  const targets = {
    'sat-1': ['chest', 8, 10], 'sat-2': ['chest', 12, 12], 'sat-3': ['frontDelts', 10, 12],
    'sat-4': ['sideDelts', 15, 15, 'lateral-raise'], 'sat-5': ['triceps', 12, 15],
    'sun-1': ['back', 8, 10], 'sun-2': ['back', 10, 12], 'sun-3': ['rearDelts', 15, 15],
    'sun-4': ['biceps', 10, 12], 'sun-5': ['biceps', 10, 10],
    'mon-1': ['quads', 10, 12], 'mon-2': ['hamstrings', 10, 12], 'mon-3': ['quads', 12, 12],
    'mon-4': ['calves', 15, 15], 'mon-5': ['core', 0, 0],
    'wed-1': ['chest', 10, 10], 'wed-2': ['back', 10, 10], 'wed-3': ['sideDelts', 15, 15, 'lateral-raise'],
    'wed-4a': ['biceps', 12, 12], 'wed-4b': ['triceps', 12, 12],
    'thu-1': ['quads', 10, 10], 'thu-2': ['hamstrings', 12, 12],
    'thu-3': ['glutes', 10, 10], 'thu-4': ['core', 15, 15]
  };

  const variations = {
    'mon-5': [
      { id: 'plank', ar: 'بلانك', en: 'Plank', measure: 'seconds' },
      { id: 'cable-crunch', ar: 'كرنش بالكيبل', en: 'Cable Crunch', min: 10, max: 15 }
    ],
    'thu-1': [
      { id: 'hack-squat', ar: 'سكوات هاك', en: 'Hack Squat' },
      { id: 'smith-squat', ar: 'سكوات سميث', en: 'Smith Machine Squat' }
    ],
    'thu-2': [
      { id: 'lying-curl', ar: 'ثني الأرجل مستلقياً', en: 'Lying Leg Curl' },
      { id: 'seated-curl', ar: 'ثني الأرجل جالساً', en: 'Seated Leg Curl' }
    ],
    'thu-4': [
      { id: 'crunch', ar: 'كرنش', en: 'Ab Crunch' },
      { id: 'leg-raise', ar: 'رفع الأرجل', en: 'Leg Raise' }
    ]
  };

  const days = WORKOUT_DAYS.map((day) => ({
    ...day,
    exercises: day.exercises.flatMap((exercise) => {
      if (exercise.id !== 'wed-4') return [exercise];
      return [
        { ...exercise, id: 'wed-4a', ar: 'بايسبس (سوبر ست)', en: 'Bicep Curl' },
        { ...exercise, id: 'wed-4b', ar: 'ترايسبس (سوبر ست)', en: 'Tricep Extension' }
      ];
    }).map((exercise) => {
      if (exercise.isCardio) return exercise;
      const [muscle, min, max, movement = exercise.id] = targets[exercise.id];
      return {
        ...exercise, muscle, min, max, plannedSets: 3,
        variants: (variations[exercise.id] ?? [{ id: movement, ar: exercise.ar, en: exercise.en }])
          .map((variant) => ({ measure: 'reps', min, max, ...variant }))
      };
    })
  }));
  const exercises = new Map(days.flatMap((day) => day.exercises.map((exercise) => [exercise.id, exercise])));

  function dateKey(date) {
    return date.toISOString().slice(0, 10);
  }

  function parseDate(date) {
    return new Date(`${date}T00:00:00Z`);
  }

  function isDate(value) {
    if (typeof value !== 'string' || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
    const date = parseDate(value);
    return Number.isFinite(date.getTime()) && dateKey(date) === value;
  }

  function shiftDate(date, days) {
    const next = parseDate(date);
    next.setUTCDate(next.getUTCDate() + days);
    return dateKey(next);
  }

  function dayIndex(date) {
    return (parseDate(date).getUTCDay() + 1) % 7;
  }

  function periodFor(mode, anchor) {
    if (mode === 'week') {
      const start = shiftDate(anchor, -dayIndex(anchor));
      return { start, end: shiftDate(start, 6) };
    }
    const start = `${anchor.slice(0, 7)}-01`;
    const end = parseDate(start);
    end.setUTCMonth(end.getUTCMonth() + 1, 0);
    return { start, end: dateKey(end) };
  }

  function weekForFridayReview(today) {
    const week = periodFor('week', today);
    return today === week.end ? week : periodFor('week', shiftDate(week.start, -1));
  }

  function movePeriod(mode, anchor, direction) {
    const { start, end } = periodFor(mode, anchor);
    return direction < 0 ? shiftDate(start, -1) : shiftDate(end, 1);
  }

  function comparisonPeriods(mode, anchor, today) {
    const period = periodFor(mode, anchor);
    const current = { start: period.start, end: period.end < today ? period.end : today };
    const previous = periodFor(mode, shiftDate(period.start, -1));
    if (current.end < period.end) {
      const elapsed = Math.round((parseDate(current.end) - parseDate(current.start)) / 86400000);
      const matchedEnd = shiftDate(previous.start, elapsed);
      if (matchedEnd < previous.end) previous.end = matchedEnd;
    }
    return { period, current, previous };
  }

  function entryKey(date, exerciseId) {
    return `${date}/${exerciseId}`;
  }

  function validNumber(value, min, max, integer = false) {
    return typeof value === 'number' && Number.isFinite(value) &&
      value >= min && value <= max && (!integer || Number.isInteger(value));
  }

  function cleanEntry(entry) {
    if (!entry || !isDate(entry.date)) return null;
    const exercise = exercises.get(entry.exerciseId);
    if (!exercise) return null;
    const { date, exerciseId } = entry;
    if (exercise.isCardio) {
      if (entry.minutes !== null && !validNumber(entry.minutes, 1, 600, true)) return null;
      return { date, exerciseId, minutes: entry.minutes };
    }

    const variant = exercise.variants.find((item) => item.id === entry.movementId);
    if (!variant || !Array.isArray(entry.sets) || !entry.sets.length || entry.sets.length > 20) return null;
    const sets = [];
    for (const set of entry.sets) {
      if (!set) return null;
      if (variant.measure === 'seconds') {
        if (!validNumber(set.seconds, 1, 3600, true)) return null;
        sets.push({ seconds: set.seconds });
      } else {
        if (!validNumber(set.kg, 0, 1000) || !validNumber(set.reps, 1, 200, true)) return null;
        sets.push({ kg: set.kg, reps: set.reps });
      }
    }
    const rir = variant.measure === 'reps' && validNumber(entry.rir, 0, 5, true) ? entry.rir : null;
    return { date, exerciseId, movementId: variant.id, sets, rir };
  }

  function cleanReport(report) {
    if (report?.type !== 'gym-coach-report' || report.version !== 1 ||
        !isDate(report.weekStart) || !isDate(report.weekEnd)) return null;
    const week = periodFor('week', report.weekStart);
    if (week.start !== report.weekStart || week.end !== report.weekEnd) return null;

    const text = (value, limit) =>
      typeof value === 'string' && value.trim() && value.trim().length <= limit;
    const list = (value) =>
      Array.isArray(value) && value.length <= 10 && value.every((item) => text(item, 600));
    if (!text(report.summary, 2000) || !list(report.wins) || !list(report.nextWorkout) ||
        !Array.isArray(report.priorities) || report.priorities.length > 10 ||
        !report.priorities.every((item) =>
          item && text(item.muscle, 100) && text(item.observation, 600) && text(item.action, 600))) {
      return null;
    }

    return {
      type: report.type, version: report.version, weekStart: week.start, weekEnd: week.end,
      summary: report.summary.trim(), wins: report.wins.map((item) => item.trim()),
      priorities: report.priorities.map(({ muscle, observation, action }) =>
        ({ muscle: muscle.trim(), observation: observation.trim(), action: action.trim() })),
      nextWorkout: report.nextWorkout.map((item) => item.trim())
    };
  }

  function cleanTraining(data) {
    const entries = {};
    const notes = {};
    const reports = {};
    for (const value of Object.values(data?.entries ?? {})) {
      const entry = cleanEntry(value);
      if (entry) entries[entryKey(entry.date, entry.exerciseId)] = entry;
    }
    for (const [date, note] of Object.entries(data?.notes ?? {})) {
      if (isDate(date) && typeof note === 'string' && note.trim()) notes[date] = note.trim().slice(0, 500);
    }
    for (const value of Object.values(data?.reports ?? {})) {
      const report = cleanReport(value);
      if (report) reports[report.weekStart] = report;
    }
    return { entries, notes, reports };
  }

  function inPeriod(date, period) {
    return date >= period.start && date <= period.end;
  }

  function within(entries, period) {
    return entries.filter((entry) => inPeriod(entry.date, period));
  }

  function summarizeWeekDays(training, week, through) {
    const byDate = new Map(days.map((day, index) => {
      const date = shiftDate(week.start, index);
      return [date, {
        date, day: day.id, strengthSets: 0, activities: 0,
        hasNote: date <= through && Boolean(training.notes[date]),
        upcoming: date > through
      }];
    }));
    for (const entry of Object.values(training.entries)) {
      const summary = byDate.get(entry.date);
      if (!summary || summary.upcoming) continue;
      if (entry.sets) summary.strengthSets += entry.sets.length;
      else summary.activities += 1;
    }
    return [...byDate.values()];
  }

  function previousEntries(entries, movementId, date) {
    return entries
      .filter((entry) => entry.movementId === movementId && entry.date < date)
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  function tally(entries, range) {
    const results = Object.fromEntries(Object.keys(muscles).map((key) =>
      [key, { sets: 0, planned: 0, dates: new Set() }]));
    const strengthDates = new Set();
    const movements = new Map();
    let sets = 0;
    let minutes = 0;
    for (let date = range.start; date <= range.end; date = shiftDate(date, 1)) {
      for (const exercise of days[dayIndex(date)].exercises) {
        if (exercise.muscle) results[exercise.muscle].planned += exercise.plannedSets;
      }
    }
    for (const entry of entries) {
      const exercise = exercises.get(entry.exerciseId);
      if (exercise.isCardio) {
        minutes += entry.minutes ?? 0;
        continue;
      }
      strengthDates.add(entry.date);
      results[exercise.muscle].sets += entry.sets.length;
      results[exercise.muscle].dates.add(entry.date);
      sets += entry.sets.length;
      if (!movements.has(entry.movementId)) movements.set(entry.movementId, []);
      movements.get(entry.movementId).push(entry);
    }
    const muscleWork = Object.entries(results).map(([id, work]) => ({
      id, sets: work.sets, planned: work.planned, days: work.dates.size
    }));
    return { sets, days: strengthDates.size, minutes, muscles: muscleWork, movements };
  }

  function bestSet(entries) {
    const sets = entries.flatMap((entry) => entry.sets);
    return sets.reduce((best, set) => {
      if (!best) return set;
      if ('seconds' in set) return set.seconds > best.seconds ? set : best;
      return set.kg > best.kg || (set.kg === best.kg && set.reps > best.reps) ? set : best;
    }, null);
  }

  function compareSets(current, previous) {
    if (!previous) return 'baseline';
    const differences = 'seconds' in current
      ? [current.seconds - previous.seconds]
      : [current.kg - previous.kg, current.reps - previous.reps];
    if (differences.every((delta) => delta === 0)) return 'even';
    if (differences.every((delta) => delta >= 0)) return 'up';
    if (differences.every((delta) => delta <= 0)) return 'down';
    return 'mixed';
  }

  function analyze(entries, current, previous) {
    const now = tally(within(entries, current), current);
    const before = tally(within(entries, previous), previous);
    const lifts = [...now.movements].map(([id, items]) => {
      const exercise = exercises.get(items[0].exerciseId);
      const variant = exercise.variants.find((item) => item.id === id);
      const best = bestSet(items);
      const oldBest = bestSet(before.movements.get(id) ?? []);
      return { id, name: variant.ar, best, oldBest, status: compareSets(best, oldBest) };
    }).sort((a, b) => (b.status === 'up') - (a.status === 'up'));
    const priorities = now.muscles.filter((item) => item.planned > item.sets)
      .sort((a, b) => a.sets / a.planned - b.sets / b.planned ||
        (b.planned - b.sets) - (a.planned - a.sets));
    return { now, before, lifts, priorities };
  }

  function nextStep(exercise, variant, recent) {
    if (!recent.length) return '';
    if (variant.measure === 'seconds') return 'حافظ على ثبات وضعية البلانك، ثم أضف بضع ثوانٍ عند القدرة.';
    const latest = recent[0];
    const previous = recent.find((entry) => entry.date < latest.date);
    const load = latest.sets[0].kg;
    const hitsTarget = (entry) => entry && entry.sets.length >= exercise.plannedSets &&
      entry.sets.every((set) => set.kg === load && set.reps >= variant.max) && entry.rir >= 2;
    if (load > 0 && hitsTarget(latest) && hitsTarget(previous)) {
      return 'وصلت إلى أعلى هدف التكرارات في حصتين بنفس الوزن ومع عدّات احتياطية. جرّب أصغر زيادة متاحة إذا ظلّ الأداء ثابتاً.';
    }
    if (latest.sets.some((set) => set.reps < variant.min)) {
      return 'ركّز على إكمال الحد الأدنى من التكرارات بحركة ثابتة قبل زيادة الوزن.';
    }
    if (latest.sets.some((set) => set.reps < variant.max)) {
      return 'حافظ على الوزن وجرّب إضافة تكرار ضمن نطاق هدفك عندما تسمح جودة الحركة.';
    }
    return 'كرّر الأداء الجيد وسجّل العدّات الاحتياطية في آخر مجموعة لتوجيه التدرّج.';
  }

  const coachPrompt = 'حلّل هذا الملف لأسبوعه المحدد بالعربية وباختصار. اذكر ما تحسّن بأرقام، وما يحتاج تركيزاً مقارنة بالخطة، وخطوات عملية للحصة القادمة. أعد ملف JSON وفق reportTemplate داخل الملف ليعمل الاستيراد.';

  function buildWeeklyExport(training, week, today) {
    const context = { start: shiftDate(week.start, -28), end: shiftDate(week.start, -1) };
    const through = week.end < today ? week.end : today;
    const all = Object.values(training.entries);
    const exportRange = (range) => ({
      ...range,
      entries: within(all, range).sort((a, b) => a.date.localeCompare(b.date) || a.exerciseId.localeCompare(b.exerciseId)),
      notes: Object.fromEntries(Object.entries(training.notes).filter(([date]) => inPeriod(date, range)))
    });
    return {
      type: 'gym-weekly-export', version: 1, weekStart: week.start, weekEnd: week.end, through,
      units: { kg: 'external load in kg as entered; 0 = bodyweight or no added load', reps: 'repetitions', seconds: 'hold time', minutes: 'optional activity duration', rir: 'estimated reps left on the last work set; null = unknown' },
      muscleLabels: muscles,
      plan: days.map(({ id, label, exercises }) => ({
        id, label, exercises: exercises.map(({ id, ar, en, muscle, sets, plannedSets, variants }) =>
          ({ id, ar, en, muscle, target: sets, plannedSets, variants }))
      })),
      selectedWeek: {
        ...exportRange({ start: week.start, end: through }),
        days: summarizeWeekDays(training, week, through)
      },
      previousFourWeeks: exportRange(context),
      instructions: [
        coachPrompt,
        'The reporting week is Saturday through Friday, inclusive. The days list contains all seven dates in order. Use through as the data cutoff. A day without logged entries is unrecorded, not evidence of a missed workout. Use the entry date, even when the exercise came from another scheduled day.',
        'Use only the data provided. Distinguish training coverage from physical weakness. Treat missed logs and partial weeks as uncertain. Compare the same movement and use both repetitions and load or hold time. Direct set counts use one primary muscle per exercise.',
        'Return one JSON object with the exact type, version and dates from reportTemplate. Fill summary (max 2000 characters), wins and nextWorkout (up to 10 strings of 600 characters each), and priorities (up to 10 objects; muscle max 100 characters, observation and action max 600 each). Use empty arrays where there is insufficient evidence.'
      ],
      reportTemplate: {
        type: 'gym-coach-report', version: 1, weekStart: week.start, weekEnd: week.end,
        summary: '', wins: [], priorities: [{ muscle: '', observation: '', action: '' }], nextWorkout: []
      }
    };
  }

  return {
    muscles, days, exercises, isDate, shiftDate, dayIndex, entryKey, periodFor, movePeriod, weekForFridayReview,
    comparisonPeriods, cleanEntry, cleanReport, cleanTraining, previousEntries,
    bestSet, analyze, nextStep, buildWeeklyExport, summarizeWeekDays
  };
})();
