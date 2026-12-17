/* SQL Sprint — BigQuery learning coach (offline PWA). All data stays on this phone (localStorage). */
'use strict';

// ---------- tiny helpers ----------
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const md = (s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`([^`]+?)`/g, '<code>$1</code>').replace(/\n/g, '<br>');
const pad = (n) => String(n).padStart(2, '0');
const dstr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => dstr(new Date());
const addDays = (ds, n) => { const d = new Date(ds + 'T12:00:00'); d.setDate(d.getDate() + n); return dstr(d); };
const daysBetween = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 86400000);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const norm = (s) => String(s ?? '').toLowerCase().replace(/[;`]/g, '').replace(/\s+/g, ' ').trim();
const hashStr = (s) => { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return Math.abs(h); };

const KW = new Set(('SELECT FROM WHERE GROUP BY ORDER HAVING LIMIT JOIN LEFT RIGHT FULL OUTER INNER CROSS ON USING AS AND OR NOT IN IS NULL BETWEEN LIKE CASE WHEN THEN ELSE END WITH UNION ALL DISTINCT INTERSECT EXCEPT OVER PARTITION ROWS RANGE UNBOUNDED PRECEDING FOLLOWING CURRENT ROW QUALIFY CREATE TABLE VIEW REPLACE INSERT INTO VALUES UPDATE SET DELETE MERGE MATCHED DECLARE IF BEGIN EXISTS ASC DESC TRUE FALSE UNNEST STRUCT ARRAY CLUSTER OPTIONS TEMP TEMPORARY FUNCTION RETURNS RETURN LOOP WHILE DO CALL PROCEDURE MATERIALIZED DROP LOAD DATA OFFSET ORDINAL WINDOW INTERVAL NULLS FIRST LAST LATERAL TARGET SOURCE EXECUTE IMMEDIATE ELSEIF LEAVE BREAK CONTINUE FOR SCHEMA MODEL OVERWRITE EXTERNAL FILES').split(' '));
function hl(code) {
  const re = /(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*")|(`[^`]*`)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
  let out = '', last = 0, m;
  while ((m = re.exec(code))) {
    out += esc(code.slice(last, m.index)); last = re.lastIndex;
    const t = esc(m[0]);
    if (m[1]) out += `<span class="c">${t}</span>`;
    else if (m[2]) out += `<span class="s">${t}</span>`;
    else if (m[3]) out += t;
    else if (m[4]) out += `<span class="n">${t}</span>`;
    else if (KW.has(m[0].toUpperCase())) out += `<span class="k">${t}</span>`;
    else if (code[re.lastIndex] === '(') out += `<span class="f">${t}</span>`;
    else out += t;
  }
  return out + esc(code.slice(last));
}
const codeBlock = (c) => `<pre class="code"><code>${hl(c)}</code></pre>`;
const tableHTML = (cols, rows, name) => `<div class="tablewrap">${name ? `<div class="small muted">Table: <code>${esc(name)}</code></div>` : ''}<table class="res"><tr>${cols.map(c => `<th>${esc(c)}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(v => `<td>${v === null ? '<i class="muted">NULL</i>' : esc(v)}</td>`).join('')}</tr>`).join('')}</table></div>`;

// ---------- content index ----------
const MODULES = (((typeof window !== 'undefined') && window.CURRICULUM) || []).slice().sort((a, b) => a.order - b.order);
const LESSONS = [];
MODULES.forEach(m => m.lessons.forEach(l => { l.module = m; LESSONS.push(l); }));
const LESSON = Object.fromEntries(LESSONS.map(l => [l.id, l]));

// ---------- state ----------
const KEY = 'sqlsprint.v1';
const DEFAULT = () => ({
  v: 1, onboarded: false, name: 'Sujan', startDate: today(),
  why: 'I want to become a Data Engineer, earn far more, and make my family proud. Every query I learn today is money my future self earns.',
  target: 'Data / Analytics Engineer role by July 2027',
  plan: { time: '06:00', place: 'at my desk with tea' }, dailyGoal: 50,
  xp: 0, days: {}, streak: { count: 0, last: null, freezes: 1, best: 0 },
  lessons: {}, srs: {}, badges: {}, chests: {}, qotd: {}, lastOpen: null, lastLesson: null,
  stats: { answered: 0, correct: 0, reviews: 0, focusMins: 0, missions: 0 },
  coach: [], alarmScript: '', signature: '', journal: [], gym: {}, bosses: {}, treat: 'my favourite tea or music', ifthen: 'If I feel lazy, then I will open the app and do just 2 minutes.', sessions: 0,
  settings: { voice: true, sound: true, vibrate: true, voiceName: '', rate: 1, apiKey: '', model: 'gemini-3.8-flash', unlockAll: false, aiVoiceOn: true, aiVoice: 'Puck' }
});
let S;
function load() {
  try { S = Object.assign(DEFAULT(), JSON.parse(localStorage.getItem(KEY) || '{}')); S.settings = Object.assign(DEFAULT().settings, S.settings); S.stats = Object.assign(DEFAULT().stats, S.stats); S.streak = Object.assign(DEFAULT().streak, S.streak); }
  catch (e) { S = DEFAULT(); }
}
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('⚠️ Could not save progress'); } }

// ---------- feedback: sound, vibration, voice, confetti, toast ----------
let AC;
function beep(kind) {
  if (!S.settings.sound) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const notes = { good: [660, 880], great: [523, 659, 784, 1047], bad: [300, 200], tap: [500], level: [523, 659, 784, 1047, 1319] }[kind] || [440];
    notes.forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + i * 0.09;
      o.type = kind === 'bad' ? 'sawtooth' : 'triangle'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.25, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o.connect(g).connect(AC.destination); o.start(t); o.stop(t + 0.2);
    });
  } catch (e) { }
}
const buzz = (p) => { if (S.settings.vibrate && navigator.vibrate) navigator.vibrate(p); };
// ===== VOICE ENGINE =====
// 1) Natural AI voice: Gemini TTS (free tier, needs the user's key), cached forever in IndexedDB so each line is generated once.
// 2) Fallback: the best on-device voice, spoken sentence by sentence (sounds far less robotic than one long utterance).
const AI_VOICES = [['Puck', 'Upbeat'], ['Fenrir', 'Excitable'], ['Sadachbia', 'Lively'], ['Zephyr', 'Bright'], ['Kore', 'Firm'], ['Charon', 'Informative'], ['Achird', 'Friendly'], ['Sulafat', 'Warm'], ['Aoede', 'Breezy'], ['Leda', 'Youthful'], ['Orus', 'Firm, deep'], ['Algieba', 'Smooth']];
const VOICE_STYLES = {
  coach: 'energetic, warm motivational coach; confident and upbeat, like a friendly personal trainer; natural pauses',
  calm: 'calm, clear and friendly teacher; relaxed pace; easy to follow',
  hype: 'very high energy hype-man waking someone up; punchy, loud, exciting, playful',
};
const TTS_MODELS = ['gemini-3.8-flash-tts', 'gemini-3.8-flash-lite-tts'];
let curAudio = null, ttsQueue = Promise.resolve();
function voices() { return (typeof speechSynthesis !== 'undefined') ? speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)) : []; }
function voiceScore(v) { // higher = more natural
  let s = 0; const n = v.name.toLowerCase();
  if (/natural|neural|enhanced|premium|wavenet|studio/.test(n)) s += 50;
  if (/google/.test(n)) s += 20; if (/network|online/.test(n)) s += 10;
  if (/en-in/i.test(v.lang)) s += 8; else if (/en-gb/i.test(v.lang)) s += 6; else if (/en-us/i.test(v.lang)) s += 5;
  if (!v.localService) s += 5; if (/espeak|robot|compact/.test(n)) s -= 40;
  return s;
}
function bestDeviceVoice() { const vs = voices(); return vs.find(x => x.name === S.settings.voiceName) || vs.slice().sort((a, b) => voiceScore(b) - voiceScore(a))[0]; }
let curDone = null, speakGen = 0;
function stopSpeaking() { speakGen++; if (curAudio) { try { curAudio.pause(); } catch (e) { } curAudio = null; } if (curDone) { const d = curDone; curDone = null; d(); } if (typeof speechSynthesis !== 'undefined') speechSynthesis.cancel(); }
function speakDevice(text) {
  if (typeof speechSynthesis === 'undefined') return;
  const v = bestDeviceVoice();
  const parts = String(text).replace(/\s+/g, ' ').match(/[^.!?]+[.!?]*/g) || [text];
  parts.forEach(p => { const u = new SpeechSynthesisUtterance(p.trim()); if (v) { u.voice = v; u.lang = v.lang; } u.rate = S.settings.rate || 1; u.pitch = 1; speechSynthesis.speak(u); });
}
// --- IndexedDB cache ---
function idb() { return new Promise((res, rej) => { if (typeof indexedDB === 'undefined') return rej(new Error('no idb')); const r = indexedDB.open('sqlsprint-audio', 1); r.onupgradeneeded = () => r.result.createObjectStore('tts'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function cacheGet(k) { try { const db = await idb(); return await new Promise(r => { const q = db.transaction('tts').objectStore('tts').get(k); q.onsuccess = () => r(q.result || null); q.onerror = () => r(null); }); } catch (e) { return null; } }
async function cachePut(k, v) { try { const db = await idb(); db.transaction('tts', 'readwrite').objectStore('tts').put(v, k); } catch (e) { } }
function b64ToBytes(b64) { const bin = atob(b64), a = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i); return a; }
function pcmToWav(bytes, rate) { const s = new Int16Array(bytes.buffer, bytes.byteOffset, Math.floor(bytes.length / 2)); const f = new Float32Array(s.length); for (let i = 0; i < s.length; i++) f[i] = s[i] / 32768; return encodeWAV(f, rate); }
const NET_MSG = "Can't reach Google's AI server (network blocked). Office/company laptops and VPNs usually block it — try on your phone or a personal device on home Wi-Fi / mobile data.";
async function gfetch(url, opt) { try { return await fetch(url, opt); } catch (e) { throw new Error(NET_MSG); } }
async function geminiTTS(text, style) {
  const key = S.settings.apiKey; if (!key) throw new Error('no key');
  const voice = S.settings.aiVoice || 'Puck';
  const bodies = [
    { contents: [{ role: 'user', parts: [{ text, speechMetadata: { style } }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { voice } } } },
    { contents: [{ role: 'user', parts: [{ text: `Say in a ${style} way: ${text}` }] }], generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: voice } } } } },
  ];
  let lastErr;
  for (const model of TTS_MODELS) for (const body of bodies) {
    const res = await gfetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (res.status === 429) throw new Error('Free voice limit reached for now — using phone voice.');
    if (!res.ok) { lastErr = new Error((data.error && data.error.message) || 'TTS ' + res.status); continue; }
    const part = (((((data.candidates || [])[0] || {}).content || {}).parts) || []).find(p => p.inlineData);
    if (!part) { lastErr = new Error('No audio returned'); continue; }
    const mime = part.inlineData.mimeType || '', bytes = b64ToBytes(part.inlineData.data);
    if (/wav/i.test(mime) || String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF') return new Blob([bytes], { type: 'audio/wav' });
    const rate = +((mime.match(/rate=(\d+)/) || [])[1] || 24000);
    return pcmToWav(bytes, rate);
  }
  throw lastErr || new Error('TTS failed');
}
async function aiVoiceBlob(text, styleKey = 'coach') {
  const style = VOICE_STYLES[styleKey] || styleKey; const k = `${S.settings.aiVoice}|${style}|${text}`;
  let blob = await cacheGet(k);
  if (!blob) { blob = await geminiTTS(text, style); cachePut(k, blob); }
  return blob;
}
function playBlob(blob) {
  return new Promise((res, rej) => {
    if (curAudio) { try { curAudio.pause(); } catch (e) { } }
    const a = new Audio(URL.createObjectURL(blob)); curAudio = a;
    const done = () => { if (curDone === done) curDone = null; res(); }; curDone = done;
    a.onended = done; a.onerror = done;
    // if the browser blocks autoplay, reject so speak() falls back to the phone voice
    const p = a.play(); if (p && p.catch) p.catch(err => { if (curDone === done) curDone = null; if (err && err.name === 'NotAllowedError') rej(err); else res(); });
  });
}
function speak(text, force, styleKey = 'coach') {
  if (!S.settings.voice && !force) return;
  stopSpeaking();
  if (S.settings.apiKey && S.settings.aiVoiceOn) {
    const gen = speakGen;
    ttsQueue = ttsQueue.then(() => gen !== speakGen ? null : aiVoiceBlob(text, styleKey).then(b => gen === speakGen ? playBlob(b) : null))
      .catch(e => { if (gen !== speakGen) return; if (/limit/.test(e.message)) toast('🔈 ' + esc(e.message)); speakDevice(text); });
    return;
  }
  speakDevice(text);
}
function toast(msg, ms = 2200) {
  const t = document.createElement('div'); t.className = 'toast'; t.innerHTML = msg; document.body.appendChild(t);
  setTimeout(() => t.remove(), ms);
}
function confetti(n = 140) {
  const cv = $('#confetti'), ctx = cv.getContext('2d');
  cv.width = innerWidth; cv.height = innerHeight;
  const cols = ['#ff3d8b', '#ff9f1c', '#ffd60a', '#2ee59d', '#3ab7ff', '#9b5cff'];
  const ps = Array.from({ length: n }, () => ({ x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * .5, vx: (Math.random() - .5) * 4, vy: 2 + Math.random() * 4, s: 5 + Math.random() * 7, c: pick(cols), r: Math.random() * 6, vr: (Math.random() - .5) * .3 }));
  let f = 0;
  (function tick() {
    ctx.clearRect(0, 0, cv.width, cv.height);
    ps.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .05; p.r += p.vr; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); });
    if (++f < 180) requestAnimationFrame(tick); else ctx.clearRect(0, 0, cv.width, cv.height);
  })();
}

// ---------- gamification ----------
const LEVELS = [[0, 'Query Rookie'], [100, 'SELECT Scout'], [250, 'WHERE Wanderer'], [500, 'JOIN Journeyman'], [800, 'GROUP BY Guru'], [1200, 'CTE Crafter'], [1700, 'Window Wizard'], [2300, 'UNNEST Ninja'], [3000, 'Partition Pro'], [4000, 'MERGE Master'], [5200, 'Pipeline Builder'], [6600, 'BigQuery Boss'], [8200, 'Data Engineer Mode'], [10000, 'Legend of the Warehouse']];
function levelInfo(xp = S.xp) {
  let i = 0; while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++;
  const cur = LEVELS[i][0], nxt = LEVELS[i + 1] ? LEVELS[i + 1][0] : cur + 2000;
  return { n: i + 1, title: LEVELS[i][1], pct: Math.min(100, (xp - cur) / (nxt - cur) * 100), toNext: nxt - xp };
}
const dayXP = (d = today()) => (S.days[d] && S.days[d].xp) || 0;
function addXP(n, why) {
  const before = levelInfo().n, beforeDay = dayXP();
  S.xp += n; const d = today(); S.days[d] = S.days[d] || { xp: 0 }; S.days[d].xp += n;
  if (beforeDay < S.dailyGoal && dayXP() >= S.dailyGoal) goalReached();
  const after = levelInfo();
  if (after.n > before) setTimeout(() => { beep('level'); confetti(220); toast(`🆙 LEVEL ${after.n}! You are now a <b>${after.title}</b>`, 3500); speak(`Level up! You are now a ${after.title}. Keep going, ${S.name}!`); }, 400);
  checkBadges(); save();
  if (why) toast(`+${n} XP · ${why}`, 1300);
}
function goalReached() {
  const d = today();
  if (S.streak.last && S.streak.last !== d && S.streak.last !== addDays(d, -1)) { const m = checkStreakOnOpen(); if (m) setTimeout(() => toast(m, 4000), 3400); }
  if (S.streak.last !== d) {
    S.streak.count = (S.streak.last === addDays(d, -1)) ? S.streak.count + 1 : 1;
    S.streak.last = d; S.streak.best = Math.max(S.streak.best, S.streak.count);
    if (S.streak.count % 7 === 0 && S.streak.freezes < 2) { S.streak.freezes++; setTimeout(() => toast('🧊 You earned a Streak Freeze!'), 2600); }
  }
  setTimeout(() => { beep('great'); confetti(); buzz([60, 40, 60]); toast(`🔥 Daily goal done! Streak: <b>${S.streak.count} day${S.streak.count > 1 ? 's' : ''}</b>`, 3000); speak(pick([`Daily goal smashed. ${S.streak.count} day streak. Your future self says thank you.`, `Yes! That is ${S.streak.count} days in a row. This is how data engineers are made.`, `Goal complete. You showed up today, and that is what wins.`])); }, 300);
  save();
}
function checkStreakOnOpen() {
  const d = today(), last = S.streak.last;
  if (!last || last === d || last === addDays(d, -1)) return null;
  const missed = daysBetween(last, d) - 1;
  if (missed <= S.streak.freezes && S.streak.count > 0) { S.streak.freezes -= missed; S.streak.last = addDays(d, -1); save(); return `🧊 ${missed} Streak Freeze${missed > 1 ? 's' : ''} saved your ${S.streak.count}-day streak! Don't need another one — study today.`; }
  const lost = S.streak.count; S.streak.count = 0; save();
  return lost ? `💔 Your ${lost}-day streak reset. That's okay — science says a "fresh start" is the best moment to rebuild. Day 1 again, starting now.` : null;
}
const BADGES = [
  ['first', '🌱', 'First lesson', s => Object.keys(s.lessons).length >= 1],
  ['five', '🖐️', '5 lessons', s => Object.keys(s.lessons).length >= 5],
  ['twenty', '🏗️', '20 lessons', s => Object.keys(s.lessons).length >= 20],
  ['all', '👑', 'All lessons', s => Object.keys(s.lessons).length >= LESSONS.length],
  ['s3', '🔥', '3-day streak', s => s.streak.best >= 3],
  ['s7', '⚡', '7-day streak', s => s.streak.best >= 7],
  ['s30', '🌋', '30-day streak', s => s.streak.best >= 30],
  ['r100', '🧠', '100 reviews', s => s.stats.reviews >= 100],
  ['r500', '🐘', '500 reviews', s => s.stats.reviews >= 500],
  ['m1', '🧪', 'First mission', s => s.stats.missions >= 1],
  ['m10', '🚀', '10 missions', s => s.stats.missions >= 10],
  ['f5', '⏱️', '5 hrs focus', s => s.stats.focusMins >= 300],
  ['early', '🌅', 'Studied before 7am', s => !!s.badges.early],
  ['win', '🪟', 'Finished Windows', s => moduleDone('m08')],
  ['nest', '🪆', 'Finished Nested Data', s => moduleDone('m09')],
];
function moduleDone(id) { const m = MODULES.find(x => x.id === id); return !!m && m.lessons.every(l => S.lessons[l.id]); }
function checkBadges() {
  if (new Date().getHours() < 7 && dayXP() > 0) S.badges.early = S.badges.early || today();
  BADGES.forEach(([id, e, name, fn]) => { if (!S.badges['b_' + id] && fn(S)) { S.badges['b_' + id] = today(); setTimeout(() => { toast(`${e} Badge unlocked: <b>${name}</b>`, 3000); beep('great'); }, 1600); } });
}

// ---------- spaced repetition (SM-2 style) ----------
function srsAdd(id) { if (!S.srs[id]) S.srs[id] = { ef: 2.5, int: 0, reps: 0, due: Date.now(), lapses: 0 }; }
function srsRate(id, q) { // q: 1 again, 3 hard, 4 good, 5 easy
  const it = S.srs[id]; if (!it) return;
  if (q < 3) { it.reps = 0; it.int = 0; it.lapses++; it.due = Date.now() + 10 * 60 * 1000; }
  else {
    it.reps++;
    it.int = it.reps === 1 ? 1 : it.reps === 2 ? (q === 5 ? 4 : 3) : Math.round(it.int * it.ef * (q === 3 ? 0.8 : q === 5 ? 1.3 : 1));
    it.ef = Math.max(1.3, it.ef + 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
    const d = new Date(); d.setHours(4, 0, 0, 0); d.setDate(d.getDate() + it.int); it.due = d.getTime();
  }
  S.stats.reviews++; save();
}
const dueItems = () => Object.keys(S.srs).filter(id => S.srs[id].due <= Date.now() && resolveItem(id)).sort((a, b) => S.srs[a].due - S.srs[b].due);
function resolveItem(id) {
  const [t, lid, idx] = id.split(':'); const l = LESSON[lid]; if (!l) return null;
  if (t === 'c') return l.cards[+idx] ? { type: 'card', card: l.cards[+idx], lesson: l } : null;
  if (t === 'q') return l.quiz[+idx] ? { type: 'q', q: l.quiz[+idx], lesson: l } : null;
  return null;
}

// ---------- unlock / progress ----------
function isUnlocked(l) { if (S.settings.unlockAll) return true; const i = LESSONS.indexOf(l); return i === 0 || !!S.lessons[LESSONS[i - 1].id] || !!S.lessons[l.id]; }
const nextLesson = () => LESSONS.find(l => !S.lessons[l.id] && isUnlocked(l)) || LESSONS.find(l => !S.lessons[l.id]);
const doneCount = () => LESSONS.filter(l => S.lessons[l.id]).length;
const dayNumber = () => daysBetween(S.startDate, today()) + 1;
function weakest() { const done = LESSONS.filter(l => S.lessons[l.id]); if (!done.length) return null; return done.slice().sort((a, b) => (S.lessons[a.id].best ?? 100) - (S.lessons[b.id].best ?? 100))[0]; }

// ---------- psychology lines ----------
const NUDGES = [
  'You don\'t need motivation to start. Start, and motivation shows up. Just open one card.',
  'Identity beats goals: you are a person who studies BigQuery every morning.',
  'Two minutes. That\'s the deal. If you want to stop after two minutes, you can.',
  'Recall beats re-reading. Struggling to remember IS the learning.',
  'Every interview SQL round you will face is built from these exact lessons.',
  'Don\'t break the chain. One small session keeps the streak alive.',
  'Future-you on a bigger salary is built by today-you doing 15 minutes.',
  'Spaced review is why you\'ll still remember this in a year. Trust the review queue.',
  'Small daily wins compound. 1% better every day is 37× better in a year.',
  'Lazy is fine. The app does the planning — you only press the big button.',
  'Mistakes now are free. Mistakes in the interview are expensive. Make them here.',
  'Explain it like you\'re teaching a friend. If you can explain it, you own it.',
];
const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'; };
function briefing() {
  const nl = nextLesson(), due = dueItems().length, h = new Date().getHours();
  let t = `${greet()}, ${S.name}! This is day ${dayNumber()} of your BigQuery journey. `;
  t += S.streak.count ? `You're on a ${S.streak.count} day streak. Don't let it die today. ` : `Today we start a brand new streak. `;
  if (h < 9) t += `Wake up, sit up, and let's go. `;
  if (due) t += `First, ${Math.min(due, 8)} quick review cards to lock in what you learned. `;
  if (nl) t += `Then today's lesson: ${nl.title}. About ${nl.minutes} minutes. `;
  t += `Remember why: ${S.why} `;
  t += pick(['Let\'s get great at SQL and land that better job.', 'Two minutes to start. That\'s all I ask.', 'You are becoming a data engineer, one query at a time.', 'Let\'s go!']);
  return t;
}

// ---------- router (supports Android back button) ----------
let stack = [];
let session = null; // {phase, after}
function go(view, params = {}, push = true) {
  if (view !== 'home') stopSpeaking();
  if (push) { stack.push({ view, params }); history.pushState({ d: stack.length }, ''); }
  render(view, params);
}
function back() { if (stack.length > 1) history.back(); else go('home', {}, false); }
if (typeof addEventListener !== 'undefined') addEventListener('popstate', () => { if (stack.length > 1) stack.pop(); const top = stack[stack.length - 1] || { view: 'home', params: {} }; render(top.view, top.params); });
function replace(view, params = {}) { stack[stack.length - 1] = { view, params }; render(view, params); }
function home() { stack = [{ view: 'home', params: {} }]; history.replaceState({ d: 1 }, ''); render('home', {}); }

const ICON = {
  home: '<path d="M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  path: '<path d="M4 19c4 0 4-6 8-6s4-6 8-6"/><circle cx="4" cy="19" r="2"/><circle cx="20" cy="7" r="2"/>',
  gym: '<path d="M6 7v10M18 7v10M3 9v6M21 9v6M6 12h12"/>',
  review: '<path d="M9 3a4 4 0 0 0-4 4 4 4 0 0 0-2 7 4 4 0 0 0 6 5V3zM15 3a4 4 0 0 1 4 4 4 4 0 0 1 2 7 4 4 0 0 1-6 5V3z"/>',
  coach: '<rect x="4" y="7" width="16" height="12" rx="4"/><path d="M12 3v4M9 13h.01M15 13h.01"/>',
  me: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
};
const svgIc = k => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICON[k]}</svg>`;
const TABS = [['home', 'Today'], ['path', 'Path'], ['gym', 'Gym'], ['review', 'Review'], ['coach', 'Coach'], ['me', 'Me']];
function renderTabs(active) {
  const due = dueItems().length;
  $('#tabs').innerHTML = TABS.map(([v, lb]) => `<button data-v="${v}" class="${v === active ? 'on' : ''}"><span class="ic">${svgIc(v)}</span>${lb}${v === 'review' && due ? `<span class="badge">${due}</span>` : ''}</button>`).join('');
  $$('#tabs button').forEach(b => b.onclick = () => { beep('tap'); session = null; if (b.dataset.v === 'home') home(); else { stack = [{ view: 'home', params: {} }]; go(b.dataset.v); } });
}
const VIEWS = {};
function render(view, params) {
  const app = $('#app'); app.innerHTML = '';
  const tabbed = ['home', 'path', 'gym', 'review', 'coach', 'me'].includes(view);
  app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter');
  $('#tabs').classList.toggle('hide', !tabbed);
  if (tabbed) renderTabs(view);
  (VIEWS[view] || VIEWS.home)(app, params || {});
  scrollTo(0, 0);
}
const topbar = (title, sub) => `<div class="topbar"><button class="back" data-back>←</button><div class="grow"><b>${esc(title)}</b>${sub ? `<div class="small muted">${esc(sub)}</div>` : ''}</div></div>`;
function wireBack(el) { $$('[data-back]', el).forEach(b => b.onclick = back); }

// ---------- HOME ----------
VIEWS.home = (el) => {
  const lv = levelInfo(), nl = nextLesson(), due = dueItems().length, dx = dayXP(), goal = S.dailyGoal;
  const pct = Math.min(100, dx / goal * 100), wk = weakest(), done = doneCount();
  const late = new Date().getHours() >= 19 && dx < goal;
  const week = Array.from({ length: 7 }, (_, i) => addDays(today(), i - 6));
  el.innerHTML = `
  <div class="hero">
    <div class="row between"><span class="pill dark">📅 Day ${dayNumber()}</span><span class="pill dark">🔥 ${S.streak.count} · 🧊 ${S.streak.freezes}</span></div>
    <h1 style="margin-top:12px">${greet()}, ${esc(S.name)}!</h1>
    <div class="row" style="align-items:flex-end;gap:14px">
      <svg class="ring" viewBox="0 0 120 120" style="width:110px;height:110px;margin:0"><circle cx="60" cy="60" r="50" stroke="rgba(26,11,46,.2)" stroke-width="14" fill="none"/><circle cx="60" cy="60" r="50" stroke="#1a0b2e" stroke-width="14" fill="none" stroke-linecap="round" stroke-dasharray="${314 * pct / 100} 314" transform="rotate(-90 60 60)"/><text x="60" y="58" text-anchor="middle" font-size="22" font-weight="900" fill="#1a0b2e">${dx}</text><text x="60" y="78" text-anchor="middle" font-size="12" fill="#1a0b2e">/ ${goal} XP</text></svg>
      <div class="grow"><b>Lv ${lv.n} · ${lv.title}</b><div class="bar" style="background:rgba(26,11,46,.2);margin:6px 0"><i style="width:${lv.pct}%;background:#1a0b2e"></i></div><div class="small">${lv.toNext} XP to next level · ${done}/${LESSONS.length} lessons</div></div>
    </div>
  </div>
  ${late ? `<div class="card glow"><b>⏰ Your ${S.streak.count}-day streak is at risk!</b><p class="small muted">It's evening and today's goal isn't done. Do just ONE lesson or 10 reviews. Future-you is watching.</p></div>` : ''}
  <button class="btn huge" id="start">${dx >= goal ? '⚡ Bonus session' : '▶ Start today\'s session'}</button>
  <div class="small muted center">${due ? `${Math.min(due, 8)} reviews → ` : ''}${nl ? `Lesson: ${esc(nl.title)} (${nl.minutes} min)` : 'All lessons done — review mode 👑'}</div>
  <button class="btn ghost" id="two">🐢 Too lazy? Do just 2 minutes (3 cards)</button>
  <div class="card"><div class="row between"><b>This week</b><span class="small muted">goal ${goal} XP/day</span></div>
    <div class="week" style="margin-top:8px">${week.map(d => `<div><span class="${dayXP(d) >= goal ? 'on' : ''}">${dayXP(d) >= goal ? '🔥' : dayXP(d) ? '·' : ''}</span>${'SMTWTFS'[new Date(d + 'T12:00').getDay()]}</div>`).join('')}</div></div>
  <div class="card" id="qotd"></div>
  <div class="card"><b>💭 Why you're doing this</b><p>${md(S.why)}</p><p class="small muted">🎯 ${esc(S.target)}<br>📍 Plan: at <b>${esc(S.plan.time)}</b>, ${esc(S.plan.place)}, I study BigQuery.</p></div>
  ${wk && S.lessons[wk.id].best < 80 ? `<div class="card"><b>🩹 Weak spot</b><p class="small">Your lowest score is <b>${esc(wk.title)}</b> (${S.lessons[wk.id].best}%). Redo its quiz to fix it.</p><button class="btn small blue" id="weak">Fix it now</button></div>` : ''}
  <div class="card"><b>🧠 Coach says</b><p>${esc(NUDGES[hashStr(today()) % NUDGES.length])}</p><div class="row wrap"><button class="btn small ghost" id="brief">🔊 Play my briefing</button><button class="btn small ghost" id="focus">⏱️ Focus timer</button><button class="btn small ghost" id="alarm">⏰ Wake-up alarm</button></div></div>`;
  $('#start').onclick = () => { beep('tap'); startSession(); };
  $('#two').onclick = () => { session = { phase: 'mini' }; go('review', { limit: 3, mini: true }); };
  $('#brief').onclick = () => speak(briefing(), true);
  $('#focus').onclick = () => go('focus');
  $('#alarm').onclick = () => go('alarm');
  if ($('#weak')) $('#weak').onclick = () => go('lesson', { id: wk.id, quizOnly: true });
  renderQotd($('#qotd'));
};
function startSession() {
  const due = dueItems().length;
  session = { phase: due ? 'review' : 'lesson' };
  if (due) go('review', { limit: 8, session: true });
  else { const nl = nextLesson(); if (nl) go('lesson', { id: nl.id }); else go('review', { limit: 20 }); }
}
function renderQotd(box) {
  const pool = LESSONS.filter(l => S.lessons[l.id]).flatMap(l => l.quiz.map((q, i) => ({ q, l, i })).filter(x => ['mcq', 'tf', 'predict', 'bug'].includes(x.q.type)));
  if (!pool.length) { box.innerHTML = `<b>❓ Question of the day</b><p class="small muted">Unlocks after your first lesson. Mixed questions from old topics = stronger memory (interleaving).</p>`; return; }
  const it = pool[hashStr(today() + 'q') % pool.length];
  if (S.qotd[today()]) { box.innerHTML = `<b>❓ Question of the day</b><p class="small">✅ Done for today. Come back tomorrow for a new one.</p>`; return; }
  box.innerHTML = `<b>❓ Question of the day</b> <span class="small muted">from "${esc(it.l.title)}"</span><div id="qq"></div>`;
  renderQuestion($('#qq', box), it.q, ok => { S.qotd[today()] = ok ? 1 : -1; if (ok) addXP(5, 'question of the day'); else { srsAdd(`q:${it.l.id}:${it.i}`); } save(); renderQotd(box); }, { compact: true });
}

// ---------- PATH ----------
VIEWS.path = (el) => {
  const nl = nextLesson();
  el.innerHTML = `<h1>🗺️ Your path</h1><p class="muted">${doneCount()} of ${LESSONS.length} lessons · 12 modules from zero to "I speak BigQuery".</p>` +
    MODULES.map(m => {
      const d = m.lessons.filter(l => S.lessons[l.id]).length;
      return `<div class="module" style="background:linear-gradient(140deg,${m.color},${m.color}99 60%,#1d1145)">
      <div class="row"><span class="em">${m.emoji}</span><div class="grow"><b>Module ${m.order}: ${esc(m.title)}</b><div class="small">${esc(m.tagline)}</div></div><span class="pill">${d}/${m.lessons.length}</span></div>
      ${m.lessons.map((l, i) => { const st = S.lessons[l.id], un = isUnlocked(l); return `<button class="lesson-item ${st ? 'done' : ''} ${l === nl ? 'next' : ''} ${un ? '' : 'locked'}" data-l="${l.id}"><span class="dot">${st ? '✓' : un ? i + 1 : '🔒'}</span><span class="grow">${esc(l.title)}<br><span class="small" style="opacity:.8">${l.minutes} min${st ? ` · best ${st.best}%` : ''}</span></span></button>`; }).join('')}
    </div>`;
    }).join('') + `<p class="small muted center">Already know a topic? Open it and tap "Test out".</p>`;
  $$('[data-l]', el).forEach(b => b.onclick = () => { const l = LESSON[b.dataset.l]; if (!isUnlocked(l)) { buzz(80); toast('🔒 Finish the previous lesson first (or turn on "Unlock all" in Settings)'); return; } go('lesson', { id: l.id }); });
  const nx = $('.next', el); if (nx) setTimeout(() => nx.scrollIntoView({ block: 'center' }), 50);
};

// ---------- QUESTION RENDERER ----------
let combo = 0;
function renderQuestion(box, q, done, opts = {}) {
  let answered = false;
  const head = `<p style="font-weight:700">${md(q.q)}</p>${q.table ? tableHTML(q.table.cols, q.table.rows, q.table.name) : ''}${q.code && q.type !== 'fill' ? codeBlock(q.code) : ''}`;
  const finish = (ok, correctText) => {
    if (answered) return; answered = true;
    if (!opts.noStats) { S.stats.answered++; if (ok) S.stats.correct++; }
    combo = ok ? combo + 1 : 0;
    if (ok) { beep(combo >= 3 ? 'great' : 'good'); buzz(30); } else { beep('bad'); buzz([80, 50, 80]); }
    const fb = document.createElement('div'); fb.className = 'feedback ' + (ok ? 'ok' : 'no');
    fb.innerHTML = `${ok ? pick(['✅ Correct!', '✅ Nailed it!', '✅ Yes!', '✅ Sharp!']) + (combo >= 3 ? ` <span class="combo">🔥 ${combo} in a row!</span>` : '') : '❌ Not quite.' + (correctText ? `<br>Answer: <b>${correctText}</b>` : '')}<p class="small" style="font-weight:500">${md(q.why)}</p>`;
    const nb = document.createElement('button'); nb.className = 'btn ' + (ok ? 'green' : 'blue'); nb.textContent = 'Continue →';
    nb.onclick = () => done(ok);
    box.appendChild(fb); box.appendChild(nb); nb.scrollIntoView({ behavior: 'smooth', block: 'center' });
    save();
  };
  if (['mcq', 'predict', 'bug'].includes(q.type)) {
    const order = shuffle(q.options.map((o, i) => i));
    box.innerHTML = head + order.map(i => `<button class="opt" data-i="${i}">${md(q.options[i])}</button>`).join('');
    $$('.opt', box).forEach(b => b.onclick = () => {
      if (answered) return; const i = +b.dataset.i, ok = i === q.answer;
      $$('.opt', box).forEach(x => { if (+x.dataset.i === q.answer) x.classList.add('right'); });
      if (!ok) b.classList.add('wrong');
      finish(ok);
    });
  } else if (q.type === 'tf') {
    box.innerHTML = head + `<div class="grid2"><button class="opt center" data-v="1">👍 True</button><button class="opt center" data-v="0">👎 False</button></div>`;
    $$('.opt', box).forEach(b => b.onclick = () => { if (answered) return; const v = b.dataset.v === '1', ok = v === q.answer; $$('.opt', box).forEach(x => { if ((x.dataset.v === '1') === q.answer) x.classList.add('right'); }); if (!ok) b.classList.add('wrong'); finish(ok); });
  } else if (q.type === 'fill') {
    box.innerHTML = head + codeBlock(q.code).replace('___', '<b style="color:#ffd60a;border-bottom:2px solid #ffd60a">&nbsp;?&nbsp;</b>') + `<input id="fillin" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="Type the missing part"><button class="btn blue" id="chk">Check</button>`;
    const inp = $('#fillin', box);
    const check = () => { if (answered || !inp.value.trim()) return; const ok = [q.answer, ...(q.accept || [])].some(a => norm(a) === norm(inp.value)); $('#chk', box).remove(); finish(ok, esc(q.answer)); };
    $('#chk', box).onclick = check; inp.onkeydown = e => { if (e.key === 'Enter') check(); };
  } else if (q.type === 'order') {
    let pool = shuffle(q.items); if (pool.join() === q.items.join() && pool.length > 1) pool = pool.slice(1).concat(pool[0]);
    const chosen = [];
    box.innerHTML = head + `<p class="small muted">Tap in the right order. Tap a placed item to remove it.</p><div class="answerline" id="ans"></div><div class="chips" id="pool"></div><button class="btn blue" id="chk" disabled>Check</button>`;
    const draw = () => {
      $('#ans', box).innerHTML = chosen.map((t, i) => `<button class="chip" data-a="${i}">${esc(t)}</button>`).join('');
      $('#pool', box).innerHTML = pool.map((t, i) => `<button class="chip ${chosen.includes(t) ? 'used' : ''}" data-p="${i}">${esc(t)}</button>`).join('');
      $('#chk', box).disabled = chosen.length !== q.items.length;
      $$('[data-p]', box).forEach(b => b.onclick = () => { if (answered) return; const t = pool[+b.dataset.p]; if (!chosen.includes(t)) { chosen.push(t); beep('tap'); draw(); } });
      $$('[data-a]', box).forEach(b => b.onclick = () => { if (answered) return; chosen.splice(+b.dataset.a, 1); draw(); });
    };
    draw();
    $('#chk', box).onclick = () => { const ok = chosen.join('\u0001') === q.items.join('\u0001'); $('#chk', box).remove(); finish(ok, q.items.map(esc).join(' → ')); };
  } else { box.innerHTML = head + '<p>Unknown question type.</p>'; done(true); }
}

// ---------- LESSON ----------
VIEWS.lesson = (el, p) => {
  const l = LESSON[p.id]; if (!l) return home();
  S.lastLesson = l.id; save();
  const steps = [];
  if (!p.quizOnly) {
    steps.push({ k: 'hook' });
    if (l.quiz.some(q => ['mcq', 'tf', 'predict'].includes(q.type))) steps.push({ k: 'pretest' });
    l.sections.forEach((s, i) => steps.push({ k: 'sec', i }));
    steps.push({ k: 'example' }, { k: 'bq' }, { k: 'mistakes' }, { k: 'remember' }, { k: 'explain' });
  }
  steps.push({ k: 'quiz' });
  if (!p.quizOnly) steps.push({ k: 'mission' });
  steps.push({ k: 'finish' });
  let si = 0, quizRes = null, testedOut = false;
  const m = l.module;
  const draw = () => {
    const st = steps[si];
    el.innerHTML = topbar(l.title, `Module ${m.order} · ${m.title}`) + `<div class="progress-top"><i style="width:${(si / (steps.length - 1)) * 100}%"></i></div><div id="body"></div>`;
    wireBack(el);
    const b = $('#body', el);
    const nextBtn = (label = 'Got it →', cls = '') => { const x = document.createElement('button'); x.className = 'btn ' + cls; x.textContent = label; x.onclick = () => { beep('tap'); si++; draw(); }; b.appendChild(x); return x; };
    if (st.k === 'hook') {
      b.innerHTML = `<div class="module" style="background:linear-gradient(140deg,${m.color},#1d1145)"><span class="em">${m.emoji}</span><h2>${esc(l.title)}</h2><p>${md(l.hook)}</p><p class="small">⏱️ ~${l.minutes} min · ${l.quiz.length} questions · ${l.cards.length} memory cards</p></div><p class="small muted">Tip: read each card slowly, then say the idea out loud in your own words before tapping next. That tiny pause doubles what you keep.</p>`;
      nextBtn('Let\'s learn →');
      const t = document.createElement('button'); t.className = 'btn ghost'; t.textContent = '🎯 I already know this — Test out (need 80%)'; t.onclick = () => { testedOut = true; si = steps.findIndex(s => s.k === 'quiz'); quizRes = null; draw(); }; b.appendChild(t);
      const ls = document.createElement('button'); ls.className = 'btn ghost'; ls.textContent = '🔊 Read it to me'; ls.onclick = () => speak(`${l.title}. ${l.hook}`, true); b.appendChild(ls);
    } else if (st.k === 'pretest') {
      const q = l.quiz.find(x => ['mcq', 'tf', 'predict'].includes(x.type));
      b.innerHTML = `<div class="card glow"><span class="pill">🎲 Guess first · zero penalty</span><p class="small muted" style="margin-top:10px">You haven't learned this yet — that's the point. Guessing first makes your brain hungry for the answer, so the lesson sticks better (the "pretesting effect").</p><div id="pq"></div></div>`;
      renderQuestion($('#pq', b), q, () => { si++; draw(); }, { noStats: true });
    } else if (st.k === 'sec') {
      const s = l.sections[st.i];
      b.innerHTML = `<div class="card"><div class="small muted">Part ${st.i + 1} of ${l.sections.length}</div><h2>${md(s.h)}</h2><p>${md(s.p)}</p>${s.code ? codeBlock(s.code) : ''}</div>`;
      const ls = document.createElement('button'); ls.className = 'btn ghost small'; ls.textContent = '🔊 Listen'; ls.onclick = () => speak(`${s.h}. ${s.p.replace(/[`*]/g, '')}`, true); b.appendChild(ls);
      if (S.settings.apiKey) { const ai = document.createElement('button'); ai.className = 'btn ghost small'; ai.style.marginLeft = '8px'; ai.textContent = '🤖 Explain simpler'; ai.onclick = () => askInline(b, `Explain this BigQuery SQL idea even more simply, with a fresh everyday analogy and one tiny example. Keep it under 150 words.\n\nTopic: ${s.h}\n${s.p}\n${s.code || ''}`); b.appendChild(ai); }
      nextBtn();
    } else if (st.k === 'example') {
      const e = l.example;
      b.innerHTML = `<div class="card"><h2>👀 Worked example</h2>${codeBlock(e.sql)}<p>${md(e.explain)}</p>${e.result ? `<div class="small muted">Result:</div>${tableHTML(e.result.cols, e.result.rows)}` : ''}</div><p class="small muted">Before moving on: cover the explanation and predict what each line does. Prediction = memory glue.</p>`;
      nextBtn();
    } else if (st.k === 'bq') {
      b.innerHTML = `<div class="card glow"><h2>☁️ The BigQuery way</h2><p>${md(l.bigquery)}</p></div>`; nextBtn();
    } else if (st.k === 'mistakes') {
      b.innerHTML = `<div class="card"><h2>🚧 Traps to avoid</h2>${l.mistakes.map(x => `<p>⚠️ ${md(x)}</p>`).join('')}</div>`; nextBtn();
    } else if (st.k === 'remember') {
      b.innerHTML = `<div class="flash"><div style="font-size:2.4rem">🧠</div><h2>Lock these in</h2><div style="text-align:left;font-size:1rem">${l.remember.map(x => `<p>✨ ${md(x)}</p>`).join('')}</div></div><p class="small muted">Read each line, then look away and say it. These become your flashcards.</p>`;
      nextBtn('I said them out loud →');
    } else if (st.k === 'explain') {
      b.innerHTML = `<div class="card"><h2>🗣️ Teach it back</h2><p>The fastest way to remember: explain <b>${esc(l.title)}</b> to a friend who has never seen SQL. 2–4 sentences, your own words. Typing or voice-typing is fine.</p><textarea id="ex" placeholder="In simple words, this is about..."></textarea><div id="exfb"></div></div>`;
      const go2 = document.createElement('button'); go2.className = 'btn blue'; go2.textContent = S.settings.apiKey ? '🤖 Check my explanation' : 'Compare with key points';
      go2.onclick = async () => {
        const txt = $('#ex', b).value.trim(); if (txt.length < 15) { toast('Write at least one real sentence 🙂'); return; }
        go2.disabled = true;
        if (S.settings.apiKey) {
          $('#exfb', b).innerHTML = '<p class="muted">Coach is reading…</p>';
          try { const r = await gemini([{ role: 'user', text: `Lesson: ${l.title}\nKey points: ${l.remember.join(' | ')}\n\nStudent explanation: """${txt}"""\n\nGrade it 0-10 for correctness and clarity. Reply in this format:\nSCORE: n/10\nGOOD: one short line\nFIX: one short line correcting any mistake or missing key point (or "nothing")` }]); $('#exfb', b).innerHTML = `<div class="feedback ok" style="white-space:pre-wrap">${esc(r)}</div>`; }
          catch (e) { $('#exfb', b).innerHTML = `<div class="feedback no">${esc(e.message)}</div>${selfRate()}`; }
        } else $('#exfb', b).innerHTML = selfRate();
        addXP(15, 'explained it'); const n = nextBtn('Continue to quiz →', 'green'); n.scrollIntoView({ behavior: 'smooth' });
      };
      const selfRate = () => `<div class="card"><b>Key points:</b>${l.remember.map(x => `<p class="small">✔ ${md(x)}</p>`).join('')}<p class="small muted">Did you cover them? Anything you missed will come back in your reviews.</p></div>`;
      b.appendChild(go2);
      const sk = document.createElement('button'); sk.className = 'btn ghost small'; sk.textContent = 'Skip'; sk.onclick = () => { si++; draw(); }; b.appendChild(sk);
    } else if (st.k === 'quiz') {
      runQuiz(b, l, res => { quizRes = res; si = testedOut ? steps.length - 1 : si + 1; draw(); });
    } else if (st.k === 'mission') {
      const ms = l.mission;
      b.innerHTML = `<div class="card glow"><h2>🧪 ${esc(ms.title)}</h2><p class="small muted">Do this in the free BigQuery Sandbox on a laptop or phone browser. Real typing = real skill.</p><ol>${ms.steps.map(s => `<li>${md(s)}</li>`).join('')}</ol>${codeBlock(ms.sql)}<div class="row wrap"><button class="btn small blue" id="cp">📋 Copy SQL</button><a class="btn small ghost" style="text-decoration:none;text-align:center" href="https://console.cloud.google.com/bigquery" target="_blank" rel="noopener">☁️ Open BigQuery</a><button class="btn small ghost" id="hint">💡 Hint</button></div><p id="hinttxt" class="hide small">💡 ${md(ms.hint)}</p>
      ${S.settings.apiKey ? `<label>Paste your query for AI review (optional)</label><textarea class="mono" id="myq" placeholder="SELECT ..."></textarea><button class="btn small ghost" id="rev">🤖 Review my query</button><div id="revout"></div>` : ''}</div>`;
      $('#cp', b).onclick = () => { navigator.clipboard && navigator.clipboard.writeText(ms.sql).then(() => toast('Copied! Paste it in BigQuery.')); };
      $('#hint', b).onclick = () => $('#hinttxt', b).classList.toggle('hide');
      if ($('#rev', b)) $('#rev', b).onclick = async () => { const q = $('#myq', b).value.trim(); if (!q) return; $('#revout', b).innerHTML = '<p class="muted">Reviewing…</p>'; try { const r = await gemini([{ role: 'user', text: `Mission: ${ms.title}\nSteps: ${ms.steps.join(' / ')}\nMy BigQuery query:\n${q}\n\nIs it correct GoogleSQL and does it solve the mission? Point out bugs, cost issues (bytes scanned) and one improvement. Be short and kind.` }]); $('#revout', b).innerHTML = `<div class="feedback ok" style="white-space:pre-wrap">${esc(r)}</div>`; } catch (e) { $('#revout', b).innerHTML = `<div class="feedback no">${esc(e.message)}</div>`; } };
      const d = document.createElement('button'); d.className = 'btn green'; d.textContent = '✅ I did it! (+20 XP)'; d.onclick = () => { S.stats.missions++; addXP(20, 'mission done'); si++; draw(); }; b.appendChild(d);
      const sk = document.createElement('button'); sk.className = 'btn ghost'; sk.textContent = 'Later (no laptop now)'; sk.onclick = () => { si++; draw(); }; b.appendChild(sk);
    } else if (st.k === 'finish') {
      const pct = quizRes ? quizRes.pct : 0;
      const prev = S.lessons[l.id];
      const testOutFail = testedOut && !prev && pct < 80;
      if (quizRes && !testOutFail) {
        S.lessons[l.id] = { done: true, best: Math.max(prev ? prev.best : 0, pct), last: pct, at: today() };
        l.cards.forEach((c, i) => srsAdd(`c:${l.id}:${i}`));
        if (!prev) addXP(30, 'lesson complete');
      }
      save(); checkBadges();
      const nl = nextLesson();
      b.innerHTML = `<div class="hero center"><div style="font-size:4rem">${testOutFail ? '💪' : pct >= 90 ? '🏆' : pct >= 70 ? '🎉' : '🌱'}</div><h1>${testOutFail ? 'Not yet — learn it properly!' : 'Lesson complete!'}</h1><div class="big">${pct}%</div><p>${testOutFail ? 'Test-out needs 80%. Do the full lesson — it\'s only a few minutes.' : pct >= 90 ? 'Outstanding. This is going in long-term memory.' : pct >= 70 ? 'Solid! Your mistakes are now in your review queue.' : 'Good effort. The questions you missed will come back in reviews until they stick.'}</p></div>`;
      if (!testOutFail) { confetti(); beep('great'); speak(pct >= 70 ? pick([`Brilliant, ${S.name}! ${l.title}, done.`, 'Another one in the bag. You are getting dangerous with SQL.', 'Great work. Your brain just got an upgrade.']) : 'Good effort. The tricky ones will come back for review. That is how it sticks.'); }
      if (!testOutFail) { S.sessions = (S.sessions || 0) + 1; save(); }
      if (!testOutFail && nl && nl !== l) { const cl = document.createElement('div'); cl.className = 'card glow'; cl.innerHTML = `<span class="pill">🎬 Coming next</span><h3 style="margin-top:10px">${esc(nl.title)}</h3><p class="small">${md(nl.hook)}</p><p class="small muted">Your brain hates unfinished stories — let it wonder until tomorrow. 😉</p>`; b.appendChild(cl); }
      if (!testOutFail) { const vt = document.createElement('p'); vt.className = 'small muted center'; vt.innerHTML = `🗳️ That's vote <b>#${S.sessions}</b> for "I am a data engineer".`; b.appendChild(vt); }
      if (testOutFail) { const r = document.createElement('button'); r.className = 'btn'; r.textContent = 'Do the full lesson'; r.onclick = () => go('lesson', { id: l.id }); b.appendChild(r); }
      else if (session && nl && dayXP() < S.dailyGoal) { const c = document.createElement('button'); c.className = 'btn'; c.textContent = `Keep going: ${nl.title} →`; c.onclick = () => go('lesson', { id: nl.id }); b.appendChild(c); }
      else if (nl) { const c = document.createElement('button'); c.className = 'btn'; c.textContent = `Next lesson: ${nl.title}`; c.onclick = () => go('lesson', { id: nl.id }); b.appendChild(c); }
      if (!testOutFail && typeof window !== 'undefined' && window.LESSON_FINISH_HOOKS) window.LESSON_FINISH_HOOKS.forEach(f => { try { f(b, l, pct); } catch (e) { console.error(e); } });
      const h = document.createElement('button'); h.className = 'btn ghost'; h.textContent = '🏠 Back to Today'; h.onclick = () => { session = null; home(); }; b.appendChild(h);
    }
  };
  draw();
};
function runQuiz(b, l, done) {
  let queue = l.quiz.map((q, i) => ({ q, i, first: true }));
  const firstTry = {}; let n = 0; const total = l.quiz.length;
  const step = () => {
    if (!queue.length) { const right = Object.values(firstTry).filter(Boolean).length; return done({ pct: Math.round(right / total * 100), right, total }); }
    const it = queue.shift(); n++;
    b.innerHTML = `<div class="row between small muted"><span>🎯 Quiz · question ${Math.min(n, total)}${n > total ? ' (retry)' : ''} of ${total}</span><span>${combo >= 2 ? `🔥 ${combo}` : ''}</span></div><div class="card" id="qbox"></div>`;
    renderQuestion($('#qbox', b), it.q, ok => {
      if (it.first) { firstTry[it.i] = ok; if (ok) addXP(10); }
      if (!ok) { srsAdd(`q:${l.id}:${it.i}`); if (it.first) queue.push({ ...it, first: false }); }
      step();
    });
  };
  step();
}
async function askInline(b, prompt) {
  const box = document.createElement('div'); box.className = 'card'; box.innerHTML = '<p class="muted">🤖 thinking…</p>'; b.appendChild(box);
  try { box.innerHTML = `<b>🤖 Coach</b><p style="white-space:pre-wrap">${esc(await gemini([{ role: 'user', text: prompt }]))}</p>`; } catch (e) { box.innerHTML = `<p>${esc(e.message)}</p>`; }
}

// ---------- REVIEW ----------
VIEWS.review = (el, p) => {
  const due = dueItems();
  const limit = p.limit || 30;
  if (!p.running) {
    const total = Object.keys(S.srs).length;
    el.innerHTML = `<h1>🧠 Review</h1><p class="muted">Spaced repetition: each card comes back right before you'd forget it. 10 minutes here = months of memory.</p>
    <div class="grid2"><div class="stat"><b>${due.length}</b>due now</div><div class="stat"><b>${total}</b>in your memory bank</div></div>
    ${due.length ? `<button class="btn huge" id="go">▶ Review ${Math.min(due.length, limit)} now</button>` : `<div class="card center"><div style="font-size:3rem">🌤️</div><b>Nothing due!</b><p class="small muted">${total ? 'Your memory is fresh. Practise extra or learn a new lesson.' : 'Finish a lesson to fill your memory bank.'}</p></div>`}
    ${total ? `<button class="btn ghost" id="cram">🎲 Practise random mix (interleaving)</button>` : ''}`;
    if ($('#go', el)) $('#go', el).onclick = () => go('review', { ...p, running: true, ids: due.slice(0, limit) });
    if ($('#cram', el)) $('#cram', el).onclick = () => go('review', { running: true, ids: shuffle(Object.keys(S.srs).filter(resolveItem)).slice(0, 15), cram: true });
    if (p.mini || p.session) {
      if (due.length) return VIEWS.review(el, { ...p, running: true, ids: due.slice(0, limit) });
      const any = p.mini ? shuffle(Object.keys(S.srs).filter(resolveItem)).slice(0, 3) : [];
      if (any.length) return VIEWS.review(el, { ...p, running: true, ids: any });
      const nl = nextLesson(); if (p.mini) toast('No cards yet — let\'s start with a tiny lesson!');
      if (nl) return replace('lesson', { id: nl.id });
    }
    return;
  }
  const ids = p.ids.slice(); let i = 0, right = 0;
  const step = () => {
    if (i >= ids.length) {
      el.innerHTML = `<div class="hero center"><div style="font-size:3.5rem">🧠</div><h1>Review done!</h1><p>${right}/${ids.length} remembered. Each review makes the memory last longer.</p></div>`;
      confetti(80); beep('great');
      const nl = nextLesson();
      if (p.mini) { const b2 = document.createElement('button'); b2.className = 'btn'; b2.textContent = 'You started! Keep the momentum — 1 lesson?'; b2.onclick = () => nl && go('lesson', { id: nl.id }); el.appendChild(b2); speak('See? You started. The hardest part is done. Want to do one lesson?'); }
      else if (p.session && nl) { const b2 = document.createElement('button'); b2.className = 'btn'; b2.textContent = `Now: ${nl.title} →`; b2.onclick = () => go('lesson', { id: nl.id }); el.appendChild(b2); }
      const h = document.createElement('button'); h.className = 'btn ghost'; h.textContent = '🏠 Back to Today'; h.onclick = () => { session = null; home(); }; el.appendChild(h);
      return;
    }
    const id = ids[i], it = resolveItem(id);
    el.innerHTML = topbar('Review', `${i + 1} of ${ids.length}`) + `<div class="progress-top"><i style="width:${i / ids.length * 100}%"></i></div><div id="rb"></div>`;
    wireBack(el);
    const rb = $('#rb', el);
    if (!it) { i++; return step(); }
    if (it.type === 'card') {
      rb.innerHTML = `<div class="small muted">${esc(it.lesson.module.emoji + ' ' + it.lesson.title)}</div><div class="flash" id="fc"><div>${md(it.card.f)}</div><div class="small" style="opacity:.7;margin-top:14px">Think of the answer… then tap</div></div>`;
      $('#fc', rb).onclick = () => {
        beep('tap');
        $('#fc', rb).innerHTML = `<div class="small" style="opacity:.8">${md(it.card.f)}</div><hr style="width:60%;border-color:rgba(255,255,255,.3)"><div style="font-weight:800">${md(it.card.b)}</div>`;
        $('#fc', rb).onclick = null;
        const r = document.createElement('div'); r.className = 'rate'; r.innerHTML = `<button style="background:#ff4d6d" data-q="1">Forgot</button><button style="background:#ff9f1c" data-q="3">Hard</button><button style="background:#2ee59d" data-q="4">Good</button><button style="background:#3ab7ff" data-q="5">Easy</button>`;
        rb.appendChild(r);
        $$('[data-q]', r).forEach(bt => bt.onclick = () => { const q = +bt.dataset.q; if (!p.cram) srsRate(id, q); if (q >= 3) { right++; beep('good'); } else beep('bad'); addXP(3); i++; step(); });
      };
    } else {
      rb.innerHTML = `<div class="small muted">${esc(it.lesson.module.emoji + ' ' + it.lesson.title)}</div><div class="card" id="qb"></div>`;
      renderQuestion($('#qb', rb), it.q, ok => { if (!p.cram) srsRate(id, ok ? 4 : 1); if (ok) right++; addXP(ok ? 5 : 2); i++; step(); });
    }
  };
  step();
};

// ---------- AI (Google Gemini, free tier, optional) ----------
const FALLBACK_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
async function gemini(msgs, sys) {
  const key = S.settings.apiKey; if (!key) throw new Error('Add your free Gemini API key in Me → Settings to use the AI coach.');
  if (!navigator.onLine) throw new Error('You are offline. The AI coach needs internet; everything else works offline.');
  const system = sys || `You are "Coach", a warm, funny, strict-but-kind BigQuery (GoogleSQL) tutor for ${S.name}, a data analyst in India working in retail/inventory who wants to become a data/analytics engineer (${S.target}). Use very simple English, short sentences, everyday analogies, and correct GoogleSQL with backticks for table names. Prefer examples on bigquery-public-data.thelook_ecommerce. Never invent BigQuery features; say if unsure. Keep answers short (under 200 words) unless asked. End with one tiny question that makes the student recall something.`;
  const models = [S.settings.model, ...FALLBACK_MODELS.filter(m => m !== S.settings.model)];
  let lastErr;
  for (const model of models) {
    try {
      const res = await gfetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: msgs.map(m => ({ role: m.role === 'ai' ? 'model' : 'user', parts: [{ text: m.text }] })), generationConfig: { temperature: 0.7 } })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        lastErr = new Error((data.error && data.error.message) || `AI error ${res.status}`);
        if (res.status === 404 || res.status === 400 && /model/i.test(lastErr.message)) continue; // try next model
        if (res.status === 429) throw new Error('Free AI limit reached for now (rate limit). Try again in a minute or tomorrow — everything else still works.');
        throw lastErr;
      }
      const txt = (((data.candidates || [])[0] || {}).content || {}).parts;
      if (!txt) throw new Error('AI returned no answer (maybe blocked). Try rephrasing.');
      if (model !== S.settings.model) { S.settings.model = model; save(); }
      return txt.map(x => x.text || '').join('').trim();
    } catch (e) { lastErr = e; if (!/model/i.test(e.message)) throw e; }
  }
  throw lastErr || new Error('AI unavailable');
}
VIEWS.coach = (el) => {
  if (!S.settings.apiKey) {
    el.innerHTML = `<h1>🤖 AI Coach</h1><div class="card"><p>Your coach can explain anything simpler, check your queries, grade your "teach it back" answers, and interview you. It uses Google's <b>Gemini API free tier</b> — no credit card.</p>
    <ol class="small"><li>On your phone open <b>aistudio.google.com</b> and sign in with Google.</li><li>Tap <b>Get API key → Create API key</b>.</li><li>Copy it and paste below. It stays only on this phone.</li></ol>
    <p class="small muted">Note: on the free tier Google may use prompts to improve its products — don't paste company data. Free limits are small (a few requests per minute); if you hit one, wait a bit.</p>
    <label>Gemini API key</label><input id="k" placeholder="AIza..." autocomplete="off"><button class="btn blue" id="sv">Save & test</button><div id="out"></div></div>
    <p class="small muted center">The app works 100% without AI. This is a bonus.</p>`;
    $('#sv', el).onclick = async () => { S.settings.apiKey = $('#k', el).value.trim(); save(); $('#out', el).innerHTML = '<p class="muted">Testing…</p>'; try { const r = await gemini([{ role: 'user', text: 'Say hi to me in one motivating sentence about learning BigQuery.' }]); toast('✅ AI coach connected'); $('#out', el).innerHTML = `<div class="feedback ok">${esc(r)}</div>`; setTimeout(() => go('coach', {}, false), 1500); } catch (e) { $('#out', el).innerHTML = `<div class="feedback no">${esc(e.message)}</div>`; } };
    return;
  }
  const ll = LESSON[S.lastLesson], wk = weakest();
  const quick = [
    ['🧒 Explain my last lesson like I\'m 10', `Explain "${ll ? ll.title : 'SELECT and FROM'}" in BigQuery like I am 10, with one example.`],
    ['🎯 Quiz me on weak spots', `Give me 3 short practice questions (one at a time — wait for my answer) on "${wk ? wk.title : (ll ? ll.title : 'basic SELECT')}". Start with question 1 only.`],
    ['🧑‍💼 Mock interview', 'Act as an interviewer for an Analytics Engineer role. Ask me ONE BigQuery SQL interview question (medium difficulty, retail data). Wait for my answer, then grade it and ask the next.'],
    ['🔍 Check my SQL', 'I will paste a BigQuery query next. Check it for errors, cost (bytes scanned) and style.'],
    ['😴 I feel lazy today', 'I feel lazy and don\'t want to study. Give me a short, honest, psychologically smart pep talk and one 2-minute task to start.'],
  ];
  el.innerHTML = `<h1>🤖 AI Coach</h1><div class="chips">${quick.map((q, i) => `<button class="chip" style="font-family:inherit" data-q="${i}">${q[0]}</button>`).join('')}</div>
  <div class="chat" id="chat">${S.coach.map(m => `<div class="msg ${m.role}">${esc(m.text)}</div>`).join('') || '<p class="muted small">Ask anything about SQL, BigQuery, GCP or your job switch.</p>'}</div>
  <div style="position:sticky;bottom:86px;background:var(--bg);padding-top:10px"><textarea id="in" placeholder="Ask your coach…" style="min-height:70px"></textarea><div class="row"><button class="btn blue grow" id="send">Send</button><button class="btn ghost small" id="clr" style="width:auto">Clear</button></div></div>`;
  const send = async (text) => {
    if (!text.trim()) return;
    S.coach.push({ role: 'me', text }); S.coach = S.coach.slice(-20); save(); go('coach', {}, false);
    const chat = $('#chat'); const th = document.createElement('div'); th.className = 'msg ai'; th.textContent = '…thinking'; chat.appendChild(th); th.scrollIntoView();
    try { const r = await gemini(S.coach.slice(-12)); S.coach.push({ role: 'ai', text: r }); save(); addXP(2); }
    catch (e) { S.coach.push({ role: 'ai', text: '⚠️ ' + e.message }); save(); }
    if (stack.length && stack[stack.length - 1].view !== 'coach') { toast('🤖 Coach replied — open the Coach tab'); return; }
    go('coach', {}, false); const last = $$('.msg').pop(); if (last) last.scrollIntoView();
  };
  $$('[data-q]', el).forEach(b => b.onclick = () => send(quick[+b.dataset.q][1]));
  $('#send', el).onclick = () => send($('#in', el).value);
  $('#clr', el).onclick = () => { S.coach = []; save(); go('coach', {}, false); };
  const last = $$('.msg', el).pop(); if (last) setTimeout(() => last.scrollIntoView(), 30);
};

// ---------- ME ----------
VIEWS.me = (el) => {
  const lv = levelInfo(), acc = S.stats.answered ? Math.round(S.stats.correct / S.stats.answered * 100) : 0;
  el.innerHTML = `<h1>🏆 ${esc(S.name)}</h1><div class="card"><b>Lv ${lv.n} · ${lv.title}</b><div class="bar" style="margin:8px 0"><i style="width:${lv.pct}%"></i></div><span class="small muted">${S.xp} XP total · ${lv.toNext} to next level</span></div>
  <div class="grid2"><div class="stat"><b>🔥 ${S.streak.count}</b>streak (best ${S.streak.best})</div><div class="stat"><b>📚 ${doneCount()}/${LESSONS.length}</b>lessons</div><div class="stat"><b>🎯 ${acc}%</b>accuracy</div><div class="stat"><b>🧠 ${S.stats.reviews}</b>reviews</div><div class="stat"><b>🧪 ${S.stats.missions}</b>missions</div><div class="stat"><b>⏱️ ${Math.round(S.stats.focusMins / 60 * 10) / 10}h</b>focus</div></div>
  <h2 style="margin-top:20px">Badges</h2><div class="badgegrid">${BADGES.map(([id, e, n]) => `<div class="bdg ${S.badges['b_' + id] ? '' : 'off'}"><span class="e">${e}</span>${esc(n)}</div>`).join('')}</div>
  <button class="btn blue" id="alarm" style="margin-top:18px">⏰ Make my wake-up alarm sound</button>
  <button class="btn ghost" id="focus">⏱️ Focus timer (Pomodoro)</button>
  <button class="btn ghost" id="set">⚙️ Settings, goals & backup</button>`;
  $('#alarm', el).onclick = () => go('alarm'); $('#focus', el).onclick = () => go('focus'); $('#set', el).onclick = () => go('settings');
};

// ---------- SETTINGS ----------
VIEWS.settings = (el) => {
  const vs = voices();
  el.innerHTML = topbar('Settings') + `<div class="card"><h2>🎯 You & your goal</h2>
  <label>Your name</label><input id="name" value="${esc(S.name)}">
  <label>Why are you doing this? (shown every day)</label><textarea id="why">${esc(S.why)}</textarea>
  <label>Target</label><input id="target" value="${esc(S.target)}">
  <label>My plan: I study at (time)</label><input id="ptime" type="time" value="${esc(S.plan.time)}">
  <label>…and where</label><input id="pplace" value="${esc(S.plan.place)}">
  <label>Daily XP goal</label><select id="goal">${[[30, '30 · Casual (~10 min)'], [50, '50 · Regular (~15–20 min)'], [80, '80 · Serious (~30 min)'], [120, '120 · Beast mode (~45 min)']].map(([v, t]) => `<option value="${v}" ${S.dailyGoal === v ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
  <div class="card"><h2>🔊 Voice & feel</h2>
  <label><input type="checkbox" id="voice" style="width:auto" ${S.settings.voice ? 'checked' : ''}> Voice coach speaks</label>
  <label>Voice</label><select id="vname"><option value="">Auto (Indian English if available)</option>${vs.map(v => `<option ${v.name === S.settings.voiceName ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>
  <label>Speed</label><input id="rate" type="range" min="0.7" max="1.4" step="0.05" value="${S.settings.rate}">
  <button class="btn small ghost" id="tv">▶ Test voice</button>
  <label><input type="checkbox" id="sound" style="width:auto" ${S.settings.sound ? 'checked' : ''}> Sound effects</label>
  <label><input type="checkbox" id="vib" style="width:auto" ${S.settings.vibrate ? 'checked' : ''}> Vibration</label>
  <label><input type="checkbox" id="unl" style="width:auto" ${S.settings.unlockAll ? 'checked' : ''}> Unlock all lessons (skip ahead)</label></div>
  <div class="card"><h2>🤖 AI coach (optional)</h2><label>Gemini API key</label><input id="key" value="${esc(S.settings.apiKey)}" placeholder="AIza... (free from aistudio.google.com)" autocomplete="off"><label>Model</label><input id="model" value="${esc(S.settings.model)}"><p class="small muted">If a model stops working, the app automatically tries ${FALLBACK_MODELS.join(', ')}.</p></div>
  <button class="btn" id="save">💾 Save</button>
  <div class="card"><h2>💾 Backup</h2><p class="small muted">Progress lives only on this phone. Export a backup now and then (e.g. to Google Drive).</p><button class="btn small blue" id="exp">⬇ Export backup</button> <label class="btn small ghost" style="display:inline-block;width:auto">⬆ Import<input type="file" id="imp" accept=".json" class="hide"></label>
  <button class="btn small ghost" id="reset" style="color:#ff4d6d">Reset everything</button></div>`;
  wireBack(el);
  $('#tv', el).onclick = () => { S.settings.voiceName = $('#vname', el).value; S.settings.rate = +$('#rate', el).value; speak(`Hi ${$('#name', el).value}! This is your SQL coach. Let's get great at BigQuery.`, true); };
  $('#save', el).onclick = () => {
    S.name = $('#name', el).value.trim() || 'Friend'; S.why = $('#why', el).value.trim(); S.target = $('#target', el).value.trim();
    S.plan = { time: $('#ptime', el).value || '06:00', place: $('#pplace', el).value.trim() }; S.dailyGoal = +$('#goal', el).value;
    Object.assign(S.settings, { voice: $('#voice', el).checked, voiceName: $('#vname', el).value, rate: +$('#rate', el).value, sound: $('#sound', el).checked, vibrate: $('#vib', el).checked, unlockAll: $('#unl', el).checked, apiKey: $('#key', el).value.trim(), model: $('#model', el).value.trim() || FALLBACK_MODELS[0] });
    save(); toast('✅ Saved'); back();
  };
  $('#exp', el).onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = `sql-sprint-backup-${today()}.json`; a.click(); };
  $('#imp', el).onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); if (!d.v) throw 0; localStorage.setItem(KEY, t); load(); toast('✅ Backup restored'); home(); } catch (x) { toast('❌ Not a valid backup file'); } }); };
  $('#reset', el).onclick = () => { if (confirm('Delete ALL progress? This cannot be undone.')) { localStorage.removeItem(KEY); load(); home(); } };
};

// ---------- FOCUS TIMER ----------
let focusT = null, wakeLock = null;
VIEWS.focus = (el) => {
  let mins = 25, left = mins * 60, running = false;
  el.innerHTML = topbar('Focus timer', 'Phone face-down. One thing only.') + `<div class="card center"><div class="chips" style="justify-content:center">${[10, 15, 25, 45].map(m => `<button class="chip" data-m="${m}">${m} min</button>`).join('')}</div><div class="timer" id="t">25:00</div><button class="btn huge" id="ss">▶ Start</button><p class="small muted">The screen stays on while the timer runs. +1 XP per focused minute.</p></div>`;
  wireBack(el);
  const show = () => { const t = $('#t', el); if (t) t.textContent = `${pad(Math.floor(left / 60))}:${pad(left % 60)}`; };
  $$('[data-m]', el).forEach(b => b.onclick = () => { if (running) return; mins = +b.dataset.m; left = mins * 60; show(); });
  $('#ss', el).onclick = async () => {
    running = !running; $('#ss', el).textContent = running ? '⏸ Pause' : '▶ Resume';
    if (running) {
      try { wakeLock = navigator.wakeLock ? await navigator.wakeLock.request('screen') : null; } catch (e) { }
      speak(`Focus mode. ${mins} minutes. Only SQL. Go.`);
      clearInterval(focusT);
      const tEl = $('#t', el);
      focusT = setInterval(() => {
        if (!tEl || tEl.isConnected === false || (el.contains && !el.contains(tEl))) { clearInterval(focusT); return; }
        left--; show();
        if (left % 60 === 0 && left > 0) { S.stats.focusMins++; addXP(1); }
        if (left <= 0) { clearInterval(focusT); S.stats.focusMins++; addXP(1); running = false; beep('level'); buzz([300, 100, 300]); confetti(); speak('Time! Great focus. Take a five minute break — stand up and drink water.', true); if (wakeLock) wakeLock.release(); left = mins * 60; show(); $('#ss', el).textContent = '▶ Start again'; }
      }, 1000);
    } else { clearInterval(focusT); if (wakeLock) wakeLock.release(); }
  };
};

// ---------- WAKE-UP ALARM SOUND MAKER ----------
function defaultScript() {
  return `Wake up, ${S.name}. Wake up! This is your future self. Today is another day of the plan. You are becoming a data engineer, one query at a time. Don't think. Don't scroll. Just sit up, open SQL Sprint, and press the big button. Two minutes. That's all. Let's go!`;
}
function encodeWAV(samples, rate) {
  const buf = new ArrayBuffer(44 + samples.length * 2), v = new DataView(buf);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) { const s = Math.max(-1, Math.min(1, samples[i])); v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true); }
  return new Blob([buf], { type: 'audio/wav' });
}
function chime(rate) {
  const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5], dur = 0.22, out = new Float32Array(Math.floor(rate * (notes.length * dur + 0.5)));
  notes.forEach((f, n) => { const st = Math.floor(n * dur * rate); for (let i = 0; i < dur * rate * 1.6 && st + i < out.length; i++) { const t = i / rate; out[st + i] += 0.35 * Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 5); } });
  return out;
}
function buildAlarm(voice, rate) {
  let peak = 0; for (const s of voice) peak = Math.max(peak, Math.abs(s)); const g = peak > 0 ? 0.95 / peak : 1;
  const c = chime(rate), gap = new Float32Array(Math.floor(rate * 0.4));
  const parts = [c, gap, voice.map(s => s * g), gap, c, gap, voice.map(s => s * g), gap, c];
  const out = new Float32Array(parts.reduce((a, p) => a + p.length, 0)); let o = 0; parts.forEach(p => { out.set(p, o); o += p.length; });
  return out;
}
VIEWS.alarm = (el) => {
  S.alarmScript = S.alarmScript || defaultScript();
  el.innerHTML = topbar('Wake-up alarm', 'Your voice + a chime, as your phone alarm') + `
  <div class="card"><p><b>Why your own voice?</b> Hearing your own promise ("this is your future self…") is a strong commitment trigger — much harder to snooze than a beep.</p>
  <p class="small muted">A web app can't ring your phone at 6am by itself, so we make a sound file and set it as the alarm in your phone's <b>Clock</b> app. It then rings at 6:00 even if this app is closed.</p></div>
  <div class="card"><h2>1. Your script</h2><textarea id="sc">${esc(S.alarmScript)}</textarea><div class="row wrap"><button class="btn small ghost" id="hear">🔊 Hear it in AI voice</button>${S.settings.apiKey ? '<button class="btn small ghost" id="ai">🤖 Write a new one</button>' : ''}<button class="btn small ghost" id="def">↺ Default</button></div></div>
  <div class="card"><h2>2. Record it (read it with energy!)</h2><button class="btn huge" id="rec">🎙️ Start recording</button><p class="small muted" id="rs">Allow the microphone when asked. Speak loud and close to the phone.</p><audio id="pl" controls class="hide" style="width:100%"></audio><button class="btn green hide" id="dl">⬇ Save alarm sound (WAV)</button></div>
  <div class="card"><h2>3. Set it as your alarm</h2><ol class="small"><li>Open the <b>Clock</b> app → Alarm → set <b>${esc(S.plan.time)}</b>.</li><li>Tap the alarm's <b>sound / ringtone</b> → <b>Add new</b> (or "Your sounds" / "+") → choose <b>SQL-Sprint-wake-up.wav</b> from Downloads.</li><li>Turn ON "Gradually increase volume" off and vibration on. Put the phone across the room 😈.</li><li>When it rings: get up, open SQL Sprint — your coach greets you with today's plan.</li></ol></div>`;
  wireBack(el);
  const sc = $('#sc', el); sc.oninput = () => { S.alarmScript = sc.value; save(); };
  $('#hear', el).onclick = () => speak(sc.value, true);
  $('#def', el).onclick = () => { sc.value = S.alarmScript = defaultScript(); save(); };
  if ($('#ai', el)) $('#ai', el).onclick = async () => { $('#ai', el).textContent = '…'; try { sc.value = S.alarmScript = (await gemini([{ role: 'user', text: `Write a 25-second wake-up alarm speech (max 70 words) for ${S.name} to record in their own voice. Use psychology: identity ("I am becoming a data engineer"), future self, tiny first step (just open the app), urgency, energy. Their why: ${S.why}. Plain text only, no emojis.` }])).replace(/[*#]/g, ''); save(); } catch (e) { toast(esc(e.message), 4000); } $('#ai', el).textContent = '🤖 Write a new one'; };
  let rec = null;
  $('#rec', el).onclick = async () => {
    if (rec) { // stop
      rec.proc.disconnect(); rec.src.disconnect(); rec.stream.getTracks().forEach(t => t.stop());
      const len = rec.chunks.reduce((a, c) => a + c.length, 0), voice = new Float32Array(len); let o = 0; rec.chunks.forEach(c => { voice.set(c, o); o += c.length; });
      const rate = rec.ctx.sampleRate; rec.ctx.close(); rec = null;
      $('#rec', el).textContent = '🎙️ Record again';
      if (len < rate * 1) { $('#rs', el).textContent = 'Too short — try again.'; return; }
      const blob = encodeWAV(buildAlarm(voice, rate), rate), url = URL.createObjectURL(blob);
      const pl = $('#pl', el); pl.src = url; pl.classList.remove('hide');
      const dl = $('#dl', el); dl.classList.remove('hide'); dl.onclick = () => { const a = document.createElement('a'); a.href = url; a.download = 'SQL-Sprint-wake-up.wav'; a.click(); toast('Saved to Downloads ✅ Now set it in the Clock app'); };
      $('#rs', el).textContent = `Recorded ${Math.round(len / rate)} s. Play it — if you smile, it's good.`;
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
      const ctx = new (window.AudioContext || window.webkitAudioContext)(); const src = ctx.createMediaStreamSource(stream); const proc = ctx.createScriptProcessor(4096, 1, 1);
      rec = { stream, ctx, src, proc, chunks: [] };
      proc.onaudioprocess = e => rec && rec.chunks.push(new Float32Array(e.inputBuffer.getChannelData(0)));
      src.connect(proc); proc.connect(ctx.destination);
      $('#rec', el).textContent = '⏹ Stop recording'; $('#rs', el).textContent = '🔴 Recording… read your script now!';
    } catch (e) { toast('Microphone not available: ' + esc(e.message), 4000); }
  };
};

// ---------- ONBOARDING ----------
VIEWS.onboard = (el) => {
  $('#tabs').classList.add('hide');
  el.innerHTML = `<div class="hero center"><div style="font-size:4rem">🚀</div><h1>SQL Sprint</h1><p><b>From "I don't really know SQL" to "I speak BigQuery".</b><br>55 bite-size lessons · 377 questions · 329 memory cards · 12 modules</p></div>
  <div class="card"><h2>How this app beats laziness</h2><p class="small">🔥 <b>Streaks</b> & daily goal — don't break the chain<br>🧠 <b>Spaced repetition</b> — reviews right before you'd forget<br>🗣️ <b>Teach-back</b> & quizzes — recall, not re-reading<br>🐢 <b>2-minute mode</b> — starting is the only hard part<br>🔊 <b>Voice coach</b> & your own wake-up alarm<br>🎁 Levels, badges, surprise chests<br>🤖 Optional free AI tutor</p></div>
  <div class="card"><label>What should I call you?</label><input id="n" value="${esc(S.name)}">
  <label>Why do you want this? (be emotional — you'll see it daily)</label><textarea id="w">${esc(S.why)}</textarea>
  <label>When will you study every day?</label><input id="t" type="time" value="${esc(S.plan.time)}">
  <label>Where?</label><input id="p" value="${esc(S.plan.place)}">
  <label>Daily goal</label><select id="g"><option value="30">Casual · 30 XP (~10 min)</option><option value="50" selected>Regular · 50 XP (~15–20 min)</option><option value="80">Serious · 80 XP (~30 min)</option></select>
  <p class="small muted">Research on "implementation intentions": people who decide <i>when and where</i> are far more likely to follow through.</p>
  <button class="btn huge" id="go">I commit. Let's go! 🔥</button></div>`;
  $('#go', el).onclick = () => {
    S.name = $('#n', el).value.trim() || 'Sujan'; S.why = $('#w', el).value.trim() || S.why; S.plan = { time: $('#t', el).value || '06:00', place: $('#p', el).value.trim() || 'at my desk' }; S.dailyGoal = +$('#g', el).value;
    S.onboarded = true; S.startDate = today(); S.lastOpen = today(); save(); confetti(); beep('great');
    addXP(20, 'welcome bonus — you\'re already on your way');
    speak(`Welcome, ${S.name}. Day one starts now. Every day at ${S.plan.time}, ${S.plan.place}, you study BigQuery. Let's get great at SQL and land that better job.`, true);
    home();
  };
};

// ---------- morning splash & chest ----------
function splash(msg) {
  const d = document.createElement('div'); d.className = 'splash';
  const nl = nextLesson();
  d.innerHTML = `<div class="sun">${new Date().getHours() < 12 ? '☀️' : '🌙'}</div><h1>${greet()}, ${esc(S.name)}!</h1><p style="font-size:1.2rem"><b>Day ${dayNumber()}</b> · 🔥 ${S.streak.count}-day streak</p>${msg ? `<p class="card" style="color:#fff">${msg}</p>` : ''}<p>${nl ? `Today: <b>${esc(nl.title)}</b>` : 'Review day 👑'}</p><button class="btn blue huge" style="max-width:420px">I'm up — let's go! 🔊</button><p class="small">Tap to hear your coach</p>`;
  document.body.appendChild(d);
  $('button', d).onclick = () => { speak(briefing()); d.remove(); };
}
function maybeChest() {
  const d = today();
  if (dayXP() >= S.dailyGoal && !S.chests[d]) {
    S.chests[d] = 1;
    const r = Math.random(); let msg;
    if (r < 0.12 && S.streak.freezes < 2) { S.streak.freezes++; msg = '🧊 A Streak Freeze! It protects your streak if you miss a day.'; }
    else { const x = pick([10, 15, 20, 25, 30, 50]); msg = `💎 ${x} bonus XP!`; S.xp += x; S.days[d].xp += x; }
    save();
    setTimeout(() => { const o = document.createElement('div'); o.className = 'splash'; o.style.background = 'var(--grad2)'; o.style.color = '#fff'; o.innerHTML = `<div class="sun">🎁</div><h1>Surprise chest!</h1><p>You hit today's goal. Tap to open…</p><button class="btn huge" style="max-width:420px">Open it</button>`; document.body.appendChild(o); $('button', o).onclick = () => { o.innerHTML = `<div class="sun">✨</div><h1>${msg}</h1><button class="btn huge" style="max-width:420px">Yay!</button>`; confetti(); beep('level'); $('button', o).onclick = () => { o.remove(); if (stack.length <= 1) home(); }; }; }, 3500);
  }
}
const _addXP = addXP;
addXP = function (n, why) { _addXP(n, why); maybeChest(); };

// ---------- boot ----------
function boot() {
  load();
  if (!MODULES.length) { $('#app').innerHTML = '<h1>Content failed to load</h1><p>Re-open the app with internet once.</p>'; return; }
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(() => { });
  if (window.speechSynthesis) speechSynthesis.onvoiceschanged = () => { };
  if (!S.onboarded) { stack = [{ view: 'onboard', params: {} }]; render('onboard', {}); return; }
  const msg = checkStreakOnOpen();
  home();
  if (S.lastOpen !== today()) { S.lastOpen = today(); save(); splash(msg); }
  else if (msg) toast(msg, 5000);
  // installed apps can stay alive in the background for days: handle a new day on resume
  if (typeof document !== 'undefined' && document.addEventListener && !window.__dayWatch) {
    window.__dayWatch = true;
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState !== 'visible' || !S.onboarded || S.lastOpen === today()) return;
      const m = checkStreakOnOpen(); S.lastOpen = today(); save(); session = null; home(); splash(m);
    });
  }
}
// boot() is called from features.js (loaded after this file) so the v2 views are registered first.
if (typeof module !== 'undefined') module.exports = { S: () => S, load, srsAdd, srsRate, addXP: (...a) => addXP(...a), levelInfo, checkStreakOnOpen, encodeWAV, buildAlarm, hl, norm, LESSONS, nextLesson, isUnlocked, dueItems, resolveItem, setS: (x) => { S = x; }, DEFAULT, addDays, today };
