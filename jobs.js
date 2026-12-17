/* SQL Sprint — Job Hunt HQ: application tracker, STAR stories, resume bullets, voice mock interview,
   explain-aloud (Feynman) check after lessons. Loaded after features.js/engine.js, before extras.js.
   Globals: J(), micInput(). Everything else lives inside the IIFE below. */
'use strict';
function J() {
  const d = { apps: [], stories: [], bullets: [], interviews: [], huntStart: '2027-03-01', dailyApplyGoal: 2, explains: {}, huntNow: false };
  if (!S.jobs || typeof S.jobs !== 'object') S.jobs = {};
  for (const k in d) if (S.jobs[k] === undefined) S.jobs[k] = d[k];
  return S.jobs;
}
// Reusable speech-to-text: button toggles the mic, live transcript goes into textarea. Returns {stop} or null if unsupported.
let _jobRec = null;
function micInput(button, textarea, onState) {
  const SR = (typeof window !== 'undefined') && (window.SpeechRecognition || window.webkitSpeechRecognition);
  if (!SR) {
    const n = document.createElement('p'); n.className = 'small muted'; n.textContent = '🎙️ Voice typing isn\'t supported in this browser — just type your answer (Chrome on Android works best).';
    if (button.parentNode) button.parentNode.insertBefore(n, button); button.remove(); return null;
  }
  let rec = null, on = false;
  const label = button.textContent;
  const set = v => { on = v; button.classList.toggle('rec', v); button.textContent = v ? '⏹ Stop mic' : label; if (onState) onState(v); };
  button.onclick = () => {
    if (on) { try { rec.stop(); } catch (e) { } return; }
    if (_jobRec) { try { _jobRec.stop(); } catch (e) { } }
    if (typeof stopSpeaking === 'function') stopSpeaking();
    // Android Chrome repeats text with continuous mode, so: one utterance at a time, auto-restart while the mic is on
    let finalText = textarea.value.trim() ? textarea.value.trim() + ' ' : '', wantOn = true;
    const startRec = () => {
      const r = new SR(); r.lang = 'en-IN'; r.continuous = false; r.interimResults = true; _jobRec = r;
      r.onresult = e => {
        let interim = '';
        for (let i = e.resultIndex; i < e.results.length; i++) { const tr = e.results[i][0].transcript; if (e.results[i].isFinal) finalText += tr.trim() + ' '; else interim += tr; }
        textarea.value = (finalText + interim).trim(); if (textarea.oninput) textarea.oninput();
      };
      r.onerror = e => {
        if (e.error !== 'no-speech' && e.error !== 'aborted') wantOn = false;
        const m = { 'not-allowed': '🎙️ Mic blocked. Allow microphone for this site in browser settings (needs HTTPS).', 'service-not-allowed': '🎙️ Mic blocked. Allow microphone for this site in browser settings.', network: '📶 Voice typing needs internet. Type your answer instead.', 'audio-capture': '🎙️ No microphone found.' }[e.error];
        if (m) toast(m, 3500);
      };
      r.onend = () => { if (wantOn && _jobRec === r) { try { startRec(); return; } catch (err) { } } if (_jobRec === r) _jobRec = null; set(false); };
      r.start();
    };
    rec = { stop: () => { wantOn = false; try { _jobRec && _jobRec.stop(); } catch (e) { } } };
    try { startRec(); set(true); } catch (e) { toast('🎙️ Could not start the mic: ' + esc(e.message)); set(false); }
  };
  return { stop: () => { if (rec && on) try { rec.stop(); } catch (e) { } } };
}
(() => {
  const TARGET = '2027-07-31';
  const STAGES = ['Wishlist', 'Applied', 'Referral asked', 'Screening', 'Interview', 'Offer', 'Rejected'];
  const STAGE_IC = { Wishlist: '⭐', Applied: '📨', 'Referral asked': '🤝', Screening: '📞', Interview: '🎤', Offer: '🏆', Rejected: '🧊' };
  const SOURCES = ['LinkedIn', 'Naukri', 'Instahyre', 'Wellfound', 'Company site', 'Referral', 'Recruiter', 'Other'];
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const hasKey = () => !!(S.settings && S.settings.apiKey);
  const huntOn = () => J().huntNow || today() >= J().huntStart;
  const todayApps = () => J().apps.filter(a => a.appliedOn === today()).length;
  const fmtD = d => new Date(d + 'T12:00:00').toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  const overdue = () => J().apps.filter(a => a.next && a.next <= today() && !['Offer', 'Rejected'].includes(a.stage));
  const micOff = () => { if (_jobRec) { try { _jobRec.stop(); } catch (e) { } } };
  const sub = (el, view, p) => { micOff(); go(view, p || {}); };
  function copyText(t) {
    const fb = () => { try { const ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); if (ta.select) ta.select(); if (document.execCommand) document.execCommand('copy'); ta.remove(); toast('📋 Copied!'); } catch (e) { toast('Copy failed — long-press the text to copy'); } };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => toast('📋 Copied!'), fb); else fb();
  }
  const fmtAI = t => esc(t).replace(/^(SCORE|GOOD|MISSING|BETTER ANSWER|YOU NAILED|YOU MISSED):/gm, '<b>$1:</b>');
  const parseScore = t => { const m = String(t).match(/SCORE:\s*\**\s*(\d+(?:\.\d+)?)/i); return m ? Math.max(0, Math.min(10, Math.round(+m[1]))) : null; };
  const pick1 = (t, k) => { const m = String(t).match(new RegExp(k + ':\\s*([^\\n]+)', 'i')); return m ? m[1].trim() : ''; };
  const aiNote = '<p class="small muted">🤖 Add your free Gemini key in Me → Settings to unlock AI help here.</p>';

  // ---------- applications ----------
  function questCheck() {
    const j = J();
    if (huntOn() && j.questDone !== today() && todayApps() >= j.dailyApplyGoal) { j.questDone = today(); setTimeout(() => { confetti(150); beep('great'); }, 300); addXP(15, '🎯 daily apply quest done'); }
  }
  function setStage(a, st) {
    const i = STAGES.indexOf(st); a.stage = st; a.updated = today();
    if (st !== 'Rejected') a.max = Math.max(a.max || 0, i);
    if (i >= 1 && st !== 'Rejected' && !a.appliedOn) { a.appliedOn = today(); addXP(10, 'application sent'); questCheck(); }
    if (i >= 4 && st !== 'Rejected' && !a.xpI) { a.xpI = 1; beep('great'); addXP(25, 'interview landed! 🎤'); }
    if (st === 'Offer' && !a.offerAt) { a.offerAt = today(); confetti(300); beep('level'); speak(`Congratulations ${S.name}! You got an offer from ${a.company}! Every early morning of study paid off. You did it!`, true, 'hype'); }
    if (st === 'Rejected') toast('💪 A "no" is just data. Every application gets you closer.', 3000);
    save();
  }
  function stats() {
    const A = J().apps, applied = A.filter(a => a.appliedOn).length;
    const resp = A.filter(a => a.appliedOn && ((a.max || 0) >= 3 || a.stage === 'Rejected')).length;
    return { applied, interviews: A.filter(a => (a.max || 0) >= 4).length, offers: A.filter(a => (a.max || 0) >= 5).length, rate: applied ? Math.round(resp / applied * 100) : 0 };
  }
  function questCard() {
    const j = J(), n = j.dailyApplyGoal, k = todayApps();
    if (!huntOn()) return `<div class="glass"><b>🔒 Daily quest unlocks ${fmtD(j.huntStart)}</b><p class="small muted">Until then your job is learning. When hunt mode starts you'll get a daily "apply to ${n} roles" quest. Ready early?</p><button class="btn small blue" id="huntnow">🚀 Start hunt mode now</button></div>`;
    return `<div class="card glow"><div class="row between"><b>🎯 Today's quest: apply to ${n} role${n === 1 ? '' : 's'}</b><span class="pill">${Math.min(k, n)}/${n}</span></div><div class="bar"><i style="width:${Math.min(100, k / n * 100)}%"></i></div>
    <p class="small muted">${k >= n ? '✅ Quest done! Extra applications are a bonus.' : 'Small daily numbers win. Quality applications, every day.'}</p>
    <div class="seg">${[1, 2, 3, 5].map(x => `<button data-goal="${x}" class="${x === n ? 'on' : ''}">${x}/day</button>`).join('')}</div>
    <button class="btn green" id="addapp">＋ Add application</button></div>`;
  }
  function wireQuest(el) {
    if ($('#huntnow', el)) $('#huntnow', el).onclick = () => { const j = J(); j.huntNow = true; j.huntNowAt = today(); save(); confetti(120); beep('level'); speak(`Hunt mode on! Let's land that data engineering role, ${S.name}.`, true, 'hype'); render0(); };
    $$('[data-goal]', el).forEach(b => b.onclick = () => { J().dailyApplyGoal = +b.dataset.goal; save(); render0(); });
    if ($('#addapp', el)) $('#addapp', el).onclick = () => sub(el, 'appedit', {});
  }
  function render0() { const top = stack[stack.length - 1]; go(top ? top.view : 'jobs', top ? top.params : {}, false); }

  VIEWS.jobs = (el) => {
    micOff();
    const j = J(), t = today(), st = stats(), od = overdue();
    const toHunt = daysBetween(t, j.huntStart), toTarget = daysBetween(t, TARGET);
    const huntLine = huntOn() ? `Hunt mode: day ${Math.max(1, daysBetween(j.huntStart <= t ? j.huntStart : (j.huntNowAt || t), t) + 1)}` : `${toHunt} days to hunt mode`;
    const ivs = j.interviews.slice(-10), ivAvg = ivs.length ? Math.round(ivs.reduce((s, x) => s + x.score, 0) / ivs.length * 10) / 10 : null;
    el.innerHTML = topbar('💼 Job Hunt HQ', 'Analyst → Data / Analytics Engineer') + `
    <div class="hero2 center"><div class="eyebrow">${huntOn() ? '🔥 Hunt mode is ON' : '📚 Study season'}</div><h1 class="gtext" style="margin:6px 0">${esc(huntLine)}</h1>
      <div class="grid2" style="margin-top:10px"><div class="stat"><b>${huntOn() ? '✅' : Math.max(0, toHunt)}</b>${huntOn() ? 'hunting' : 'days to Mar 1 hunt'}</div><div class="stat"><b>${Math.max(0, toTarget)}</b>days to target (31 Jul 2027)</div></div>
      <p class="small muted" style="margin-top:10px">Goal: a Data / Analytics Engineer role (GCP · BigQuery · dbt · Python) with a big pay jump. Job-ready meter: <b>${typeof readiness === 'function' ? readiness() : 0}%</b></p></div>
    ${od.length ? `<div class="alert"><b>⏰ ${od.length} next step${od.length === 1 ? '' : 's'} due</b>${od.map(a => `<div class="small" style="margin-top:6px"><a href="#" class="link" data-a="${a.id}">${esc(a.company)} — ${esc(a.nextNote || 'follow up')} (${esc(a.next)})</a></div>`).join('')}</div>` : ''}
    <div class="grid3"><div class="stat"><b>${st.applied}</b>applications</div><div class="stat"><b>${st.interviews}</b>interviews</div><div class="stat"><b>${st.offers}</b>offers</div><div class="stat"><b>${st.rate}%</b>response rate</div><div class="stat"><b>${j.stories.length}</b>STAR stories</div><div class="stat"><b>${ivAvg ?? '–'}</b>mock avg /10</div></div>
    ${questCard()}
    <div class="grid2">
      <button class="tile" data-go="tracker"><span class="tile-ic">📋</span><b>Tracker</b><span class="small muted">${j.apps.length} roles tracked</span></button>
      <button class="tile" data-go="stories"><span class="tile-ic">🌟</span><b>STAR stories</b><span class="small muted">${j.stories.length || 4} stories</span></button>
      <button class="tile" data-go="bullets"><span class="tile-ic">✍️</span><b>Resume bullets</b><span class="small muted">${j.bullets.length} saved</span></button>
      <button class="tile" data-go="interview"><span class="tile-ic">🎤</span><b>Mock interview</b><span class="small muted">voice · ${j.interviews.length} answers</span></button>
      <button class="tile" data-go="whereapply"><span class="tile-ic">🧭</span><b>Where to apply</b><span class="small muted">boards & referrals</span></button>
      <button class="tile" data-go="gym"><span class="tile-ic">🏋️</span><b>SQL Gym</b><span class="small muted">interview problems</span></button>
    </div>
    ${huntOn() && j.huntNow && t < j.huntStart ? '<button class="btn small ghost" id="huntoff">⏸ Pause hunt mode (back to study season)</button>' : ''}
    <p class="small muted center">Plan: study Jan–Mar 2027 · apply from March · new role by July. One step a day. 💪</p>`;
    wireBack(el); wireQuest(el);
    $$('[data-go]', el).forEach(b => b.onclick = () => sub(el, b.dataset.go));
    $$('[data-a]', el).forEach(b => b.onclick = e => { if (e && e.preventDefault) e.preventDefault(); sub(el, 'appedit', { id: b.dataset.a }); });
    if ($('#huntoff', el)) $('#huntoff', el).onclick = () => { J().huntNow = false; save(); go('jobs', {}, false); };
  };

  VIEWS.tracker = (el) => {
    micOff();
    const A = J().apps, st = stats();
    el.innerHTML = topbar('📋 Application tracker', `${st.applied} applied · ${st.interviews} interviews · ${st.offers} offers`) + questCard().replace(/<button class="btn green" id="addapp">.*?<\/button>/, '') +
      `<button class="btn" id="addapp2">＋ Add application</button>` +
      (A.length ? STAGES.map(sg => { const L = A.filter(a => a.stage === sg); if (!L.length) return ''; return `<h3 class="jstage">${STAGE_IC[sg]} ${sg} <span class="pill">${L.length}</span></h3>` + L.map(a => {
        const i = STAGES.indexOf(a.stage), nx = i < 5 ? STAGES[i + 1] : null, late = a.next && a.next <= today() && i < 5;
        return `<div class="glass japp" data-a="${a.id}"><div class="row between"><div class="grow"><b>${esc(a.company)}</b><div class="small muted">${esc(a.role)}${a.source ? ' · ' + esc(a.source) : ''}${a.salary ? ' · 💰 ' + esc(a.salary) : ''}</div>${a.next ? `<div class="small ${late ? 'jlate' : ''}">📅 ${esc(a.next)}${a.nextNote ? ' · ' + esc(a.nextNote) : ''}</div>` : ''}</div>${nx ? `<button class="btn small green jnext" data-n="${a.id}" title="Move to ${nx}">Next stage ›</button>` : ''}</div></div>`;
      }).join(''); }).join('') : `<div class="glass center"><div style="font-size:3rem">🌱</div><b>No applications yet</b><p class="small muted">Add roles you like to your Wishlist now. When hunt mode starts, move them to Applied.</p></div>`);
    wireBack(el); wireQuest(el);
    $('#addapp2', el).onclick = () => sub(el, 'appedit', {});
    $$('.japp', el).forEach(c => c.onclick = () => sub(el, 'appedit', { id: c.dataset.a }));
    $$('[data-n]', el).forEach(b => b.onclick = (e) => {
      if (e && e.stopPropagation) e.stopPropagation();
      const a = A.find(x => x.id === b.dataset.n); if (!a) return;
      const i = STAGES.indexOf(a.stage); setStage(a, STAGES[Math.min(5, i + 1)]); beep('tap'); go('tracker', {}, false);
    });
  };

  VIEWS.appedit = (el, p) => {
    micOff();
    const A = J().apps, a = A.find(x => x.id === p.id), v = a || { stage: 'Wishlist', source: 'LinkedIn' };
    el.innerHTML = topbar(a ? `✏️ ${a.company}` : '＋ New application', a && a.appliedOn ? `Applied ${a.appliedOn}` : 'Track every role — data beats memory') + `<div class="glass">
    <label style="margin-top:0">Company *</label><input id="jc" value="${esc(v.company)}" placeholder="e.g. a product company you admire">
    <label>Role</label><input id="jr" value="${esc(v.role)}" placeholder="Data Engineer / Analytics Engineer">
    <label>Job link</label><input id="jl" type="url" value="${esc(v.link)}" placeholder="https://…">${v.link ? `<a class="link small" href="${esc(v.link)}" target="_blank" rel="noopener">🔗 Open job post</a>` : ''}
    <label>Source</label><select id="jso">${SOURCES.map(s => `<option${s === v.source ? ' selected' : ''}>${s}</option>`).join('')}</select>
    <label>Salary range (as listed / from recruiter)</label><input id="jsal" value="${esc(v.salary)}" placeholder="e.g. as per JD / recruiter said …">
    <label>Stage</label><select id="jst">${STAGES.map(s => `<option${s === v.stage ? ' selected' : ''}>${s}</option>`).join('')}</select>
    <label>Notes</label><textarea id="jn" placeholder="Contact name, JD keywords, what they care about…">${esc(v.notes)}</textarea>
    <label>Next step</label><input id="jnn" value="${esc(v.nextNote)}" placeholder="e.g. Follow up with recruiter">
    <label>Next-step date</label><input id="jd" type="date" value="${esc(v.next)}"></div>
    <button class="btn" id="jsave">💾 Save</button>${a ? '<button class="btn ghost" id="jdel">🗑️ Delete</button>' : ''}`;
    wireBack(el);
    $('#jsave', el).onclick = () => {
      const company = $('#jc', el).value.trim(); if (!company) { buzz(60); return toast('Add the company name first'); }
      const x = a || { id: uid(), created: today(), stage: 'Wishlist', max: 0 };
      Object.assign(x, { company, role: $('#jr', el).value.trim(), link: $('#jl', el).value.trim(), source: $('#jso', el).value, salary: $('#jsal', el).value.trim(), notes: $('#jn', el).value.trim(), nextNote: $('#jnn', el).value.trim(), next: $('#jd', el).value });
      if (!a) A.unshift(x);
      const sg = $('#jst', el).value;
      if (sg !== x.stage || !a) setStage(x, sg); else save();
      toast(a ? '💾 Saved' : '✅ Added to tracker'); back();
    };
    if ($('#jdel', el)) $('#jdel', el).onclick = () => { if (!confirm(`Delete ${a.company}?`)) return; J().apps = A.filter(x => x !== a); save(); toast('🗑️ Deleted'); back(); };
  };

  // ---------- STAR stories ----------
  const SEED_STORIES = () => [
    { title: 'Automated the team leave tracker', q: 'Tell me about a time you automated a manual process.', s: 'In the Excess Inventory team at Lowe\'s India, leave was tracked [manually — by email / Excel], so planning cover was slow and error-prone.', t: 'I took ownership of building a simple, reliable leave tracker for [N] people.', a: 'I built a Power Apps form on top of a SharePoint list, and Power Automate flows to [route approvals / notify managers]. I tested it with [who] and wrote a short guide.', r: 'Leave planning time dropped by [X%], [N] people use it [daily/weekly], and managers see who is out [instantly]. I learned to design for the end user first.', tags: 'automation, Power Apps, ownership' },
    { title: 'Built the team utilization dashboard', q: 'Tell me about a data product you built that people actually used.', s: 'Our team had no single view of utilization — [numbers were collected manually in N places].', t: 'Give leaders one trusted, self-serve view of utilization.', a: 'I captured work data with Power Apps into SharePoint, automated updates with Power Automate, and built a Power BI dashboard showing [key metrics]. I agreed metric definitions with [stakeholders] first.', r: '[N] managers use it [weekly]; it saves about [X hours] of manual reporting per [week] and helped decide [example decision].', tags: 'dashboard, Power BI, stakeholders' },
    { title: 'Improved a contact-centre process with data', q: 'Describe a time you improved a process using data.', s: 'As Associate Analyst for contact-centre operations (Dec 2024–Sep 2026), [metric, e.g. repeat contacts] was [problem].', t: 'Find the root cause and recommend a fix the operations team would adopt.', a: 'I wrote SQL on BigQuery to analyse [N months] of [contact data], found that [pattern], and built a Power BI view so the ops team could see it. I worked with [team] to change [process step].', r: '[Metric] improved by [X%] over [period], and the analysis became a [regular report / standard process].', tags: 'process improvement, BigQuery, business analysis' },
    { title: 'Teaching myself data engineering', q: 'Tell me about a time you learned something new quickly. / Why data engineering?', s: 'As an analyst I used BigQuery for reports, but I wanted to build the pipelines behind them.', t: 'Become job-ready for Data / Analytics Engineering while working full time.', a: 'I studied every morning — BigQuery deeply (partitioning, clustering, MERGE, window functions), then dbt and Python — building on my PG Program in Data Science & Engineering and MSc in Financial Engineering. I built [project: e.g. GCS → BigQuery → dbt pipeline with tests] on [dataset].', r: '[Project link on GitHub]; [N] SQL interview problems solved; I now [apply this at work: example].', tags: 'learning, BigQuery, dbt, growth' },
  ];
  function seedStories() { const j = J(); if (!j.storiesSeeded) { j.storiesSeeded = true; if (!j.stories.length) j.stories = SEED_STORIES().map(s => ({ id: uid(), draft: true, ...s })); save(); } }
  VIEWS.stories = (el) => {
    micOff(); seedStories();
    const L = J().stories;
    el.innerHTML = topbar('🌟 STAR story bank', 'Situation · Task · Action · Result') + `<div class="glass small"><b>Why this matters:</b> most behavioural questions can be answered with 5–6 strong stories. Fill the <b>[brackets]</b> with your real numbers — never guess.</div>
    <button class="btn" id="snew">＋ New story</button>
    ${L.map(s => `<div class="glass jstory" data-s="${s.id}"><div class="row between"><b>${esc(s.title)}</b>${s.draft ? '<span class="pill">✏️ draft — fill the [brackets]</span>' : '<span class="pill">✅ ready</span>'}</div><div class="small muted">❓ ${esc(s.q)}</div>${s.tags ? `<div class="small muted">🏷️ ${esc(s.tags)}</div>` : ''}</div>`).join('')}`;
    wireBack(el);
    $('#snew', el).onclick = () => sub(el, 'story', {});
    $$('.jstory', el).forEach(c => c.onclick = () => sub(el, 'story', { id: c.dataset.s }));
  };
  let storyTick = null;
  VIEWS.story = (el, p) => {
    micOff(); seedStories();
    const L = J().stories, st = L.find(x => x.id === p.id), v = st || {};
    const F = [['sti', 'title', 'Title', 'input'], ['stq', 'q', 'Question it answers', 'input'], ['sts', 's', 'S — Situation (context, 1–2 lines)', 'textarea'], ['stt', 't', 'T — Task (your goal)', 'textarea'], ['sta', 'a', 'A — Action (what YOU did — say "I")', 'textarea'], ['str', 'r', 'R — Result (numbers! use [X%] until you know)', 'textarea'], ['stg', 'tags', 'Tags (comma separated)', 'input']];
    el.innerHTML = topbar(st ? st.title : 'New STAR story', st && st.draft ? 'draft — fill the [brackets]' : 'Aim for a 90-second answer') + `<div class="glass">${F.map(([id, k, lb, tg], i) => `<label${i ? '' : ' style="margin-top:0"'}>${lb}</label>${tg === 'input' ? `<input id="${id}" value="${esc(v[k])}">` : `<textarea id="${id}">${esc(v[k])}</textarea>`}`).join('')}</div>
    <button class="btn" id="ssave">💾 Save story</button>
    <div class="glass"><b>🎤 Practise out loud</b><p class="small muted">Listen once, then tell it in your own words. Aim for 90 seconds, max 2.</p><div class="timer hide" id="scd">2:00</div><div class="row wrap"><button class="btn small blue" id="sprac">🎤 Practise aloud</button>${hasKey() ? '<button class="btn small ghost" id="simp">🤖 Improve with AI</button>' : ''}</div>${hasKey() ? '' : aiNote}<div id="sout"></div>
    ${v.spoken ? `<details><summary>🗣️ My 90-second spoken version</summary><p style="white-space:pre-wrap">${esc(v.spoken)}</p></details>` : ''}</div>
    ${st ? '<button class="btn ghost" id="sdel">🗑️ Delete story</button>' : ''}`;
    wireBack(el);
    const val = () => Object.fromEntries(F.map(([id, k]) => [k, $('#' + id, el).value.trim()]));
    const text = x => `${x.title}. Situation: ${x.s} Task: ${x.t} Action: ${x.a} Result: ${x.r}`.replace(/\[([^\]]*)\]/g, '$1');
    $('#ssave', el).onclick = () => {
      const x = val(); if (!x.title) return toast('Give the story a title');
      const o = st || { id: uid() }; Object.assign(o, x, { draft: /\[[^\]]*\]/.test(x.s + x.t + x.a + x.r), at: today() });
      if (!st) L.unshift(o); save(); toast(o.draft ? '💾 Saved — still has [brackets] to fill' : '💾 Saved — story ready ✅');
      if (!st) go('story', { id: o.id }, false);
    };
    $('#sprac', el).onclick = () => {
      speak(text(val()), true, 'calm');
      const cd = $('#scd', el); cd.classList.remove('hide'); let left = 120; cd.textContent = '2:00';
      if (storyTick) clearInterval(storyTick);
      storyTick = setInterval(() => { if (!cd.parentNode || !$('#scd')) { clearInterval(storyTick); return; } left--; cd.textContent = `${Math.floor(left / 60)}:${pad(left % 60)}`; if (left <= 0) { clearInterval(storyTick); beep('good'); toast('⏱️ Time! Could you tell it in under 2 min? Do it once more tomorrow.', 3500); } }, 1000);
    };
    if ($('#simp', el)) $('#simp', el).onclick = async () => {
      const x = val(), out = $('#sout', el); out.innerHTML = '<p class="muted">🤖 tightening your story…</p>';
      try {
        const r = await gemini([{ role: 'user', text: `Turn this STAR story into a natural, confident 90-second SPOKEN interview answer (about 200–230 words) for a Data / Analytics Engineer interview.\nRules: keep every fact; keep every [bracket] placeholder exactly as written; NEVER invent numbers, tools or results; simple English; first person; Situation → Task → Action → Result → one-line lesson.\n\nQuestion: ${x.q}\nTitle: ${x.title}\nS: ${x.s}\nT: ${x.t}\nA: ${x.a}\nR: ${x.r}` }], `You are a friendly interview coach for ${S.name}, an analyst in Bengaluru moving into data engineering. Be honest and concise.`);
        out.innerHTML = `<div class="feedback ok" style="white-space:pre-wrap">${esc(r)}</div><div class="row wrap"><button class="btn small green" id="skeep">💾 Keep as my spoken version</button><button class="btn small ghost" id="scopy">📋 Copy</button><button class="btn small ghost" id="ssay">🔊 Hear it</button></div>`;
        $('#skeep', out).onclick = () => { if (!st) return toast('Save the story first'); st.spoken = r; save(); toast('💾 Kept'); go('story', { id: st.id }, false); };
        $('#scopy', out).onclick = () => copyText(r);
        $('#ssay', out).onclick = () => speak(r, true, 'calm');
      } catch (e) { out.innerHTML = `<div class="feedback no">${esc(e.message)}</div>`; }
    };
    if ($('#sdel', el)) $('#sdel', el).onclick = () => { if (!confirm('Delete this story?')) return; J().stories = L.filter(x => x !== st); save(); back(); };
  };

  // ---------- resume bullets ----------
  const VERBS = ['Automated', 'Built', 'Designed', 'Developed', 'Engineered', 'Optimized', 'Streamlined', 'Migrated', 'Modeled', 'Orchestrated', 'Reduced', 'Delivered', 'Implemented', 'Analysed', 'Standardised', 'Led'];
  const EX_BULLETS = [
    'Automated team leave tracking using Power Apps, a SharePoint list and Power Automate, cutting manual follow-ups by [X%] for a team of [N].',
    'Built a team utilization dashboard (Power BI + Power Apps + Power Automate on SharePoint), giving [N] managers a self-serve [weekly] view and saving [X] hours of manual reporting per [week].',
    'Wrote BigQuery SQL (CTEs, window functions) to analyse [N] contact-centre records, uncovering [insight] that reduced [metric] by [X%].',
    'Designed [N] Power BI dashboards for contact-centre operations used by [N] stakeholders to track [KPIs], replacing [manual Excel reports].',
    'Built an end-to-end ELT pipeline on GCP (Cloud Storage → BigQuery → dbt) with [N] tested models and partitioned, clustered tables, cutting query bytes scanned by [X%] (personal project).',
  ];
  VIEWS.bullets = (el) => {
    micOff();
    const j = J();
    el.innerHTML = topbar('✍️ Resume bullet builder', 'Verb + what + tools + result + scale') + `<div class="glass">
    <label style="margin-top:0">Action verb</label><select id="bv">${VERBS.map(x => `<option>${x}</option>`).join('')}</select>
    <label>What did you do?</label><input id="bw" placeholder="team leave tracking">
    <label>Tools</label><input id="bt" placeholder="Power Apps and Power Automate">
    <label>Result / metric</label><input id="br" placeholder="cutting manual work by [N%]">
    <label>Scale</label><input id="bs" placeholder="[N] team members">
    <div class="feedback ok" id="bp"></div>
    <div class="row wrap"><button class="btn small green" id="bsave">💾 Save bullet</button><button class="btn small ghost" id="bcopy">📋 Copy</button>${hasKey() ? '<button class="btn small blue" id="bai">🤖 Make it stronger</button>' : ''}</div>${hasKey() ? '' : aiNote}<div id="bout"></div></div>
    <h2>💾 My bullets (${j.bullets.length})</h2>${j.bullets.length ? j.bullets.map(b => `<div class="glass small"><p style="margin:0 0 6px">• ${esc(b.text)}</p><button class="btn small ghost" data-cp="${b.id}">📋 Copy</button><button class="btn small ghost" data-del="${b.id}">🗑️</button></div>`).join('') : '<p class="small muted">Nothing saved yet.</p>'}
    <h2>💡 Example drafts for DE / AE roles</h2><p class="small muted">Replace every [bracket] with a real number from your work — never guess.</p>
    ${EX_BULLETS.map((t, i) => `<div class="glass small"><p style="margin:0 0 6px">• ${esc(t)}</p><button class="btn small ghost" data-ex="${i}">＋ Save</button><button class="btn small ghost" data-exc="${i}">📋 Copy</button></div>`).join('')}`;
    wireBack(el);
    const ids = ['bw', 'bt', 'br', 'bs'];
    const build = () => { const [w, t, r, s] = ids.map(i => $('#' + i, el).value.trim()); if (!w) return ''; return `${$('#bv', el).value} ${w}${t ? ` using ${t}` : ''}${r ? `, ${r}` : ''}${s ? ` for ${s}` : ''}.`; };
    const upd = () => { const t = build(); $('#bp', el).innerHTML = t ? `• ${esc(t)}` : '<span class="muted">Preview: e.g. "Automated X using Y, cutting Z by [N%] for [N users]"</span>'; };
    ids.forEach(i => $('#' + i, el).oninput = upd); $('#bv', el).onchange = upd; upd();
    const saveB = t => { j.bullets.unshift({ id: uid(), text: t, at: today() }); save(); toast('💾 Bullet saved'); go('bullets', {}, false); };
    $('#bsave', el).onclick = () => { const t = build(); if (!t) return toast('Fill in "What did you do?" first'); saveB(t); };
    $('#bcopy', el).onclick = () => { const t = build(); if (t) copyText(t); };
    $$('[data-cp]', el).forEach(b => b.onclick = () => { const x = j.bullets.find(y => y.id === b.dataset.cp); if (x) copyText(x.text); });
    $$('[data-del]', el).forEach(b => b.onclick = () => { if (!confirm('Delete this bullet?')) return; j.bullets = j.bullets.filter(y => y.id !== b.dataset.del); save(); go('bullets', {}, false); });
    $$('[data-ex]', el).forEach(b => b.onclick = () => saveB(EX_BULLETS[+b.dataset.ex]));
    $$('[data-exc]', el).forEach(b => b.onclick = () => copyText(EX_BULLETS[+b.dataset.exc]));
    if ($('#bai', el)) $('#bai', el).onclick = async () => {
      const t = build(); if (!t) return toast('Write a bullet first');
      const out = $('#bout', el); out.innerHTML = '<p class="muted">🤖 sharpening…</p>';
      try {
        const r = await gemini([{ role: 'user', text: `Rewrite this resume bullet into 3 stronger, ATS-friendly variants for a Data Engineer / Analytics Engineer resume (GCP, BigQuery, dbt, Python keywords where truthful). Rules: start with a strong past-tense verb; one line each (under 30 words); keep every [bracket] placeholder; NEVER invent numbers, tools or results. Reply with exactly 3 lines starting "1.", "2.", "3.".\n\nBullet: ${t}` }], 'You are an expert tech resume writer. Be truthful and concise.');
        const vs = r.split('\n').map(x => x.replace(/^\s*(\d[.)]|[-*•])\s*/, '').trim()).filter(x => x.length > 8).slice(0, 3);
        out.innerHTML = vs.map((x, i) => `<div class="feedback ok small">${esc(x)}<br><button class="btn small ghost" data-v="${i}">＋ Save</button><button class="btn small ghost" data-vc="${i}">📋 Copy</button></div>`).join('') || `<div class="feedback ok" style="white-space:pre-wrap">${esc(r)}</div>`;
        $$('[data-v]', out).forEach(b => b.onclick = () => saveB(vs[+b.dataset.v]));
        $$('[data-vc]', out).forEach(b => b.onclick = () => copyText(vs[+b.dataset.vc]));
      } catch (e) { out.innerHTML = `<div class="feedback no">${esc(e.message)}</div>`; }
    };
  };

  // ---------- where to apply ----------
  const WHERE = [
    ['LinkedIn Jobs', 'Search "Data Engineer", "Analytics Engineer", "BigQuery", "dbt". Filters: Bengaluru / Remote, Past week, Experience level. Save searches and turn on job alerts.'],
    ['LinkedIn profile', 'Headline: "Analyst → Data / Analytics Engineer | BigQuery · SQL · dbt · Python". Turn on Open to Work (recruiters only).'],
    ['Naukri', 'Complete profile, add keywords (BigQuery, GCP, dbt, Python, ETL, data pipelines). Update it often — fresh profiles rank higher.'],
    ['Instahyre', 'Good for product companies; recruiters reach out to you. Keep your skills list sharp.'],
    ['Wellfound (AngelList)', 'Startups that need people who can do analytics + engineering.'],
    ['Company career pages', 'List [10–20] target companies that use GCP / BigQuery. Check their careers pages weekly.'],
    ['Referrals', 'Ask LinkedIn alumni (Great Learning, WorldQuant, your college) and ex-colleagues. A referral often gets far more replies than a cold apply.'],
    ['Recruiter outreach', 'Message 2–3 recruiters a week with the template below. Short, specific, polite.'],
    ['Portfolio', 'Pin 1–2 GitHub projects (BigQuery + dbt pipeline with tests, README with diagram). Link them on your resume.'],
  ];
  const TEMPLATE = () => `Hi [Name], I'm ${S.name || 'Sujan'}, an Analyst at Lowe's India (Bengaluru) moving into data engineering. I work with SQL on BigQuery and Power BI, and I've built [project: GCS → BigQuery → dbt pipeline with tests]. I saw the [Role] opening at [Company] and would love to be considered. Could we have a quick chat, or could you point me to the right person? Resume: [link]. Thank you!`;
  const REFTEMPLATE = () => `Hi [Name], hope you're doing well! I'm applying for the [Role] role at [Company] ([job link]). I have [N] years in analytics (BigQuery SQL, Power BI, automation) and I'm moving into data engineering. Would you be comfortable referring me? Happy to send my resume and a 2-line summary. Thanks a lot!`;
  VIEWS.whereapply = (el) => {
    micOff();
    const j = J(); j.where = j.where || {};
    el.innerHTML = topbar('🧭 Where to apply', 'Tick each channel once it\'s set up') + WHERE.map(([h, d], i) => `<div class="glass"><label class="row" style="margin:0;align-items:flex-start"><input type="checkbox" data-w="${i}" style="width:auto;margin-top:4px"${j.where[i] ? ' checked' : ''}><span class="grow"><b>${esc(h)}</b><br><span class="small muted">${esc(d)}</span></span></label></div>`).join('') +
      `<div class="card glow"><b>✉️ Recruiter message</b><p class="small" style="white-space:pre-wrap">${esc(TEMPLATE())}</p><button class="btn small ghost" id="cpt">📋 Copy</button></div>
      <div class="card"><b>🤝 Referral request</b><p class="small" style="white-space:pre-wrap">${esc(REFTEMPLATE())}</p><button class="btn small ghost" id="cpr">📋 Copy</button></div>
      <p class="small muted center">Tip: research the salary band for each role (Glassdoor, AmbitionBox, recruiters) before you talk numbers.</p>`;
    wireBack(el);
    $$('[data-w]', el).forEach(c => c.onchange = c.onclick = () => { j.where[c.dataset.w] = !!c.checked; save(); });
    $('#cpt', el).onclick = () => copyText(TEMPLATE()); $('#cpr', el).onclick = () => copyText(REFTEMPLATE());
  };

  // ---------- mock interview ----------
  const Q = (q, ...k) => ({ q, k });
  const IQ = {
    sql: [
      Q('What is the difference between WHERE, HAVING and QUALIFY?', 'WHERE filters rows before grouping', 'HAVING filters groups after GROUP BY (can use aggregates)', 'QUALIFY filters on window-function results', 'Order: FROM → WHERE → GROUP BY → HAVING → window → QUALIFY → SELECT → ORDER BY → LIMIT'),
      Q('How do you get the latest row per customer in BigQuery?', 'ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY updated_at DESC)', 'Keep row number 1 with QUALIFY (or a subquery / CTE)', 'Add a tie-breaker column in ORDER BY so the result is deterministic', 'Alternative: ARRAY_AGG(t ORDER BY updated_at DESC LIMIT 1)[OFFSET(0)]'),
      Q('Explain ROW_NUMBER vs RANK vs DENSE_RANK.', 'ROW_NUMBER: always unique 1,2,3 even for ties', 'RANK: ties share a number, then it skips (1,1,3)', 'DENSE_RANK: ties share a number, no gaps (1,1,2)', 'Use case: top-N per group, dedupe → ROW_NUMBER'),
      Q('How does BigQuery charge for queries, and how do you reduce the cost?', 'On-demand pricing bills bytes processed — only the columns you read', 'Avoid SELECT *; pick needed columns', 'LIMIT usually does NOT reduce bytes scanned', 'Filter on partition columns, use clustering; check the estimate (dry run) first', 'Use maximum bytes billed; preview tables instead of SELECT *; capacity pricing (slots) is the other model'),
      Q('What is the difference between partitioning and clustering?', 'Partitioning splits a table into segments by a DATE/TIMESTAMP/DATETIME column, ingestion time or integer range', 'Queries that filter on the partition column scan only matching partitions (pruning)', 'Clustering sorts data inside storage blocks by up to 4 columns; filters on them skip blocks', 'Partition = coarse, predictable cost; cluster = fine-grained, good for high-cardinality columns like customer_id', 'Use both together; require_partition_filter prevents full scans'),
      Q('You LEFT JOIN orders to returns and add WHERE returns.status = "approved". What goes wrong?', 'The WHERE filter removes rows where the right side is NULL', 'So the LEFT JOIN behaves like an INNER JOIN', 'Fix: move the condition into the ON clause', 'Or filter the right table in a CTE before joining'),
      Q('How do NULLs trip people up in SQL?', 'NULL = NULL is not TRUE — use IS NULL', 'COUNT(col) skips NULLs; COUNT(*) counts all rows', 'NOT IN with a NULL in the list returns no rows — use NOT EXISTS', 'Use COALESCE / IFNULL for defaults; aggregates ignore NULLs'),
      Q('How do you work with arrays (repeated fields) in BigQuery?', 'Arrays and STRUCTs store nested, repeated data in one row', 'UNNEST turns an array into rows', 'CROSS JOIN UNNEST drops rows with empty arrays; LEFT JOIN UNNEST keeps them', 'WITH OFFSET gives the position; ARRAY_AGG builds arrays back'),
      Q('Write a running total and a 7-day moving average of daily sales.', 'SUM(sales) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)', 'AVG(sales) OVER (ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)', 'Aggregate to one row per day first', 'Missing days break ROWS logic — build a date spine with GENERATE_DATE_ARRAY and LEFT JOIN'),
      Q('How do you find and remove duplicate rows?', 'Find: GROUP BY the key columns HAVING COUNT(*) > 1', 'Dedupe: ROW_NUMBER() OVER (PARTITION BY key ORDER BY loaded_at DESC) and keep 1 (QUALIFY)', 'Full-row duplicates: SELECT DISTINCT', 'Write the result with CREATE OR REPLACE TABLE … AS SELECT, and fix the source of duplicates'),
      Q('What does MERGE do and when do you use it?', 'Upsert in one statement: WHEN MATCHED THEN UPDATE, WHEN NOT MATCHED THEN INSERT', 'WHEN NOT MATCHED BY SOURCE can DELETE', 'If several source rows match the same target row, MERGE fails — dedupe the source first', 'Used for incremental loads and SCD; filter target partitions to cut cost'),
      Q('CTE vs view vs materialized view vs temp table — when would you use each?', 'CTE (WITH): readability inside one query, not stored', 'View: saved query, no data stored, runs every time', 'Materialized view: precomputed results BigQuery keeps fresh; limited SQL; good for repeated aggregates', 'Temp table: stores intermediate results inside a script/session'),
      Q('What are SAFE_DIVIDE and SAFE_CAST for?', 'They return NULL instead of raising an error', 'SAFE_DIVIDE(a, b) avoids divide-by-zero', 'SAFE_CAST handles bad strings when converting types', 'SAFE. prefix works on many functions, e.g. SAFE.PARSE_DATE'),
      Q('How would you calculate month-over-month revenue growth?', 'Aggregate revenue by DATE_TRUNC(order_date, MONTH)', 'LAG(revenue) OVER (ORDER BY month) gives last month', 'Growth = SAFE_DIVIDE(revenue - prev, prev)', 'Watch missing months and the first month (NULL)'),
      Q('Explain DATE, DATETIME and TIMESTAMP in BigQuery.', 'DATE: calendar day only', 'DATETIME: date + time with no time zone', 'TIMESTAMP: an exact moment, stored in UTC', 'Convert for India with DATE(ts, "Asia/Kolkata") — otherwise days split at UTC midnight'),
      Q('When would you use APPROX_COUNT_DISTINCT?', 'On huge tables when an estimate is fine (dashboards, trends)', 'Faster and uses less memory than COUNT(DISTINCT)', 'Uses the HyperLogLog++ algorithm; result has a small statistical error', 'Use exact COUNT(DISTINCT) for finance or reconciliation'),
    ],
    de: [
      Q('Design a daily pipeline that brings orders from a source database into BigQuery for reporting.', 'Extract: batch export to Cloud Storage, or change data capture (e.g. Datastream)', 'Land raw data unchanged (raw / bronze layer)', 'Transform in BigQuery with dbt: staging → intermediate → marts', 'Orchestrate & schedule (Cloud Composer / Airflow); retries and alerts', 'Make it idempotent, add data-quality tests, partition big tables'),
      Q('How do you build an incremental load instead of reloading everything daily?', 'Track a watermark such as updated_at or an ID', 'Load only new / changed rows, then MERGE into the target on a unique key', 'Use a lookback window (e.g. last 3 days) for late data', 'In dbt: materialized="incremental", is_incremental(), unique_key', 'Must be idempotent — re-running gives the same result'),
      Q('Explain Slowly Changing Dimensions Type 1 vs Type 2.', 'Type 1: overwrite the old value — no history', 'Type 2: add a new row per change with valid_from, valid_to, is_current', 'Facts join to the version valid at the event time', 'dbt snapshots implement Type 2 (timestamp or check strategy)'),
      Q('Your team\'s BigQuery bill doubled. How do you control cost?', 'Find top queries with INFORMATION_SCHEMA.JOBS (bytes billed, user)', 'Partition + cluster big tables; require_partition_filter', 'Stop SELECT *; build smaller aggregate tables for dashboards', 'Set maximum bytes billed and custom quotas', 'Consider capacity (slot) pricing for steady heavy use; expire staging tables'),
      Q('What is dbt and why do teams use it?', 'Transform data with SELECT-based SQL models in the warehouse (the T in ELT)', 'ref() builds the dependency graph (DAG) and lineage', 'Materializations: view, table, incremental, ephemeral (and materialized_view)', 'Built-in tests: unique, not_null, accepted_values, relationships', 'Version control, docs, CI and dev/prod environments'),
      Q('How do you make sure data is correct (data quality)?', 'Tests on keys (unique, not null), ranges and relationships', 'Freshness checks on sources', 'Row-count / total reconciliation against the source', 'Decide error vs warn severity; alert the right people', 'Quarantine bad rows; data contracts with source teams'),
      Q('What does an orchestrator like Airflow / Cloud Composer do?', 'Runs tasks in order as a DAG with dependencies', 'Scheduling, retries, alerts on failure', 'Backfills for past dates', 'Tasks should be idempotent and small', 'Push heavy work down to BigQuery, not the Airflow workers'),
      Q('Batch vs streaming — how do you choose?', 'Start from the business latency need (daily? minutes? seconds?)', 'Batch is simpler and cheaper', 'Streaming on GCP: Pub/Sub → Dataflow → BigQuery (Storage Write API), or a Pub/Sub BigQuery subscription for simple cases', 'Streaming adds complexity: duplicates, late events, cost', 'Micro-batch (every 15 min) is often enough'),
      Q('Design a data model for retail sales analytics.', 'Declare the grain first (e.g. one row per order line)', 'Fact table: quantities, amounts, keys, dates', 'Dimensions: product, store, customer, date', 'Star schema is easy for BI; BigQuery also handles wide / nested tables well', 'Partition the fact by date, cluster by common filters'),
      Q('An overnight job failed and dashboards are stale. Walk me through what you do.', 'Check alerts and logs; find the failing step', 'Find the root cause (late source, schema change, quota, bad data)', 'Tell stakeholders early with an ETA', 'Fix, then rerun / backfill safely (idempotent)', 'Prevent: add a test or alert; short post-mortem'),
      Q('A source system adds a column and changes a data type. How do you handle schema changes?', 'BigQuery allows adding NULLABLE columns and relaxing REQUIRED → NULLABLE', 'Type changes usually need a table rewrite or a cast in staging', 'Catch changes early with tests / contracts and alerts', 'dbt incremental on_schema_change: ignore (default), append_new_columns, sync_all_columns, fail', 'Agree changes with the source team'),
      Q('How do you handle duplicate and late-arriving events?', 'Deduplicate on an event_id with ROW_NUMBER (keep latest)', 'Partition by event date, not load date', 'Reprocess a lookback window of recent partitions', 'MERGE on the key so reruns are safe'),
      Q('ETL vs ELT — what is the difference?', 'ETL: transform before loading into the warehouse', 'ELT: load raw first, transform inside the warehouse (BigQuery + dbt)', 'ELT keeps raw data so you can replay and fix logic later', 'ETL still useful for masking sensitive data or heavy cleaning before load'),
      Q('You need to backfill one year of history for a new model. How?', 'Estimate cost first (dry run)', 'Run in batches, e.g. month by month / partition by partition', 'Make the job idempotent so failed batches can rerun', 'Validate counts and totals against the source', 'In dbt: --full-refresh, date-range variables, or the microbatch incremental strategy (--event-time-start / --event-time-end)'),
      Q('How do you secure sensitive data in BigQuery?', 'IAM with least privilege at project / dataset / table level', 'Authorized views to share only some columns or rows', 'Row-level security (row access policies)', 'Column-level security with policy tags and data masking', 'Audit logs; keep PII out of dev'),
      Q('How would you partition and cluster a very large events table?', 'Partition by event DATE (daily) — most queries filter on time', 'Cluster by common filters, e.g. user_id, event_name', 'Turn on require_partition_filter', 'Avoid too many tiny partitions; hourly only if really needed', 'Set partition expiration if old data isn\'t needed'),
    ],
    beh: [
      Q('Tell me about yourself.', 'Present: Analyst at Lowe\'s India — automation (Power Apps / Automate) and dashboards', 'Past: contact-centre analytics, SQL on BigQuery, Power BI', 'Future: why data engineering + what you built (BigQuery, dbt, Python project)', 'Keep it 60–90 seconds; end with why THIS role'),
      Q('Why do you want to move from analyst to data engineering?', 'You enjoy building the pipelines behind reports', 'Proof: automations you built, BigQuery work, personal projects', 'Analyst background = you understand business users', 'Show steady learning (PG program, daily practice), not just salary'),
      Q('Tell me about a time you automated a manual process.', 'Use your leave-tracker STAR story', 'Situation & task short; action detailed with "I"', 'Tools: Power Apps, SharePoint list, Power Automate', 'Result with [real numbers]; what you learned'),
      Q('Tell me about something you built that people actually used.', 'Utilization dashboard STAR story', 'How you gathered requirements and agreed metrics', 'Adoption: who uses it and how often [N]', 'Impact on decisions or time saved [X hours]'),
      Q('Describe a time you improved a process using data.', 'Contact-centre story: the problem metric', 'Your BigQuery SQL analysis and the root cause you found', 'How you convinced the ops team', 'Measured result [X%]'),
      Q('Tell me about a time you learned a new tool quickly.', 'Your self-taught BigQuery / dbt / Python journey', 'Your system: daily practice, projects, spaced review', 'Something concrete you built', 'How you apply it at work'),
      Q('Tell me about a mistake you made with data.', 'Pick a real, small but honest mistake', 'Own it — no blaming', 'How you fixed it fast and told people', 'What you changed so it can\'t repeat (checks, tests)'),
      Q('Tell me about a disagreement with a stakeholder or manager.', 'Stay respectful; focus on the goal, not ego', 'Used data to understand both views', 'Found a compromise or ran a small test', 'Result and relationship afterwards'),
      Q('How do you handle conflicting priorities and tight deadlines?', 'Clarify impact and deadlines with stakeholders', 'Prioritise (urgent vs important) and say what will slip', 'Communicate early', 'Real example with result'),
      Q('Explain a technical concept to a non-technical person — for example, what a data pipeline is.', 'Use an everyday analogy (water pipes, a kitchen)', 'Say why it matters to them (fresh, trusted numbers)', 'No jargon; check understanding', 'Short and clear'),
      Q('Tell me about a time the requirements were unclear.', 'Asked questions; wrote down assumptions', 'Built a quick prototype / mock-up to get feedback', 'Iterated with the user', 'Result: fewer rework cycles'),
      Q('What is your biggest professional achievement so far?', 'Pick one with clear impact', 'Your personal role in it', 'Numbers [X%], [N users]', 'Link it to the job you want'),
      Q('Where do you see yourself in 3–5 years?', 'Strong data / analytics engineer owning reliable pipelines', 'Growing towards senior / mentoring others', 'Aligned with the company\'s data growth', 'Honest and ambitious, not vague'),
      Q('You don\'t have "Data Engineer" in your title. Why should we hire you?', 'Real overlap: SQL on BigQuery, automation, building tools people use', 'Projects that show pipelines, dbt, testing', 'Business understanding from analyst work', 'Fast learner with proof'),
      Q('What are your salary expectations?', 'Research the market range for the role and city first', 'Give a range based on the role\'s scope and market, not your current pay', 'Say you\'re flexible on total compensation (bonus, learning, growth)', 'It\'s fine to ask for their budget first'),
      Q('Do you have any questions for us?', 'Always say yes — have 2–3 ready', 'Ask about the data stack and biggest data problem', 'Ask what success looks like in 90 days', 'Ask about team, reviews and learning'),
    ],
  };
  const MODES = [['sql', '🧮 SQL & BigQuery'], ['de', '🏗️ Data engineering scenarios'], ['beh', '🌟 Behavioural (STAR)'], ['mix', '🎲 Mixed']];
  const MODE_NAME = Object.fromEntries(MODES);
  const ALLQ = Object.entries(IQ).flatMap(([m, a]) => a.map(x => ({ ...x, m })));
  if (typeof window !== 'undefined') window.JOB_QUESTIONS = IQ;
  let IV = null; // {mode, res:[{q,score,m}], asked:[], cur}
  const ROUND = 5;
  function nextQ() {
    const pool = ALLQ.filter(x => (IV.mode === 'mix' || x.m === IV.mode) && !IV.asked.includes(x.q));
    const done = new Set(J().interviews.map(x => x.q)), fresh = pool.filter(x => !done.has(x.q));
    IV.cur = { ...pick(fresh.length ? fresh : pool.length ? pool : ALLQ.filter(x => IV.mode === 'mix' || x.m === IV.mode)), said: false };
    IV.asked.push(IV.cur.q);
  }
  VIEWS.interview = (el, p) => {
    micOff();
    const j = J();
    if (!p.run || !IV) {
      const H = j.interviews, by = m => H.filter(x => x.mode === m), avg = L => L.length ? Math.round(L.reduce((s, x) => s + x.score, 0) / L.length * 10) / 10 : '–';
      el.innerHTML = topbar('🎤 Mock interview', 'Speak your answers — interviews are spoken!') + `<div class="hero2 center"><div style="font-size:3rem">🎤</div><h2 class="gtext" style="margin:4px 0">Practise like it's real</h2><p class="small muted">${ROUND} questions per round. I read each question aloud — answer by voice or typing, then get graded.</p></div>
      ${MODES.map(([m, n]) => `<button class="btn ${m === 'mix' ? '' : 'ghost'}" data-mode="${m}">${n}<span class="small muted"> · avg ${avg(m === 'mix' ? H : by(m))}</span></button>`).join('')}
      ${H.length ? `<details><summary>📜 Last answers (${H.length})</summary>${H.slice(-8).reverse().map(x => `<p class="small"><b>${x.score}/10</b> · ${esc(x.q)}</p>`).join('')}</details>` : ''}
      <p class="small muted">🎙️ The mic needs Chrome (or Edge) and a secure https:// page. Your browser will ask for permission the first time.</p>`;
      wireBack(el);
      $$('[data-mode]', el).forEach(b => b.onclick = () => { IV = { mode: b.dataset.mode, res: [], asked: [], cur: null }; go('interview', { run: 1 }, false); });
      return;
    }
    if (IV.res.length >= ROUND) return report(el);
    if (!IV.cur) nextQ();
    const c = IV.cur;
    el.innerHTML = topbar('🎤 Mock interview', `${MODE_NAME[IV.mode]} · question ${IV.res.length + 1} of ${ROUND}`) + `<div class="progress-top"><i style="width:${IV.res.length / ROUND * 100}%"></i></div>
    <div class="card glow jq"><span class="pill">${MODE_NAME[c.m] || MODE_NAME[IV.mode]}${c.ai ? ' · 🤖 AI' : ''}</span><h2 style="margin:12px 0">${md(c.q)}</h2><button class="btn small ghost" id="hear">🔊 Hear again</button></div>
    <div class="glass"><label style="margin-top:0">Your answer — speak or type</label><textarea id="ans" placeholder="Take a breath… then answer like you're in the room."></textarea>
    <div class="row wrap"><button class="btn small blue jmic" id="mic">🎙️ Speak answer</button><button class="btn small ghost" id="clr">🧽 Clear</button></div>
    <button class="btn green" id="grade">✅ Grade my answer</button><div id="gout"></div></div>
    <div class="row wrap"><button class="btn small ghost" id="skip">⏭ Skip question</button>${hasKey() ? '<button class="btn small ghost" id="aiq">🤖 New AI question</button>' : ''}<button class="btn small ghost" id="quit">🏁 End round</button></div>`;
    wireBack(el);
    if (!c.said) { c.said = true; speak(c.q, true, 'calm'); }
    const ans = $('#ans', el), gout = $('#gout', el);
    $('#hear', el).onclick = () => speak(c.q, true, 'calm');
    micInput($('#mic', el), ans);
    $('#clr', el).onclick = () => { ans.value = ''; };
    $('#skip', el).onclick = () => { IV.cur = null; go('interview', { run: 1 }, false); };
    $('#quit', el).onclick = () => { if (IV.res.length) return report(el); IV = null; go('interview', {}, false); };
    if ($('#aiq', el)) $('#aiq', el).onclick = async () => {
      gout.innerHTML = '<p class="muted">🤖 writing a fresh question…</p>';
      try {
        const r = await gemini([{ role: 'user', text: `Ask ONE new ${IV.mode === 'mix' ? 'SQL/BigQuery, data engineering or behavioural' : MODE_NAME[IV.mode]} interview question for a Data / Analytics Engineer role (GCP, BigQuery, dbt, Python) at a company in India. Medium difficulty. Not one of these: ${IV.asked.slice(-6).join(' | ')}.\nReply EXACTLY:\nQ: <question>\nKEY: <point>; <point>; <point>; <point>` }], 'You are a senior data engineering interviewer. Be accurate about BigQuery (GoogleSQL).');
        const q = pick1(r, 'Q'), k = pick1(r, 'KEY').split(/;\s*/).filter(Boolean);
        if (!q) throw new Error('AI gave an odd reply — try again.');
        IV.cur = { q, k: k.length ? k : ['Clear structure', 'Correct concepts', 'A real example'], m: IV.mode === 'mix' ? 'mix' : IV.mode, ai: true, said: false }; IV.asked.push(q);
        go('interview', { run: 1 }, false);
      } catch (e) { gout.innerHTML = `<div class="feedback no">${esc(e.message)}</div>`; }
    };
    const record = (score, answer) => {
      j.interviews.push({ at: new Date().toISOString(), mode: c.m, q: c.q, answer, score });
      if (j.interviews.length > 300) j.interviews = j.interviews.slice(-300);
      IV.res.push({ q: c.q, score, m: c.m }); save(); addXP(10, 'interview answer');
      if (score >= 8) beep('great'); else beep('good');
      const nb = document.createElement('button'); nb.className = 'btn'; nb.id = 'nextq'; nb.textContent = IV.res.length >= ROUND ? '📊 See my round report' : 'Next question ›';
      nb.onclick = () => { IV.cur = null; go('interview', { run: 1 }, false); }; gout.appendChild(nb);
    };
    const selfRate = (answer, note) => {
      gout.innerHTML = `${note ? `<div class="feedback no small">${esc(note)}</div>` : ''}<div class="feedback ok"><b>🔑 A strong answer covers:</b><ul class="small">${c.k.map(x => `<li>${md(x)}</li>`).join('')}</ul></div><b>How many did you hit? Rate yourself honestly:</b><div class="rate jrate" style="margin-top:8px">${[1, 2, 3, 4, 5].map(r => `<button data-rate="${r}" style="background:${['#ff5c7a', '#ff9f1c', '#ffd60a', '#3ee6a8', '#5cc8ff'][r - 1]}">${r}${r === 1 ? ' 😬' : r === 5 ? ' 🔥' : ''}</button>`).join('')}</div>`;
      $$('[data-rate]', gout).forEach(b => b.onclick = () => { $$('[data-rate]', gout).forEach(x => x.disabled = true); const s = 2 * +b.dataset.rate; toast(`Score ${s}/10`); record(s, answer); });
    };
    $('#grade', el).onclick = async () => {
      const answer = ans.value.trim(); if (!answer) { buzz(60); return toast('Answer first — speak or type ✍️'); }
      micOff(); $('#grade', el).disabled = true;
      if (!hasKey()) return selfRate(answer);
      gout.innerHTML = '<p class="muted">🤖 your interviewer is thinking…</p>';
      try {
        const r = await gemini([{ role: 'user', text: `Mode: ${MODE_NAME[c.m] || c.m}\nQuestion: ${c.q}\nKey points a strong answer covers: ${c.k.join('; ')}\nCandidate's answer (speech-to-text, ignore small transcription errors):\n${answer}\n\nGrade it. Reply EXACTLY in this format:\nSCORE: n/10\nGOOD: <what was good, 1-2 lines>\nMISSING: <what was missing or wrong, 1-3 short points>\nBETTER ANSWER: <a model answer the candidate could say in 60-90 seconds, simple spoken English. For behavioural questions use STAR and keep [brackets] for any number you don't know — never invent metrics.>` }],
          `You are a friendly senior data engineering interviewer at a good tech company in India, interviewing ${S.name} (an analyst moving into Data / Analytics Engineering: GCP, BigQuery, dbt, Python). Be honest but encouraging. Be accurate about BigQuery GoogleSQL. Simple English.`);
        const sc = parseScore(r);
        if (sc === null) return selfRate(answer, 'Could not read a score from the AI — rate yourself instead.');
        gout.innerHTML = `<div class="feedback ${sc >= 6 ? 'ok' : 'no'}"><div class="big" style="font-size:2.2rem">${sc}/10</div><div style="white-space:pre-wrap;font-weight:500">${fmtAI(r)}</div></div>`;
        const good = pick1(r, 'GOOD').split(/(?<=[.!])\s/)[0];
        speak(`You scored ${sc} out of 10. ${good}`, true, 'calm');
        record(sc, answer);
      } catch (e) { selfRate(answer, e.message); }
    };
  };
  function report(el) {
    const R = IV.res, avg = R.length ? Math.round(R.reduce((s, x) => s + x.score, 0) / R.length * 10) / 10 : 0;
    const weak = R.slice().sort((a, b) => a.score - b.score)[0];
    el.innerHTML = topbar('📊 Round report', MODE_NAME[IV.mode]) + `<div class="hero2 center"><div style="font-size:3.5rem">${avg >= 8 ? '🏆' : avg >= 6 ? '🎉' : '🌱'}</div><h1 class="gtext">Average ${avg}/10</h1><p class="muted">${avg >= 8 ? 'Interview-ready energy. Keep it sharp.' : avg >= 6 ? 'Solid. Polish the weak spot and you\'re there.' : 'Every pro started here. Practise the weak one again tomorrow.'}</p></div>
    ${weak ? `<div class="alert"><b>🩹 Weakest:</b> ${esc(weak.q)} (${weak.score}/10)</div>` : ''}
    <div class="glass">${R.map(x => `<div class="row between small" style="margin:6px 0"><span class="grow">${esc(x.q)}</span><b>${x.score}/10</b></div>`).join('') || '<p class="small muted">No graded answers.</p>'}</div>
    <button class="btn" id="again">🔁 New round</button><button class="btn ghost" id="hq">💼 Job Hunt HQ</button>`;
    wireBack(el);
    if (R.length) { confetti(avg >= 7 ? 160 : 60); speak(`Round done. Average ${avg} out of 10. ${avg >= 7 ? 'Great job!' : 'Practice makes it smooth. Go again tomorrow.'}`, true, avg >= 7 ? 'hype' : 'calm'); }
    const mode = IV.mode;
    $('#again', el).onclick = () => { IV = { mode, res: [], asked: [], cur: null }; go('interview', { run: 1 }, false); };
    $('#hq', el).onclick = () => { IV = null; go('jobs'); };
  }

  // ---------- explain it like a teacher (lesson finish hook) ----------
  window.LESSON_FINISH_HOOKS = window.LESSON_FINISH_HOOKS || [];
  window.LESSON_FINISH_HOOKS.push((c, l) => {
    const prev = J().explains[l.id], heads = (l.sections || []).map(s => s.h).filter(Boolean);
    const card = document.createElement('div'); card.className = 'card glow jfey';
    card.innerHTML = `<span class="pill">🧑‍🏫 Feynman check</span><h3 style="margin-top:10px">🎙️ Explain it like a teacher (30 sec, +15 XP)</h3><p class="small muted">Teach "${esc(l.title)}" to a friend, out loud. Gaps in your explanation = gaps in your memory.${prev ? ` Last score: <b>${prev.score}/10</b>` : ''}</p>
    <textarea id="feyt" placeholder="So basically, ${esc(l.title)} means…"></textarea><div class="row wrap"><button class="btn small blue jmic" id="feymic">🎙️ Speak</button></div><button class="btn green" id="feygo">✅ Grade me</button><div id="feyout"></div>`;
    c.appendChild(card);
    const ta = $('#feyt', card), out = $('#feyout', card);
    micInput($('#feymic', card), ta);
    const finish = score => {
      const j = J(), first = !j.explains[l.id];
      j.explains[l.id] = { score, at: today() }; save();
      if (first) addXP(15, 'explained like a teacher'); else toast(`🧑‍🏫 ${score}/10 saved`);
      if (score >= 8) { beep('great'); confetti(60); }
      const p = document.createElement('p'); p.className = 'small center'; p.innerHTML = `🧑‍🏫 Teaching score: <b>${score}/10</b> ${score >= 8 ? '— you really know this! 🔥' : '— the missed bits will stick better next time.'}`; out.appendChild(p);
    };
    const checklist = (note) => {
      if (!heads.length) return finish(ta.value.trim().split(/\s+/).length >= 25 ? 7 : 4);
      out.innerHTML = `${note ? `<div class="feedback no small">${esc(note)}</div>` : ''}<p class="small"><b>Tick every idea you explained:</b></p>${heads.map((h, i) => `<label class="row small" style="margin:6px 0;font-weight:600"><input type="checkbox" data-h="${i}" style="width:auto">${md(h)}</label>`).join('')}<button class="btn small green" id="feytick">✅ Score my checklist</button>`;
      $('#feytick', out).onclick = () => { $('#feytick', out).disabled = true; const t = $$('[data-h]', out).filter(x => x.checked).length; finish(Math.round(10 * t / heads.length)); };
    };
    $('#feygo', card).onclick = async () => {
      const said = ta.value.trim(); if (!said) { buzz(60); return toast('Say or type your explanation first 🎙️'); }
      micOff(); $('#feygo', card).disabled = true;
      if (!hasKey()) return checklist();
      out.innerHTML = '<p class="muted">🤖 listening like a student…</p>';
      const content = (l.sections || []).map(s => `${s.h}: ${s.p}`).join('\n').slice(0, 1500);
      try {
        const r = await gemini([{ role: 'user', text: `Lesson: ${l.title}\nSection headings: ${heads.join(' | ')}\nLesson content (excerpt):\n${content}\n\nMy spoken explanation (speech-to-text):\n${said}\n\nScore my explanation 1-10 for accuracy and completeness against the lesson. Reply EXACTLY:\nSCORE: n/10\nYOU NAILED: <1-2 short lines>\nYOU MISSED: <1-3 short points, very simple English>` }], 'You are a kind, honest BigQuery teacher checking a student\'s teach-back. Very simple English. Never invent facts.');
        const sc = parseScore(r);
        if (sc === null) return checklist('Could not read a score from the AI — use the checklist.');
        out.innerHTML = `<div class="feedback ${sc >= 6 ? 'ok' : 'no'}" style="white-space:pre-wrap;font-weight:500">${fmtAI(r)}</div>`;
        finish(sc);
      } catch (e) { checklist(e.message); }
    };
  });

  // ---------- entry points ----------
  const _home = VIEWS.home;
  VIEWS.home = (el) => {
    _home(el);
    try {
      const j = J(), n = j.dailyApplyGoal, k = todayApps();
      const card = document.createElement('div'); card.className = 'glass jhome'; card.id = 'jobcard';
      card.innerHTML = huntOn()
        ? `<div class="row between"><b>🎯 Today: apply to ${n} roles (${Math.min(k, n)}/${n})</b><button class="btn small green" id="jobgo">Tracker ›</button></div><div class="bar thin"><i style="width:${Math.min(100, k / n * 100)}%"></i></div>`
        : `<div class="row between"><span class="grow"><b>💼 Job Hunt HQ</b><span class="small muted"> — ${Math.max(0, daysBetween(today(), j.huntStart))} days until hunt mode</span></span><button class="btn small ghost" id="jobgo">Open ›</button></div>`;
      const st = $('#start', el);
      if (st && st.parentNode) st.parentNode.insertBefore(card, st.nextSibling || null); else el.appendChild(card);
      $('#jobgo', card).onclick = () => { stack = [{ view: 'home', params: {} }]; go(huntOn() ? 'tracker' : 'jobs'); };
    } catch (e) { console.error(e); }
  };
  const _me = VIEWS.me;
  VIEWS.me = (el) => {
    _me(el);
    const b = document.createElement('button'); b.className = 'btn'; b.id = 'jobhq'; b.textContent = '💼 Job Hunt HQ';
    b.onclick = () => go('jobs'); el.appendChild(b);
  };
})();
