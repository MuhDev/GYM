const trainingDateInput = document.getElementById('trainingDate');
const historySelect = document.getElementById('trainingHistoryExercise');
let calendarToday = getTodayISO();
let trainingDate = calendarToday;
let selectedPlan = GymTraining.days[GymTraining.dayIndex(trainingDate)];
let reviewMode = 'week';
let reviewDate = null;
let coachWeek;

const numberFormat = new Intl.NumberFormat('en', { maximumFractionDigits: 3 });
const numberText = (value) => numberFormat.format(value);
const dateRange = ({ start, end }) => start === end ? start : `${start} – ${end}`;

function trainingEntries() {
  return Object.values(appState.training.entries);
}

function updateTraining(change) {
  const previous = appState;
  // Rebase edits on the last saved copy if another tab has saved since this tab opened.
  let latest = appState;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) latest = sanitizeState(JSON.parse(raw));
  } catch {
    // Saving below reports storage errors without clearing the editor.
  }
  appState = {
    ...latest,
    training: change(latest.training),
    meta: { ...latest.meta }
  };
  if (!saveAppState()) {
    appState = previous;
    showToast('تعذر الحفظ على هذا الجهاز. بقيت البيانات في النموذج لتجربة الحفظ مجدداً.', true);
    return false;
  }
  return true;
}

function setTrainingDate(date, plan = GymTraining.days[GymTraining.dayIndex(date)]) {
  trainingDate = date;
  selectedPlan = plan;
  renderWorkouts();
}

function refreshTrainingCalendar() {
  const today = getTodayISO();
  if (today === calendarToday) return;
  const previousToday = calendarToday;
  calendarToday = today;
  trainingDateInput.max = today;
  const note = document.getElementById('trainingNote').value;
  const editing = document.querySelector('.workout-editor[open]') ||
    note !== (appState.training.notes[trainingDate] ?? '');
  if (trainingDate === previousToday && !editing) setTrainingDate(today);
  if (document.getElementById('tab-training-review').classList.contains('active')) renderTrainingReview();
}

function renderWorkoutSummary() {
  const done = selectedPlan.exercises.filter((exercise) =>
    appState.training.entries[GymTraining.entryKey(trainingDate, exercise.id)]).length;
  document.getElementById('dayTitle').textContent = selectedPlan.title;
  document.getElementById('daySubtitle').textContent = selectedPlan.subtitle;
  document.getElementById('dayProgressText').textContent =
    `${done} من ${selectedPlan.exercises.length} مسجّل`;
  const progress = document.getElementById('dayProgressBar');
  progress.max = selectedPlan.exercises.length;
  progress.value = done;
}

function renderWorkouts() {
  trainingDateInput.max = getTodayISO();
  trainingDateInput.value = trainingDate;
  const sessionDay = GymTraining.days[GymTraining.dayIndex(trainingDate)];
  const dateHint = document.getElementById('trainingDateHint');
  dateHint.hidden = sessionDay.id === selectedPlan.id;
  dateHint.innerHTML = `ستُحفظ تمارين خطة ${selectedPlan.label} بتاريخ ${sessionDay.label} <bdi dir="ltr">${trainingDate}</bdi>.`;
  const tabs = GymTraining.days.map((day) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-pressed', String(day.id === selectedPlan.id));
    button.innerHTML = `<strong>${day.label}</strong><span>${day.tag}</span>`;
    button.addEventListener('click', () => {
      setTrainingDate(trainingDate, day);
      document.querySelector('#dayTabs [aria-pressed="true"]').focus();
    });
    return button;
  });
  document.getElementById('dayTabs').replaceChildren(...tabs);
  renderWorkoutSummary();
  const entries = trainingEntries();
  document.getElementById('exercisesList').replaceChildren(
    ...selectedPlan.exercises.map((exercise) => createWorkoutCard(exercise, entries))
  );
  document.getElementById('trainingNote').value = appState.training.notes[trainingDate] ?? '';
}

function setText(set) {
  if ('seconds' in set) return `${numberText(set.seconds)} ث`;
  if (set.kg === 0) return `${numberText(set.reps)} تكرار بوزن الجسم أو دون حمل إضافي`;
  return `${numberText(set.kg)} كجم × ${numberText(set.reps)}`;
}

function entryText(entry) {
  if (entry.sets) return `${entry.sets.length} مجموعات · ${setText(GymTraining.bestSet([entry]))}`;
  return entry.minutes ? `${entry.minutes} دقيقة` : 'تم التسجيل';
}

function createWorkoutCard(exercise, entries) {
  const date = trainingDate;
  const key = GymTraining.entryKey(date, exercise.id);
  const saved = appState.training.entries[key];
  const title = exercise.muscle ? GymTraining.muscles[exercise.muscle] : '';
  const target = exercise.sets.replace(/^([\d×-]+)/, '<bdi dir="ltr">$1</bdi>');
  const card = document.createElement('article');
  card.className = 'workout-card';
  card.id = `exercise-${exercise.id}`;
  card.innerHTML = `
    <details class="workout-editor">
      <summary class="workout-summary">
        <span class="workout-name">
          <strong>${exercise.ar}</strong>
          <span class="workout-english" dir="ltr">${exercise.en}</span>
        </span>
        <span class="workout-meta">
          <span>${target}${title ? ` · ${title}` : ''}</span>
          ${saved ? `<span class="workout-result is-saved">${entryText(saved)}</span>` : ''}
        </span>
        <span class="workout-edit-action">${saved ? 'تعديل التسجيل' : exercise.isCardio ? 'تسجيل النشاط' : 'تسجيل المجموعات'}</span>
      </summary>
    </details>
    ${exercise.noLink ? '' : `
      <div class="workout-links">
        ${exercise.rest > 0 ? `<button type="button" data-rest>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>
          راحة ${exercise.rest} ث
        </button>` : ''}
        <a href="${buildYoutubeUrl(exercise.en)}" target="_blank" rel="noopener noreferrer">شرح التمرين</a>
      </div>`}
  `;
  const details = card.querySelector('details');
  details.addEventListener('toggle', () => {
    if (details.open && !details.querySelector('form')) {
      details.append(createWorkoutForm(exercise, entries, saved, date, (entry) => {
        const previous = appState.training.entries[key];
        if (!entry && !previous) return;
        const ok = updateTraining((training) => {
          const updated = { ...training.entries };
          if (entry) updated[key] = entry;
          else delete updated[key];
          return { ...training, entries: updated };
        });
        if (!ok) return;
        const newCard = createWorkoutCard(exercise, trainingEntries());
        card.replaceWith(newCard);
        newCard.querySelector('summary').focus({ preventScroll: true });
        renderWorkoutSummary();
        showToast(entry ? 'تم حفظ التسجيل' : 'تم حذف تسجيل التمرين');
      }));
    }
  });
  card.querySelector('[data-rest]')?.addEventListener('click', () => startRestTimer(exercise.rest));
  return card;
}

function createWorkoutForm(exercise, entries, saved, date, commit) {
  const form = document.createElement('form');
  form.className = 'training-stack set-form';
  form.innerHTML = `
    <div class="set-fields"></div>
    <p class="form-error" role="alert" hidden></p>
    <div class="training-actions">
      <button type="submit" class="training-button training-primary">${saved ? 'حفظ التعديل' : 'حفظ التسجيل'}</button>
      ${saved ? '<button type="button" class="training-button training-danger" data-delete>حذف التسجيل</button>' : ''}
    </div>
  `;
  const fields = form.querySelector('.set-fields');
  const error = form.querySelector('.form-error');
  function onSubmit(event, values) {
    event.preventDefault();
    const entry = GymTraining.cleanEntry({ date, exerciseId: exercise.id, ...values });
    error.hidden = Boolean(entry);
    if (entry) commit(entry);
    else error.textContent = 'أدخل مجموعة واحدة على الأقل. أدخل الوزن والتكرارات لكل مجموعة مكتملة، أو مدتها للبلانك.';
  }

  if (exercise.isCardio) {
    if (!exercise.noLink) {
      fields.innerHTML = `
        <label class="training-field">
          <span>المدة بالدقائق <small>اختياري</small></span>
          <input class="training-input short-input" name="minutes" type="number" inputmode="numeric" min="1" max="600" value="${saved?.minutes ?? ''}" />
        </label>`;
    }
    form.addEventListener('submit', (event) => {
      const minutes = form.elements.minutes?.value;
      onSubmit(event, { minutes: minutes ? Number(minutes) : null });
    });
  } else {
    const strengthForm = createStrengthFields(exercise, entries, saved, date);
    fields.append(strengthForm.root);
    form.addEventListener('submit', (event) => onSubmit(event, strengthForm.values()));
  }

  form.querySelector('[data-delete]')?.addEventListener('click', () => {
    openConfirmModal('حذف التسجيل؟', `سيُحذف تسجيل «${exercise.ar}» بتاريخ ${date}.`,
      'حذف التسجيل', true, () => commit(null));
  });
  return form;
}

function createStrengthFields(exercise, entries, saved, date) {
  const root = document.createElement('div');
  root.className = 'training-stack';
  const variants = exercise.variants;
  let variant = variants.find((item) => item.id === saved?.movementId) ?? variants[0];
  const legacyKey = ['wed-4a', 'wed-4b'].includes(exercise.id) ? 'wed-4' : exercise.id;
  const legacyValue = appState.exerciseWeights[legacyKey];
  const legacyWeight = Number(legacyValue);
  const hasLegacyLoad = legacyValue !== '' && legacyValue != null &&
    Number.isFinite(legacyWeight) && legacyWeight >= 0 && legacyWeight <= 1000;
  const canPrefillLegacy = hasLegacyLoad && variants.length === 1 && legacyKey === exercise.id;
  root.innerHTML = `
    ${variants.length > 1 ? `
      <label class="training-field">
        <span>نوع التمرين المنفّذ</span>
        <select class="training-input" name="variant">
          ${variants.map((item) => `<option value="${item.id}">${item.ar}</option>`).join('')}
        </select>
      </label>` : ''}
    <p class="training-muted set-hint"></p>
    <div class="set-rows"></div>
    <div class="training-actions">
      <button type="button" class="training-button" data-add-set>إضافة مجموعة</button>
      <button type="button" class="training-button" data-repeat-set hidden>استخدام آخر حصة</button>
    </div>
    <label class="training-field rir-field">
      <span>عدّات احتياطية في آخر مجموعة <small>اختياري</small></span>
      <select class="training-input short-input" name="rir">
        <option value="">لم أسجّل</option>
        <option value="0">0</option><option value="1">1</option><option value="2">2</option>
        <option value="3">3</option><option value="4">4</option><option value="5">5 أو أكثر</option>
      </select>
    </label>
    <p class="training-callout next-step" hidden></p>
  `;
  const selector = root.querySelector('[name="variant"]');
  const rows = root.querySelector('.set-rows');
  const rir = root.querySelector('[name="rir"]');
  const hint = root.querySelector('.set-hint');
  const add = root.querySelector('[data-add-set]');
  const repeat = root.querySelector('[data-repeat-set]');
  const nextStep = root.querySelector('.next-step');
  let recent = [];

  function writeRows(sets) {
    rows.replaceChildren();
    sets.forEach((set) => addRow(set));
    add.disabled = rows.children.length >= 20;
  }

  function addRow(set = {}) {
    const index = rows.children.length + 1;
    const row = document.createElement('div');
    row.className = 'set-row';
    const hold = variant.measure === 'seconds';
    row.innerHTML = `
      <span class="set-number">${index}</span>
      ${hold ? '' : `
        <label class="training-field">
          <span>كجم</span>
          <input class="training-input" type="number" name="kg" inputmode="decimal" min="0" max="1000" step="any"
            value="${set.kg ?? ''}" aria-label="وزن المجموعة ${index} بالكيلوغرام" placeholder="0" />
        </label>`}
      <label class="training-field">
        <span>${hold ? 'ثانية' : 'تكرار'}</span>
        <input class="training-input" type="number" name="quantity" inputmode="numeric" min="1" max="${hold ? 3600 : 200}"
          value="${(hold ? set.seconds : set.reps) ?? ''}" aria-label="${hold ? 'مدة' : 'تكرارات'} المجموعة ${index}" placeholder="—" />
      </label>`;
    rows.append(row);
    return row;
  }

  function renderVariant() {
    const hold = variant.measure === 'seconds';
    recent = GymTraining.previousEntries(entries, variant.id, date);
    const last = recent[0];
    const current = saved?.movementId === variant.id ? saved : null;
    const load = last?.sets[0]?.kg ?? (canPrefillLegacy ? legacyWeight : undefined);
    const prefill = Array.from({ length: exercise.plannedSets }, (_, index) =>
      hold ? {} : { kg: last?.sets[index]?.kg ?? load });
    writeRows(current?.sets ?? prefill);
    rir.value = current?.rir ?? '';
    rir.closest('label').hidden = hold;
    repeat.hidden = !last;
    const target = variant.min === variant.max ? variant.max : `${variant.min}–${variant.max}`;
    let lastSummary = '';
    if (last) {
      lastSummary = ` آخر حصة ${last.date} · ${entryText(last)}.`;
    } else if (hasLegacyLoad && !hold) {
      lastSummary = canPrefillLegacy
        ? ` الوزن المحفوظ سابقاً ${numberText(legacyWeight)} كجم.`
        : ` الوزن القديم قبل تحديد النوع ${numberText(legacyWeight)} كجم. تأكد من الحمل الفعلي لهذا النوع.`;
    }
    hint.textContent = hold
      ? `سجّل عدد الثواني لكل مجموعة عمل.${lastSummary}`
      : `الهدف ${target} تكرار${exercise.id === 'thu-3' ? ' لكل رجل' : ''}. دوّن الحمل بنفس الطريقة كل مرة، وأدخل 0 عند التمرين دون حمل إضافي.${lastSummary}`;
    nextStep.textContent = GymTraining.nextStep(exercise, variant, recent);
    nextStep.hidden = !nextStep.textContent;
  }

  if (selector) {
    selector.value = variant.id;
    selector.addEventListener('change', () => {
      variant = variants.find((item) => item.id === selector.value);
      renderVariant();
    });
  }
  add.addEventListener('click', () => {
    if (rows.children.length >= 20) return;
    const kg = rows.lastElementChild.querySelector('[name="kg"]')?.value;
    addRow({ kg }).querySelector('[name="quantity"]').focus();
    add.disabled = rows.children.length >= 20;
  });
  repeat.addEventListener('click', () => {
    writeRows(recent[0].sets);
    rir.value = '';
    rows.querySelector('[name="quantity"]').focus();
  });
  renderVariant();

  return {
    root,
    values() {
      const sets = [];
      for (const row of rows.children) {
        const quantity = row.querySelector('[name="quantity"]').value;
        if (!quantity) continue;
        if (variant.measure === 'seconds') {
          sets.push({ seconds: Number(quantity) });
        } else {
          const kg = row.querySelector('[name="kg"]').value;
          sets.push({ kg: kg === '' ? null : Number(kg), reps: Number(quantity) });
        }
      }
      return { movementId: variant.id, sets, rir: rir.value === '' ? null : Number(rir.value) };
    }
  };
}

trainingDateInput.addEventListener('change', () => {
  const date = trainingDateInput.value;
  if (GymTraining.isDate(date) && date <= getTodayISO()) setTrainingDate(date);
  else trainingDateInput.value = trainingDate;
});

window.addEventListener('focus', refreshTrainingCalendar);
window.addEventListener('pageshow', refreshTrainingCalendar);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refreshTrainingCalendar();
});

document.getElementById('trainingNoteForm').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = document.getElementById('trainingNote');
  const note = input.value.trim();
  if (updateTraining((training) => {
    const notes = { ...training.notes };
    if (note) notes[trainingDate] = note;
    else delete notes[trainingDate];
    return { ...training, notes };
  })) {
    input.value = note;
    showToast(note ? 'تم حفظ ملاحظة الحصة' : 'تم مسح ملاحظة الحصة');
  }
});

function renderTrainingReview() {
  const today = getTodayISO();
  const anchor = reviewDate ?? today;
  const { period, current, previous } = GymTraining.comparisonPeriods(reviewMode, anchor, today);
  const entries = trainingEntries();
  const { now, before, lifts, priorities } = GymTraining.analyze(entries, current, previous);
  document.getElementById('trainingPeriodTitle').innerHTML =
    `<time datetime="${period.start}">${period.start}</time> – <time datetime="${period.end}">${period.end}</time>`;
  const status = current.end === period.end ? (current.end === today ? 'يشمل اليوم' : 'فترة سابقة') : 'حتى اليوم';
  document.getElementById('trainingPeriodStatus').textContent =
    reviewMode === 'week' ? `السبت إلى الجمعة · ${status}` : status;
  document.getElementById('trainingComparisonRange').innerHTML =
    `المقارنة مع <bdi dir="ltr">${dateRange(previous)}</bdi>`;
  document.getElementById('nextTrainingPeriod').disabled =
    GymTraining.movePeriod(reviewMode, anchor, 1) > today;
  document.querySelectorAll('[data-review-mode]').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.reviewMode === reviewMode));
  });

  const hasPrevious = before.sets > 0 || before.minutes > 0;
  const metrics = [
    ['أيام الحديد', now.days, before.days],
    ['المجموعات', now.sets, before.sets],
    ['دقائق النشاط', now.minutes, before.minutes]
  ];
  document.getElementById('trainingMetrics').innerHTML = metrics.map(([label, value, baseline]) => `
    <div>
      <span>${label}</span>
      <strong>${numberText(value)}</strong>
      <small>${hasPrevious ? `السابق ${numberText(baseline)}` : 'السابق —'}</small>
    </div>
  `).join('');

  const compared = lifts.filter((lift) => lift.oldBest);
  const wins = compared.filter((lift) => lift.status === 'up');
  let overview = 'سجّل أول مجموعة عمل لبدء قياس التقدّم.';
  if (wins.length) {
    const names = wins.slice(0, 2).map((lift) => lift.name).join('، ');
    overview = compared.length === 1
      ? `تحسّن أداؤك في ${names}.`
      : `تحسّن الأداء في ${wins.length} من ${compared.length} ضمن المقارنة. أبرزها ${names}.`;
  } else if (compared.length) {
    overview = 'قارن نتائج كل تمرين أدناه. كرّر نفس الحركة وحافظ على طريقة تسجيل الوزن لقياس التقدّم.';
  } else if (now.sets) {
    overview = 'سُجّل خط أساس لهذه الفترة. كرّر التمارين نفسها لتظهر مقارنة الأداء.';
  }
  document.getElementById('trainingOverview').textContent = overview;
  renderReviewWeekDays(period, current.end, today);
  renderMuscleCoverage(now, priorities);
  renderLiftComparison(lifts);
  renderHistoryChoices(entries);
  renderCoachWeek(anchor, today);
}

function renderReviewWeekDays(week, through, today) {
  const list = document.getElementById('reviewWeekDays');
  list.hidden = reviewMode !== 'week';
  if (list.hidden) return;
  const timeline = GymTraining.summarizeWeekDays(appState.training, week, through);
  const items = timeline.map((day, index) => {
    const { date, strengthSets, activities, hasNote, upcoming } = day;
    const item = document.createElement('li');
    const control = document.createElement(upcoming ? 'div' : 'button');
    const label = GymTraining.days[index].label;
    const dayText = upcoming ? 'لم يأتِ بعد' :
      strengthSets ? `المجموعات ${numberText(strengthSets)}` :
      activities ? 'نشاط مسجّل' : hasNote ? 'ملاحظة فقط' : 'بدون تسجيل';
    if (!upcoming) {
      control.type = 'button';
      control.addEventListener('click', () => {
        setTrainingDate(date);
        switchTab('workouts');
      });
    }
    if (date === today) control.setAttribute('aria-current', 'date');
    control.className = 'review-week-day';
    control.innerHTML = `
      <strong>${label}</strong>
      <time datetime="${date}" dir="ltr">${date.slice(8)}/${date.slice(5, 7)}</time>
      <small>${dayText}</small>
    `;
    item.append(control);
    return item;
  });
  list.replaceChildren(...items);
}

function renderMuscleCoverage(now, priorities) {
  const focus = document.getElementById('trainingFocus');
  if (!now.sets) {
    focus.textContent = 'ستظهر العضلات التي تحتاج إلى إكمال مجموعاتها بعد تسجيل تمارين الحديد.';
  } else if (priorities.length) {
    const names = priorities.slice(0, 3).map(({ id }) => GymTraining.muscles[id]).join('، ');
    focus.textContent = `أقل العضلات تغطية في خطتك هي ${names}. راجع مجموعاتها عند توزيع حصصك.`;
  } else {
    focus.textContent = 'أكملت المجموعات المخططة للعضلات المجدولة حتى الآن.';
  }

  document.getElementById('trainingMuscles').innerHTML = now.muscles.map((muscle) => {
    const name = GymTraining.muscles[muscle.id];
    const width = muscle.planned ? Math.min(100, muscle.sets / muscle.planned * 100) : 0;
    const status = muscle.planned
      ? `${numberText(muscle.sets)} / ${numberText(muscle.planned)}`
      : `${numberText(muscle.sets)} · خارج جدول الفترة`;
    return `
      <div class="muscle">
        <div><strong>${name}</strong><span><bdi>${status}</bdi></span></div>
        <div class="muscle-track" aria-hidden="true"><div class="${width === 100 ? 'muscle-met' : ''}" style="width:${width}%"></div></div>
      </div>
    `;
  }).join('');
}

function renderLiftComparison(lifts) {
  const labels = {
    baseline: 'خط أساس', up: 'تحسّن', even: 'ثابت', down: 'أداء أقل', mixed: 'تغيّر الوزن والتكرار'
  };
  const list = document.getElementById('trainingLifts');
  if (!lifts.length) {
    list.innerHTML = '<p class="training-muted">لا توجد مجموعات عمل ضمن الفترة المحددة.</p>';
    return;
  }
  list.innerHTML = `<ul class="review-lifts">${lifts.map((lift) => `
    <li>
      <div>
        <strong>${lift.name}</strong>
        <p>الحالي <bdi>${setText(lift.best)}</bdi></p>
        ${lift.oldBest ? `<p>السابق <bdi>${setText(lift.oldBest)}</bdi></p>` : ''}
      </div>
      <span class="training-status lift-${lift.status}">${labels[lift.status]}</span>
    </li>
  `).join('')}</ul>`;
}

function renderHistoryChoices(entries) {
  const selected = historySelect.value;
  const choices = new Map();
  for (const exercise of GymTraining.exercises.values()) {
    for (const variant of exercise.variants ?? []) {
      if (!choices.has(variant.id)) choices.set(variant.id, variant.ar);
    }
  }
  const logged = new Set(entries.map((entry) => entry.movementId));
  const options = [...choices].filter(([id]) => logged.has(id)).sort((a, b) => a[1].localeCompare(b[1], 'ar'));
  historySelect.replaceChildren(...options.map(([id, label]) => new Option(label, id)));
  if (!options.length) historySelect.add(new Option('سجّل تمريناً لعرض تاريخه', ''));
  historySelect.disabled = options.length === 0;
  if (options.some(([id]) => id === selected)) historySelect.value = selected;
  renderExerciseHistory(entries);
}

function renderExerciseHistory(entries = trainingEntries()) {
  const output = document.getElementById('trainingExerciseHistory');
  const items = entries.filter((entry) => entry.movementId === historySelect.value)
    .sort((a, b) => b.date.localeCompare(a.date));
  const rows = items.map((entry) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td><button type="button" class="history-date"><bdi>${entry.date}</bdi></button></td>
      <td>${entry.sets.map((set) => `<bdi>${setText(set)}</bdi>`).join('<br />')}</td>
      <td>${entry.rir ?? '—'}</td>`;
    row.querySelector('button').addEventListener('click', () => {
      const plan = GymTraining.days.find((day) =>
        day.exercises.some((exercise) => exercise.id === entry.exerciseId));
      setTrainingDate(entry.date, plan);
      switchTab('workouts');
      const target = document.getElementById(`exercise-${entry.exerciseId}`).querySelector('summary');
      target.parentElement.open = true;
      target.scrollIntoView({ block: 'center' });
      target.focus({ preventScroll: true });
    });
    return row;
  });
  output.replaceChildren();
  if (!rows.length) return;
  const table = document.createElement('table');
  table.className = 'history-table';
  table.innerHTML = '<thead><tr><th scope="col">التاريخ</th><th scope="col">مجموعات العمل</th><th scope="col">عدّات احتياطية</th></tr></thead><tbody></tbody>';
  table.tBodies[0].append(...rows);
  output.append(table);
}

function renderCoachWeek(anchor, today) {
  coachWeek = GymTraining.periodFor('week', anchor);
  const through = coachWeek.end < today ? coachWeek.end : today;
  const inWeek = (date) => date >= coachWeek.start && date <= through;
  const hasData = trainingEntries().some(({ date }) => inWeek(date)) ||
    Object.keys(appState.training.notes).some(inWeek);
  document.getElementById('coachWeekTitle').innerHTML =
    `السبت <bdi dir="ltr">${coachWeek.start}</bdi> إلى الجمعة <bdi dir="ltr">${coachWeek.end}</bdi>`;
  document.getElementById('fridayReviewWeek').textContent =
    GymTraining.dayIndex(today) === 6 ? 'الأسبوع المنتهي اليوم' : 'آخر أسبوع مكتمل';
  document.getElementById('exportTrainingWeek').disabled = !hasData;
  document.getElementById('coachExportStatus').textContent = hasData
    ? through < coachWeek.end
      ? `الأسبوع جارٍ. يتضمن الملف ما سُجّل حتى ${through}.`
      : 'يتضمن الملف ما سُجّل من السبت إلى الجمعة، مع أربعة أسابيع سابقة للمقارنة إن توفرت.'
    : 'سجّل تمريناً أو ملاحظة في هذا الأسبوع لتفعيل التنزيل.';
  const report = appState.training.reports[coachWeek.start];
  const view = document.getElementById('coachReportView');
  if (!report) {
    view.innerHTML = '<p class="training-muted coach-empty">لم يُستورد تقرير لهذا الأسبوع بعد.</p>';
    return;
  }
  const list = (title, items) => items.length
    ? `<div><h4>${title}</h4><ul>${items.map((item) => `<li dir="auto">${escapeHtml(item)}</li>`).join('')}</ul></div>`
    : '';
  view.innerHTML = `
    <article class="coach-report training-stack" aria-label="التقرير المستورد">
      <div>
        <h4>خلاصة الأسبوع</h4>
        <p dir="auto">${escapeHtml(report.summary)}</p>
      </div>
      ${list('ما سار جيداً', report.wins)}
      ${report.priorities.length ? `<div><h4>أولويات التركيز</h4>
        <ul class="coach-priorities">${report.priorities.map(({ muscle, observation, action }) => `
          <li>
            <strong dir="auto">${escapeHtml(muscle)}</strong>
            <p dir="auto">${escapeHtml(observation)}</p>
            <p dir="auto">${escapeHtml(action)}</p>
          </li>`).join('')}</ul></div>` : ''}
      ${list('الحصة القادمة', report.nextWorkout)}
    </article>
  `;
}

function coachFeedback(message, error = false) {
  const status = document.getElementById('coachImportStatus');
  status.textContent = message;
  status.hidden = !message;
  status.classList.toggle('is-error', error);
}

function importCoachReport(raw) {
  if (raw.length > 256000) {
    coachFeedback('حجم التقرير كبير. استخدم ملف تقرير المدرب الأسبوعي بصيغة JSON.', true);
    return;
  }
  const text = raw.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i, '$1');
  let payload;
  try {
    payload = JSON.parse(text);
  } catch {
    coachFeedback('تعذرت قراءة JSON. الصق التقرير كاملاً أو اختر الملف الذي رجع لك من ChatGPT.', true);
    return;
  }
  const report = GymTraining.cleanReport(payload);
  if (!report || report.weekStart > getTodayISO()) {
    coachFeedback('الملف ليس تقريراً صالحاً. اطلب من ChatGPT اتباع reportTemplate في ملف الأسبوع.', true);
    return;
  }
  const save = () => {
    const updated = updateTraining((training) => ({
      ...training, reports: { ...training.reports, [report.weekStart]: report }
    }));
    if (!updated) return;
    reviewMode = 'week';
    reviewDate = report.weekStart;
    document.getElementById('coachReportText').value = '';
    renderTrainingReview();
    coachFeedback('تم حفظ التقرير وعرضه في أسبوعه.');
  };
  if (appState.training.reports[report.weekStart]) {
    openConfirmModal('استبدال تقرير هذا الأسبوع؟',
      `يوجد تقرير محفوظ للأسبوع الذي يبدأ في ${report.weekStart}.`,
      'استبدال التقرير', false, save);
  } else {
    save();
  }
}

document.querySelectorAll('[data-review-mode]').forEach((button) => {
  button.addEventListener('click', () => {
    reviewMode = button.dataset.reviewMode;
    coachFeedback('');
    renderTrainingReview();
  });
});
for (const [id, direction] of [['previousTrainingPeriod', -1], ['nextTrainingPeriod', 1]]) {
  document.getElementById(id).addEventListener('click', () => {
    const today = getTodayISO();
    const next = GymTraining.movePeriod(reviewMode, reviewDate ?? today, direction);
    if (next > today) return;
    reviewDate = next >= GymTraining.periodFor(reviewMode, today).start ? null : next;
    coachFeedback('');
    renderTrainingReview();
  });
}
historySelect.addEventListener('change', () => renderExerciseHistory());

document.getElementById('jumpToCoach').addEventListener('click', () => {
  document.getElementById('weeklyCoach').scrollIntoView({ block: 'start' });
  document.getElementById('coachHeading').focus({ preventScroll: true });
});

document.getElementById('fridayReviewWeek').addEventListener('click', () => {
  const today = getTodayISO();
  const week = GymTraining.weekForFridayReview(today);
  reviewMode = 'week';
  reviewDate = today === week.end ? null : week.start;
  coachFeedback('');
  renderTrainingReview();
});

document.getElementById('exportTrainingWeek').addEventListener('click', () => {
  const payload = GymTraining.buildWeeklyExport(appState.training, coachWeek, getTodayISO());
  try {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `gym-week-${coachWeek.start}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('تم تجهيز ملف الأسبوع');
  } catch {
    showToast('تعذر تنزيل ملف الأسبوع. جرّب مجدداً.', true);
  }
});

document.getElementById('coachReportFile').addEventListener('change', async (event) => {
  const input = event.currentTarget;
  const file = input.files[0];
  input.value = '';
  if (!file) return;
  if (file.size > 256000) {
    coachFeedback('حجم التقرير كبير. اختر ملف تقرير المدرب الأسبوعي.', true);
    return;
  }
  try {
    importCoachReport(await file.text());
  } catch {
    coachFeedback('تعذرت قراءة الملف. جرّب لصق نص التقرير.', true);
  }
});

document.getElementById('coachPasteForm').addEventListener('submit', (event) => {
  event.preventDefault();
  importCoachReport(document.getElementById('coachReportText').value);
});
