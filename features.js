/* SQL Sprint v2 features: premium home, Interview Gym, Boss battles, journal, commitment contract,
   natural AI voice settings, AI-voice alarm, "why this works" page. Loaded after app.js. */
'use strict';
const GYM = ((typeof window !== 'undefined') && window.GYM) || [];
const GYM_BY = Object.fromEntries(GYM.map(p => [p.id, p]));

// ---------- helpers ----------
const gymSolved = () => GYM.filter(p => S.gym[p.id] && S.gym[p.id].best >= 2).length;
function readiness() { // honest "job-ready" meter: lessons 60%, gym 30%, bosses 10%
  const L = doneCount() / LESSONS.length, G = GYM.length ? gymSolved() / GYM.length : 0, B = Object.keys(S.bosses).filter(k => S.bosses[k] >= 80).length / MODULES.length;
  return Math.round((L * 0.6 + G * 0.3 + B * 0.1) * 100);
}
function missedYesterday() { const y = addDays(today(), -1); return S.onboarded && S.startDate < y && dayXP(y) < S.dailyGoal && dayXP() < S.dailyGoal; }
function moduleProgress(m) { return m.lessons.filter(l => S.lessons[l.id]).length; }
function ring(pct, size, label, sub, stroke = 'url(#gr)') {
  const r = 50, c = 2 * Math.PI * r;
  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}"><defs><linearGradient id="gr" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#7c5cff"/><stop offset=".5" stop-color="#ff4fd8"/><stop offset="1" stop-color="#ffb547"/></linearGradient></defs><circle cx="60" cy="60" r="${r}" stroke="rgba(255,255,255,.08)" stroke-width="12" fill="none"/><circle class="ringfill" cx="60" cy="60" r="${r}" stroke="${stroke}" stroke-width="12" fill="none" stroke-linecap="round" stroke-dasharray="${c * Math.min(1, pct / 100)} ${c}" transform="rotate(-90 60 60)"/><text x="60" y="58" text-anchor="middle" font-size="24" font-weight="800" fill="#fff">${label}</text><text x="60" y="78" text-anchor="middle" font-size="11" fill="rgba(255,255,255,.6)">${sub}</text></svg>`;
}

// ---------- goal reached → reflection journal (elaboration + identity) ----------
const _goalReached = goalReached;
goalReached = function () { _goalReached(); setTimeout(() => { if (!S.journal.find(j => j.d === today())) journalPrompt(); }, 4200); };
function journalPrompt() {
  const o = document.createElement('div'); o.className = 'sheet';
  o.innerHTML = `<div class="sheet-card"><span class="pill">📓 10-second reflection</span><h2 style="margin-top:12px">What's one thing you learned today?</h2><p class="small muted">Writing it in your own words is "elaboration" — one of the strongest memory boosters. Future-you will love re-reading this.</p><textarea id="jt" placeholder="Today I learned that..."></textarea><button class="btn" id="js">Save to my journal (+5 XP)</button><button class="btn ghost" id="jx">Skip</button></div>`;
  document.body.appendChild(o);
  $('#js', o).onclick = () => { const t = $('#jt', o).value.trim(); if (t) { S.journal.unshift({ d: today(), t }); S.journal = S.journal.slice(0, 365); addXP(5, 'reflection'); } o.remove(); save(); };
  $('#jx', o).onclick = () => o.remove();
}

// ---------- HOME (premium) ----------
VIEWS.home = (el) => {
  const lv = levelInfo(), nl = nextLesson(), due = dueItems().length, dx = dayXP(), goal = S.dailyGoal;
  const pct = Math.min(100, dx / goal * 100), wk = weakest(), done = doneCount();
  const hour = new Date().getHours(), late = hour >= 19 && dx < goal;
  const week = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
  const m = nl ? nl.module : null, left = m ? m.lessons.length - moduleProgress(m) : 0;
  const rd = readiness();
  el.innerHTML = `
  <div class="row between" style="margin:4px 2px 14px"><div><div class="eyebrow">Day ${dayNumber()} · ${new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}</div><h1 class="gtext" style="margin:2px 0 0">${greet()}, ${esc(S.name)}</h1></div><button class="avatar" id="toMe">${esc((S.name || 'S')[0].toUpperCase())}</button></div>
  <div class="hero2">
    <div class="row" style="gap:16px">
      <div class="ringwrap">${ring(pct, 128, dx, `of ${goal} XP`)}</div>
      <div class="grow">
        <div class="streak ${S.streak.count ? 'on' : ''}"><span class="flame">🔥</span><b>${S.streak.count}</b><span class="small"> day streak</span></div>
        <div class="small muted" style="margin:6px 0 2px">🧊 ${S.streak.freezes} freeze${S.streak.freezes === 1 ? '' : 's'} · best ${S.streak.best}</div>
        <div class="lvl"><b>Lv ${lv.n}</b> <span class="muted small">${lv.title}</span></div>
        <div class="bar thin"><i style="width:${lv.pct}%"></i></div>
      </div>
    </div>
  </div>
  ${missedYesterday() ? `<div class="alert"><b>⚡ Never miss twice.</b> Missing one day is human. Missing two starts a new habit — of not studying. Just do 2 minutes now.</div>` : ''}
  ${late ? `<div class="alert"><b>⏰ Your streak ends at midnight.</b> ${esc(S.ifthen)}</div>` : ''}
  <button class="btn huge shine" id="start"><span>${dx >= goal ? '⚡ Bonus round' : '▶ Start today\'s session'}</span><small>${due ? `${Math.min(due, 8)} reviews · ` : ''}${nl ? esc(nl.title) + ` · ${nl.minutes} min` : 'Review mode 👑'}</small></button>
  <button class="btn ghost" id="two">🐢 Feeling lazy? Just 2 minutes</button>
  <div class="grid2" style="margin-top:6px">
    <button class="tile" id="toGym"><span class="tile-ic">🏋️</span><b>Interview Gym</b><span class="small muted">${gymSolved()}/${GYM.length} solved</span></button>
    <button class="tile" id="toReview"><span class="tile-ic">🧠</span><b>Review</b><span class="small muted">${due} due</span></button>
  </div>
  <div class="glass">
    <div class="row between"><b>Job-ready meter</b><span class="gtext" style="font-weight:900;font-size:1.3rem">${rd}%</span></div>
    <div class="bar"><i style="width:${rd}%"></i></div>
    <p class="small muted">Lessons, interview problems & boss battles combined. ${m ? `Only <b>${left}</b> lesson${left === 1 ? '' : 's'} left to finish <b>${esc(m.title)}</b> — the finish line pulls you faster (goal-gradient effect).` : ''}</p>
  </div>
  <div class="glass"><div class="row between"><b>This week</b><span class="small muted">${done}/${LESSONS.length} lessons</span></div>
    <div class="week">${week.map(d => `<div><span class="${dayXP(d) >= goal ? 'on' : dayXP(d) ? 'part' : ''}">${dayXP(d) >= goal ? '🔥' : ''}</span>${'SMTWTFS'[new Date(d + 'T12:00').getDay()]}</div>`).join('')}</div></div>
  <div class="glass" id="qotd"></div>
  <div class="glass promise"><div class="row between"><b>📜 My promise</b><button class="link" id="why2">why this works →</button></div><p>${md(S.why)}</p>
    <p class="small muted">Every day at <b>${esc(S.plan.time)}</b>, ${esc(S.plan.place)}, I study BigQuery. My treat: ${esc(S.treat)} — only while studying.</p>
    ${S.signature ? `<img src="${S.signature}" alt="signature" class="sig">` : ''}</div>
  ${wk && S.lessons[wk.id].best < 80 ? `<div class="glass"><b>🩹 Weak spot</b><p class="small">Lowest score: <b>${esc(wk.title)}</b> (${S.lessons[wk.id].best}%).</p><button class="btn small blue" id="weak">Fix it now</button></div>` : ''}
  <div class="glass"><b>🧠 Coach says</b><p>${esc(NUDGES[hashStr(today()) % NUDGES.length])}</p><div class="row wrap"><button class="btn small ghost" id="brief">🔊 Play briefing</button><button class="btn small ghost" id="focus">⏱️ Focus</button><button class="btn small ghost" id="alarm">⏰ Alarm</button><button class="btn small ghost" id="share">📣 Share progress</button></div></div>`;
  $('#start').onclick = () => { beep('tap'); startSession(); };
  $('#two').onclick = () => { session = { phase: 'mini' }; go('review', { limit: 3, mini: true }); };
  $('#brief').onclick = () => speak(briefing(), true);
  $('#focus').onclick = () => go('focus'); $('#alarm').onclick = () => go('alarm');
  $('#toGym').onclick = () => { stack = [{ view: 'home', params: {} }]; go('gym'); };
  $('#toReview').onclick = () => { stack = [{ view: 'home', params: {} }]; go('review'); };
  $('#toMe').onclick = () => { stack = [{ view: 'home', params: {} }]; go('me'); };
  $('#why2').onclick = () => go('why');
  $('#share').onclick = shareProgress;
  if ($('#weak')) $('#weak').onclick = () => go('lesson', { id: wk.id, quizOnly: true });
  renderQotd($('#qotd'));
};
function shareProgress() {
  const text = `📊 SQL Sprint — Day ${dayNumber()}\n🔥 ${S.streak.count}-day streak · ${doneCount()}/${LESSONS.length} BigQuery lessons · ${gymSolved()} interview problems · job-ready ${readiness()}%\nKeep me accountable! 💪`;
  if (navigator.share) navigator.share({ text }).catch(() => { });
  else if (navigator.clipboard) navigator.clipboard.writeText(text).then(() => toast('Copied! Send it to a friend who will check on you.'));
}

// ---------- PATH with boss battles ----------
const _path = VIEWS.path;
VIEWS.path = (el) => {
  _path(el);
  $$('.module', el).forEach((box, i) => {
    const m = MODULES[i]; if (!m) return;
    const ready = moduleDone(m.id) || S.settings.unlockAll, score = S.bosses[m.id];
    const b = document.createElement('button'); b.className = 'boss ' + (ready ? '' : 'locked');
    b.innerHTML = `<span>${score >= 80 ? '👑' : '🐉'}</span><span class="grow"><b>Boss battle</b><br><span class="small">${score !== undefined ? `Best ${score}%` : ready ? '10 mixed questions · 4 min · win at 80%' : 'Finish the module to unlock'}</span></span><span>›</span>`;
    b.onclick = () => { if (!ready) { buzz(80); toast('🔒 Finish every lesson in this module first'); return; } go('boss', { id: m.id }); };
    box.appendChild(b);
  });
};
VIEWS.boss = (el, p) => {
  const m = MODULES.find(x => x.id === p.id); if (!m) return home();
  const pool = shuffle(m.lessons.flatMap(l => l.quiz.map((q, i) => ({ q, l, i })))).slice(0, 10);
  let i = 0, right = 0, left = 240, over = false;
  el.innerHTML = topbar(`Boss: ${m.title}`, 'Beat the clock') + `<div class="row between"><span class="pill" id="bt">⏱️ 4:00</span><span class="pill" id="bs">0/${pool.length}</span></div><div class="progress-top"><i id="bp" style="width:0%"></i></div><div class="glass" id="bq"></div>`;
  wireBack(el);
  speak(`Boss battle! ${m.title}. Ten questions, four minutes. Let's go!`, false, 'hype');
  if (window.__bossTick) clearInterval(window.__bossTick);
  const btEl = $('#bt', el);
  const tick = window.__bossTick = setInterval(() => { if (!btEl || btEl.isConnected === false || (el.contains && !el.contains(btEl))) { clearInterval(tick); over = true; return; } left--; btEl.textContent = `⏱️ ${Math.floor(left / 60)}:${pad(left % 60)}`; if (left <= 0) { clearInterval(tick); end(); } }, 1000);
  const end = () => {
    if (over) return; over = true; clearInterval(tick);
    const pct = Math.round(right / pool.length * 100), prev = S.bosses[m.id];
    S.bosses[m.id] = Math.max(prev || 0, pct); save();
    if (pct >= 80 && !(prev >= 80)) addXP(60, 'boss defeated');
    el.innerHTML = `<div class="hero2 center"><div style="font-size:4rem">${pct >= 80 ? '👑' : '🐉'}</div><h1 class="gtext">${pct >= 80 ? 'Boss defeated!' : 'The boss survived…'}</h1><div class="big">${pct}%</div><p class="muted">${pct >= 80 ? 'Module mastered. This is what interview-ready feels like.' : 'Missed questions went to your review queue. Come back and finish it.'}</p></div>`;
    if (pct >= 80) { confetti(220); beep('level'); speak(`Boss defeated! ${m.title} mastered.`, false, 'hype'); }
    const h = document.createElement('button'); h.className = 'btn'; h.textContent = 'Back to path'; h.onclick = () => back(); el.appendChild(h);
  };
  const step = () => {
    if (over) return; if (i >= pool.length) return end();
    const it = pool[i];
    $('#bs').textContent = `${right}/${pool.length}`; $('#bp').style.width = (i / pool.length * 100) + '%';
    renderQuestion($('#bq'), it.q, ok => { if (ok) right++; else srsAdd(`q:${it.l.id}:${it.i}`); i++; step(); });
  };
  step();
};

// ---------- INTERVIEW GYM ----------
let gymFilter = 'All';
VIEWS.gym = (el) => {
  const lv = ['All', 'Easy', 'Medium', 'Hard'];
  const list = GYM.filter(p => gymFilter === 'All' || p.level === gymFilter);
  const nextUp = GYM.find(p => !S.gym[p.id]);
  el.innerHTML = `<h1 class="gtext">Interview Gym</h1><p class="muted">${GYM.length} real-style SQL interview problems with sample data, hints and verified answers. Write the query yourself first — that's where the muscle grows.</p>
  <div class="grid3"><div class="stat"><b>${gymSolved()}</b>solved</div><div class="stat"><b>${GYM.filter(p => p.level === 'Hard' && S.gym[p.id] && S.gym[p.id].best >= 2).length}</b>hard wins</div><div class="stat"><b>${readiness()}%</b>job-ready</div></div>
  ${nextUp ? `<button class="btn huge shine" id="nx"><span>▶ Next problem</span><small>${esc(nextUp.title)} · ${nextUp.level}</small></button>` : ''}
  <div class="seg">${lv.map(x => `<button data-f="${x}" class="${x === gymFilter ? 'on' : ''}">${x}</button>`).join('')}</div>
  ${list.map(p => { const st = S.gym[p.id]; return `<button class="gym-item" data-g="${p.id}"><span class="lvl-dot ${p.level}"></span><span class="grow"><b>${esc(p.title)}</b><br><span class="small muted">${p.tags.map(esc).join(' · ')}</span></span><span>${st ? (st.best >= 2 ? '✅' : st.best === 1 ? '🟡' : '🔁') : '›'}</span></button>`; }).join('')}`;
  if ($('#nx', el)) $('#nx', el).onclick = () => go('problem', { id: nextUp.id });
  $$('[data-f]', el).forEach(b => b.onclick = () => { gymFilter = b.dataset.f; go('gym', {}, false); });
  $$('[data-g]', el).forEach(b => b.onclick = () => go('problem', { id: b.dataset.g }));
};
VIEWS.problem = (el, p) => {
  const pr = GYM_BY[p.id]; if (!pr) return go('gym', {}, false);
  let hints = 0;
  const draft = (S.gym[pr.id] && S.gym[pr.id].draft) || '';
  el.innerHTML = topbar(pr.title, `${pr.level} · ${pr.tags.join(', ')}`) + `
  <div class="glass"><p>${md(pr.prompt)}</p>${pr.tables.map(t => tableHTML(t.cols, t.rows, t.name)).join('')}</div>
  <div class="glass"><label style="margin-top:0">✍️ Your query</label><textarea class="mono" id="mine" spellcheck="false" autocapitalize="off" placeholder="SELECT ...">${esc(draft)}</textarea>
    <div class="row wrap"><button class="btn small ghost" id="hint">💡 Hint (${pr.hints.length})</button>${S.settings.apiKey ? '<button class="btn small ghost" id="ai">🤖 AI check</button>' : ''}<button class="btn small ghost" id="exp">🎯 Expected output</button></div>
    <div id="hints"></div><div id="aiout"></div><div id="expo" class="hide"><div class="small muted">Your query should return:</div>${tableHTML(pr.output.cols, pr.output.rows)}</div></div>
  <button class="btn blue" id="sol">👀 Reveal solution</button><div id="solbox"></div>`;
  wireBack(el);
  const mine = $('#mine', el);
  const saveDraft = () => { S.gym[pr.id] = Object.assign(S.gym[pr.id] || { best: -1 }, { draft: mine.value }); save(); };
  mine.oninput = saveDraft;
  $('#hint', el).onclick = () => { if (hints >= pr.hints.length) return; $('#hints', el).innerHTML += `<div class="feedback ok small">💡 ${md(pr.hints[hints])}</div>`; hints++; };
  $('#exp', el).onclick = () => $('#expo', el).classList.toggle('hide');
  if ($('#ai', el)) $('#ai', el).onclick = async () => {
    if (!mine.value.trim()) return toast('Write your query first ✍️');
    $('#aiout', el).innerHTML = '<p class="muted">🤖 checking…</p>';
    try { const r = await gemini([{ role: 'user', text: `Interview problem: ${pr.prompt}\nTables: ${pr.tables.map(t => `${t.name}(${t.cols.join(', ')})`).join('; ')}\nExpected output columns: ${pr.output.cols.join(', ')}\nReference solution:\n${pr.solution}\n\nStudent's GoogleSQL:\n${mine.value}\n\nWould the student's query return the same result on any data? Answer "VERDICT: correct / partly / wrong", then the bug (if any) in one or two lines, then one improvement. Don't reveal the full reference solution.` }]); $('#aiout', el).innerHTML = `<div class="feedback ok" style="white-space:pre-wrap">${esc(r)}</div>`; } catch (e) { $('#aiout', el).innerHTML = `<div class="feedback no">${esc(e.message)}</div>`; }
  };
  $('#sol', el).onclick = () => {
    $('#sol', el).remove(); saveDraft();
    $('#solbox', el).innerHTML = `<div class="glass"><h3>✅ Solution</h3>${codeBlock(pr.solution)}<p>${md(pr.explain)}</p><div class="small muted">Output:</div>${tableHTML(pr.output.cols, pr.output.rows)}<h3>🚧 Interview traps</h3>${pr.traps.map(t => `<p class="small">⚠️ ${md(t)}</p>`).join('')}<h3>🎤 Follow-up</h3><p class="small">${md(pr.followup)}</p></div>
    <div class="glass"><b>How did you do? (be honest — this sets your review schedule)</b><div class="rate" style="margin-top:10px"><button style="background:#ff5c7a" data-r="0">Missed</button><button style="background:#ffb547" data-r="1">Partly</button><button style="background:#3ee6a8" data-r="2">Solved</button><button style="background:#5cc8ff" data-r="3">Easy</button></div></div>`;
    $$('[data-r]', el).forEach(b => b.onclick = () => {
      const r = +b.dataset.r, st = S.gym[pr.id] || { best: -1 };
      const first = !(st.best >= 2);
      st.best = Math.max(st.best ?? -1, r); st.last = r; st.at = today(); S.gym[pr.id] = st; save();
      const xp = r >= 2 ? ({ Easy: 15, Medium: 25, Hard: 40 }[pr.level]) * (first ? 1 : 0.4) : 5;
      addXP(Math.round(xp), r >= 2 ? 'problem solved' : 'practice');
      if (r >= 2) { confetti(90); beep('great'); speak(pick(['Clean solve!', 'That is an interview point right there.', 'Sharp. Interviewers love that.']), false, 'hype'); }
      const nx = GYM[GYM.indexOf(pr) + 1];
      if (nx) go('problem', { id: nx.id }, false); else go('gym', {}, false);
    });
    $('#solbox', el).scrollIntoView && $('#solbox', el).scrollIntoView({ behavior: 'smooth' });
  };
};

// ---------- ME ----------
VIEWS.me = (el) => {
  const lv = levelInfo(), acc = S.stats.answered ? Math.round(S.stats.correct / S.stats.answered * 100) : 0;
  el.innerHTML = `<div class="hero2 center"><div class="avatar big">${esc((S.name || 'S')[0].toUpperCase())}</div><h1 class="gtext" style="margin:8px 0 0">${esc(S.name)}</h1><div class="muted">Lv ${lv.n} · ${lv.title}</div><div class="bar" style="margin:10px 0"><i style="width:${lv.pct}%"></i></div><div class="small muted">${S.xp} XP · ${lv.toNext} to next level · 🗳️ ${S.sessions || 0} identity votes</div></div>
  <div class="grid3"><div class="stat"><b>🔥${S.streak.count}</b>streak</div><div class="stat"><b>${doneCount()}</b>lessons</div><div class="stat"><b>${gymSolved()}</b>gym</div><div class="stat"><b>${acc}%</b>accuracy</div><div class="stat"><b>${S.stats.reviews}</b>reviews</div><div class="stat"><b>${Math.round(S.stats.focusMins / 6) / 10}h</b>focus</div></div>
  <h2>Badges</h2><div class="badgegrid">${BADGES.map(([id, e, n]) => `<div class="bdg ${S.badges['b_' + id] ? '' : 'off'}"><span class="e">${e}</span>${esc(n)}</div>`).join('')}</div>
  <h2>📓 Journal</h2>${S.journal.length ? S.journal.slice(0, 10).map(j => `<div class="glass small"><span class="muted">${esc(j.d)}</span><br>${esc(j.t)}</div>`).join('') : '<p class="small muted">Hit your daily goal to write your first entry.</p>'}
  <button class="btn" id="alarm">⏰ Make my wake-up alarm</button>
  <button class="btn ghost" id="why">🧪 Why this app works (the psychology)</button>
  <button class="btn ghost" id="focus">⏱️ Focus timer</button>
  <button class="btn ghost" id="set">⚙️ Settings, voice, goals & backup</button>`;
  $('#alarm', el).onclick = () => go('alarm'); $('#focus', el).onclick = () => go('focus'); $('#set', el).onclick = () => go('settings'); $('#why', el).onclick = () => go('why');
};

// ---------- WHY THIS WORKS ----------
const TRICKS = [
  ['🧠', 'Retrieval practice', 'Pulling an answer out of memory (quizzes, flashcards, teach-back) strengthens it far more than re-reading. Known as the "testing effect" (Roediger & Karpicke).'],
  ['📅', 'Spaced repetition', 'Reviews are timed just before you would forget, flattening Ebbinghaus\'s forgetting curve. That\'s why the Review tab decides what you see.'],
  ['🔀', 'Interleaving', 'Question of the day, boss battles and random review mix topics — harder in the moment, better for long-term recall (Bjork\'s "desirable difficulties").'],
  ['🎲', 'Pretesting', 'Guessing before a lesson (even wrongly) makes the real answer stick better.'],
  ['🗣️', 'Generation & elaboration', 'Explaining in your own words ("teach it back", journal) builds deeper memory than reading.'],
  ['📍', 'Implementation intentions', '"At 6:00 at my desk, I study" — deciding when and where makes follow-through much more likely (Gollwitzer).'],
  ['🔁', 'If-then obstacle plans', 'Pre-deciding what you\'ll do when lazy turns a decision into an automatic response.'],
  ['🐢', 'Tiny habits / 2-minute rule', 'Make starting ridiculously easy. Motivation often arrives after you start (BJ Fogg; James Clear).'],
  ['🔥', 'Streaks & loss aversion', 'Losing something hurts about twice as much as gaining it feels good, so a streak is protective. Freezes stop one bad day from killing it.'],
  ['⚡', 'Never miss twice', 'One miss is noise; two misses become a pattern. The app nudges you hardest on day 2.'],
  ['🎁', 'Variable rewards', 'Surprise chests are unpredictable, which keeps rewards exciting (same principle as games).'],
  ['📈', 'Goal-gradient & endowed progress', 'People speed up near a finish line, and a head start (welcome bonus) makes you more likely to finish (Kivetz; Nunes & Drèze).'],
  ['🗳️', 'Identity votes', 'Each session is a vote for "I am a data engineer". Habits stick when they match who you believe you are (James Clear).'],
  ['🎬', 'Zeigarnik effect', 'Unfinished things stay on your mind — the "coming next" teaser leaves a small open loop.'],
  ['🍵', 'Temptation bundling', 'Allow a treat only while studying (Katy Milkman). Set yours in Settings.'],
  ['🌅', 'Fresh-start effect', 'New days, weeks and broken streaks are framed as fresh starts — a proven moment for renewed effort (Milkman).'],
  ['✍️', 'Commitment device', 'Your signed promise and your own-voice alarm make quitting feel like breaking your word.'],
  ['📣', 'Accountability', 'Sharing progress with a friend adds gentle social pressure.'],
  ['🎯', 'Flow & clear feedback', 'Instant right/wrong feedback with an explanation keeps challenge and skill balanced.'],
];
VIEWS.why = (el) => {
  el.innerHTML = topbar('Why this works', 'The science behind every feature') + TRICKS.map(([e, t, d]) => `<div class="glass"><div class="row"><span style="font-size:1.8rem">${e}</span><b class="grow">${t}</b></div><p class="small">${d}</p></div>`).join('');
  wireBack(el);
};

// ---------- SETTINGS (with natural voice) ----------
VIEWS.settings = (el) => {
  const vs = voices().slice().sort((a, b) => voiceScore(b) - voiceScore(a));
  el.innerHTML = topbar('Settings') + `
  <div class="glass"><h2>🔊 Voice</h2>
    <p class="small muted">Best: <b>Natural AI voice</b> (Gemini, free key). Each line is generated once and saved on the phone, so it works offline afterwards.</p>
    <label class="switch"><input type="checkbox" id="aion" ${S.settings.aiVoiceOn ? 'checked' : ''}><span></span> Natural AI voice ${S.settings.apiKey ? '' : '<span class="small muted">(add key below)</span>'}</label>
    <label>AI voice character</label><div class="chips">${AI_VOICES.map(([n, d]) => `<button class="chip voicechip ${n === S.settings.aiVoice ? 'sel' : ''}" data-av="${n}">${n} · ${d}</button>`).join('')}</div>
    <button class="btn small ghost" id="tai">▶ Test AI voice</button>
    <label>Phone voice (used when offline / no key)</label><select id="vname"><option value="">Auto (best available)</option>${vs.map(v => `<option ${v.name === S.settings.voiceName ? 'selected' : ''} value="${esc(v.name)}">${esc(v.name)} (${esc(v.lang)})</option>`).join('')}</select>
    <label>Speed</label><input id="rate" type="range" min="0.7" max="1.4" step="0.05" value="${S.settings.rate}">
    <button class="btn small ghost" id="tv">▶ Test phone voice</button>
    <details class="small"><summary>Make the phone voice less robotic</summary><p>Android: Settings → search "Text-to-speech" → Preferred engine: <b>Speech Services by Google</b> → ⚙️ → Install voice data → English (India) → pick a voice and download it. Then choose it above.</p></details>
    <label class="switch"><input type="checkbox" id="voice" ${S.settings.voice ? 'checked' : ''}><span></span> Coach speaks automatically</label>
    <label class="switch"><input type="checkbox" id="sound" ${S.settings.sound ? 'checked' : ''}><span></span> Sound effects</label>
    <label class="switch"><input type="checkbox" id="vib" ${S.settings.vibrate ? 'checked' : ''}><span></span> Vibration</label></div>
  <div class="glass"><h2>🤖 Free AI key (voice + coach)</h2><ol class="small"><li>Open <b>aistudio.google.com</b> → sign in with Google.</li><li><b>Get API key → Create API key</b> → copy.</li><li>Paste here. It stays only on this phone — never share it in chats.</li></ol>
    <input id="key" value="${esc(S.settings.apiKey)}" placeholder="AIza..." autocomplete="off"><label>Chat model</label><input id="model" value="${esc(S.settings.model)}"></div>
  <div class="glass"><h2>🎯 You & your goal</h2>
    <label>Name</label><input id="name" value="${esc(S.name)}">
    <label>Why (shown every day)</label><textarea id="why">${esc(S.why)}</textarea>
    <label>Target</label><input id="target" value="${esc(S.target)}">
    <label>Study time</label><input id="ptime" type="time" value="${esc(S.plan.time)}">
    <label>Study place</label><input id="pplace" value="${esc(S.plan.place)}">
    <label>Treat allowed ONLY while studying</label><input id="treat" value="${esc(S.treat)}">
    <label>If-then plan for lazy days</label><input id="ifthen" value="${esc(S.ifthen)}">
    <label>Daily goal</label><select id="goal">${[[30, 'Casual · 30 XP (~10 min)'], [50, 'Regular · 50 XP (~15–20 min)'], [80, 'Serious · 80 XP (~30 min)'], [120, 'Beast · 120 XP (~45 min)']].map(([v, t]) => `<option value="${v}" ${S.dailyGoal === v ? 'selected' : ''}>${t}</option>`).join('')}</select>
    <label class="switch"><input type="checkbox" id="unl" ${S.settings.unlockAll ? 'checked' : ''}><span></span> Unlock all lessons</label></div>
  <button class="btn shine" id="save">💾 Save</button>
  <div class="glass"><h2>💾 Backup</h2><p class="small muted">Progress lives only on this phone.</p><button class="btn small blue" id="exp">⬇ Export</button> <label class="btn small ghost" style="display:inline-block;width:auto">⬆ Import<input type="file" id="imp" accept=".json" class="hide"></label> <button class="btn small ghost" id="reset" style="color:#ff5c7a">Reset</button></div>`;
  wireBack(el);
  $$('[data-av]', el).forEach(b => b.onclick = () => { $$('[data-av]', el).forEach(x => x.classList.remove('sel')); b.classList.add('sel'); S.settings.aiVoice = b.dataset.av; save(); });
  const collect = () => Object.assign(S.settings, { aiVoiceOn: $('#aion', el).checked, voice: $('#voice', el).checked, voiceName: $('#vname', el).value, rate: +$('#rate', el).value, sound: $('#sound', el).checked, vibrate: $('#vib', el).checked, unlockAll: $('#unl', el).checked, apiKey: $('#key', el).value.trim(), model: $('#model', el).value.trim() || FALLBACK_MODELS[0] });
  $('#tai', el).onclick = async () => { collect(); save(); if (!S.settings.apiKey) return toast('Add your free key first 🔑'); toast('🎙️ Generating…'); try { await playBlob(await aiVoiceBlob(`Hey ${$('#name', el).value}! I'm your SQL coach. Let's get great at BigQuery and land that better job!`)); } catch (e) { toast(esc(e.message), 4000); } };
  $('#tv', el).onclick = () => { collect(); stopSpeaking(); speakDevice(`Hi ${$('#name', el).value}! This is your phone voice. Let's get great at BigQuery.`); };
  $('#save', el).onclick = () => {
    collect();
    S.name = $('#name', el).value.trim() || 'Friend'; S.why = $('#why', el).value.trim(); S.target = $('#target', el).value.trim();
    S.plan = { time: $('#ptime', el).value || '06:00', place: $('#pplace', el).value.trim() }; S.dailyGoal = +$('#goal', el).value;
    S.treat = $('#treat', el).value.trim(); S.ifthen = $('#ifthen', el).value.trim();
    save(); toast('✅ Saved'); back();
  };
  $('#exp', el).onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `sql-sprint-backup-${today()}.json`; a.click(); };
  $('#imp', el).onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); if (!d.v) throw 0; localStorage.setItem(KEY, t); load(); toast('✅ Restored'); home(); } catch (x) { toast('❌ Not a valid backup'); } }); };
  $('#reset', el).onclick = () => { if (confirm('Delete ALL progress?')) { localStorage.removeItem(KEY); load(); home(); } };
};

// ---------- ALARM: AI voice or own voice ----------
function wavToFloat(buf) { // parse 16-bit PCM WAV
  const v = new DataView(buf); let o = 12, rate = 24000, data = null;
  while (o + 8 <= v.byteLength) { const id = String.fromCharCode(v.getUint8(o), v.getUint8(o + 1), v.getUint8(o + 2), v.getUint8(o + 3)), sz = v.getUint32(o + 4, true); if (id === 'fmt ') rate = v.getUint32(o + 12, true); if (id === 'data') { data = [o + 8, Math.min(sz, v.byteLength - o - 8)]; break; } o += 8 + sz + (sz % 2); }
  if (!data) throw new Error('bad wav'); const n = Math.floor(data[1] / 2), f = new Float32Array(n);
  for (let i = 0; i < n; i++) f[i] = v.getInt16(data[0] + i * 2, true) / 32768; return { f, rate };
}
const _alarm = VIEWS.alarm;
VIEWS.alarm = (el) => {
  _alarm(el);
  const box = document.createElement('div'); box.className = 'glass';
  box.innerHTML = `<h2>✨ Or: studio-quality AI voice alarm</h2><p class="small muted">Uses the natural Gemini voice (hype style) to read your script — no robot sound. Needs your free key (Settings).</p><button class="btn shine" id="aialarm">🎧 Create AI-voice alarm</button><audio id="apl" controls class="hide" style="width:100%"></audio><button class="btn green hide" id="adl">⬇ Save alarm sound</button>`;
  const cards = $$('.card', el); const anchor = cards[2] || cards[cards.length - 1];
  anchor.parentNode.insertBefore(box, anchor);
  $('#aialarm', el).onclick = async () => {
    if (!S.settings.apiKey) return toast('Add your free Gemini key in Settings first 🔑');
    const btn = $('#aialarm', el); btn.disabled = true; btn.textContent = '🎙️ Generating…';
    try {
      const blob = await aiVoiceBlob($('#sc', el).value || defaultScript(), 'hype');
      const { f, rate } = wavToFloat(await blob.arrayBuffer());
      const url = URL.createObjectURL(encodeWAV(buildAlarm(f, rate), rate));
      const pl = $('#apl', el); pl.src = url; pl.classList.remove('hide');
      const dl = $('#adl', el); dl.classList.remove('hide'); dl.onclick = () => { const a = document.createElement('a'); a.href = url; a.download = 'SQL-Sprint-AI-alarm.wav'; a.click(); toast('Saved ✅ Set it in the Clock app'); };
    } catch (e) { toast(esc(e.message), 4000); }
    btn.disabled = false; btn.textContent = '🎧 Create again';
  };
};

// ---------- ONBOARDING: signed commitment ----------
const _onboard = VIEWS.onboard;
VIEWS.onboard = (el) => {
  _onboard(el);
  const go2 = $('#go', el);
  const sig = document.createElement('div');
  sig.innerHTML = `<label>✍️ Sign your promise with your finger</label><canvas id="sigpad" class="sigpad" width="600" height="180"></canvas><button class="btn small ghost" id="sigclr">Clear</button><p class="small muted">A signed commitment makes quitting feel like breaking your word.</p>`;
  go2.parentNode.insertBefore(sig, go2);
  const cv = $('#sigpad', el); let drawing = false, drew = false;
  if (cv && cv.getContext) {
    const ctx = cv.getContext('2d');
    const pos = e => { const r = cv.getBoundingClientRect(), t = e.touches ? e.touches[0] : e; return [(t.clientX - r.left) * cv.width / r.width, (t.clientY - r.top) * cv.height / r.height]; };
    const start = e => { drawing = true; drew = true; const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); e.preventDefault(); };
    const move = e => { if (!drawing) return; const [x, y] = pos(e); ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.strokeStyle = '#ffd36e'; ctx.lineTo(x, y); ctx.stroke(); e.preventDefault(); };
    const stop = () => { drawing = false; };
    if (cv.addEventListener) { ['mousedown', 'touchstart'].forEach(ev => cv.addEventListener(ev, start, { passive: false })); ['mousemove', 'touchmove'].forEach(ev => cv.addEventListener(ev, move, { passive: false })); ['mouseup', 'mouseleave', 'touchend'].forEach(ev => cv.addEventListener(ev, stop)); }
    $('#sigclr', el).onclick = () => { ctx.clearRect(0, 0, cv.width, cv.height); drew = false; };
  }
  const orig = go2.onclick;
  go2.onclick = () => { try { if (drew && cv.toDataURL) S.signature = cv.toDataURL('image/png'); } catch (e) { } orig(); };
};

// boot() is called from boot.js (loaded last)
