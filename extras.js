/* SQL Sprint extras: winding path map, study heatmap, Qubi mascot, swipe flashcards, haptics, level-up cinematic,
   share card, real BigQuery missions + portfolio export, calendar reminders, stakes pledge, weekly report, backup nudge.
   Loaded after app.js / features.js / engine.js / jobs.js and before boot.js. Everything lives in one IIFE;
   public helpers are exposed on window (X, EXTRAS, makeShareCard). */
(function () {
  'use strict';
  const W = (typeof window !== 'undefined') ? window : globalThis;
  const hasFn = (o, k) => !!o && typeof o[k] === 'function';

  // ---------- lazy state ----------
  const XDEF = () => ({
    missions: {}, missionsStart: null,
    pledge: { on: false, amount: 100, friend: '', start: null }, pledgeOwed: [], lastPledgeCheck: null, pledgeCheckedTo: null,
    lastReport: null, lastBackup: null, backupSnooze: null,
  });
  function X() {
    if (!S.extras || typeof S.extras !== 'object') S.extras = {};
    const d = XDEF();
    for (const k in d) if (S.extras[k] === undefined || S.extras[k] === null && d[k] !== null) S.extras[k] = d[k];
    if (!S.extras.pledge || typeof S.extras.pledge !== 'object') S.extras.pledge = d.pledge;
    return S.extras;
  }

  // ---------- small helpers ----------
  const fmtDay = (d) => new Date(d + 'T12:00:00').toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  const dow = (d) => new Date(d + 'T12:00:00').getDay();
  const mondayOf = (d) => addDays(d, -((dow(d) + 6) % 7));
  const appLink = () => { try { return (typeof location !== 'undefined' && location.href) ? String(location.href).split('#')[0] : ''; } catch (e) { return ''; } };
  function download(blob, name) {
    try {
      if (typeof URL === 'undefined' || !hasFn(URL, 'createObjectURL')) return false;
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
      if (document.body) document.body.appendChild(a);
      a.click(); a.remove(); return true;
    } catch (e) { return false; }
  }
  function copyText(t, msg) {
    try { if (typeof navigator !== 'undefined' && navigator.clipboard && hasFn(navigator.clipboard, 'writeText')) navigator.clipboard.writeText(t).then(() => msg && toast(msg)).catch(() => { }); } catch (e) { }
  }
  function nextSib(n) {
    if (!n) return null;
    if (n.nextElementSibling !== undefined) return n.nextElementSibling;
    const p = n.parentNode; if (!p) return null;
    const k = Array.from(p.children).filter(c => c.tag !== '#text');
    return k[k.indexOf(n) + 1] || null;
  }
  const vib = (p) => { try { if (S.settings.vibrate && typeof navigator !== 'undefined' && hasFn(navigator, 'vibrate')) navigator.vibrate(p); } catch (e) { } };
  const solvedGym = () => (typeof gymSolved === 'function') ? gymSolved() : 0;
  const jobReady = () => (typeof readiness === 'function') ? readiness() : 0;

  // ======================================================================
  // A5. Haptics on top of sounds
  // ======================================================================
  const HAPTIC = { great: [20, 40, 20], level: [30, 50, 30, 50, 80], bad: [80], wrong: [80], good: [15] };
  const _beep = beep;
  beep = function (kind) { const r = _beep.apply(this, arguments); if (HAPTIC[kind]) vib(HAPTIC[kind]); return r; };

  // per-day review counter (used by the weekly report)
  const _srsRate = srsRate;
  srsRate = function (id, q) { const r = _srsRate.apply(this, arguments); try { const d = today(); S.days[d] = S.days[d] || { xp: 0 }; S.days[d].reviews = (S.days[d].reviews || 0) + 1; } catch (e) { } return r; };

  // ======================================================================
  // A6. Level-up cinematic
  // ======================================================================
  function showLevelUp(info) {
    if (!document.body) return;
    const nxt = LEVELS[info.n] ? LEVELS[info.n][1] : null;
    const o = document.createElement('div'); o.className = 'splash levelup';
    o.innerHTML = `<div class="lu-rays"></div><div class="lu-badge"><span>${info.n}</span></div><div class="eyebrow" style="margin-top:18px">Level up!</div><h1 class="gtext lu-title">LEVEL ${info.n}</h1><p style="font-size:1.15rem">You are now a <b>${esc(info.title)}</b></p>${nxt ? `<p class="small muted">Next: ${esc(nxt)} · ${info.toNext} XP to go</p>` : ''}<button class="btn huge shine" style="max-width:420px">Keep going 🚀</button>`;
    document.body.appendChild(o);
    $('button', o).onclick = () => { beep('tap'); o.remove(); };
  }
  const _addXPx = addXP;
  addXP = function (n, why) {
    const before = levelInfo().n;
    const r = _addXPx.apply(this, arguments);
    const after = levelInfo();
    if (after.n > before) setTimeout(() => showLevelUp(after), 900);
    return r;
  };

  // ======================================================================
  // A3. Qubi mascot
  // ======================================================================
  function qubiState(h) {
    if (h === undefined) h = new Date().getHours();
    const dx = dayXP(), goal = S.dailyGoal, n = S.streak.count, name = esc(S.name);
    if (dx >= goal) return { mood: 'happy', line: n > 0 ? `Goal done! ${n}-day streak 🔥 You're becoming a data engineer, ${name}. Proud of you!` : `Goal done today, ${name}! That's how streaks are born. 🎉` };
    if (typeof missedYesterday === 'function' && missedYesterday()) return { mood: 'sad', line: `We missed yesterday… that's okay. But never miss twice, ${name}. One tiny lesson now?` };
    if (h >= 18) return { mood: 'worried', line: `It's evening and today's goal isn't done. ${n ? `Your ${n}-day streak is at risk!` : 'Today still counts!'} Just ${goal - dx} XP — one lesson.` };
    if (h < 12) return { mood: 'energetic', line: `Good morning, ${name}! Fresh brain, fresh day ⚡ Let's grab ${goal} XP before lunch!` };
    return { mood: 'calm', line: `Ready when you are, ${name}. Only ${goal - dx} XP to today's goal — about one lesson.` };
  }
  function qubiSVG(mood) {
    const eyes = {
      happy: '<path d="M40 55 Q47 45 54 55" stroke="#7ff2c4" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M66 55 Q73 45 80 55" stroke="#7ff2c4" stroke-width="5" fill="none" stroke-linecap="round"/>',
      energetic: '<circle cx="47" cy="52" r="8" fill="#7ff2c4"/><circle cx="73" cy="52" r="8" fill="#7ff2c4"/><circle cx="50" cy="49" r="2.6" fill="#fff"/><circle cx="76" cy="49" r="2.6" fill="#fff"/>',
      calm: '<circle cx="47" cy="52" r="6" fill="#7ff2c4"/><circle cx="73" cy="52" r="6" fill="#7ff2c4"/>',
      worried: '<path d="M39 44 L53 40" stroke="#ffd36e" stroke-width="3" stroke-linecap="round"/><path d="M81 44 L67 40" stroke="#ffd36e" stroke-width="3" stroke-linecap="round"/><circle cx="47" cy="53" r="5.5" fill="#ffd36e"/><circle cx="73" cy="53" r="5.5" fill="#ffd36e"/>',
      sad: '<path d="M39 46 L53 50" stroke="#5cc8ff" stroke-width="3" stroke-linecap="round"/><path d="M81 46 L67 50" stroke="#5cc8ff" stroke-width="3" stroke-linecap="round"/><circle cx="47" cy="56" r="4.5" fill="#5cc8ff"/><circle cx="73" cy="56" r="4.5" fill="#5cc8ff"/>',
    }[mood];
    const mouth = {
      happy: '<path d="M48 64 Q60 78 72 64 Z" fill="#ff4fd8"/>',
      energetic: '<ellipse cx="60" cy="68" rx="7" ry="5" fill="#ff4fd8"/>',
      calm: '<path d="M50 66 Q60 72 70 66" stroke="#7ff2c4" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
      worried: '<path d="M47 69 l5 -3 l5 3 l6 -3 l5 3 l5 -3" stroke="#ffd36e" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
      sad: '<path d="M50 71 Q60 63 70 71" stroke="#5cc8ff" stroke-width="3.5" fill="none" stroke-linecap="round"/>',
    }[mood];
    const extra = {
      happy: '<path class="q-spark" d="M104 20 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 Z" fill="#ffd36e"/><path class="q-spark s2" d="M12 34 l2 5 l5 2 l-5 2 l-2 5 l-2 -5 l-5 -2 l5 -2 Z" fill="#ff4fd8"/>',
      energetic: '<path class="q-spark" d="M106 22 l-6 12 h6 l-4 12" stroke="#ffd36e" stroke-width="3" fill="none" stroke-linecap="round"/>',
      calm: '',
      worried: '<path class="q-drop" d="M98 30 q5 8 0 12 q-5 -4 0 -12 Z" fill="#5cc8ff"/>',
      sad: '<path class="q-drop" d="M75 62 q4 7 0 10 q-4 -3 0 -10 Z" fill="#5cc8ff"/>',
    }[mood];
    return `<svg class="qubi-svg" viewBox="0 0 120 130" width="104" height="112" aria-label="Qubi the SQL robot"><defs><linearGradient id="qbg" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#7c5cff"/><stop offset=".55" stop-color="#ff4fd8"/><stop offset="1" stop-color="#ffb547"/></linearGradient></defs>
<line x1="60" y1="18" x2="60" y2="7" stroke="#cfc6ff" stroke-width="3"/><circle class="q-ant" cx="60" cy="6" r="5" fill="#ffd36e"/>
<rect x="34" y="96" width="52" height="26" rx="10" fill="#2a1d66" stroke="rgba(255,255,255,.2)"/><rect x="50" y="103" width="20" height="6" rx="3" fill="#7c5cff"/>
<rect x="18" y="18" width="84" height="76" rx="24" fill="url(#qbg)"/><rect x="27" y="31" width="66" height="50" rx="16" fill="#140d33"/>
<g class="q-eyes">${eyes}</g>${mouth}<circle cx="35" cy="70" r="4" fill="#ff4fd8" opacity=".45"/><circle cx="85" cy="70" r="4" fill="#ff4fd8" opacity=".45"/>${extra}</svg>`;
  }
  function qubiCard() {
    const st = qubiState();
    const d = document.createElement('div'); d.className = 'glass qubi-card mood-' + st.mood; d.id = 'qubi';
    d.innerHTML = `<button class="qubi" id="qubiBtn" aria-label="Tap Qubi to hear him">${qubiSVG(st.mood)}</button><div class="q-bubble grow"><div class="eyebrow">Qubi · ${st.mood}</div><div class="q-line">${st.line}</div><div class="small muted">tap me 🔊</div></div>`;
    $('#qubiBtn', d).onclick = () => { beep('tap'); speak(st.line.replace(/<[^>]+>/g, '').replace(/&#39;/g, "'").replace(/&amp;/g, '&'), true, st.mood === 'energetic' || st.mood === 'happy' ? 'hype' : st.mood === 'sad' ? 'calm' : 'coach'); };
    return d;
  }

  // ======================================================================
  // A1. Winding path map
  // ======================================================================
  const ROW = 104;
  VIEWS.path = (el) => {
    const nl = nextLesson();
    let k = 0;
    el.innerHTML = `<h1 class="gtext">🗺️ Your path</h1><p class="muted">${doneCount()} of ${LESSONS.length} lessons · ${MODULES.length} modules from zero to "I speak BigQuery". Beat each module's boss 🐉.</p>` +
      MODULES.map((m) => {
        const d = moduleProgress(m), ready = (typeof moduleDone === 'function' ? moduleDone(m.id) : d === m.lessons.length) || S.settings.unlockAll, score = S.bosses[m.id];
        const pts = [];
        const rows = m.lessons.map((l, i) => {
          const x = Math.round(Math.sin((k++) * 0.95) * 28); pts.push([50 + x, i * ROW + ROW / 2, !!S.lessons[l.id]]);
          const st = S.lessons[l.id], un = isUnlocked(l), isNext = l === nl;
          const cls = `pnode ${st ? 'done' : ''} ${isNext ? 'next' : ''} ${un ? '' : 'locked'}`;
          const face = st ? '✓' : isNext ? '★' : un ? (i + 1) : '🔒';
          return `<div class="pm-row" style="--x:${x}%"><button class="${cls}" data-l="${l.id}" aria-label="${esc(l.title)}">${isNext ? '<span class="pm-start">START</span>' : ''}${st && st.best >= 90 ? '<i class="pm-crown">👑</i>' : ''}<span class="pm-face">${face}</span></button><div class="pm-label">${esc(l.title)}${st ? ` · ${st.best}%` : ''}</div></div>`;
        }).join('');
        pts.push([50, m.lessons.length * ROW + ROW / 2, ready]);
        const H = (m.lessons.length + 1) * ROW;
        const segs = pts.slice(1).map((p, i) => { const a = pts[i]; return `<path class="${a[2] ? 'seg-done' : ''}" d="M${a[0]} ${a[1]} C${a[0]} ${a[1] + ROW / 2} ${p[0]} ${p[1] - ROW / 2} ${p[0]} ${p[1]}" vector-effect="non-scaling-stroke"/>`; }).join('');
        const won = score >= 80;
        return `<section class="module pmod" style="--c:${m.color}">
        <div class="pm-banner" style="background:linear-gradient(140deg,${m.color},${m.color}99 60%,#1d1145)"><div class="row"><span class="em">${m.emoji}</span><div class="grow"><div class="eyebrow" style="color:rgba(255,255,255,.75)">Module ${m.order}</div><b>${esc(m.title)}</b><div class="small">${esc(m.tagline || '')}</div></div><span class="pill">${d}/${m.lessons.length}</span></div><div class="bar thin"><i style="width:${d / m.lessons.length * 100}%"></i></div></div>
        <div class="pm-track" style="height:${H}px"><svg class="pm-line" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">${segs}</svg>${rows}
          <div class="pm-row" style="--x:0%"><button class="pnode boss ${ready ? '' : 'locked'} ${won ? 'won' : ''}" data-boss="${m.id}" aria-label="Boss battle"><span class="pm-face">${won ? '👑' : '🐉'}</span></button><div class="pm-label"><b>Boss battle</b>${score !== undefined ? ` · best ${score}%` : ready ? ' · win at 80%' : ' · 🔒'}</div></div>
        </div></section>`;
      }).join('') + `<p class="small muted center">Already know a topic? Open it and tap "Test out".</p>`;
    $$('[data-l]', el).forEach(b => b.onclick = () => {
      const l = LESSON[b.dataset.l];
      if (!isUnlocked(l)) { buzz(80); toast('🔒 Finish the previous lesson first (or turn on "Unlock all" in Settings)'); return; }
      beep('tap'); go('lesson', { id: l.id });
    });
    $$('[data-boss]', el).forEach(b => b.onclick = () => {
      const m = MODULES.find(x => x.id === b.dataset.boss); if (!m) return;
      const ready = (typeof moduleDone === 'function' ? moduleDone(m.id) : moduleProgress(m) === m.lessons.length) || S.settings.unlockAll;
      if (!ready) { buzz(80); toast('🔒 Finish every lesson in this module first'); return; }
      go('boss', { id: m.id });
    });
    const nx = $('.pnode.next', el);
    if (nx && hasFn(nx, 'scrollIntoView')) setTimeout(() => { try { nx.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { } }, 80);
  };

  // ======================================================================
  // A2. Study heatmap
  // ======================================================================
  function heatmapHTML(weeks = 20) {
    const t = today(), goal = S.dailyGoal;
    const start = addDays(t, -dow(t) - (weeks - 1) * 7);
    const cells = [], months = [];
    let lastM = -1, active = 0, goalDays = 0;
    for (let w = 0; w < weeks; w++) {
      const first = addDays(start, w * 7), mo = new Date(first + 'T12:00').getMonth();
      months.push(mo !== lastM ? new Date(first + 'T12:00').toLocaleDateString(undefined, { month: 'short' }) : '');
      lastM = mo;
      for (let r = 0; r < 7; r++) {
        const d = addDays(first, r);
        if (d > t) { cells.push('<i class="hm-x"></i>'); continue; }
        const xp = dayXP(d);
        const lv = xp <= 0 ? 0 : xp < goal / 2 ? 1 : xp < goal ? 2 : 3;
        if (xp > 0) active++; if (xp >= goal) goalDays++;
        cells.push(`<i class="l${lv}${d === t ? ' hm-today' : ''}" title="${d}: ${xp} XP"></i>`);
      }
    }
    const totalActive = Object.keys(S.days).filter(d => (S.days[d].xp || 0) > 0).length;
    return `<div class="glass heatmap" id="heatmap"><div class="row between"><b>📆 Study heatmap</b><span class="small muted">last ${weeks} weeks</span></div>
    <div class="hm-wrap"><div class="hm-days"><span></span><span>M</span><span></span><span>W</span><span></span><span>F</span><span></span></div><div class="grow"><div class="hm-months" style="grid-template-columns:repeat(${weeks},1fr)">${months.map(m => `<span>${m}</span>`).join('')}</div><div class="hm-grid" style="grid-template-columns:repeat(${weeks},1fr)">${cells.join('')}</div></div></div>
    <div class="row between small muted" style="margin-top:8px"><span>Less <i class="hm-key l0"></i><i class="hm-key l1"></i><i class="hm-key l2"></i><i class="hm-key l3"></i> More</span><span>${active} active · ${goalDays} goal days</span></div>
    <div class="grid3" style="margin-bottom:0"><div class="stat"><b>${totalActive}</b>total active days</div><div class="stat"><b>🔥${S.streak.best}</b>best streak</div><div class="stat"><b>${S.streak.count}</b>current</div></div></div>`;
  }

  // ======================================================================
  // A7. Share card (canvas → PNG → share / download)
  // ======================================================================
  function shareText() {
    return `📊 SQL Sprint — Day ${dayNumber()}\n🔥 ${S.streak.count}-day streak · Lv ${levelInfo().n} ${levelInfo().title}\n📚 ${doneCount()}/${LESSONS.length} BigQuery lessons · 🏋️ ${solvedGym()} interview problems · job-ready ${jobReady()}%\nKeep me accountable! 💪`;
  }
  const LINES = ['Small daily wins → big career jump.', 'One query a day keeps the old job away.', 'Consistency beats talent. Every. Single. Day.', 'Future Data Engineer in progress ⚙️', 'Showing up is the superpower.'];
  function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); c.closePath(); }
  function makeShareCard() {
    const text = shareText();
    let cv = null, c = null;
    try { cv = document.createElement('canvas'); c = hasFn(cv, 'getContext') ? cv.getContext('2d') : null; } catch (e) { c = null; }
    const ok = c && ['createLinearGradient', 'createRadialGradient', 'fillText', 'beginPath', 'quadraticCurveTo'].every(k => hasFn(c, k)) && hasFn(cv, 'toBlob');
    if (!ok) { if (typeof shareProgress === 'function') shareProgress(); return Promise.resolve(null); }
    const Wd = 1080, Ht = 1350; cv.width = Wd; cv.height = Ht;
    const F = (w, s) => `${w} ${s}px "Google Sans", Roboto, "Segoe UI", system-ui, sans-serif`;
    const bg = c.createLinearGradient(0, 0, 0, Ht); bg.addColorStop(0, '#160c3d'); bg.addColorStop(1, '#07051a'); c.fillStyle = bg; c.fillRect(0, 0, Wd, Ht);
    [[150, 160, 560, 'rgba(124,92,255,.55)'], [960, 1180, 620, 'rgba(255,79,216,.38)'], [900, 260, 380, 'rgba(255,181,71,.28)']].forEach(([x, y, r, col]) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, Wd, Ht); });
    const grad = c.createLinearGradient(80, 0, 1000, 0); grad.addColorStop(0, '#7c5cff'); grad.addColorStop(.55, '#ff4fd8'); grad.addColorStop(1, '#ffb547');
    c.textBaseline = 'alphabetic'; c.textAlign = 'left';
    c.fillStyle = 'rgba(255,255,255,.65)'; c.font = F(700, 34); c.fillText('SQL SPRINT · BIGQUERY JOURNEY', 80, 130);
    c.fillStyle = grad; c.font = F(900, 120); c.fillText('SQL Sprint', 76, 260);
    c.fillStyle = '#fff'; c.font = F(800, 62); c.fillText(String(S.name || 'Sujan'), 80, 350);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.font = F(600, 36); c.fillText(`Lv ${levelInfo().n} · ${levelInfo().title}`, 80, 405);
    c.fillStyle = grad; c.font = F(900, 210); c.fillText(`Day ${dayNumber()}`, 70, 620);
    const tiles = [[`🔥 ${S.streak.count}`, 'day streak'], [`⚡ ${S.xp}`, 'total XP'], [`📚 ${doneCount()}/${LESSONS.length}`, 'lessons done'], [`🏋️ ${solvedGym()}`, 'interview problems'], [`👑 ${Object.keys(S.bosses).filter(k => S.bosses[k] >= 80).length}`, 'bosses beaten'], [`🛰️ ${Object.values(X().missions).filter(m => m && m.done).length}`, 'BigQuery missions']];
    tiles.forEach(([v, lb], i) => {
      const x = 80 + (i % 2) * 470, y = 680 + Math.floor(i / 2) * 150;
      c.fillStyle = 'rgba(255,255,255,.08)'; rrect(c, x, y, 450, 130, 30); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#fff'; c.font = F(800, 52); c.fillText(v, x + 30, y + 70);
      c.fillStyle = 'rgba(255,255,255,.62)'; c.font = F(600, 28); c.fillText(lb, x + 30, y + 108);
    });
    const rd = jobReady();
    c.fillStyle = '#fff'; c.font = F(800, 38); c.fillText(`Job-ready: ${rd}%`, 80, 1160);
    c.fillStyle = 'rgba(255,255,255,.12)'; rrect(c, 80, 1180, 920, 26, 13); c.fill();
    c.fillStyle = grad; rrect(c, 80, 1180, Math.max(26, 920 * rd / 100), 26, 13); c.fill();
    c.fillStyle = 'rgba(255,255,255,.85)'; c.font = F(700, 36); c.fillText(LINES[hashStr(today()) % LINES.length], 80, 1270);
    c.fillStyle = 'rgba(255,255,255,.5)'; c.font = F(600, 28); c.fillText(new Date().toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) + ' · Data Engineer by July 2027', 80, 1315);
    return new Promise(res => {
      try {
        cv.toBlob(async (blob) => {
          if (!blob) { if (typeof shareProgress === 'function') shareProgress(); return res(null); }
          let shared = false;
          try {
            if (typeof File !== 'undefined' && typeof navigator !== 'undefined' && hasFn(navigator, 'share') && hasFn(navigator, 'canShare')) {
              const file = new File([blob], 'sql-sprint-progress.png', { type: 'image/png' });
              if (navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], text }); shared = true; }
            }
          } catch (e) { if (e && e.name === 'AbortError') shared = true; }
          if (!shared && download(blob, `sql-sprint-day-${dayNumber()}.png`)) toast('📸 Card saved — post it on WhatsApp status / LinkedIn!');
          res(blob);
        }, 'image/png');
      } catch (e) { res(null); }
    });
  }

  // ======================================================================
  // B8. Real BigQuery missions
  // ======================================================================
  const TL = 'bigquery-public-data.thelook_ecommerce';
  const COST = 'Select only the columns you need (BigQuery bills by columns read, not rows). The Preview tab on a table is free. Before Run, look at the top-right "This query will process X MB" and keep it small.';
  const MISSIONS = [
    { id: 'm01', week: 1, title: 'Meet the store: orders 101', dataset: `${TL}.orders`, story: 'You just joined theLook, an online fashion retailer. Your manager asks: "How many orders do we get, and how many end up Cancelled or Returned?" — the same question you answer at work for stores.',
      tasks: ['Open the orders table → Schema tab. Write down each column and its type.', 'Use the Preview tab (free!) to look at 20 rows. Which status values do you see?', 'Count orders per status, biggest first.', 'Count orders per month (created_at) for the last 12 months.', 'Save your status query as a view in your own dataset (e.g. sql_portfolio.v_order_status).'],
      concepts: ['SELECT / WHERE', 'COUNT(*)', 'GROUP BY / ORDER BY', 'DATE_TRUNC', 'CREATE VIEW'], hints: ['DATE_TRUNC(DATE(created_at), MONTH) turns a timestamp into its month.', 'Create a dataset first: Explorer → ⋮ next to your project → Create dataset → name it sql_portfolio.', 'CREATE OR REPLACE VIEW `your-project.sql_portfolio.v_order_status` AS SELECT …'],
      deliverable: 'A view + one sentence: "X% of orders are cancelled or returned."' },
    { id: 'm02', week: 2, title: 'Which categories make the money?', dataset: `${TL}.order_items + products`, story: 'Category managers want to know which product categories bring the most revenue AND the most profit — big sales with thin margins can be a trap.',
      tasks: ['Look at order_items (sale_price, product_id, status) and products (category, cost, retail_price) schemas.', 'JOIN order_items to products on product_id = products.id.', 'Revenue (SUM sale_price) and profit (SUM sale_price - cost) per category, excluding Cancelled/Returned items.', 'Add margin % = profit / revenue and rank categories by profit.', 'Save the result as a table sql_portfolio.category_profit.'],
      concepts: ['INNER JOIN', 'SUM / ROUND', 'SAFE_DIVIDE', 'NOT IN', 'CREATE TABLE AS SELECT'], hints: ['Use table aliases: FROM `…order_items` oi JOIN `…products` p ON …', 'SAFE_DIVIDE(a, b) returns NULL instead of crashing when b = 0.', 'Filter statuses with WHERE oi.status NOT IN (…).'],
      deliverable: 'Top 5 categories by profit + the category with the worst margin.' },
    { id: 'm03', week: 3, title: 'Dead stock hunt', dataset: `${TL}.inventory_items + distribution_centers`, story: 'Inventory that sits in the warehouse costs money. Find unsold stock, how old it is, and which distribution centre holds the most — a classic retail inventory question.',
      tasks: ['Explore inventory_items: what does a NULL sold_at mean?', 'Count unsold items and their total cost per product_category.', 'Bucket unsold items by age (0–90, 91–180, 181–365, 365+ days since created_at) with CASE WHEN.', 'JOIN distribution_centers (id = product_distribution_center_id) and find the centre with the most dead-stock cost.', 'Save the age-bucket summary as a view.'],
      concepts: ['IS NULL', 'CASE WHEN', 'TIMESTAMP_DIFF / DATE_DIFF', 'LEFT JOIN', 'CREATE VIEW'], hints: ['DATE_DIFF(CURRENT_DATE(), DATE(created_at), DAY) gives the age in days.', 'Put the CASE expression in SELECT and GROUP BY its alias (BigQuery allows GROUP BY alias).', 'Some created_at dates may be in the future in this synthetic data — filter them out.'],
      deliverable: 'A table of dead-stock cost by centre and age bucket + your recommendation (e.g. "clear 365+ day Jeans in Memphis").' },
    { id: 'm04', week: 4, title: 'Returns radar', dataset: `${TL}.order_items + products`, story: 'Returns eat profit. Which brands and departments have the highest return rate? This is exactly the analysis retail teams use to drop bad suppliers.',
      tasks: ['Count items, returned items (status = \'Returned\') and return rate per department.', 'Do the same per brand, only brands with at least 200 items sold.', 'Use COUNTIF to calculate it in a single pass.', 'Rank brands by return rate inside each department with RANK() OVER (PARTITION BY …).', 'Keep the top 3 worst brands per department with QUALIFY.'],
      concepts: ['COUNTIF', 'HAVING', 'RANK() OVER', 'PARTITION BY', 'QUALIFY'], hints: ['COUNTIF(oi.status = \'Returned\') counts only matching rows.', 'HAVING filters after GROUP BY; QUALIFY filters after window functions.', 'QUALIFY needs a window function (in SELECT or in the QUALIFY clause itself).'],
      deliverable: 'A "worst 3 brands per department" list with return rates.' },
    { id: 'm05', week: 5, title: 'Customer cohorts & retention', dataset: `${TL}.orders + users`, story: 'Do customers come back? Group customers by the month of their first order (cohort) and see how many order again in later months.',
      tasks: ['For each user find first_order_month with MIN(created_at) — in a CTE.', 'JOIN back to orders and compute months_since_first with DATE_DIFF(…, MONTH).', 'Count distinct active users per cohort × months_since_first.', 'Turn counts into retention % by dividing by month-0 size (use a window: FIRST_VALUE or MAX over the cohort).', 'Save as a view sql_portfolio.v_retention.'],
      concepts: ['WITH (CTE)', 'MIN … GROUP BY', 'DATE_DIFF', 'COUNT(DISTINCT)', 'window over cohort'], hints: ['Chain CTEs: WITH first AS (…), activity AS (…) SELECT … FROM activity.', 'Cohort size = users with months_since_first = 0.', 'Join users to slice retention by traffic_source as a bonus.'],
      deliverable: 'Retention table + insight like "only X% of customers order again within 3 months".' },
    { id: 'm06', week: 6, title: 'Website funnel', dataset: `${TL}.events`, story: 'Marketing asks where shoppers drop off: home → product → cart → purchase. Build the funnel from raw click events.',
      tasks: ['Explore events: list distinct event_type values and their counts.', 'Per session_id, flag whether it had product, cart and purchase events (COUNTIF > 0 or LOGICAL_OR).', 'Count sessions at each funnel step and the step-to-step conversion %.', 'Split the funnel by traffic_source and browser.', 'Save the funnel per traffic source as a table.'],
      concepts: ['COUNT DISTINCT', 'LOGICAL_OR / COUNTIF', 'CTE', 'conversion %', 'GROUP BY 2 columns'], hints: ['First CTE: one row per session with flags. Second step: aggregate the flags.', 'COUNTIF(has_cart) / COUNTIF(has_product) = product→cart conversion.', 'The events table is bigger — select only session_id, event_type, traffic_source, browser.'],
      deliverable: 'Funnel table + "the biggest drop is between X and Y".' },
    { id: 'm07', week: 7, title: 'Delivery speed SLA', dataset: `${TL}.order_items + products + distribution_centers`, story: 'Customers hate slow delivery. Measure shipping and delivery hours per distribution centre and find the slowest ones.',
      tasks: ['For delivered items, compute hours from created_at → shipped_at and shipped_at → delivered_at with TIMESTAMP_DIFF.', 'JOIN products → distribution_centers to get the centre name.', 'Per centre: average and median (APPROX_QUANTILES) delivery hours.', 'Add a % of items delivered within 72 hours (the SLA).', 'Rank centres by SLA % with a window function and save as a view.'],
      concepts: ['TIMESTAMP_DIFF', 'APPROX_QUANTILES', 'AVG / COUNTIF', '3-table JOIN', 'ROW_NUMBER'], hints: ['APPROX_QUANTILES(x, 2)[OFFSET(1)] is the median.', 'Filter WHERE delivered_at IS NOT NULL.', 'SLA % = COUNTIF(hours <= 72) / COUNT(*).'],
      deliverable: 'SLA ranking of distribution centres + one fix you would suggest.' },
    { id: 'm08', week: 8, title: 'RFM customer segments', dataset: `${TL}.order_items`, story: 'Marketing wants to treat VIP customers differently. Score customers on Recency, Frequency and Monetary value — a famous retail segmentation.',
      tasks: ['Per user_id: last order date, number of orders, total spend (completed items only).', 'Give each a 1–5 score with NTILE(5) OVER (ORDER BY …).', 'Combine into segments with CASE: Champions, Loyal, At risk, Lost.', 'Count users and revenue per segment.', 'Save the user-level RFM table to your dataset.'],
      concepts: ['NTILE', 'window ORDER BY', 'CTE chain', 'CASE segments', 'CREATE TABLE'], hints: ['Recency: lower days-since-last-order should get the HIGHER score — flip the ORDER BY.', 'Use status = \'Complete\' for real revenue.', 'Keep it readable: one CTE per step (base → scores → segments).'],
      deliverable: 'Segment table + "Champions are X% of users but Y% of revenue".' },
    { id: 'm09', week: 9, title: 'Bike station rebalancing', dataset: 'bigquery-public-data.austin_bikeshare.bikeshare_trips', story: 'Like stock moving between stores: bikes pile up at some stations and run out at others. Find stations that need trucks to rebalance them.',
      tasks: ['Explore the schema; check the date range of start_time.', 'Count departures per start_station_name and arrivals per end_station_name (two CTEs).', 'FULL OUTER JOIN them and compute net_flow = arrivals - departures.', 'Find the busiest hour per station using EXTRACT(HOUR …) and ROW_NUMBER().', 'Save the net-flow ranking as a view.'],
      concepts: ['EXTRACT', 'FULL OUTER JOIN', 'COALESCE', 'ROW_NUMBER', 'QUALIFY'], hints: ['COALESCE(d.station, a.station) merges names from both sides of a full join.', 'Filter to the last full year to keep it relevant.', 'QUALIFY ROW_NUMBER() OVER (PARTITION BY station ORDER BY trips DESC) = 1.'],
      deliverable: 'Top 5 "bike magnets" and top 5 "bike drains" + rebalancing advice.' },
    { id: 'm10', week: 10, title: 'Rush hour & rider types', dataset: 'bigquery-public-data.new_york_citibike.citibike_trips', story: 'New York Citi Bike: do subscribers (commuters) and one-time customers ride differently? Peak-hour demand planning is like store staffing.',
      tasks: ['Check the bytes estimate first — select only starttime, tripduration, usertype.', 'Trips and average duration (minutes) per usertype per hour of day.', 'Compute each hour\'s share of the day\'s trips with SUM() OVER (PARTITION BY usertype).', 'Running total of trips across the day with SUM() OVER (PARTITION BY usertype ORDER BY hour).', 'Save the hourly profile as a table.'],
      concepts: ['EXTRACT(HOUR)', 'window SUM', 'running total', 'percent of total', 'cost control'], hints: ['Some rows have NULL starttime — filter them out.', 'tripduration is in seconds → divide by 60.', 'Window over an aggregate: SUM(COUNT(*)) OVER (PARTITION BY usertype).'],
      deliverable: 'Chart-ready hourly table + "subscribers peak at X and Y o\'clock".' },
    { id: 'm11', week: 11, title: 'Name trends with LAG', dataset: 'bigquery-public-data.usa_names.usa_1910_current', story: 'Trend analysis is the same whether it is baby names or product sales: year-over-year growth, top item per period, fastest risers.',
      tasks: ['Total babies per name per year (sum over states).', 'Year-over-year change with LAG(…) OVER (PARTITION BY name ORDER BY year).', 'Top name per decade and gender using QUALIFY ROW_NUMBER().', 'Fastest-rising names in the latest year (min 1,000 babies).', 'Save the decade leaders as a view.'],
      concepts: ['LAG', 'PARTITION BY + ORDER BY', 'QUALIFY', 'integer division for decades', 'growth %'], hints: ['Decade: DIV(year, 10) * 10.', 'Growth % = SAFE_DIVIDE(cur - prev, prev).', 'Aggregate first (CTE), then apply the window functions.'],
      deliverable: 'Decade leaders table + the fastest riser and its growth %.' },
    { id: 'm12', week: 12, title: 'Capstone: Google Merch Store conversion', dataset: 'bigquery-public-data.google_analytics_sample.ga_sessions_*', story: 'Real Google Analytics data from the Google Merchandise Store. Nested records and arrays — this is the BigQuery skill interviewers love to test.',
      tasks: ['Query only July 2017 using _TABLE_SUFFIX BETWEEN \'20170701\' AND \'20170731\' and check bytes.', 'Sessions, transactions and conversion rate per device.deviceCategory.', 'Conversion and revenue-ready sessions per trafficSource.source (top 10).', 'UNNEST(hits) to find the most viewed page paths for converting sessions.', 'Combine into one CTE-based query and save it as sql_portfolio.v_ga_conversion (your capstone).'],
      concepts: ['wildcard tables', '_TABLE_SUFFIX', 'STRUCT fields (a.b)', 'UNNEST arrays', 'CTE capstone'], hints: ['totals.transactions is NULL when there was no purchase — use COUNTIF(totals.transactions > 0) or IFNULL.', 'FROM `…ga_sessions_*` AS s, UNNEST(s.hits) AS h — then h.page.pagePath.', 'Filter WHERE h.type = \'PAGE\' for page views.'],
      deliverable: 'Your capstone view + a 3-line summary: best device, best source, top page before purchase.' },
  ];
  const MBY = Object.fromEntries(MISSIONS.map(m => [m.id, m]));
  function missionsUnlocked() {
    const x = X();
    if (S.settings.unlockAll) return MISSIONS.length;
    if (!x.missionsStart) return 1;
    return Math.max(1, Math.min(MISSIONS.length, Math.floor(daysBetween(x.missionsStart, today()) / 7) + 1));
  }
  const missionOpen = (m) => MISSIONS.indexOf(m) < missionsUnlocked() || !!(X().missions[m.id] && X().missions[m.id].done);
  const missionOfWeek = () => MISSIONS.find(m => missionOpen(m) && !(X().missions[m.id] && X().missions[m.id].done)) || null;

  VIEWS.missions = (el) => {
    const x = X(); if (!x.missionsStart) { x.missionsStart = today(); save(); }
    const done = MISSIONS.filter(m => x.missions[m.id] && x.missions[m.id].done).length;
    el.innerHTML = topbar('BigQuery missions', 'Real data · real portfolio') + `
    <div class="hero2"><div class="eyebrow">Weekly · free BigQuery Sandbox</div><h1 class="gtext" style="margin:4px 0">🛰️ Real BigQuery missions</h1>
      <p class="small">Practise on <b>real public datasets</b> in Google's free BigQuery Sandbox. Each mission = one portfolio project recruiters can read.</p>
      <div class="bar"><i style="width:${done / MISSIONS.length * 100}%"></i></div><div class="small muted">${done}/${MISSIONS.length} done · a new mission unlocks every week</div></div>
    <div class="glass"><b>🚀 One-time setup (3 min)</b><ol class="small"><li>Open the BigQuery console with your <b>personal Google account</b>. No credit card needed — it's the <b>Sandbox</b>.</li><li>Create a project when asked (any name), then create a dataset called <code>sql_portfolio</code>.</li><li>Public data: in Explorer click <b>+ Add → Public datasets</b>, or just type the table name in your query.</li></ol>
      <p class="small muted">Sandbox limits: 1 TB of queries / month, 10 GB storage, tables expire after 60 days — so we save every final query in your portfolio here.</p>
      <a class="btn blue" href="https://console.cloud.google.com/bigquery" target="_blank" rel="noopener">Open BigQuery console ↗</a></div>
    ${MISSIONS.map(m => { const st = x.missions[m.id], open = missionOpen(m); return `<button class="gym-item mission-item ${open ? '' : 'locked'} ${st && st.done ? 'done' : ''}" data-m="${m.id}"><span class="m-week">W${m.week}</span><span class="grow"><b>${esc(m.title)}</b><br><span class="small muted">${esc(m.dataset)}</span></span><span>${st && st.done ? '✅' : open ? '›' : '🔒'}</span></button>`; }).join('')}
    <div class="glass promise"><b>📦 Your GitHub portfolio</b><p class="small">Export a ready-made <code>README.md</code> with every finished mission (SQL + insight) and your solved Interview Gym problems.</p>
      <button class="btn shine" id="xExport">📦 Export portfolio</button><div id="xPortHelp"></div></div>`;
    wireBack(el);
    $$('[data-m]', el).forEach(b => b.onclick = () => { const m = MBY[b.dataset.m]; if (!missionOpen(m)) { buzz(80); toast(`🔒 Unlocks in week ${m.week}. One mission a week keeps it fun (or turn on "Unlock all").`); return; } go('mission', { id: m.id }); });
    $('#xExport', el).onclick = () => { exportPortfolio(); $('#xPortHelp', el).innerHTML = portfolioHelp(); };
  };
  VIEWS.mission = (el, p) => {
    const m = MBY[p.id]; if (!m) return go('missions', {}, false);
    const x = X(), st = x.missions[m.id] = x.missions[m.id] || { done: false, tasks: [] };
    st.tasks = st.tasks || [];
    el.innerHTML = topbar(`Week ${m.week}: ${m.title}`, m.dataset) + `
    <div class="hero2"><div class="eyebrow">Mission ${m.week} of ${MISSIONS.length}${st.done ? ' · ✅ complete' : ''}</div><h2 class="gtext" style="margin:4px 0">${esc(m.title)}</h2><p>${esc(m.story)}</p><p class="small muted">Dataset: <code>${esc(m.dataset)}</code></p></div>
    <a class="btn blue" href="https://console.cloud.google.com/bigquery" target="_blank" rel="noopener">Open BigQuery console ↗</a>
    <div class="glass"><b>✅ Steps</b>${m.tasks.map((t, i) => `<label class="switch m-task"><input type="checkbox" data-t="${i}" ${st.tasks[i] ? 'checked' : ''}><span></span> ${esc(t)}</label>`).join('')}</div>
    <div class="glass"><b>🧠 Concepts</b><div class="chips">${m.concepts.map(c => `<span class="chip">${esc(c)}</span>`).join('')}</div>
      <details><summary>💡 Hints (no spoilers)</summary>${m.hints.map(h => `<p class="small">💡 ${esc(h)}</p>`).join('')}</details>
      <div class="feedback ok small">💸 Cost tip: ${esc(COST)}</div></div>
    <div class="glass promise"><b>📦 Portfolio deliverable</b><p class="small">${esc(m.deliverable)}</p>
      <label>Paste your final query</label><textarea class="mono" id="xmq" spellcheck="false" autocapitalize="off" placeholder="WITH ... SELECT ...">${esc(st.query || '')}</textarea>
      <label>Your one-line insight</label><input id="xmi" value="${esc(st.insight || '')}" placeholder="e.g. 9% of orders are returned; Jeans drive 18% of profit">
      <button class="btn shine" id="xmdone">${st.done ? '💾 Update my mission' : '✅ Mark complete (+50 XP)'}</button></div>`;
    wireBack(el);
    $$('[data-t]', el).forEach(c => c.onchange = c.onclick = () => { st.tasks[+c.dataset.t] = !!c.checked; save(); });
    const persist = () => { st.query = $('#xmq', el).value; st.insight = $('#xmi', el).value; save(); };
    $('#xmq', el).oninput = persist; $('#xmi', el).oninput = persist;
    $('#xmdone', el).onclick = () => {
      persist();
      if (!String(st.query || '').trim() || !String(st.insight || '').trim()) { toast('✍️ Paste your final query and write a one-line insight first'); return; }
      const first = !st.done;
      st.done = true; st.at = st.at || today(); st.tasks = m.tasks.map(() => true); save();
      if (first) { confetti(160); beep('great'); addXP(50, 'BigQuery mission complete'); speak(`Mission complete! That's a real portfolio project, ${S.name}.`, false, 'hype'); }
      else toast('💾 Saved');
      go('missions', {}, false);
    };
  };

  // ---------- B9. Portfolio export ----------
  function buildPortfolio() {
    const x = X();
    const done = MISSIONS.filter(m => x.missions[m.id] && x.missions[m.id].done);
    const gym = (typeof GYM !== 'undefined' ? GYM : []).filter(p => S.gym[p.id] && S.gym[p.id].best >= 2 && String(S.gym[p.id].draft || '').trim());
    const fence = (q) => String(q).replace(/```/g, '`\u200b``').trim();
    let out = `# SQL Portfolio — Sujan Antony\n\n> BigQuery (GoogleSQL) analysis on real public datasets — retail, inventory, web analytics and mobility.\n> Goal: ${S.target || 'Data / Analytics Engineer'}.\n\n`;
    out += `**Skills:** JOINs · aggregations · CTEs · window functions (RANK, LAG, NTILE, running totals) · QUALIFY · UNNEST / nested data · views & tables in BigQuery\n\n`;
    out += `**Progress:** ${done.length} BigQuery projects · ${gym.length} verified interview problems · ${doneCount()}/${LESSONS.length} lessons · ${S.streak.best}-day best streak\n\n---\n\n`;
    if (done.length) {
      out += `## 🛰️ BigQuery projects\n\n`;
      done.forEach((m, i) => {
        const st = x.missions[m.id];
        out += `### ${i + 1}. ${m.title}\n\n**Dataset:** \`${m.dataset}\`  \n**Question:** ${m.story}  \n**Concepts:** ${m.concepts.join(', ')}  \n**Completed:** ${st.at || ''}\n\n\`\`\`sql\n${fence(st.query)}\n\`\`\`\n\n**Insight:** ${String(st.insight || '').trim()}\n\n`;
      });
    } else out += `## 🛰️ BigQuery projects\n\n_First project coming soon._\n\n`;
    if (gym.length) {
      out += `## 🏋️ SQL interview problems (solved & verified)\n\n`;
      gym.forEach(p => { out += `### ${p.title} (${p.level})\n\n${String(p.prompt || '').replace(/\*\*/g, '**')}\n\n\`\`\`sql\n${fence(S.gym[p.id].draft)}\n\`\`\`\n\n`; });
    }
    out += `---\n\n_Built with SQL Sprint · run on the free BigQuery Sandbox · updated ${today()}_\n`;
    return out;
  }
  function exportPortfolio() {
    const md2 = buildPortfolio();
    if (typeof Blob !== 'undefined') download(new Blob([md2], { type: 'text/markdown' }), 'README.md');
    copyText(md2, '📋 README copied too!');
    toast('📦 README.md exported');
    return md2;
  }
  const portfolioHelp = () => `<div class="feedback ok small"><b>Put it on GitHub (5 min):</b><ol><li>On your phone open <b>github.com</b> in Chrome → ⋮ → tick <b>Desktop site</b>.</li><li><b>+ → New repository</b> → name it <code>bigquery-sql-portfolio</code> → Public → Create.</li><li><b>Add file → Upload files</b> → pick the downloaded <code>README.md</code> → Commit.</li><li>Add the repo link to your LinkedIn & CV. Update it after every mission.</li></ol></div>`;

  // ======================================================================
  // C11. Calendar reminders
  // ======================================================================
  const p2 = (n) => String(n).padStart(2, '0');
  function dtLocal(ds, hhmm, addMin = 0) {
    const [y, mo, d] = ds.split('-').map(Number), [h, mi] = String(hhmm || '06:00').split(':').map(Number);
    const t = new Date(y, mo - 1, d, h || 0, (mi || 0) + addMin);
    return `${t.getFullYear()}${p2(t.getMonth() + 1)}${p2(t.getDate())}T${p2(t.getHours())}${p2(t.getMinutes())}00`;
  }
  function reminderDetails() {
    const link = appLink();
    return `Open SQL Sprint and do today's session — even 2 minutes counts.${link ? `\nApp: ${link}` : ''}\nMy why: ${S.why || ''}\nPlan: ${S.plan.time}, ${S.plan.place}.`;
  }
  function gcalUrl(kind = 'daily') {
    if (kind === 'weekly') {
      let d = addDays(today(), 1); while (dow(d) !== 0) d = addDays(d, 1);
      return 'https://calendar.google.com/calendar/render?action=TEMPLATE' + `&text=${encodeURIComponent('📊 SQL Sprint weekly review')}` +
        `&details=${encodeURIComponent('Open SQL Sprint → Me → Weekly report. Check the grade, plan next week, do the BigQuery mission of the week.' + (appLink() ? `\nApp: ${appLink()}` : ''))}` +
        `&dates=${dtLocal(d, '18:00')}/${dtLocal(d, '18:00', 30)}&ctz=Asia/Kolkata&recur=RRULE:FREQ%3DWEEKLY%3BBYDAY%3DSU`;
    }
    const d = addDays(today(), 1);
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE' + `&text=${encodeURIComponent('🔥 SQL Sprint — BigQuery practice')}` +
      `&details=${encodeURIComponent(reminderDetails())}&location=${encodeURIComponent(S.plan.place || '')}` +
      `&dates=${dtLocal(d, S.plan.time)}/${dtLocal(d, S.plan.time, 20)}&ctz=Asia/Kolkata&recur=RRULE:FREQ%3DDAILY`;
  }
  const icsEsc = (s) => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  function icsFold(line) {
    const out = []; let cur = '', bytes = 0, lim = 75;
    for (const ch of line) {
      const cp = ch.codePointAt(0), b = cp < 0x80 ? 1 : cp < 0x800 ? 2 : cp < 0x10000 ? 3 : 4;
      if (bytes + b > lim) { out.push(cur); cur = ' '; bytes = 1; lim = 75; }
      cur += ch; bytes += b;
    }
    out.push(cur); return out.join('\r\n');
  }
  function icsText() {
    const d = addDays(today(), 1), now = new Date();
    const stamp = `${now.getUTCFullYear()}${p2(now.getUTCMonth() + 1)}${p2(now.getUTCDate())}T${p2(now.getUTCHours())}${p2(now.getUTCMinutes())}${p2(now.getUTCSeconds())}Z`;
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SQL Sprint//Daily reminder//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'BEGIN:VTIMEZONE', 'TZID:Asia/Kolkata', 'BEGIN:STANDARD', 'DTSTART:19700101T000000', 'TZOFFSETFROM:+0530', 'TZOFFSETTO:+0530', 'TZNAME:IST', 'END:STANDARD', 'END:VTIMEZONE',
      'BEGIN:VEVENT', `UID:sqlsprint-daily-${now.getTime()}@sqlsprint.app`, `DTSTAMP:${stamp}`,
      `DTSTART;TZID=Asia/Kolkata:${dtLocal(d, S.plan.time)}`, `DTEND;TZID=Asia/Kolkata:${dtLocal(d, S.plan.time, 20)}`, 'RRULE:FREQ=DAILY',
      `SUMMARY:${icsEsc('🔥 SQL Sprint — BigQuery practice')}`, `DESCRIPTION:${icsEsc(reminderDetails())}`, `LOCATION:${icsEsc(S.plan.place || '')}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${icsEsc('Time for SQL Sprint! Just 2 minutes to start.')}`, 'TRIGGER:PT0S', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR'];
    return lines.map(icsFold).join('\r\n') + '\r\n';
  }
  VIEWS.reminders = (el) => {
    el.innerHTML = topbar('Daily reminders', 'Never forget your session') + `
    <div class="hero2"><div class="eyebrow">Habit autopilot</div><h2 class="gtext" style="margin:4px 0">🔔 Make your phone remind you</h2><p class="small">A calendar event at <b>${esc(S.plan.time)}</b> every day (20 min) — your plan: ${esc(S.plan.place)}. Change the time in Settings first if needed.</p></div>
    <div class="glass"><b>📅 Google Calendar (best on Android)</b><p class="small muted">Opens Google Calendar with a daily repeating event, starting tomorrow (India time).</p>
      <a class="btn" id="xGcal" href="${esc(gcalUrl())}" target="_blank" rel="noopener">➕ Add daily reminder to Google Calendar</a>
      <a class="btn ghost" id="xGcalW" href="${esc(gcalUrl('weekly'))}" target="_blank" rel="noopener">📊 Add Sunday 6 PM weekly review</a></div>
    <div class="glass"><b>📥 Other calendars (Samsung, Outlook…)</b><p class="small muted">Download an .ics file and open it — it repeats daily with an alert at the start time.</p><button class="btn blue" id="xIcs">⬇ Download .ics file</button></div>
    <div class="glass"><b>💡 Make it impossible to ignore</b><ul class="small"><li>In the event, set the notification to <b>"At time of event"</b> (not 10 min before).</li><li>Pair it with a <b>6 AM alarm</b> in the Clock app — use your own alarm sound from ⏰ Wake-up alarm.</li><li>Put the app icon on your home screen dock where social media used to be.</li><li>When the reminder rings: open the app and do just <b>2 minutes</b>. Starting is the hard part.</li></ul>
      <button class="btn small ghost" id="xToAlarm">⏰ Make my wake-up alarm</button></div>
    <div class="glass promise"><b>💸 Want real stakes?</b><p class="small">Promise a friend money every time you miss your daily goal. Loss aversion is powerful.</p><button class="btn small" id="xToPledge">💸 Set up a stakes pledge</button></div>`;
    wireBack(el);
    $('#xIcs', el).onclick = () => { if (typeof Blob !== 'undefined') download(new Blob([icsText()], { type: 'text/calendar' }), 'sql-sprint-daily.ics'); toast('📥 Open the downloaded file to add it to your calendar'); };
    $('#xToAlarm', el).onclick = () => go('alarm');
    $('#xToPledge', el).onclick = () => go('pledge');
  };

  // ======================================================================
  // C12. Stakes pledge
  // ======================================================================
  function pledgeCheck(force) {
    const x = X(), p = x.pledge, t = today();
    if (!p.on || !p.start) return 0;
    if (!force && x.lastPledgeCheck === t) return 0;
    x.lastPledgeCheck = t;
    const y = addDays(t, -1);
    let d = x.pledgeCheckedTo ? addDays(x.pledgeCheckedTo, 1) : p.start;
    if (d < p.start) d = p.start;
    let added = 0;
    while (d <= y && added < 7) {
      if (dayXP(d) < S.dailyGoal && !x.pledgeOwed.some(o => o.d === d)) { x.pledgeOwed.push({ d, amount: +p.amount || 0, friend: p.friend || 'my friend', paid: false }); added++; }
      x.pledgeCheckedTo = d; d = addDays(d, 1);
    }
    if (d <= y) x.pledgeCheckedTo = y; // more than 7 misses → cap and skip the rest
    x.pledgeOwed = x.pledgeOwed.slice(-60);
    save(); return added;
  }
  VIEWS.pledge = (el) => {
    const x = X(), p = x.pledge;
    const owed = x.pledgeOwed.filter(o => !o.paid), paid = x.pledgeOwed.filter(o => o.paid);
    el.innerHTML = topbar('Stakes pledge', 'Put a little money on it') + `
    <div class="hero2"><div class="eyebrow">Commitment device</div><h2 class="gtext" style="margin:4px 0">💸 If I miss, I pay.</h2><p class="small">People with real stakes stick to goals far more often. Pick a friend who will <b>actually</b> collect.</p></div>
    <div class="glass"><label style="margin-top:0">Friend's name</label><input id="xpf" value="${esc(p.friend)}" placeholder="e.g. Rahul">
      <label>Amount per missed day (₹)</label><input id="xpa" type="number" min="10" step="10" value="${esc(p.amount)}">
      <label class="switch"><input type="checkbox" id="xpon" ${p.on ? 'checked' : ''}><span></span> Pledge is ON</label>
      <div class="feedback ok small" id="xprule">📜 "If I miss my daily goal (${S.dailyGoal} XP), I pay <b>${esc(p.friend || 'my friend')}</b> ₹${esc(p.amount)}."</div>
      <button class="btn" id="xpsave">🤝 Save my pledge</button>
      <button class="btn small ghost" id="xpmsg">📣 Tell my friend</button></div>
    <div class="glass"><b>Owed</b> <span class="small muted">${owed.length ? `₹${owed.reduce((a, o) => a + o.amount, 0)} unpaid` : 'nothing — keep it that way 😎'}</span>
      ${owed.map(o => `<div class="row between pl-row"><span class="small">${fmtDay(o.d)} · ₹${o.amount} → ${esc(o.friend)}</span><button class="btn small green" data-paid="${o.d}">Mark paid ✅</button></div>`).join('')}
      ${paid.length ? `<p class="small muted">Paid so far: ${paid.length} × (₹${paid.reduce((a, o) => a + o.amount, 0)} total)</p>` : ''}</div>`;
    wireBack(el);
    $('#xpsave', el).onclick = () => {
      const wasOn = p.on;
      p.friend = $('#xpf', el).value.trim(); p.amount = Math.max(0, +$('#xpa', el).value || 0); p.on = !!$('#xpon', el).checked;
      if (p.on && (!wasOn || !p.start)) { p.start = today(); x.pledgeCheckedTo = addDays(today(), -1); }
      save(); toast(p.on ? '🤝 Pledge active from today. Don\'t miss!' : 'Pledge paused'); go('pledge', {}, false);
    };
    $('#xpmsg', el).onclick = () => {
      const t = `Hey ${p.friend || ''}! I'm learning SQL daily for a Data Engineer job. If I miss my daily goal in SQL Sprint, I'll pay you ₹${p.amount} — please collect! 😅`;
      if (typeof navigator !== 'undefined' && hasFn(navigator, 'share')) navigator.share({ text: t }).catch(() => { }); else copyText(t, '📋 Message copied — send it on WhatsApp');
    };
    $$('[data-paid]', el).forEach(b => b.onclick = () => { markPaid(b.dataset.paid); go('pledge', {}, false); });
  };
  function markPaid(d) { const o = X().pledgeOwed.find(z => z.d === d); if (o) { o.paid = true; o.paidAt = today(); save(); toast('✅ Paid. Lesson learned — don\'t miss again!'); } }

  // ======================================================================
  // C13. Weekly report card
  // ======================================================================
  function weekStats(mon) {
    const days = Array.from({ length: 7 }, (_, i) => addDays(mon, i)), end = days[6], t = today();
    const elapsed = Math.max(1, Math.min(7, daysBetween(mon, t) + 1));
    const inR = (d) => d && d >= mon && d <= end;
    const xp = days.reduce((a, d) => a + dayXP(d), 0);
    const active = days.filter(d => dayXP(d) > 0).length, goalDays = days.filter(d => dayXP(d) >= S.dailyGoal).length;
    const lessons = Object.values(S.lessons).filter(l => l && inR(l.at)).length;
    const gym = Object.values(S.gym).filter(g => g && g.best >= 2 && inR(g.at)).length;
    const reviews = days.reduce((a, d) => a + ((S.days[d] && S.days[d].reviews) || 0), 0);
    const missions = Object.values(X().missions).filter(m => m && m.done && inR(m.at)).length;
    const score = (goalDays + 0.5 * (active - goalDays)) / elapsed;
    const grade = score >= 0.95 ? 'A+' : score >= 0.85 ? 'A' : score >= 0.7 ? 'B' : score >= 0.5 ? 'C' : 'D';
    return { mon, end, elapsed, xp, active, goalDays, lessons, gym, reviews, missions, score, grade };
  }
  const weekKey = (d = today()) => mondayOf(d);
  const GRADE_LINE = { 'A+': 'Perfect week! You are officially a habit machine. 🏆', A: 'Excellent week — data engineers are built exactly like this.', B: 'Solid week. Turn one or two "almost" days into goal days next week.', C: 'Okay week. Set your calendar reminder and protect your study time.', D: 'Tough week — that\'s fine. A fresh week starts now. Just 2 minutes tomorrow.' };
  VIEWS.report = (el, p) => {
    X().lastReport = weekKey(); save();
    const which = p.week === 'last' ? 'last' : 'this';
    const thisMon = mondayOf(today()), mon = which === 'last' ? addDays(thisMon, -7) : thisMon;
    const a = weekStats(mon), b = weekStats(addDays(mon, -7));
    const arrow = (x, y) => x > y ? `<span class="up">▲ ${x - y}</span>` : x < y ? `<span class="down">▼ ${y - x}</span>` : '<span class="muted">=</span>';
    const mood = a.grade === 'A+' || a.grade === 'A' ? 'happy' : a.grade === 'B' ? 'energetic' : a.grade === 'C' ? 'worried' : 'sad';
    el.innerHTML = topbar('Weekly report card', `${fmtDay(a.mon)} – ${fmtDay(a.end)}`) + `
    <div class="seg"><button data-w="this" class="${which === 'this' ? 'on' : ''}">This week</button><button data-w="last" class="${which === 'last' ? 'on' : ''}">Last week</button></div>
    <div class="hero2 center"><div class="eyebrow">Your grade</div><div class="grade g-${a.grade.replace('+', 'p')}" id="xGrade">${a.grade}</div><p class="small muted">${a.goalDays} goal days · ${a.active} active days of ${a.elapsed}${a.elapsed < 7 ? ' so far' : ''}</p></div>
    <div class="grid3"><div class="stat"><b>${a.xp}</b>XP ${arrow(a.xp, b.xp)}</div><div class="stat"><b>${a.active}</b>active days ${arrow(a.active, b.active)}</div><div class="stat"><b>${a.goalDays}</b>goal days ${arrow(a.goalDays, b.goalDays)}</div>
      <div class="stat"><b>${a.lessons}</b>lessons ${arrow(a.lessons, b.lessons)}</div><div class="stat"><b>${a.gym}</b>gym solved ${arrow(a.gym, b.gym)}</div><div class="stat"><b>${a.reviews}</b>reviews ${arrow(a.reviews, b.reviews)}</div></div>
    ${a.missions ? `<div class="feedback ok small">🛰️ ${a.missions} BigQuery mission${a.missions > 1 ? 's' : ''} completed this week!</div>` : ''}
    <div class="glass qubi-card mood-${mood}"><div class="qubi">${qubiSVG(mood)}</div><div class="q-bubble grow"><div class="eyebrow">Qubi says</div><div class="q-line">${GRADE_LINE[a.grade]}</div><div class="small muted">vs previous week: ${b.xp} XP · grade ${b.grade}</div></div></div>
    <button class="btn shine" id="xRepShare">📸 Share my progress card</button>
    <button class="btn ghost" id="xRepMis">🛰️ Mission of the week</button>`;
    wireBack(el);
    $$('[data-w]', el).forEach(bt => bt.onclick = () => go('report', { week: bt.dataset.w }, false));
    $('#xRepShare', el).onclick = () => makeShareCard();
    $('#xRepMis', el).onclick = () => go('missions');
  };

  // ======================================================================
  // C14. Backup
  // ======================================================================
  function backupNow() {
    if (typeof Blob !== 'undefined') download(new Blob([JSON.stringify(S)], { type: 'application/json' }), `sql-sprint-backup-${today()}.json`);
    X().lastBackup = today(); save();
    toast('🛟 Backup saved — keep it in Google Drive');
  }
  const needsBackup = () => S.xp > 0 && (!X().lastBackup || daysBetween(X().lastBackup, today()) > 7);

  // ======================================================================
  // Wraps: home, me, settings
  // ======================================================================
  const _home = VIEWS.home;
  VIEWS.home = (el, p) => {
    _home(el, p);
    const x = X();
    try { pledgeCheck(); } catch (e) { }
    const first = $('.hero2', el) || el.children[0];
    const ins = (node, ref) => { if (ref && ref.parentNode) ref.parentNode.insertBefore(node, ref); else el.appendChild(node); };
    ins(qubiCard(), first);
    // alerts go right after the hero
    const after = first ? first : null;
    const alerts = document.createElement('div'); alerts.id = 'xAlerts';
    const owed = x.pledgeOwed.filter(o => !o.paid).slice(-3);
    const y = addDays(today(), -1);
    let h = owed.map(o => `<div class="alert pledge-alert"><b>💸 You missed ${o.d === y ? 'yesterday' : fmtDay(o.d)} — you owe ${esc(o.friend)} ₹${o.amount}.</b> Pay it & send the screenshot. A promise is a promise.<div><button class="btn small green" data-paid="${o.d}">Mark paid ✅</button></div></div>`).join('');
    if (needsBackup()) h += `<div class="alert backup-alert" id="xBackup"><b>🛟 Back up your progress</b> — clearing Chrome data would erase it.<div><button class="btn small blue" id="xBackupBtn">⬇ Back up now</button></div></div>`;
    const d0 = dow(today());
    if ((d0 === 0 || d0 === 1) && x.lastReport !== weekKey() && S.xp > 0) h += `<div class="glass promise report-card" id="xRepCard"><div class="row between"><b>📊 Your weekly report card is ready</b><button class="link" id="xRepX">dismiss</button></div><p class="small muted">${d0 === 1 ? 'How did last week go? See your grade.' : 'Sunday check-in: see this week\'s grade and plan the next.'}</p><button class="btn small" id="xRepGo">See my report →</button></div>`;
    alerts.innerHTML = h;
    if (h) { if (after && after.parentNode) ins(alerts, nextSib(after)); else el.appendChild(alerts); }
    $$('[data-paid]', alerts).forEach(b => b.onclick = () => { markPaid(b.dataset.paid); b.parentNode.parentNode.remove(); });
    if ($('#xBackupBtn', alerts)) $('#xBackupBtn', alerts).onclick = () => { backupNow(); const c = $('#xBackup', alerts); if (c) c.remove(); };
    if ($('#xRepGo', alerts)) $('#xRepGo', alerts).onclick = () => go('report', { week: d0 === 1 ? 'last' : 'this' });
    if ($('#xRepX', alerts)) $('#xRepX', alerts).onclick = () => { x.lastReport = weekKey(); save(); const c = $('#xRepCard', alerts); if (c) c.remove(); };
    // mission of the week tile
    const mw = missionOfWeek();
    const tile = document.createElement('button'); tile.className = 'tile mission-tile'; tile.id = 'xMission';
    tile.innerHTML = `<span class="tile-ic">🛰️</span><b>Real BigQuery mission of the week</b><span class="small muted">${mw ? `Week ${mw.week}: ${esc(mw.title)}` : 'All unlocked missions done — export your portfolio 📦'}</span>`;
    tile.onclick = () => { stack = [{ view: 'home', params: {} }]; go('missions'); };
    const grid = $('.grid2', el);
    if (grid && grid.parentNode) ins(tile, nextSib(grid)); else el.appendChild(tile);
  };

  const _me = VIEWS.me;
  VIEWS.me = (el, p) => {
    _me(el, p);
    const top = $('.hero2', el);
    const box = document.createElement('div');
    box.innerHTML = heatmapHTML() + `<div class="glass me-extras"><button class="btn shine" id="xShare">📸 Share my progress card</button>
      <div class="grid2"><button class="tile" id="xToMis"><span class="tile-ic">🛰️</span><b>BigQuery missions & portfolio</b></button><button class="tile" id="xToRep"><span class="tile-ic">📊</span><b>Weekly report card</b></button><button class="tile" id="xToRem"><span class="tile-ic">🔔</span><b>Daily reminders</b></button><button class="tile" id="xToPl"><span class="tile-ic">💸</span><b>Stakes pledge</b></button></div></div>`;
    const kids = Array.from(box.children).filter(c => c.tag !== '#text');
    const ref = top && top.parentNode ? nextSib(top) : el.children[0];
    kids.forEach(k => { if (ref && ref.parentNode) ref.parentNode.insertBefore(k, ref); else el.appendChild(k); });
    $('#xShare', el).onclick = () => makeShareCard();
    $('#xToMis', el).onclick = () => go('missions');
    $('#xToRep', el).onclick = () => go('report');
    $('#xToRem', el).onclick = () => go('reminders');
    $('#xToPl', el).onclick = () => go('pledge');
  };

  const _settings = VIEWS.settings;
  VIEWS.settings = (el, p) => {
    _settings(el, p);
    const exp = $('#exp', el);
    if (exp) { const o = exp.onclick; exp.onclick = (e) => { if (o) o.call(exp, e); X().lastBackup = today(); save(); }; }
    const c = document.createElement('div'); c.className = 'glass';
    c.innerHTML = `<h2>🔔 Reminders & stakes</h2><p class="small muted">Add a repeating calendar event at ${esc(S.plan.time)} and (optionally) a money pledge.</p><button class="btn small" id="xSetRem">🔔 Daily reminders</button> <button class="btn small ghost" id="xSetPl">💸 Stakes pledge</button>`;
    el.appendChild(c);
    $('#xSetRem', el).onclick = () => go('reminders');
    $('#xSetPl', el).onclick = () => go('pledge');
  };

  // ======================================================================
  // A4. Swipe flashcards (document-level, never blocks tap-to-flip)
  // ======================================================================
  if (typeof document !== 'undefined' && hasFn(document, 'addEventListener')) {
    let card = null, sx = 0, sy = 0;
    const pickQ = (vals) => { for (const v of vals) { const b = document.querySelector(`[data-q="${v}"]`); if (b) return b; } return null; };
    document.addEventListener('touchstart', (e) => {
      const t = e.target, c = t && hasFn(t, 'closest') ? t.closest('#fc') : null;
      const pt = e.touches && e.touches[0];
      if (!c || !pt || !document.querySelector('[data-q]')) { card = null; return; }
      card = c; sx = pt.clientX; sy = pt.clientY; c.style.transition = 'none';
    }, { passive: true });
    document.addEventListener('touchmove', (e) => {
      if (!card) return; const pt = e.touches && e.touches[0]; if (!pt) return;
      const dx = pt.clientX - sx, dy = pt.clientY - sy;
      card.style.transform = `translate(${dx}px,${Math.min(0, dy)}px) rotate(${dx / 18}deg)`;
    }, { passive: true });
    document.addEventListener('touchend', (e) => {
      if (!card) return; const c = card; card = null;
      const pt = e.changedTouches && e.changedTouches[0];
      c.style.transition = ''; c.style.transform = '';
      if (!pt) return;
      const dx = pt.clientX - sx, dy = pt.clientY - sy;
      let dir = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy)) dir = dx > 0 ? 'r' : 'l';
      else if (dy < -70 && Math.abs(dy) > Math.abs(dx)) dir = 'u';
      if (!dir) return;
      // app.js rating buttons: 1 Forgot · 3 Hard · 4 Good · 5 Easy
      const b = dir === 'r' ? pickQ(['4', '3']) : dir === 'l' ? pickQ(['1']) : pickQ(['5', '4']);
      if (!b) return;
      c.classList.add('fly-' + dir); vib(dir === 'l' ? [40] : [15]);
      setTimeout(() => b.click(), 230);
    });
  }

  // ---------- public API ----------
  const API = { X, qubiState, qubiSVG, heatmapHTML, makeShareCard, showLevelUp, MISSIONS, missionsUnlocked, buildPortfolio, exportPortfolio, gcalUrl, icsText, pledgeCheck, markPaid, weekStats, weekKey, backupNow, needsBackup };
  W.EXTRAS = API; W.X = X; W.makeShareCard = makeShareCard;
})();
