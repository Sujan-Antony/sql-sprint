/* SQL Sprint engine: run the learner's GoogleSQL on the problem's sample tables inside the phone with DuckDB-WASM
   (lazy-loaded from jsDelivr), translate BigQuery-isms to DuckDB, auto-check results. Loaded after features.js. */
'use strict';

// ---------- lazy DuckDB-WASM loader ----------
const DUCK_URL = 'https://cdn.jsdelivr.net/npm/@duckdb/duckdb-wasm@1.29.0/+esm';
let sqeEngP = null, sqeReady = false;
const SQE_MACROS = [
  'CREATE OR REPLACE MACRO safe_divide(a, b) AS CASE WHEN b = 0 OR b IS NULL THEN NULL ELSE a / b END',
  'CREATE OR REPLACE MACRO safe_multiply(a, b) AS a * b',
  'CREATE OR REPLACE MACRO safe_add(a, b) AS a + b',
  'CREATE OR REPLACE MACRO safe_subtract(a, b) AS a - b',
  'CREATE OR REPLACE MACRO safe_negate(a) AS -a',
  "SET default_null_order = 'nulls_first_on_asc_last_on_desc'", // BigQuery: NULLs first in ASC, last in DESC
];
function sqeErr(msg) { const e = new Error(msg); e.engine = true; return e; }
async function sqeLoad() {
  if (typeof Worker === 'undefined' || typeof WebAssembly === 'undefined') throw sqeErr('This browser cannot run the in-phone SQL engine (it needs WebAssembly + Web Workers). Try Chrome on Android.');
  if (!(typeof navigator !== 'undefined' && navigator.onLine === false)) toast('⬇️ Downloading SQL engine (one time, a few MB)…', 4000);
  let duckdb, db, conn;
  try { duckdb = await new Function('u', 'return import(u)')(DUCK_URL); } catch (e) { throw sqeErr("Couldn't download the SQL engine from jsDelivr (cdn.jsdelivr.net). Check your internet — office Wi-Fi/VPN may block it — then tap Run again."); }
  try {
    const bundle = await duckdb.selectBundle(duckdb.getJsDelivrBundles());
    const workerUrl = URL.createObjectURL(new Blob([`importScripts("${bundle.mainWorker}");`], { type: 'text/javascript' }));
    db = new duckdb.AsyncDuckDB(new duckdb.ConsoleLogger(duckdb.LogLevel.WARNING), new Worker(workerUrl));
    await db.instantiate(bundle.mainModule, bundle.pthreadWorker); URL.revokeObjectURL(workerUrl);
    conn = await db.connect();
  } catch (e) { throw sqeErr('The SQL engine downloaded but could not start on this phone (' + (e && e.message || e) + '). Tap Run to try again.'); }
  for (const m of SQE_MACROS) { try { await conn.query(m); } catch (e) { console.warn('engine init', m, e); } }
  return {
    db, conn,
    async exec(sql) { await conn.query(sql); },
    async query(sql) {
      const q = String(sql).trim().replace(/;+\s*$/, '');
      try { await conn.query(`CREATE OR REPLACE TEMP TABLE __r AS ${q}\n`); }
      catch (e) { return sqeArrow(await conn.query(q)); } // not a plain SELECT: run as-is (its error is the useful one)
      const d = sqeArrow(await conn.query('DESCRIBE __r'));
      const sel = d.rows.map(([n, t]) => sqeNormCol(`"${String(n).replace(/"/g, '""')}"`, String(t))).join(', ');
      const out = sqeArrow(await conn.query(`SELECT ${sel || '*'} FROM __r`));
      out.cols = d.rows.map(r => r[0]); return out;
    },
  };
}
async function sqlEngine() {
  if (!sqeEngP) { sqeEngP = sqeLoad().then(e => { sqeReady = true; return e; }); sqeEngP.catch(() => { sqeEngP = null; }); }
  return sqeEngP;
}
if (typeof window !== 'undefined') window.__setSqlEngineForTest = fake => { sqeEngP = fake ? Promise.resolve(fake) : null; sqeReady = !!fake; };
// cast every result column to JS-friendly types inside DuckDB (avoids Arrow BigInt/Decimal/Date quirks)
function sqeNormCol(c, t) {
  const T = t.toUpperCase().trim(), NUM = /^(TINYINT|SMALLINT|INTEGER|INT|BIGINT|HUGEINT|UTINYINT|USMALLINT|UINTEGER|UBIGINT|UHUGEINT|FLOAT|REAL|DOUBLE|DECIMAL.*|NUMERIC.*)$/;
  if (/\[\]$/.test(T)) { const b = T.slice(0, -2); return NUM.test(b) ? `CAST(${c} AS DOUBLE[])` : /^(VARCHAR|BOOLEAN)$/.test(b) ? c : `CAST(${c} AS VARCHAR[])`; }
  if (T === 'DOUBLE' || T === 'VARCHAR' || T === 'BOOLEAN') return c;
  return NUM.test(T) ? `CAST(${c} AS DOUBLE)` : `CAST(${c} AS VARCHAR)`;
}
function sqeJs(v, type) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'bigint') return Number(v);
  if (v instanceof Date) return /Timestamp/i.test(type) ? v.toISOString().slice(0, 19).replace('T', ' ') : v.toISOString().slice(0, 10);
  if (typeof v === 'number') { if (/Date/i.test(type)) return new Date(v).toISOString().slice(0, 10); if (/Timestamp/i.test(type)) return new Date(v).toISOString().slice(0, 19).replace('T', ' '); return v; }
  if (typeof v === 'string' || typeof v === 'boolean') return v;
  if (/Decimal/i.test(type)) return Number(String(v));
  if (typeof v.toArray === 'function' || (typeof v[Symbol.iterator] === 'function' && /List|Array/i.test(type))) return Array.from(v).map(x => sqeJs(x, ''));
  if (typeof v.toJSON === 'function') return v.toJSON();
  return String(v);
}
function sqeArrow(t) {
  const f = t.schema.fields, n = t.numRows, vecs = f.map((_, i) => t.getChildAt(i)), rows = [];
  for (let r = 0; r < n; r++) rows.push(vecs.map((v, i) => sqeJs(v.get(r), String(f[i].type))));
  return { cols: f.map(x => x.name), rows };
}

// ---------- GoogleSQL → DuckDB translator ----------
let sqeLits = [], sqeU = 0;
const SQE_STOP = new Set('WITH ON LEFT RIGHT JOIN CROSS INNER FULL OUTER WHERE GROUP ORDER HAVING QUALIFY LIMIT UNION EXCEPT INTERSECT WINDOW USING AS NATURAL'.split(' '));
const SQE_DAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
const SQE_SUBDAY = /^(MICROSECOND|MILLISECOND|SECOND|MINUTE|HOUR)$/;
function sqeParen(s, k) { let d = 0; for (let i = k; i < s.length; i++) { if (s[i] === '(') d++; else if (s[i] === ')' && --d === 0) return i; } return -1; }
function sqeSplit(s) { // split on top-level commas
  const out = []; let d = 0, st = 0;
  for (let i = 0; i < s.length; i++) { const c = s[i]; if ('([{'.includes(c)) d++; else if (')]}'.includes(c)) d--; else if (c === ',' && d === 0) { out.push(s.slice(st, i).trim()); st = i + 1; } }
  if (s.trim() || out.length) out.push(s.slice(st).trim());
  return out;
}
function sqeLastAs(s) { // index of the last top-level " AS "
  let d = 0, at = -1; const re = /\(|\)|\bAS\b/gi; let m;
  while ((m = re.exec(s))) { if (m[0] === '(') d++; else if (m[0] === ')') d--; else if (d === 0) at = m.index; }
  return at;
}
const sqeLitOf = a => { const m = /^\u0001(\d+)\u0002$/.exec(String(a).trim()); return m ? +m[1] : -1; };
function sqeFmt(a) { const k = sqeLitOf(a); if (k >= 0) sqeLits[k] = sqeLits[k].replace(/%F/g, '%Y-%m-%d').replace(/%T/g, '%H:%M:%S'); return a; }
function sqeType(t) {
  return t.replace(/\bARRAY\s*<([^<>]*)>/gi, '$1[]').replace(/\b(INT64|INT|INTEGER|SMALLINT|BIGINT|TINYINT|BYTEINT)\b/gi, 'BIGINT').replace(/\bFLOAT64\b/gi, 'DOUBLE')
    .replace(/\b(BIG)?(NUMERIC|DECIMAL)\b\s*(\([^)]*\))?/gi, (m, b, n, p) => 'DECIMAL' + (p ? p.replace(/\s+/g, '') : '(38,9)'))
    .replace(/\bSTRING\b\s*(\(\s*\d+\s*\))?/gi, 'VARCHAR').replace(/\bBOOL\b/gi, 'BOOLEAN').replace(/\bBYTES\b/gi, 'BLOB').replace(/\bDATETIME\b/gi, 'TIMESTAMP');
}
function sqeIv(iv, sign) { // "INTERVAL n UNIT" → DuckDB interval expression
  const m = /^\s*INTERVAL\s+([\s\S]+?)\s+([A-Za-z]+)\s*$/i.exec(iv); if (!m) return null;
  let n = m[1].trim(), U = m[2].toUpperCase();
  if (U === 'QUARTER') { U = 'MONTH'; n = /^-?\d+$/.test(n) ? String(3 * n) : `(${n}) * 3`; }
  if (/^\d+$/.test(n)) return `${sign} INTERVAL ${n} ${U}`;
  if (/^-\d+$/.test(n)) return `${sign} INTERVAL (${n}) ${U}`;
  if (U === 'WEEK') { U = 'DAY'; n = `(${n}) * 7`; }
  const fn = { DAY: 'to_days', MONTH: 'to_months', YEAR: 'to_years', HOUR: 'to_hours', MINUTE: 'to_minutes', SECOND: 'to_seconds', MILLISECOND: 'to_milliseconds', MICROSECOND: 'to_microseconds' }[U];
  return fn ? `${sign} ${fn}(CAST(${n} AS INTEGER))` : null;
}
function sqeWeekStart(x, P) { // BigQuery WEEK = Sunday start; WEEK(MONDAY)/ISOWEEK = Monday start
  const m = /^WEEK(?:\((\w+)\))?$/.exec(P), day = P === 'ISOWEEK' ? 'MONDAY' : m ? (m[1] || 'SUNDAY') : null;
  if (!day) return null; const k = SQE_DAYS.indexOf(day); if (k < 0) return null;
  if (k === 1) return `CAST(date_trunc('week', ${x}) AS DATE)`;
  return k === 0 ? `(CAST(${x} AS DATE) - CAST(dayofweek(${x}) AS INTEGER))` : `(CAST(${x} AS DATE) - CAST((dayofweek(${x}) + ${7 - k}) % 7 AS INTEGER))`;
}
const sqeP = p => String(p || '').replace(/\s+/g, '').toUpperCase();
function sqeDiff(a, b, P, sub) {
  const wa = sqeWeekStart(a, P), wb = sqeWeekStart(b, P);
  if (wa) return `(date_diff('day', ${wb}, ${wa}) // 7)`;
  return `${sub ? 'date_sub' : 'date_diff'}('${P.toLowerCase()}', ${b}, ${a})`;
}
const sqeRen = name => c => `${name}(${sqeTx(c.inner)})`;
const SQE_H = {
  DATE_TRUNC: c => { const [x, p] = c.args(), P = sqeP(p); if (P === 'ISOYEAR') return `CAST(date_trunc('week', make_date(isoyear(${x}), 1, 4)) AS DATE)`; return sqeWeekStart(x, P) || `CAST(date_trunc('${P.toLowerCase()}', ${x}) AS DATE)`; },
  TIMESTAMP_TRUNC: c => { const [x, p] = c.args(), P = sqeP(p), w = sqeWeekStart(x, P); return w ? `CAST(${w} AS TIMESTAMP)` : `date_trunc('${P.toLowerCase()}', ${x})`; },
  DATE_DIFF: c => { const [a, b, p] = c.args(); return sqeDiff(a, b, sqeP(p), false); },
  DATETIME_DIFF: c => { const [a, b, p] = c.args(), P = sqeP(p); return sqeDiff(a, b, P, SQE_SUBDAY.test(P)); },
  TIMESTAMP_DIFF: c => { const [a, b, p] = c.args(); return `date_sub('${sqeP(p).toLowerCase()}', ${b}, ${a})`; },
  DATE_ADD: c => { const [d, iv] = c.args(), i = sqeIv(iv || '', '+'); return i && `CAST((${d} ${i}) AS DATE)`; },
  DATE_SUB: c => { const [d, iv] = c.args(), i = sqeIv(iv || '', '-'); return i && `CAST((${d} ${i}) AS DATE)`; },
  TIMESTAMP_ADD: c => { const [d, iv] = c.args(), i = sqeIv(iv || '', '+'); return i && `(${d} ${i})`; },
  TIMESTAMP_SUB: c => { const [d, iv] = c.args(), i = sqeIv(iv || '', '-'); return i && `(${d} ${i})`; },
  DATE: c => { const a = c.args(); return a.length === 3 ? `make_date(${a.join(', ')})` : `CAST(${a[0]} AS DATE)`; },
  TIMESTAMP: c => `CAST(${c.args()[0]} AS TIMESTAMP)`,
  DATETIME: c => { const a = c.args(); return a.length === 2 ? `(CAST(${a[0]} AS DATE) + CAST(${a[1]} AS TIME))` : `CAST(${a[0]} AS TIMESTAMP)`; },
  CAST: c => { const k = sqeLastAs(c.inner); return k < 0 ? null : `CAST(${sqeTx(c.inner.slice(0, k)).trim()} AS ${sqeType(c.inner.slice(k + 2).trim())})`; },
  SAFE_CAST: c => { const k = sqeLastAs(c.inner); return k < 0 ? null : `TRY_CAST(${sqeTx(c.inner.slice(0, k)).trim()} AS ${sqeType(c.inner.slice(k + 2).trim())})`; },
  COUNTIF: sqeRen('count_if'), LOGICAL_AND: sqeRen('bool_and'), LOGICAL_OR: sqeRen('bool_or'), ARRAY_LENGTH: sqeRen('len'),
  REGEXP_CONTAINS: sqeRen('regexp_matches'), APPROX_COUNT_DISTINCT: sqeRen('approx_count_distinct'), PERCENTILE_CONT: sqeRen('quantile_cont'),
  PERCENTILE_DISC: sqeRen('quantile_disc'), ENDS_WITH: sqeRen('suffix'), ARRAY_REVERSE: sqeRen('list_reverse'), GENERATE_ARRAY: sqeRen('generate_series'), FORMAT: sqeRen('printf'),
  SPLIT: c => { const a = c.args(); return `string_split(${a[0]}, ${a[1] || "','"})`; },
  CURRENT_DATE: c => c.inner.trim() ? null : 'current_date',
  CURRENT_TIMESTAMP: c => c.inner.trim() ? null : 'current_timestamp',
  CURRENT_DATETIME: c => c.inner.trim() ? null : 'CAST(current_timestamp AS TIMESTAMP)',
  FORMAT_DATE: c => { const [f, x] = c.args(); return `strftime(${x}, ${sqeFmt(f)})`; },
  PARSE_DATE: c => { const [f, s] = c.args(); return `CAST(strptime(${s}, ${sqeFmt(f)}) AS DATE)`; },
  PARSE_TIMESTAMP: c => { const [f, s] = c.args(); return `CAST(strptime(${s}, ${sqeFmt(f)}) AS TIMESTAMP)`; },
  GENERATE_DATE_ARRAY: c => { const [a, b, st] = c.args(); return `CAST(generate_series(CAST(${a} AS TIMESTAMP), CAST(${b} AS TIMESTAMP), ${st || 'INTERVAL 1 DAY'}) AS DATE[])`; },
  REGEXP_REPLACE: c => { const a = c.args(); return a.length === 3 ? `regexp_replace(${a.join(', ')}, 'g')` : null; },
  REGEXP_EXTRACT: c => { const a = c.args(); if (a.length !== 2) return null; const g = sqeGroup(a[1]); return `CASE WHEN regexp_matches(${a[0]}, ${a[1]}) THEN regexp_extract(${a[0]}, ${a[1]}, ${g}) END`; },
  REGEXP_EXTRACT_ALL: c => { const a = c.args(); return a.length === 2 ? `regexp_extract_all(${a[0]}, ${a[1]}, ${sqeGroup(a[1])})` : null; },
  DIV: c => { const [a, b] = c.args(); return `(${a} // ${b})`; },
  MOD: c => { const [a, b] = c.args(); return `(${a} % ${b})`; },
  IF: c => { const a = c.args(); return a.length === 3 ? `(CASE WHEN ${a[0]} THEN ${a[1]} ELSE ${a[2]} END)` : null; },
  LOG: c => { const a = c.args(); return a.length === 2 ? `(ln(${a[0]}) / ln(${a[1]}))` : `ln(${a[0]})`; },
  CONCAT: c => { const a = c.args(); return a.length > 1 ? `(${a.join(' || ')})` : null; },
  GREATEST: c => sqeNullGuard('greatest', c.args()), LEAST: c => sqeNullGuard('least', c.args()),
  ARRAY_TO_STRING: c => { const a = c.args(); return a.length === 2 ? `list_aggregate(${a[0]}, 'string_agg', ${a[1]})` : null; },
  ARRAY_CONCAT: c => c.args().reduce((x, y) => `list_concat(${x}, ${y})`),
  UNIX_DATE: c => `date_diff('day', DATE '1970-01-01', ${c.args()[0]})`,
  UNIX_SECONDS: c => `CAST(epoch(${c.args()[0]}) AS BIGINT)`,
  TIMESTAMP_SECONDS: c => `make_timestamp(CAST(${c.args()[0]} AS BIGINT) * 1000000)`,
  LAST_DAY: c => { const [x, p] = c.args(); return !p || sqeP(p) === 'MONTH' ? `last_day(${x})` : null; },
  ARRAY_AGG: c => {
    if (!/\bIGNORE\s+NULLS\b/i.test(c.inner)) return null;
    const inner = c.inner.replace(/\s+IGNORE\s+NULLS\b/i, ''), x = inner.split(/\s+(?:ORDER\s+BY|LIMIT)\b/i)[0].replace(/^\s*DISTINCT\s+/i, '');
    return `array_agg(${sqeTx(inner)}) FILTER (WHERE ${sqeTx(x)} IS NOT NULL)`;
  },
  EXTRACT: c => {
    const m = /^\s*(\w+(?:\s*\(\s*\w+\s*\))?)\s+FROM\s+([\s\S]+)$/i.exec(c.inner); if (!m) return null;
    const P = sqeP(m[1]), x = sqeTx(m[2]).trim();
    return ({ DAYOFWEEK: `(dayofweek(${x}) + 1)`, WEEK: `CAST(strftime(${x}, '%U') AS BIGINT)`, 'WEEK(SUNDAY)': `CAST(strftime(${x}, '%U') AS BIGINT)`, 'WEEK(MONDAY)': `CAST(strftime(${x}, '%W') AS BIGINT)`,
      ISOWEEK: `week(${x})`, ISOYEAR: `isoyear(${x})`, DATE: `CAST(${x} AS DATE)`, TIME: `CAST(${x} AS TIME)`, DAYOFYEAR: `dayofyear(${x})`,
      MILLISECOND: `(millisecond(${x}) % 1000)`, MICROSECOND: `(microsecond(${x}) % 1000000)` })[P] || `EXTRACT(${P} FROM ${x})`;
  },
  OFFSET: c => sqeIdx(c, 1), SAFE_OFFSET: c => sqeIdx(c, 1), ORDINAL: c => sqeIdx(c, 0), SAFE_ORDINAL: c => sqeIdx(c, 0),
  UNNEST: c => {
    const arr = sqeTx(c.inner).trim();
    if (/\bIN\s*$/i.test(c.s.slice(0, c.st))) return `(SELECT unnest(${arr}))`;
    const ID = '([A-Za-z_]\\w*|\\u0001\\d+\\u0002)';
    let end = c.close + 1, alias = null, off = null, m = new RegExp(`^\\s+(?:(AS)\\s+)?${ID}`, 'i').exec(c.s.slice(end));
    if (m && (m[1] || !SQE_STOP.has(m[2].toUpperCase()))) { alias = m[2]; end += m[0].length; }
    const w = /^\s+WITH\s+OFFSET\b/i.exec(c.s.slice(end));
    if (w) {
      end += w[0].length; off = '"offset"';
      const a = new RegExp(`^\\s+(?:(AS)\\s+)?${ID}`, 'i').exec(c.s.slice(end));
      if (a && (a[1] || !SQE_STOP.has(a[2].toUpperCase()))) { off = a[2]; end += a[0].length; }
    }
    const u = '__u' + (sqeU++), lat = /(,|\bJOIN)\s*$/i.test(c.s.slice(0, c.st)) ? 'LATERAL ' : '';
    if (off) return [`${lat}(SELECT unnest(${arr}) AS ${alias || 'value'}, unnest(range(len(${arr}))) AS ${off}) AS ${u}`, end];
    return [alias ? `${lat}(SELECT unnest(${arr}) AS ${alias}) AS ${u}` : `unnest(${arr})`, end];
  },
};
SQE_H.DATETIME_TRUNC = SQE_H.TIMESTAMP_TRUNC; SQE_H.DATETIME_ADD = SQE_H.TIMESTAMP_ADD; SQE_H.DATETIME_SUB = SQE_H.TIMESTAMP_SUB;
SQE_H.FORMAT_TIMESTAMP = SQE_H.FORMAT_DATETIME = SQE_H.FORMAT_TIME = SQE_H.FORMAT_DATE; SQE_H.PARSE_DATETIME = SQE_H.PARSE_TIMESTAMP;
function sqeNullGuard(fn, a) { // BigQuery GREATEST/LEAST return NULL if any arg is NULL; DuckDB skips NULLs
  const g = a.filter(x => !/^(-?[\d.]+|\u0001\d+\u0002)$/.test(x));
  return g.length ? `(CASE WHEN ${g.map(x => `(${x}) IS NULL`).join(' OR ')} THEN NULL ELSE ${fn}(${a.join(', ')}) END)` : `${fn}(${a.join(', ')})`;
}
function sqeGroup(a) { const k = sqeLitOf(a); return k >= 0 && /\((?!\?)/.test(sqeLits[k].replace(/\\./g, '')) ? 1 : 0; }
function sqeIdx(c, plus) {
  if (c.s.slice(0, c.st).trimEnd().slice(-1) !== '[') return null;
  const n = sqeTx(c.inner).trim();
  return !plus ? n : /^\d+$/.test(n) ? String(+n + 1) : `(${n})+1`;
}
function sqeTx(s) { // rewrite known functions, left to right; arguments are translated recursively
  let out = '', i = 0; const re = /[A-Za-z_][A-Za-z0-9_]*/g;
  for (;;) {
    re.lastIndex = i; const m = re.exec(s); if (!m) { out += s.slice(i); break; }
    const st = m.index, U = m[0].toUpperCase(); let k = st + m[0].length;
    while (/\s/.test(s[k] || '')) k++;
    if (s[k] === '(' && SQE_H[U] && s.slice(0, st).trimEnd().slice(-1) !== '.') {
      const close = sqeParen(s, k);
      if (close > 0) {
        const inner = s.slice(k + 1, close);
        const r = SQE_H[U]({ s, st, close, inner, args: () => sqeSplit(inner).map(a => sqeTx(a).trim()) });
        if (r != null) { const [rep, end] = Array.isArray(r) ? r : [r, close + 1]; out += s.slice(i, st) + rep; i = end; continue; }
      }
    }
    out += s.slice(i, st + m[0].length); i = st + m[0].length;
  }
  return out;
}
function bqToDuck(sql) {
  const s = String(sql ?? ''), lits = []; let o = '', i = 0; sqeU = 0;
  const hold = x => `\u0001${lits.push(x) - 1}\u0002`;
  while (i < s.length) {
    const c = s[i];
    if (s.startsWith('--', i) || c === '#') { while (i < s.length && s[i] !== '\n') i++; o += ' '; continue; }
    if (s.startsWith('/*', i)) { const j = s.indexOf('*/', i + 2); i = j < 0 ? s.length : j + 2; o += ' '; continue; }
    if (c === '`') { const j = s.indexOf('`', i + 1), name = s.slice(i + 1, j < 0 ? s.length : j).split('.').pop(); o += hold('"' + name.replace(/"/g, '""') + '"'); i = j < 0 ? s.length : j + 1; continue; }
    const pre = /[rRbB]/.test(c) && /['"]/.test(s[i + 1] || '') && !/\w/.test(s[i - 1] || '');
    if (c === "'" || c === '"' || pre) {
      const raw = pre && /[rR]/.test(c), st = pre ? i + 1 : i, q = s[st], tri = s.startsWith(q + q + q, st);
      let j = st + (tri ? 3 : 1), v = '';
      while (j < s.length && !(tri ? s.startsWith(q + q + q, j) : s[j] === q)) {
        if (s[j] === '\\') { const n = s[j + 1] ?? ''; v += raw ? '\\' + n : ({ n: '\n', t: '\t', r: '\r', '\\': '\\', "'": "'", '"': '"', '`': '`' })[n] ?? '\\' + n; j += 2; continue; }
        v += s[j++];
      }
      i = j + (tri ? 3 : 1); o += hold("'" + v.replace(/'/g, "''") + "'"); continue;
    }
    o += c; i++;
  }
  o = o.replace(/\bSAFE\s*\.\s*(?=[A-Za-z_]\w*\s*\()/gi, '')
    .replace(/(\*\s*)EXCEPT(\s*\()/gi, '$1EXCLUDE$2')
    .replace(/\b(UNION|INTERSECT|EXCEPT)\s+DISTINCT\b/gi, '$1');
  sqeLits = lits; o = sqeTx(o);
  return o.replace(/\u0001(\d+)\u0002/g, (_, k) => sqeLits[+k]).trim().replace(/(\s*;)+$/, '').trim();
}

// ---------- sample tables → DuckDB ----------
const SQE_DATE = /^\d{4}-\d\d-\d\d$/, SQE_TS = /^\d{4}-\d\d-\d\d[ T]\d\d:\d\d(:\d\d(\.\d+)?)?$/;
function inferColType(vals) {
  const nn = vals.filter(v => v !== null && v !== undefined);
  if (!nn.length) return 'VARCHAR';
  if (nn.every(Array.isArray)) { const f = nn.flat(); return (f.length ? inferColType(f).replace(/\[\]$/, '') : 'VARCHAR') + '[]'; }
  if (nn.every(v => typeof v === 'boolean')) return 'BOOLEAN';
  if (nn.every(v => typeof v === 'number')) return nn.every(Number.isInteger) ? 'BIGINT' : 'DOUBLE';
  if (nn.every(v => typeof v === 'string' && SQE_DATE.test(v))) return 'DATE';
  if (nn.every(v => typeof v === 'string' && (SQE_DATE.test(v) || SQE_TS.test(v)))) return 'TIMESTAMP';
  return 'VARCHAR';
}
const sqeQ = s => "'" + String(s).replace(/'/g, "''") + "'";
const sqeId = s => '"' + String(s).replace(/"/g, '""') + '"';
function sqlLiteral(v, t) {
  if (v === null || v === undefined) return 'NULL';
  if (/\[\]$/.test(t)) return Array.isArray(v) ? `CAST([${v.map(x => sqlLiteral(x, t.slice(0, -2))).join(', ')}] AS ${t})` : 'NULL';
  if (t === 'BOOLEAN') return v ? 'TRUE' : 'FALSE';
  if (t === 'BIGINT' || t === 'DOUBLE') return Number.isFinite(v) ? String(v) : 'NULL';
  if (t === 'DATE') return `DATE ${sqeQ(v)}`;
  if (t === 'TIMESTAMP') return `TIMESTAMP ${sqeQ(String(v).replace('T', ' '))}`;
  return sqeQ(typeof v === 'object' ? JSON.stringify(v) : v);
}
function problemTableSQL(t) {
  const types = t.cols.map((_, i) => inferColType(t.rows.map(r => r[i])));
  const out = [`DROP TABLE IF EXISTS ${sqeId(t.name)}`, `CREATE TABLE ${sqeId(t.name)} (${t.cols.map((c, i) => `${sqeId(c)} ${types[i]}`).join(', ')})`];
  if (t.rows.length) out.push(`INSERT INTO ${sqeId(t.name)} VALUES ${t.rows.map(r => `(${t.cols.map((_, i) => sqlLiteral(r[i], types[i])).join(', ')})`).join(', ')}`);
  return out;
}
async function loadProblemTables(eng, pr) { for (const t of pr.tables) for (const q of problemTableSQL(t)) await eng.exec(q); }

// ---------- result checking ----------
const sqeR2 = x => Math.round(x * 100) / 100;
function sqeNorm(v) {
  if (v === null || v === undefined) return null;
  if (typeof v === 'bigint') return Number(v);
  if (v instanceof Date) return v.toISOString().slice(0, 19).replace('T', ' ').replace(/ 00:00:00$/, '');
  if (Array.isArray(v)) return v.map(sqeNorm);
  if (typeof v === 'string') {
    const s = v.trim(), m = /^(\d{4}-\d\d-\d\d)[T ](\d\d:\d\d)(:\d\d)?(?:\.0*)?(?:Z|[+-]00(?::?00)?)?$/.exec(s);
    return m ? `${m[1]} ${m[2]}${m[3] || ':00'}` : s;
  }
  return v;
}
function sqeEq(a, b) {
  if (a === null || b === null) return a === b;
  if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => sqeEq(x, b[i]));
  const na = typeof a === 'number' ? a : typeof a === 'string' && a !== '' && isFinite(a) ? +a : null, nb = typeof b === 'number' ? b : typeof b === 'string' && b !== '' && isFinite(b) ? +b : null;
  if ((typeof a === 'number' || typeof b === 'number') && na !== null && nb !== null) return Math.abs(sqeR2(na) - sqeR2(nb)) <= 0.0100001;
  return String(a) === String(b);
}
const sqeRowEq = (a, b) => a.length === b.length && a.every((x, i) => sqeEq(x, b[i]));
const sqeShow = v => v === null ? 'NULL' : Array.isArray(v) ? '[' + v.map(sqeShow).join(', ') + ']' : String(v);
const sqeRowTxt = r => '[' + r.map(sqeShow).join(', ') + ']';
function compareResult(expected, actual, orderMatters) {
  const warnings = [], ec = expected.cols || [], ac = (actual && actual.cols) || [];
  if (ac.length !== ec.length) return { ok: false, reason: `You returned ${ac.length} column${ac.length === 1 ? '' : 's'}, expected ${ec.length} (${ec.join(', ')})`, warnings };
  ec.forEach((c, i) => { if (String(ac[i]).toLowerCase() !== String(c).toLowerCase()) warnings.push(`Column ${i + 1} is named "${ac[i]}" — expected "${c}" (fine for checking, but use AS to match)`); });
  const E = (expected.rows || []).map(r => r.map(sqeNorm)), A = ((actual && actual.rows) || []).map(r => r.map(sqeNorm));
  if (A.length !== E.length) return { ok: false, reason: `You returned ${A.length} row${A.length === 1 ? '' : 's'}, expected ${E.length}`, warnings };
  const d = A.findIndex((r, i) => !sqeRowEq(r, E[i]));
  if (d < 0) return { ok: true, reason: '', warnings };
  const used = new Array(E.length).fill(false); let miss = -1;
  A.forEach((r, i) => { const j = E.findIndex((e, k) => !used[k] && sqeRowEq(r, e)); if (j < 0) { if (miss < 0) miss = i; } else used[j] = true; });
  if (miss < 0) return orderMatters ? { ok: false, reason: 'Right rows, wrong order — check your ORDER BY', warnings } : { ok: true, reason: '', warnings };
  if (orderMatters) return { ok: false, reason: `Row ${d + 1} is different: you have ${sqeRowTxt(A[d])}, expected ${sqeRowTxt(E[d])}`, warnings };
  return { ok: false, reason: `Row ${miss + 1} is different: you have ${sqeRowTxt(A[miss])}, expected ${sqeRowTxt(E[used.indexOf(false)])}`, warnings };
}

// ---------- UI helpers ----------
const SQE_DUCK_NOTE = 'The in-phone engine is DuckDB, which speaks almost the same SQL as BigQuery. If you used a rare BigQuery-only feature, compare with Reveal solution.';
function sqeFriendly(msg) {
  const m = String(msg || '');
  return /Parser Error|syntax error/i.test(m) ? 'Syntax error — look for a typo, a missing comma or an unclosed bracket.'
    : /Catalog Error/i.test(m) ? (/Table/i.test(m) ? "That table name doesn't exist in this problem." : "Unknown function or name — maybe a BigQuery-only function?")
      : /Binder Error/i.test(m) ? (/GROUP BY/i.test(m) ? 'A selected column is not in GROUP BY (and not inside an aggregate like SUM).' : "A column or table name doesn't match the tables above.")
        : /Conversion Error|Could not convert|Type/i.test(m) ? 'Type mismatch — e.g. comparing text with a number or a date.'
          : 'Your query hit an error.';
}
const sqeDisp = r => r.map(v => Array.isArray(v) ? '[' + v.map(sqeShow).join(', ') + ']' : typeof v === 'boolean' ? String(v) : v);
function sqeResultHTML(res) {
  const n = res.rows.length;
  return `<div class="small muted">${n} row${n === 1 ? '' : 's'}${n > 50 ? ' (showing first 50)' : ''}</div>${res.cols.length ? tableHTML(res.cols, res.rows.slice(0, 50).map(sqeDisp)) : ''}`;
}
const sqeTransHTML = duck => duck ? `<details class="small"><summary>Translated for the in-phone engine</summary>${codeBlock(duck)}</details>` : '';
function sqeErrHTML(e, duck) {
  const msg = String((e && e.message) || e);
  if (e && e.engine) return `<div class="feedback no">📡 ${esc(msg)}</div>`;
  return `<div class="feedback no"><b>⚠️ ${esc(sqeFriendly(msg))}</b><div class="small sqe-err">${esc(msg.slice(0, 400))}</div><p class="small muted">${SQE_DUCK_NOTE}</p></div>${sqeTransHTML(duck)}`;
}
async function sqeRun(pr, sql) { // → {duck, res}; errors carry .duck
  const eng = await sqlEngine();
  await loadProblemTables(eng, pr);
  const duck = bqToDuck(sql);
  try { return { duck, res: await eng.query(duck) }; } catch (e) { const x = e instanceof Error ? e : new Error(String(e)); x.duck = duck; throw x; }
}
function sqeAfter(ref, node) { if (ref.insertAdjacentElement) ref.insertAdjacentElement('afterend', node); else { const k = ref.parentNode.children, nx = k[k.indexOf(ref) + 1]; ref.parentNode.insertBefore(node, nx); } }
const sqeCtrlEnter = (ta, f) => { ta.onkeydown = e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { if (e.preventDefault) e.preventDefault(); f(); } }; };

// ---------- problem page: ▶ Run & check ----------
if (VIEWS.problem) {
  const _prob = VIEWS.problem;
  VIEWS.problem = (el, p) => {
    _prob(el, p);
    const pr = GYM_BY[p.id], mine = $('#mine', el), hints = $('#hints', el); if (!pr || !mine || !hints) return;
    const box = document.createElement('div');
    box.innerHTML = `<button class="btn green" id="run">▶ Run & check</button><div class="small muted">Runs your query on the sample tables above, right in the phone · Ctrl+Enter</div><div id="runout">${S.gym[pr.id] && S.gym[pr.id].verified ? '<span class="pill">✅ Verified by the engine earlier</span>' : ''}</div>`;
    hints.parentNode.insertBefore(box, hints);
    const btn = $('#run', el), out = $('#runout', el); let busy = false;
    const run = async () => {
      if (busy) return; const sql = mine.value;
      if (!sql.trim()) return toast('Write your query first ✍️');
      S.gym[pr.id] = Object.assign(S.gym[pr.id] || { best: -1 }, { draft: sql }); save();
      busy = true; btn.disabled = true; btn.textContent = sqeReady ? '⏳ Running…' : '⏳ Loading SQL engine…';
      out.innerHTML = '<p class="muted small">⏳ Working…</p>';
      try {
        const { duck, res } = await sqeRun(pr, sql);
        const v = compareResult(pr.output, res, /\b(sort|order)/i.test(pr.prompt));
        const warn = v.warnings.map(w => `<div class="small muted">⚠️ ${esc(w)}</div>`).join('');
        if (v.ok) {
          const st = S.gym[pr.id], first = !st.verified;
          st.verified = true; st.best = Math.max(st.best ?? -1, 2); st.at = today(); save();
          out.innerHTML = `<div class="feedback ok">✅ Correct! Verified by the engine${first ? ` <span class="pill">+${({ Easy: 15, Medium: 25, Hard: 40 })[pr.level] || 15} XP</span>` : ''}</div>${warn}${sqeResultHTML(res)}${sqeTransHTML(duck)}`;
          if (first) { addXP(({ Easy: 15, Medium: 25, Hard: 40 })[pr.level] || 15, 'verified solve'); confetti(120); beep('great'); speak('Verified. Clean solve!', false, 'hype'); }
        } else {
          buzz(120);
          out.innerHTML = `<div class="feedback no">❌ Not yet: ${esc(v.reason)}</div>${warn}${sqeResultHTML(res)}${sqeTransHTML(duck)}`;
        }
      } catch (e) { buzz(120); out.innerHTML = sqeErrHTML(e, e && e.duck); }
      busy = false; btn.disabled = false; btn.textContent = '▶ Run & check';
    };
    btn.onclick = run; sqeCtrlEnter(mine, run);
  };
}

// ---------- SQL Playground ----------
let sqePgId = null; const sqePgDraft = {};
VIEWS.playground = (el, p = {}) => {
  const pr = GYM_BY[p.id] || GYM_BY[sqePgId] || GYM[0];
  if (!pr) { el.innerHTML = topbar('SQL Playground') + '<p class="muted">No datasets yet.</p>'; return wireBack(el); }
  sqePgId = pr.id;
  el.innerHTML = topbar('SQL Playground', 'Free-run SQL on any gym dataset') + `
  <div class="glass"><label style="margin-top:0">Dataset</label><select id="pgsel">${GYM.map(g => `<option value="${g.id}"${g.id === pr.id ? ' selected' : ''}>${esc(g.id)} · ${esc(g.title)}</option>`).join('')}</select>
  ${pr.tables.map(t => `<p class="small" style="margin-bottom:0"><b>${esc(t.name)}</b> <span class="muted">(${t.cols.map((c, i) => `${esc(c)} ${inferColType(t.rows.map(r => r[i]))}`).join(', ')}) · ${t.rows.length} rows</span></p>${tableHTML(t.cols, t.rows.slice(0, 5).map(sqeDisp))}`).join('')}</div>
  <div class="glass"><label style="margin-top:0">✍️ SQL (BigQuery style)</label><textarea class="mono" id="pgsql" spellcheck="false" autocapitalize="off">${esc(sqePgDraft[pr.id] || `SELECT *\nFROM ${pr.tables[0].name}\nLIMIT 10`)}</textarea>
  <button class="btn green" id="pgrun">▶ Run</button><div class="small muted">No grading here — just explore. Ctrl+Enter runs.</div><div id="pgout"></div></div>`;
  wireBack(el);
  const ta = $('#pgsql', el), out = $('#pgout', el), btn = $('#pgrun', el);
  $('#pgsel', el).onchange = e => { sqePgDraft[pr.id] = ta.value; go('playground', { id: (e && e.target && e.target.value) || $('#pgsel', el).value }, false); };
  ta.oninput = () => { sqePgDraft[pr.id] = ta.value; };
  const run = async () => {
    if (btn.disabled) return; sqePgDraft[pr.id] = ta.value; btn.disabled = true; out.innerHTML = `<p class="muted small">⏳ ${sqeReady ? 'Running' : 'Loading SQL engine'}…</p>`;
    try { const { duck, res } = await sqeRun(pr, ta.value); out.innerHTML = sqeResultHTML(res) + sqeTransHTML(duck); }
    catch (e) { out.innerHTML = sqeErrHTML(e, e && e.duck); }
    btn.disabled = false;
  };
  btn.onclick = run; sqeCtrlEnter(ta, run);
};
if (VIEWS.gym) {
  const _gym = VIEWS.gym;
  VIEWS.gym = (el, p) => {
    _gym(el, p);
    const b = document.createElement('button'); b.className = 'btn ghost'; b.id = 'toPlay'; b.textContent = '🧪 SQL Playground';
    b.onclick = () => go('playground');
    const p0 = $('p', el); if (p0) sqeAfter(p0, b); else el.appendChild(b);
  };
}

// ---------- engine self-test: all gym solutions ----------
let sqeEtRun = 0;
VIEWS.enginetest = (el) => {
  const token = ++sqeEtRun;
  el.innerHTML = topbar('SQL engine check', `Runs all ${GYM.length} gym solutions in the phone`) + `
  <div class="glass"><p class="small muted">Each official solution is translated to DuckDB and run on its sample tables, then compared with the expected output. Failures mean the in-phone checker can't verify that problem yet — copy the report and send it to the developer.</p>
  <div class="bar"><i id="etbar" style="width:0%"></i></div><p class="small" id="etprog">Starting…</p><div id="etsum"></div></div><div id="etfail"></div>`;
  wireBack(el);
  const fails = [];
  (async () => {
    let pass = 0;
    for (let i = 0; i < GYM.length; i++) {
      if (token !== sqeEtRun) return;
      const p = GYM[i]; let duck = '', r;
      $('#etprog', el).textContent = `${i === 0 && !sqeReady ? 'Loading SQL engine… ' : ''}Checking ${i + 1}/${GYM.length}: ${p.title}`;
      try { const x = await sqeRun(p, p.solution); duck = x.duck; r = compareResult(p.output, x.res, /order\s+by/i.test(p.solution)); }
      catch (e) { if (e && e.engine) { $('#etprog', el).innerHTML = ''; $('#etsum', el).innerHTML = sqeErrHTML(e); return; } duck = (e && e.duck) || bqToDuck(p.solution); r = { ok: false, reason: 'Error: ' + ((e && e.message) || e) }; }
      if (r.ok) pass++;
      else { fails.push({ p, r, duck }); $('#etfail', el).innerHTML += `<div class="glass"><b>❌ ${esc(p.id)} · ${esc(p.title)}</b><p class="small">${esc(r.reason)}</p>${codeBlock(duck)}</div>`; }
      $('#etbar', el).style.width = ((i + 1) / GYM.length * 100) + '%';
    }
    $('#etprog', el).textContent = 'Done.';
    $('#etsum', el).innerHTML = `<div class="feedback ${fails.length ? 'no' : 'ok'}">${fails.length ? '⚠️' : '✅'} ${pass}/${GYM.length} passed</div>${fails.length ? '<button class="btn small ghost" id="etcopy">📋 Copy failure report</button>' : ''}`;
    if ($('#etcopy', el)) $('#etcopy', el).onclick = () => {
      const txt = fails.map(f => `${f.p.id} ${f.p.title}\n${f.r.reason}\n${f.duck}`).join('\n\n');
      if (navigator.clipboard) navigator.clipboard.writeText(`SQL engine check: ${pass}/${GYM.length} passed\n\n${txt}`).then(() => toast('Copied ✅'));
    };
  })();
};
if (VIEWS.settings) {
  const _set = VIEWS.settings;
  VIEWS.settings = (el, p) => {
    _set(el, p);
    const c = document.createElement('div'); c.className = 'glass';
    c.innerHTML = `<h2>🧪 SQL engine check</h2><p class="small muted">The Gym's ▶ Run & check uses a real SQL engine (DuckDB) inside your phone. This runs all ${GYM.length} official solutions through it to confirm every problem can be auto-checked. Needs internet the first time (downloads a few MB).</p><button class="btn small ghost" id="toEngTest">Run engine check</button>`;
    el.appendChild(c); $('#toEngTest', c).onclick = () => go('enginetest');
  };
}
