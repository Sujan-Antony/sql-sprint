window.CURRICULUM = window.CURRICULUM || [];

// ===================== m04: Dates & Time =====================
window.CURRICULUM.push({
  id: "m04", order: 4, title: "Dates & Time", emoji: "📅", color: "#FF9F1C",
  tagline: "Every retail report is a date report. Master time and you master the weekly sales deck.",
  lessons: [
    {
      id: "m04l01",
      title: "DATE vs DATETIME vs TIMESTAMP vs TIME",
      minutes: 9,
      hook: "Your boss asks: 'How many orders did we get yesterday?' If you use the wrong date type or forget India is UTC+5:30, your number is wrong for every order placed between midnight and 5:30 AM IST. This is a classic interview question too.",
      sections: [
        { h: "Four types, four jobs", p: "Think of a shop's records:\n• **DATE** = a calendar day, like `2024-03-14`. No clock. (\"Stock count was done on 14 March.\")\n• **TIME** = a clock time, no day. Like `09:30:00`. (\"Shop opens at 9:30.\")\n• **DATETIME** = day + clock, but with **no time zone**. Like a note on a wall clock: `2024-03-14 09:30:00`. Which city's wall clock? It doesn't say.\n• **TIMESTAMP** = one exact moment in world history, stored as **UTC**. Everyone on Earth agrees on it.", code: "SELECT\n  DATE '2024-03-14' AS d,\n  TIME '09:30:00' AS t,\n  DATETIME '2024-03-14 09:30:00' AS dt,\n  TIMESTAMP '2024-03-14 09:30:00+05:30' AS ts;" },
        { h: "TIMESTAMP is an absolute instant", p: "A **TIMESTAMP** does not belong to any time zone. It is a single point on the timeline. BigQuery **displays** it in UTC.\nSo `TIMESTAMP '2024-03-14 09:30:00+05:30'` shows as `2024-03-14 04:00:00 UTC`. Same moment, just written in UTC.\nIf you write a timestamp literal without a zone, BigQuery assumes **UTC**." },
        { h: "Converting to India time", p: "To ask \"what calendar day was this in India?\" pass a time zone name:\n`DATE(ts, 'Asia/Kolkata')` → the IST date.\n`DATETIME(ts, 'Asia/Kolkata')` → the IST wall-clock date+time.\nWithout the zone, `DATE(ts)` gives the **UTC** date. India is 5 hours 30 minutes ahead of UTC, so an order at 8 PM UTC is already the next day in India.", code: "SELECT\n  DATE(TIMESTAMP '2024-03-31 20:00:00 UTC') AS utc_day,\n  DATE(TIMESTAMP '2024-03-31 20:00:00 UTC', 'Asia/Kolkata') AS ist_day;\n-- utc_day = 2024-03-31, ist_day = 2024-04-01" },
        { h: "Going the other way", p: "Have a local wall-clock DATETIME and want a real instant? Use `TIMESTAMP(datetime_value, 'Asia/Kolkata')`. It says: \"this wall-clock time was in India — give me the true moment.\"\nPrefer zone **names** like `'Asia/Kolkata'` over offsets like `'+05:30'`; names also handle daylight saving in countries that use it.", code: "SELECT TIMESTAMP(DATETIME '2024-03-14 09:30:00', 'Asia/Kolkata') AS ts;\n-- 2024-03-14 04:00:00 UTC" },
        { h: "Which one should I use?", p: "• Event happened at a moment (order placed, item shipped) → **TIMESTAMP**.\n• Business calendar day (sales date, stock-count day) → **DATE**.\n• **DATETIME** only when you truly mean \"local clock, zone not known\".\nThe `created_at` columns in `thelook_ecommerce` are TIMESTAMPs." }
      ],
      example: {
        sql: "SELECT\n  order_id,\n  created_at,\n  DATE(created_at) AS utc_date,\n  DATE(created_at, 'Asia/Kolkata') AS ist_date\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nLIMIT 3;",
        explain: "Line 3: `created_at` is a TIMESTAMP, shown in UTC.\nLine 4: `DATE(created_at)` cuts it to the UTC calendar day.\nLine 5: `DATE(created_at, 'Asia/Kolkata')` first moves the clock to IST, then cuts to the day.\nLook at rows created after 18:30 UTC — the IST date is one day later. (Your actual rows will differ; this is illustrative.)",
        result: { cols: ["order_id", "created_at", "utc_date", "ist_date"], rows: [[101, "2023-05-10 19:12:00 UTC", "2023-05-10", "2023-05-11"], [102, "2023-05-10 07:45:00 UTC", "2023-05-10", "2023-05-10"], [103, "2023-05-11 18:31:00 UTC", "2023-05-11", "2023-05-12"]] }
      },
      bigquery: "In GoogleSQL, TIMESTAMP is always an absolute instant with microsecond precision, displayed in UTC — it does not store a zone (unlike some databases' 'timestamp with time zone' types that remember an offset). DATETIME is zone-less. Functions like DATE(), DATETIME(), EXTRACT(... AT TIME ZONE ...), TIMESTAMP_TRUNC and FORMAT_TIMESTAMP take an optional time zone argument; when omitted, UTC is used. Use IANA names such as 'Asia/Kolkata'.",
      mistakes: [
        "Using DATE(created_at) for an Indian daily report → you get UTC days. Fix: DATE(created_at, 'Asia/Kolkata').",
        "Thinking a TIMESTAMP 'is in' some zone. It isn't — it is one instant; the zone only matters when you display or convert it.",
        "Storing order times as DATETIME without knowing the zone → nobody can convert them correctly later. Use TIMESTAMP for events.",
        "Comparing a DATE column directly with a TIMESTAMP column → type error. Convert one side first, e.g. DATE(ts, 'Asia/Kolkata') = d."
      ],
      remember: [
        "TIMESTAMP = one exact moment, shown in UTC.",
        "DATETIME = wall clock with no zone.",
        "DATE(ts, 'Asia/Kolkata') gives the Indian calendar day.",
        "No zone given → BigQuery uses UTC."
      ],
      quiz: [
        { type: "mcq", q: "Which type stores an exact moment that everyone in the world agrees on?", options: ["DATE", "DATETIME", "TIME", "TIMESTAMP"], answer: 3, why: "TIMESTAMP is an absolute instant (shown in UTC). DATETIME looks similar but has no zone, so it is ambiguous; DATE and TIME are only half the information." },
        { type: "tf", q: "A BigQuery TIMESTAMP remembers the time zone it was inserted with.", answer: false, why: "It stores only the instant. '09:30+05:30' is stored and shown as 04:00 UTC — the +05:30 is not kept." },
        { type: "predict", q: "What does this return?", code: "SELECT DATE(TIMESTAMP '2024-03-31 20:00:00 UTC', 'Asia/Kolkata');", options: ["2024-03-31", "2024-04-01", "2024-03-30", "An error"], answer: 1, why: "20:00 UTC + 5:30 = 01:30 on 1 April in India. The zone argument converts before cutting to a date. Without it you would get 2024-03-31." },
        { type: "fill", q: "Get the India calendar day of the order:", code: "SELECT DATE(created_at, '___') AS ist_day\nFROM `bigquery-public-data.thelook_ecommerce.orders`;", answer: "Asia/Kolkata", accept: ["+05:30", "+5:30"], why: "Use the IANA zone name 'Asia/Kolkata'. An offset like '+05:30' also works, but names are safer in countries with daylight saving." },
        { type: "mcq", q: "You write `TIMESTAMP '2024-01-01 10:00:00'` with no zone. Which zone does BigQuery assume?", options: ["Your computer's local zone", "Asia/Kolkata", "UTC", "The project's region"], answer: 2, why: "GoogleSQL defaults to UTC for literals and functions when no zone is given. It never guesses from your laptop or the dataset location." },
        { type: "bug", q: "What is wrong? (orders.created_at is a TIMESTAMP)", code: "SELECT COUNT(*)\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE created_at = DATE '2023-05-10';", options: ["COUNT(*) needs a column name", "Comparing a TIMESTAMP with a DATE is a type mismatch — wrap created_at in DATE(...)", "DATE literals need double quotes", "Nothing is wrong"], answer: 1, why: "Types must match. Use WHERE DATE(created_at, 'Asia/Kolkata') = DATE '2023-05-10' (or a TIMESTAMP range). Even if it ran, equality with a single instant would match almost nothing." },
        { type: "order", q: "Put these from 'least information' to 'most precise about a real moment'", items: ["DATE (day only)", "DATETIME (day + clock, no zone)", "TIMESTAMP (exact instant)"], why: "DATE is only the day; DATETIME adds the clock but has no zone; TIMESTAMP pins down one exact instant." }
      ],
      cards: [
        { f: "What does a TIMESTAMP represent in BigQuery?", b: "An absolute instant in time, displayed in UTC." },
        { f: "What is a DATETIME missing compared to TIMESTAMP?", b: "A time zone — it is just a wall-clock reading." },
        { f: "How do you get the India calendar day from a TIMESTAMP ts?", b: "DATE(ts, 'Asia/Kolkata')" },
        { f: "Default time zone when none is given?", b: "UTC." },
        { f: "IST offset from UTC?", b: "+5 hours 30 minutes (no daylight saving)." },
        { f: "Convert a local DATETIME in India to a TIMESTAMP?", b: "TIMESTAMP(dt, 'Asia/Kolkata')" }
      ],
      mission: {
        title: "Mission: Find the midnight-shift orders",
        steps: [
          "Open the BigQuery Sandbox and paste the query. Check the 'This query will process X' estimate first.",
          "Run it and count how many orders have a different UTC date and IST date.",
          "Change 'Asia/Kolkata' to 'America/New_York' and see how the count changes."
        ],
        sql: "SELECT\n  COUNTIF(DATE(created_at) != DATE(created_at, 'Asia/Kolkata')) AS day_shifted,\n  COUNT(*) AS total_orders\nFROM `bigquery-public-data.thelook_ecommerce.orders`;",
        hint: "Orders created between 18:30 and 23:59 UTC fall on the next day in India. COUNTIF counts rows where the condition is true (you will meet it properly in the Aggregation module)."
      }
    },
    {
      id: "m04l02",
      title: "Date maths: ADD, SUB and DIFF",
      minutes: 9,
      hook: "\"Sales in the last 7 days\", \"days to deliver\", \"how old is this stock?\" — every one of these is date maths. Interviewers love asking for 'last 30 days' filters.",
      sections: [
        { h: "Today and now", p: "`CURRENT_DATE()` → today's DATE. `CURRENT_TIMESTAMP()` → this exact moment.\nCareful: `CURRENT_DATE()` uses **UTC** by default. In India early morning, UTC may still be yesterday! Use `CURRENT_DATE('Asia/Kolkata')`.", code: "SELECT\n  CURRENT_DATE() AS utc_today,\n  CURRENT_DATE('Asia/Kolkata') AS ist_today,\n  CURRENT_TIMESTAMP() AS right_now;" },
        { h: "Moving forward and back", p: "Use an **INTERVAL** with a number and a unit (date part).\n• `DATE_ADD(d, INTERVAL 7 DAY)` / `DATE_SUB(d, INTERVAL 1 MONTH)` — parts: DAY, WEEK, MONTH, QUARTER, YEAR.\n• `TIMESTAMP_ADD(ts, INTERVAL 2 HOUR)` / `TIMESTAMP_SUB` — parts: MICROSECOND, MILLISECOND, SECOND, MINUTE, HOUR, DAY. **No MONTH or YEAR** for TIMESTAMP_ADD.\nMonth-end trick: `DATE_ADD(DATE '2024-01-31', INTERVAL 1 MONTH)` gives `2024-02-29` — BigQuery clamps to the last day of the month.", code: "SELECT\n  DATE_SUB(CURRENT_DATE('Asia/Kolkata'), INTERVAL 7 DAY) AS week_ago,\n  TIMESTAMP_ADD(CURRENT_TIMESTAMP(), INTERVAL 48 HOUR) AS promise_time;" },
        { h: "How far apart?", p: "`DATE_DIFF(later, earlier, DAY)` → whole days between. Put the **later** date first, or you get a negative number.\n`TIMESTAMP_DIFF(later_ts, earlier_ts, HOUR)` → whole hours (truncated, not rounded).\nLike Excel's `=B2-A2`, but you choose the unit.", code: "SELECT\n  DATE_DIFF(DATE '2024-03-01', DATE '2024-02-01', DAY) AS days,   -- 29 (leap year)\n  TIMESTAMP_DIFF(TIMESTAMP '2024-03-01 10:00:00', TIMESTAMP '2024-03-01 07:59:00', HOUR) AS hrs; -- 2" },
        { h: "DIFF counts boundaries, not 'full' units", p: "For MONTH, YEAR and WEEK, `DATE_DIFF` counts how many **boundaries** you cross.\n`DATE_DIFF(DATE '2024-02-01', DATE '2024-01-31', MONTH)` = **1**, even though only 1 day passed.\nSo for 'age of stock in days' use DAY; use MONTH only when you really mean calendar-month buckets." }
      ],
      example: {
        sql: "SELECT\n  order_id,\n  TIMESTAMP_DIFF(delivered_at, shipped_at, HOUR) AS hours_in_transit,\n  DATE_DIFF(DATE(delivered_at, 'Asia/Kolkata'), DATE(created_at, 'Asia/Kolkata'), DAY) AS days_to_deliver\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE status = 'Complete'\n  AND created_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)\nLIMIT 3;",
        explain: "Line 3: hours between shipping and delivery (later timestamp first).\nLine 4: convert both timestamps to IST days, then count days between.\nLine 7: keep orders from the last 30 days — TIMESTAMP_SUB with DAY works (30 × 24 hours).\nValues shown are illustrative.",
        result: { cols: ["order_id", "hours_in_transit", "days_to_deliver"], rows: [[5501, 61, 4], [5507, 40, 3], [5512, 79, 5]] }
      },
      bigquery: "GoogleSQL uses DATE_ADD(date, INTERVAL n part) — not DATEADD(part, n, date) like SQL Server. Prefer these functions over PostgreSQL-style date + 7 arithmetic — they are clearer and always valid in BigQuery. Argument order for DIFF is (end, start, part). TIMESTAMP_ADD/SUB/DIFF only go up to DAY; for months on a timestamp, convert to DATE or DATETIME first (DATETIME_ADD supports MONTH). CURRENT_DATE() defaults to UTC.",
      mistakes: [
        "DATE_DIFF(start, end, DAY) → negative numbers. Fix: later date first.",
        "TIMESTAMP_ADD(ts, INTERVAL 1 MONTH) → error. Fix: DATE_ADD(DATE(ts), INTERVAL 1 MONTH) or DATETIME_ADD.",
        "Using CURRENT_DATE() for an IST report run at 3 AM India time → still 'yesterday' in UTC. Fix: CURRENT_DATE('Asia/Kolkata').",
        "Using DATE_DIFF(..., MONTH) as 'age in months' → it counts month boundaries, so 31 Jan → 1 Feb is 1."
      ],
      remember: [
        "DATE_ADD(d, INTERVAL n DAY) — interval, number, unit.",
        "DIFF = (later, earlier, unit).",
        "TIMESTAMP_ADD/DIFF stop at DAY — no MONTH.",
        "CURRENT_DATE('Asia/Kolkata') for Indian 'today'."
      ],
      quiz: [
        { type: "fill", q: "Get the date 7 days ago:", code: "SELECT ___(CURRENT_DATE('Asia/Kolkata'), INTERVAL 7 DAY);", answer: "DATE_SUB", why: "DATE_SUB moves a DATE backwards. DATE_ADD with INTERVAL -7 DAY also works, but DATE_SUB is clearer." },
        { type: "predict", q: "What does this return?", code: "SELECT DATE_DIFF(DATE '2024-03-01', DATE '2024-02-01', DAY);", options: ["28", "29", "30", "-29"], answer: 1, why: "2024 is a leap year, so February has 29 days. The later date is first, so the result is positive." },
        { type: "bug", q: "What is wrong?", code: "SELECT TIMESTAMP_ADD(created_at, INTERVAL 1 MONTH)\nFROM `bigquery-public-data.thelook_ecommerce.orders`;", options: ["INTERVAL must be lowercase", "TIMESTAMP_ADD does not support MONTH — it only goes up to DAY", "created_at is a DATE", "You need DATE_ADD(MONTH, 1, created_at)"], answer: 1, why: "A month has no fixed length in time, so TIMESTAMP_ADD stops at DAY. Convert to DATE/DATETIME and use DATE_ADD/DATETIME_ADD. The SQL Server style DATEADD(part, n, date) is not GoogleSQL." },
        { type: "predict", q: "What does this return?", code: "SELECT DATE_ADD(DATE '2024-01-31', INTERVAL 1 MONTH);", options: ["2024-03-02", "2024-02-31", "2024-02-29", "An error"], answer: 2, why: "There is no 31 Feb, so BigQuery clamps to the last day of February (29 in 2024). It does not roll over into March." },
        { type: "tf", q: "DATE_DIFF(DATE '2024-02-01', DATE '2024-01-31', MONTH) returns 1.", answer: true, why: "DATE_DIFF counts month boundaries crossed. One day passed, but a month boundary was crossed, so the answer is 1." },
        { type: "mcq", q: "Why might CURRENT_DATE() show yesterday's date when you run a report at 4 AM in Bengaluru?", options: ["BigQuery caches dates", "CURRENT_DATE() defaults to UTC, which is 5:30 hours behind IST", "The dataset is in the US region", "DATE values are rounded down"], answer: 1, why: "At 4 AM IST it is 10:30 PM the previous day in UTC. Pass 'Asia/Kolkata' to get the Indian day. Dataset region does not affect it." },
        { type: "mcq", q: "TIMESTAMP_DIFF(TIMESTAMP '2024-03-01 09:59:00', TIMESTAMP '2024-03-01 08:00:00', HOUR) returns…", options: ["2", "1.98", "1", "0"], answer: 2, why: "TIMESTAMP_DIFF returns whole units and truncates: 1 hour 59 minutes → 1. It does not round up to 2 or return decimals." }
      ],
      cards: [
        { f: "Argument order of DATE_DIFF?", b: "DATE_DIFF(later_date, earlier_date, part)" },
        { f: "Largest part allowed in TIMESTAMP_ADD?", b: "DAY" },
        { f: "DATE_ADD(DATE '2024-01-31', INTERVAL 1 MONTH) = ?", b: "2024-02-29 (clamped to month end)" },
        { f: "Does TIMESTAMP_DIFF round?", b: "No — it truncates to whole units." },
        { f: "Today in India in BigQuery?", b: "CURRENT_DATE('Asia/Kolkata')" },
        { f: "What does DATE_DIFF with MONTH count?", b: "Month boundaries crossed, not full 30-day months." }
      ],
      mission: {
        title: "Mission: How fast do we deliver?",
        steps: [
          "Run the query to see hours between shipping and delivery for complete orders.",
          "Change HOUR to DAY and compare.",
          "Add a column: DATE_DIFF(DATE(delivered_at, 'Asia/Kolkata'), DATE(created_at, 'Asia/Kolkata'), DAY) AS days_order_to_door."
        ],
        sql: "SELECT\n  order_id,\n  shipped_at,\n  delivered_at,\n  TIMESTAMP_DIFF(delivered_at, shipped_at, HOUR) AS hours_in_transit\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE status = 'Complete'\nLIMIT 20;",
        hint: "Remember the later timestamp goes first. LIMIT only trims what you see — the bytes processed stay the same."
      }
    },
    {
      id: "m04l03",
      title: "Truncate, extract and weeks",
      minutes: 10,
      hook: "Retail lives on weekly and monthly numbers: 'sales by week', 'stock at month end'. DATE_TRUNC is how you build those buckets — and getting the week start wrong is a silent bug in many dashboards.",
      sections: [
        { h: "DATE_TRUNC = round down to a bucket", p: "Think of a stack of daily receipts. `DATE_TRUNC(d, MONTH)` puts each receipt in its month's box, labelled by the **first day** of the month.\n`DATE_TRUNC(DATE '2024-03-14', MONTH)` → `2024-03-01`. Parts: DAY, WEEK, ISOWEEK, MONTH, QUARTER, YEAR, ISOYEAR.\nFor timestamps use `TIMESTAMP_TRUNC(ts, DAY, 'Asia/Kolkata')` — the zone decides where 'midnight' is.", code: "SELECT\n  DATE_TRUNC(DATE '2024-03-14', MONTH) AS month_start,   -- 2024-03-01\n  DATE_TRUNC(DATE '2024-03-14', QUARTER) AS qtr_start,   -- 2024-01-01\n  DATE_TRUNC(DATE '2024-03-14', YEAR) AS year_start;     -- 2024-01-01" },
        { h: "Weeks: Sunday, Monday or ISO?", p: "• `WEEK` → weeks start on **Sunday** (the default).\n• `WEEK(MONDAY)` → you pick the start day (any weekday works).\n• `ISOWEEK` → ISO 8601 weeks, which start on **Monday**.\n14 March 2024 is a Thursday: `DATE_TRUNC(d, WEEK)` = 2024-03-10 (Sunday), `DATE_TRUNC(d, WEEK(MONDAY))` = 2024-03-11, `DATE_TRUNC(d, ISOWEEK)` = 2024-03-11.\nMost Indian retail teams report Monday–Sunday weeks, so `WEEK(MONDAY)` or `ISOWEEK` is usually what you want.", code: "SELECT\n  DATE_TRUNC(DATE '2024-03-14', WEEK) AS sun_week,\n  DATE_TRUNC(DATE '2024-03-14', WEEK(MONDAY)) AS mon_week,\n  DATE_TRUNC(DATE '2024-03-14', ISOWEEK) AS iso_week;" },
        { h: "EXTRACT = pull out one piece", p: "`EXTRACT(part FROM d)` returns a number: YEAR, QUARTER, MONTH, DAY, DAYOFWEEK, DAYOFYEAR, WEEK, ISOWEEK, ISOYEAR (and HOUR, MINUTE… for timestamps).\n**DAYOFWEEK: 1 = Sunday … 7 = Saturday.** Not Monday = 1!\nFor timestamps, add a zone: `EXTRACT(HOUR FROM created_at AT TIME ZONE 'Asia/Kolkata')`.", code: "SELECT\n  EXTRACT(MONTH FROM DATE '2024-03-14') AS m,        -- 3\n  EXTRACT(DAYOFWEEK FROM DATE '2024-03-14') AS dow,  -- 5 (Thursday)\n  EXTRACT(ISOWEEK FROM DATE '2024-03-14') AS isowk;  -- 11" },
        { h: "LAST_DAY = month end", p: "`LAST_DAY(d)` → last day of that month (MONTH is the default). `LAST_DAY(d, QUARTER)`, `LAST_DAY(d, YEAR)` also work.\nGreat for 'month-end stock' snapshots. `LAST_DAY(DATE '2024-02-10')` → `2024-02-29`." },
        { h: "TRUNC vs EXTRACT — when to use which", p: "Grouping a trend over time → **DATE_TRUNC** (gives a real date, sorts correctly across years).\nComparing 'all Marches' or 'all Mondays' → **EXTRACT**.\nTrap: grouping by `EXTRACT(MONTH ...)` alone mixes March 2023 and March 2024 together!" }
      ],
      example: {
        sql: "SELECT\n  DATE_TRUNC(DATE(created_at, 'Asia/Kolkata'), WEEK(MONDAY)) AS week_start,\n  COUNT(*) AS orders\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nGROUP BY week_start\nORDER BY week_start DESC\nLIMIT 3;",
        explain: "Line 2: convert each order time to an IST date, then round it down to the Monday of its week.\nLine 3: count orders in each week (COUNT and GROUP BY are covered in the next module).\nLine 5–6: newest weeks first. Every week_start is a Monday. Numbers are illustrative.",
        result: { cols: ["week_start", "orders"], rows: [["2024-03-11", 1420], ["2024-03-04", 1388], ["2024-02-26", 1301]] }
      },
      bigquery: "GoogleSQL syntax is DATE_TRUNC(date, part) — the part comes second (PostgreSQL uses date_trunc('month', d) with the part first). WEEK defaults to Sunday; WEEK(<WEEKDAY>) lets you choose. DAYOFWEEK is 1=Sunday to 7=Saturday. TIMESTAMP_TRUNC and EXTRACT on timestamps use UTC unless you give a zone.",
      mistakes: [
        "Using WEEK and expecting Monday starts → your weeks start on Sunday. Fix: WEEK(MONDAY) or ISOWEEK.",
        "Assuming DAYOFWEEK 1 = Monday → it is Sunday. Weekend filter is DAYOFWEEK IN (1, 7).",
        "Grouping by EXTRACT(MONTH ...) for a trend → mixes years. Fix: DATE_TRUNC(d, MONTH).",
        "TIMESTAMP_TRUNC(ts, DAY) without a zone → buckets by UTC midnight, i.e. 5:30 AM IST."
      ],
      remember: [
        "DATE_TRUNC(d, MONTH) = first day of the month bucket.",
        "WEEK starts Sunday; WEEK(MONDAY) and ISOWEEK start Monday.",
        "DAYOFWEEK: 1 = Sunday, 7 = Saturday.",
        "LAST_DAY(d) = month end."
      ],
      quiz: [
        { type: "predict", q: "14 March 2024 is a Thursday. What does this return?", code: "SELECT DATE_TRUNC(DATE '2024-03-14', WEEK);", options: ["2024-03-11", "2024-03-10", "2024-03-14", "2024-03-01"], answer: 1, why: "Plain WEEK starts on Sunday, and the Sunday before 14 March is the 10th. 2024-03-11 would be WEEK(MONDAY) or ISOWEEK." },
        { type: "mcq", q: "What does EXTRACT(DAYOFWEEK FROM DATE '2024-03-16') return? (16 March 2024 is a Saturday)", options: ["6", "1", "0", "7"], answer: 3, why: "DAYOFWEEK runs 1 = Sunday to 7 = Saturday. People often guess 6 assuming Monday = 1." },
        { type: "fill", q: "Make weeks start on Monday:", code: "SELECT DATE_TRUNC(order_date, WEEK(___)) AS wk FROM sales;", answer: "MONDAY", why: "WEEK(MONDAY) sets the week start day. ISOWEEK also starts on Monday but is written without brackets." },
        { type: "tf", q: "GROUP BY EXTRACT(MONTH FROM order_date) is a good way to build a monthly sales trend across two years.", answer: false, why: "EXTRACT(MONTH) returns just 1–12, so March 2023 and March 2024 land in the same group. Use DATE_TRUNC(order_date, MONTH) to keep years separate." },
        { type: "predict", q: "What does this return?", code: "SELECT LAST_DAY(DATE '2024-02-10');", options: ["2024-02-28", "2024-02-29", "2024-03-01", "2024-02-10"], answer: 1, why: "2024 is a leap year, so February ends on the 29th. LAST_DAY defaults to MONTH." },
        { type: "bug", q: "Sujan wants IST daily buckets. What is wrong?", code: "SELECT TIMESTAMP_TRUNC(created_at, DAY) AS day, COUNT(*) AS orders\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nGROUP BY day;", options: ["TIMESTAMP_TRUNC cannot use DAY", "Without a zone it truncates at UTC midnight (5:30 AM IST); add 'Asia/Kolkata' as the third argument", "COUNT(*) is not allowed with TIMESTAMP_TRUNC", "day is a reserved word, so the query fails"], answer: 1, why: "TIMESTAMP_TRUNC(created_at, DAY, 'Asia/Kolkata') cuts at Indian midnight. Or use DATE(created_at, 'Asia/Kolkata'). DAY is a valid part." },
        { type: "order", q: "Put these truncation results for DATE '2024-03-14' from earliest date to latest", items: ["DATE_TRUNC(d, YEAR)", "DATE_TRUNC(d, MONTH)", "DATE_TRUNC(d, WEEK)", "DATE_TRUNC(d, ISOWEEK)"], why: "YEAR → 2024-01-01, MONTH → 2024-03-01, WEEK → 2024-03-10 (Sunday), ISOWEEK → 2024-03-11 (Monday). Bigger buckets start earlier." }
      ],
      cards: [
        { f: "Default first day of WEEK in DATE_TRUNC?", b: "Sunday" },
        { f: "Which day does ISOWEEK start on?", b: "Monday" },
        { f: "DAYOFWEEK value for Sunday?", b: "1 (Saturday is 7)" },
        { f: "Function for last day of the month?", b: "LAST_DAY(d) (MONTH is the default)" },
        { f: "Truncate a timestamp to IST days?", b: "TIMESTAMP_TRUNC(ts, DAY, 'Asia/Kolkata')" },
        { f: "Trend over time: DATE_TRUNC or EXTRACT?", b: "DATE_TRUNC — it keeps the year." }
      ],
      mission: {
        title: "Mission: Build a weekly order trend",
        steps: [
          "Run the starter query (it groups by Sunday-start weeks).",
          "Change WEEK to WEEK(MONDAY) and see the week_start dates shift by one day.",
          "Bonus: add EXTRACT(ISOWEEK FROM week_start) AS iso_week_no as a column and add it to the GROUP BY."
        ],
        sql: "SELECT\n  DATE_TRUNC(DATE(created_at, 'Asia/Kolkata'), WEEK) AS week_start,\n  COUNT(*) AS orders\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nGROUP BY week_start\nORDER BY week_start DESC;",
        hint: "If you add a new non-aggregated column, it must also go in GROUP BY. Check the bytes estimate — only created_at is read."
      }
    },
    {
      id: "m04l04",
      title: "Formatting and parsing dates",
      minutes: 10,
      hook: "Real data arrives messy: '14/03/2024' in an Excel export, '20240314' in GA4. Turning text into real dates (and back into pretty labels) is daily work for an analyst.",
      sections: [
        { h: "Format = date → text", p: "`FORMAT_DATE(format, d)` turns a DATE into a STRING label, like Excel's TEXT() function.\nCommon codes: `%Y` 4-digit year, `%m` month 01–12, `%d` day 01–31, `%b` short month name (Mar), `%B` full month name, `%A` weekday name, `%F` = `%Y-%m-%d`.\nFor timestamps: `FORMAT_TIMESTAMP(format, ts, 'Asia/Kolkata')` with `%H` hour, `%M` **minute**, `%S` second, `%T` = `%H:%M:%S`.", code: "SELECT\n  FORMAT_DATE('%Y-%m', DATE '2024-03-14') AS ym,          -- 2024-03\n  FORMAT_DATE('%d %b %Y', DATE '2024-03-14') AS nice,     -- 14 Mar 2024\n  FORMAT_TIMESTAMP('%F %H:%M', TIMESTAMP '2024-03-14 04:00:00 UTC', 'Asia/Kolkata') AS ist; -- 2024-03-14 09:30" },
        { h: "Parse = text → date", p: "`PARSE_DATE(format, text)` reads a string using the pattern you describe. The format must match the **whole** string.\n`PARSE_DATE('%d/%m/%Y', '14/03/2024')` → `2024-03-14`.\n`PARSE_DATE('%Y%m%d', '20240314')` → handy for GA4's `event_date`.\n`PARSE_TIMESTAMP('%Y-%m-%d %H:%M:%S', text, 'Asia/Kolkata')` treats the text as IST wall-clock time (UTC if no zone).", code: "SELECT\n  PARSE_DATE('%d/%m/%Y', '14/03/2024') AS d1,\n  PARSE_DATE('%Y%m%d', '20240314') AS d2,\n  PARSE_TIMESTAMP('%Y-%m-%d %H:%M:%S', '2024-03-14 09:30:00', 'Asia/Kolkata') AS ts;" },
        { h: "SAFE. = don't crash on bad rows", p: "One bad value like `'31/02/2024'` makes PARSE_DATE fail the **whole query**.\nPut `SAFE.` in front: `SAFE.PARSE_DATE(...)` returns **NULL** for bad rows instead. Then you can find them with `WHERE parsed IS NULL`.\nThe SAFE. prefix works with many functions, e.g. `SAFE.PARSE_TIMESTAMP`.", code: "SELECT SAFE.PARSE_DATE('%d/%m/%Y', '31/02/2024') AS d;  -- NULL, no error" },
        { h: "Sort by dates, label with text", p: "A formatted string like `'Mar 2024'` sorts alphabetically (Apr before Mar!). Keep the real DATE for sorting and grouping, and FORMAT only for the final label." },
        { h: "Teaser: calendar tables", p: "Days with zero sales don't appear in your data — so charts skip them. `GENERATE_DATE_ARRAY(start, end, INTERVAL 1 DAY)` builds a list of every date (both ends included). `UNNEST` turns it into rows. Later, you'll LEFT JOIN sales onto this calendar to show the zeros.", code: "SELECT day\nFROM UNNEST(GENERATE_DATE_ARRAY(DATE '2024-03-01', DATE '2024-03-07', INTERVAL 1 DAY)) AS day;\n-- 7 rows: 2024-03-01 ... 2024-03-07" }
      ],
      example: {
        sql: "SELECT\n  raw,\n  SAFE.PARSE_DATE('%d/%m/%Y', raw) AS parsed,\n  FORMAT_DATE('%b %Y', SAFE.PARSE_DATE('%d/%m/%Y', raw)) AS label\nFROM UNNEST(['14/03/2024', '31/02/2024', '01/04/2024']) AS raw;",
        explain: "Line 5: UNNEST makes three rows of test text — no table needed (and 0 bytes processed).\nLine 3: SAFE.PARSE_DATE reads day/month/year; '31/02/2024' is not a real date, so it becomes NULL instead of crashing.\nLine 4: FORMAT_DATE turns the parsed date into a label like 'Mar 2024'. A NULL date gives a NULL label.",
        result: { cols: ["raw", "parsed", "label"], rows: [["14/03/2024", "2024-03-14", "Mar 2024"], ["31/02/2024", null, null], ["01/04/2024", "2024-04-01", "Apr 2024"]] }
      },
      bigquery: "GoogleSQL puts the format string FIRST: FORMAT_DATE(format, date) and PARSE_DATE(format, string) — the reverse of many other databases' TO_CHAR(date, format). Format elements are strftime-style (%Y, %m, %d...). The SAFE. prefix is BigQuery-specific and returns NULL instead of raising an error. GENERATE_DATE_ARRAY's end date is inclusive. GA4 export's event_date is a STRING in YYYYMMDD form, so PARSE_DATE('%Y%m%d', event_date) is a common pattern.",
      mistakes: [
        "Mixing up %m (month) and %M (minute) → dates like '2024-30-14'. Fix: %m for month, %M for minute.",
        "PARSE_DATE(text, format) → wrong order. Fix: format comes first.",
        "Grouping/sorting by a formatted month string → Apr sorts before Mar. Fix: group by DATE_TRUNC and format only for display.",
        "One bad row breaks the whole PARSE_DATE query. Fix: SAFE.PARSE_DATE and inspect the NULLs."
      ],
      remember: [
        "FORMAT = date → text; PARSE = text → date.",
        "Format string goes first.",
        "%m month, %M minute.",
        "SAFE.PARSE_DATE returns NULL instead of an error.",
        "GENERATE_DATE_ARRAY + UNNEST = a calendar of rows."
      ],
      quiz: [
        { type: "predict", q: "What does this return?", code: "SELECT FORMAT_DATE('%Y-%m', DATE '2024-03-14');", options: ["'2024-03'", "'2024-14'", "DATE '2024-03-01'", "'03-2024'"], answer: 0, why: "%Y is the 4-digit year and %m the 2-digit month. FORMAT_DATE returns a STRING, not a DATE — so it is not 2024-03-01." },
        { type: "fill", q: "Turn GA4's '20210105' text into a DATE:", code: "SELECT ___('%Y%m%d', event_date) AS d\nFROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_20210105`;", answer: "PARSE_DATE", accept: ["SAFE.PARSE_DATE"], why: "PARSE_DATE reads text into a DATE using the given pattern. FORMAT_DATE goes the other way (DATE → text)." },
        { type: "bug", q: "What is wrong?", code: "SELECT PARSE_DATE('14/03/2024', '%d/%m/%Y');", options: ["%d is not a valid element", "The arguments are swapped — the format string must come first", "Dates cannot contain slashes", "PARSE_DATE needs a time zone"], answer: 1, why: "GoogleSQL is PARSE_DATE(format, string). With the arguments swapped it tries to read '%d/%m/%Y' as a date and fails." },
        { type: "tf", q: "SAFE.PARSE_DATE('%d/%m/%Y', '31/02/2024') returns NULL instead of failing the query.", answer: true, why: "31 Feb does not exist. Plain PARSE_DATE would raise an error; the SAFE. prefix turns that error into NULL." },
        { type: "mcq", q: "In a FORMAT_TIMESTAMP pattern, what does %M mean?", options: ["Month number", "Month name", "Minute", "Microsecond"], answer: 2, why: "%M is minute; %m is the month number and %b/%B are month names. Mixing them up is a very common bug." },
        { type: "predict", q: "How many rows does this return?", code: "SELECT d\nFROM UNNEST(GENERATE_DATE_ARRAY(DATE '2024-03-01', DATE '2024-03-07', INTERVAL 1 DAY)) AS d;", options: ["6", "7", "8", "1 (an array)"], answer: 1, why: "Both the start and end dates are included, so 1–7 March = 7 dates. UNNEST turns the array into 7 separate rows." },
        { type: "mcq", q: "You chart monthly sales with labels from FORMAT_DATE('%b %Y', ...) and ORDER BY the label. What goes wrong?", options: ["Nothing", "Months sort alphabetically (Apr, Aug, Dec…), not in time order", "FORMAT_DATE cannot be used with ORDER BY", "Years are dropped"], answer: 1, why: "The labels are strings, so they sort A–Z. Order by the real DATE_TRUNC date and use the label only for display." }
      ],
      cards: [
        { f: "Which comes first in FORMAT_DATE / PARSE_DATE?", b: "The format string." },
        { f: "Format code for minute vs month?", b: "%M = minute, %m = month" },
        { f: "What does the SAFE. prefix do?", b: "Returns NULL instead of raising an error." },
        { f: "Parse GA4 event_date to DATE?", b: "PARSE_DATE('%Y%m%d', event_date)" },
        { f: "%F is short for?", b: "%Y-%m-%d" },
        { f: "Is GENERATE_DATE_ARRAY's end date included?", b: "Yes, both ends are inclusive." }
      ],
      mission: {
        title: "Mission: Clean up GA4 dates",
        steps: [
          "Run the starter query on one week of GA4 shards. Check the bytes estimate first — only event_date is read.",
          "Add a column FORMAT_DATE('%A', PARSE_DATE('%Y%m%d', event_date)) AS weekday and add it to GROUP BY.",
          "Try SAFE.PARSE_DATE('%d/%m/%Y', event_date) and see that every row becomes NULL (wrong pattern)."
        ],
        sql: "SELECT\n  PARSE_DATE('%Y%m%d', event_date) AS event_day,\n  COUNT(*) AS events\nFROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_*`\nWHERE _TABLE_SUFFIX BETWEEN '20210101' AND '20210107'\nGROUP BY event_day\nORDER BY event_day;",
        hint: "_TABLE_SUFFIX limits which daily shards are scanned, which keeps the query cheap. %A gives the full weekday name."
      }
    }
  ]
});

// ===================== m05: Aggregation =====================
window.CURRICULUM.push({
  id: "m05", order: 5, title: "Aggregation", emoji: "🧮", color: "#2EC4B6",
  tagline: "Turn a million rows into the five numbers your manager actually wants.",
  lessons: [
    {
      id: "m05l01",
      title: "COUNT, SUM, AVG, MIN, MAX and NULLs",
      minutes: 9,
      hook: "Every KPI — units sold, revenue, average price — is an aggregate. And the classic interview trap is: 'What is the difference between COUNT(*) and COUNT(column)?' The answer is all about NULL.",
      sections: [
        { h: "Squash many rows into one", p: "An **aggregate function** takes many rows and returns one value. Like the SUM button at the bottom of an Excel column.\n`COUNT(*)` rows, `SUM(x)` total, `AVG(x)` mean, `MIN(x)` smallest, `MAX(x)` largest.", code: "SELECT\n  COUNT(*) AS line_items,\n  SUM(sale_price) AS revenue,\n  AVG(sale_price) AS avg_price,\n  MIN(sale_price) AS cheapest,\n  MAX(sale_price) AS priciest\nFROM `bigquery-public-data.thelook_ecommerce.order_items`;" },
        { h: "The three COUNTs", p: "• `COUNT(*)` → counts **rows**, NULLs or not.\n• `COUNT(col)` → counts rows where col is **not NULL**.\n• `COUNT(DISTINCT col)` → counts **different** non-NULL values.\nExample: `COUNT(returned_at)` = how many items were returned, because returned_at is NULL for the rest. `COUNT(DISTINCT user_id)` = number of unique customers." },
        { h: "Aggregates skip NULLs", p: "SUM, AVG, MIN, MAX and COUNT(col) **ignore NULLs**. They don't treat NULL as 0.\nShelf counts 10, NULL, 5, NULL → `SUM` = 15, `AVG` = 7.5 (15 ÷ 2, not ÷ 4!).\nIf you want NULL to count as 0: `AVG(COALESCE(qty, 0))` = 3.75. Decide which is correct for the business question." },
        { h: "Empty input", p: "If no rows match the WHERE: `COUNT(*)` returns **0**, but `SUM`, `AVG`, `MIN`, `MAX` return **NULL**.\nSame if every value is NULL: SUM gives NULL, not 0. Wrap with `COALESCE(SUM(x), 0)` if your report needs a 0." },
        { h: "MIN/MAX work on text and dates too", p: "`MIN(created_at)` = first order ever. `MAX(name)` = last name alphabetically. Handy for 'first sale date' or 'latest stock count'." }
      ],
      example: {
        sql: "SELECT\n  COUNT(*) AS items,\n  COUNT(returned_at) AS returned_items,\n  COUNT(DISTINCT user_id) AS customers,\n  ROUND(SUM(sale_price), 2) AS revenue,\n  MIN(created_at) AS first_sale\nFROM `bigquery-public-data.thelook_ecommerce.order_items`;",
        explain: "Line 2: every order line.\nLine 3: only lines with a return time — returned_at is NULL for items not returned.\nLine 4: unique shoppers.\nLine 5: total of sale_price, rounded for display.\nLine 6: earliest timestamp. Numbers are illustrative.",
        result: { cols: ["items", "returned_items", "customers", "revenue", "first_sale"], rows: [[181000, 18100, 80000, 10800000.55, "2019-01-02 03:10:00 UTC"]] }
      },
      bigquery: "Same NULL rules as standard SQL. In BigQuery, COUNT(DISTINCT) is exact (unlike legacy SQL, where it was approximate). For huge tables APPROX_COUNT_DISTINCT exists (later lesson). AVG of INT64 returns FLOAT64. Cost tip: aggregates still scan the full columns you reference — SELECT only the columns you need.",
      mistakes: [
        "Using COUNT(col) when you meant all rows → rows with NULL col are silently skipped. Fix: COUNT(*) for row counts.",
        "Assuming AVG treats NULL as 0 → average looks higher than expected. Fix: AVG(COALESCE(x, 0)) if NULL really means zero.",
        "Expecting SUM over zero rows to return 0 → it returns NULL. Fix: COALESCE(SUM(x), 0).",
        "COUNT(user_id) for 'number of customers' → counts every order line. Fix: COUNT(DISTINCT user_id)."
      ],
      remember: [
        "COUNT(*) counts rows; COUNT(col) counts non-NULLs.",
        "SUM/AVG/MIN/MAX skip NULLs.",
        "No rows: COUNT = 0, SUM = NULL.",
        "Unique things → COUNT(DISTINCT col)."
      ],
      quiz: [
        { type: "predict", q: "What do COUNT(*), COUNT(qty) and AVG(qty) return?", code: "SELECT COUNT(*), COUNT(qty), AVG(qty) FROM stock;", table: { name: "stock", cols: ["sku", "qty"], rows: [["A", 10], ["B", null], ["C", 5], ["D", null]] }, options: ["4, 4, 3.75", "4, 2, 7.5", "2, 2, 7.5", "4, 2, 3.75"], answer: 1, why: "COUNT(*) counts all 4 rows. COUNT(qty) skips the 2 NULLs → 2. AVG also skips NULLs: (10+5)/2 = 7.5. 3.75 would need NULL treated as 0." },
        { type: "tf", q: "SUM(x) over a set where every x is NULL returns 0.", answer: false, why: "SUM ignores NULLs; with nothing left to add it returns NULL. Use COALESCE(SUM(x), 0) to show 0." },
        { type: "fill", q: "Count unique customers who bought something:", code: "SELECT COUNT(___ user_id)\nFROM `bigquery-public-data.thelook_ecommerce.order_items`;", answer: "DISTINCT", why: "COUNT(DISTINCT user_id) counts each customer once. Without DISTINCT you count every order line." },
        { type: "mcq", q: "Which counts how many order items were returned (returned_at is NULL when not returned)?", options: ["COUNT(*)", "SUM(returned_at)", "COUNT(returned_at)", "MAX(returned_at)"], answer: 2, why: "COUNT(col) counts non-NULL values — exactly the returned items. COUNT(*) counts all items; SUM on a TIMESTAMP is an error." },
        { type: "mcq", q: "A WHERE filter matches zero rows. What does SELECT COUNT(*), MAX(sale_price) return?", options: ["0, 0", "NULL, NULL", "0, NULL", "No rows at all"], answer: 2, why: "Without GROUP BY an aggregate query always returns exactly one row. COUNT gives 0; MAX has nothing to compare so gives NULL." },
        { type: "bug", q: "Sujan wants 'number of customers'. What is wrong?", code: "SELECT COUNT(user_id) AS customers\nFROM `bigquery-public-data.thelook_ecommerce.order_items`;", options: ["COUNT can't take a column", "It counts order lines, not unique customers — use COUNT(DISTINCT user_id)", "user_id must be cast to STRING", "It needs GROUP BY user_id"], answer: 1, why: "A customer with 5 items is counted 5 times. COUNT(DISTINCT user_id) fixes it. GROUP BY user_id would give one row per customer, not one total." }
      ],
      cards: [
        { f: "COUNT(*) vs COUNT(col)?", b: "COUNT(*) counts rows; COUNT(col) counts non-NULL values of col." },
        { f: "Does AVG treat NULL as 0?", b: "No — NULLs are skipped." },
        { f: "SUM over zero rows returns?", b: "NULL" },
        { f: "COUNT over zero rows returns?", b: "0" },
        { f: "How to count unique values?", b: "COUNT(DISTINCT col)" },
        { f: "Make a NULL SUM show 0?", b: "COALESCE(SUM(x), 0)" }
      ],
      mission: {
        title: "Mission: Shop health check",
        steps: [
          "Run the starter query and note the bytes estimate (only 2 columns are read: user_id and sale_price).",
          "Add COUNT(returned_at) AS returned_items and compare with COUNT(*).",
          "Add AVG(sale_price) and MAX(sale_price)."
        ],
        sql: "SELECT\n  COUNT(*) AS items,\n  COUNT(DISTINCT user_id) AS customers,\n  ROUND(SUM(sale_price), 2) AS revenue\nFROM `bigquery-public-data.thelook_ecommerce.order_items`;",
        hint: "Each extra column you reference adds to the bytes scanned. COUNT(*) on its own reads almost nothing."
      }
    },
    {
      id: "m05l02",
      title: "GROUP BY: one row per bucket",
      minutes: 10,
      hook: "'Revenue by category', 'orders by status', 'units by store' — that's GROUP BY. It's the pivot table of SQL, and you'll write it every single day.",
      sections: [
        { h: "Pivot table in SQL", p: "In Excel, a pivot table puts each category in a row and sums the sales. `GROUP BY` does the same: it makes **one bucket per distinct value** and runs the aggregate **inside each bucket**.", code: "SELECT category, COUNT(*) AS products, ROUND(AVG(retail_price), 2) AS avg_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nGROUP BY category;" },
        { h: "The golden rule", p: "Every column in SELECT must be either **in GROUP BY** or **inside an aggregate**.\nWhy? If you group by category, a category has many brands — which single brand should BigQuery show? It can't guess, so it throws an error like \"SELECT list expression references column brand which is neither grouped nor aggregated\"." },
        { h: "Several columns = finer buckets", p: "`GROUP BY department, category` → one row per **combination**. Men/Jeans and Women/Jeans are separate buckets.\nNULL values form their own group (all NULLs go into one bucket)." },
        { h: "Shortcuts: position and alias", p: "BigQuery lets you write `GROUP BY 1, 2` (the 1st and 2nd SELECT columns) or use the **alias** you gave in SELECT.\nThe alias is very handy for expressions: `GROUP BY order_month` instead of repeating `DATE_TRUNC(...)`.", code: "SELECT\n  DATE_TRUNC(DATE(created_at, 'Asia/Kolkata'), MONTH) AS order_month,\n  status,\n  COUNT(*) AS orders\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nGROUP BY order_month, status   -- or: GROUP BY 1, 2\nORDER BY order_month, status;" },
        { h: "GROUP BY does not sort", p: "Rows come back in no guaranteed order. Add `ORDER BY` if order matters (it usually does for reports)." }
      ],
      example: {
        sql: "SELECT\n  department,\n  category,\n  COUNT(*) AS skus,\n  ROUND(SUM(retail_price), 2) AS list_value\nFROM `bigquery-public-data.thelook_ecommerce.products`\nGROUP BY 1, 2\nORDER BY skus DESC\nLIMIT 3;",
        explain: "Lines 2–3: the bucket columns.\nLines 4–5: aggregates computed inside each bucket.\nLine 7: GROUP BY 1, 2 = department, category.\nLine 8: biggest buckets first. Numbers are illustrative.",
        result: { cols: ["department", "category", "skus", "list_value"], rows: [["Women", "Intimates", 2300, 67000.5], ["Men", "Jeans", 1600, 160000.25], ["Women", "Jeans", 1200, 110000.75]] }
      },
      bigquery: "BigQuery allows GROUP BY by SELECT-list alias and by ordinal position (GROUP BY 1, 2) — not every database allows aliases. GROUP BY gives no ordering guarantee, so add ORDER BY for a stable order. Cost tip: grouping doesn't change bytes scanned — that depends only on the columns you reference.",
      mistakes: [
        "Selecting a column that isn't grouped or aggregated → error. Fix: add it to GROUP BY or wrap it (e.g. ANY_VALUE, MAX).",
        "Expecting GROUP BY to sort → it doesn't. Fix: add ORDER BY.",
        "GROUP BY 1, 2 then reordering SELECT columns → you silently group by different columns. Fix: use aliases for long-lived queries.",
        "Grouping by a timestamp instead of a truncated date → one bucket per microsecond. Fix: GROUP BY DATE_TRUNC(...)."
      ],
      remember: [
        "GROUP BY = one row per bucket.",
        "Every SELECT column: grouped or aggregated.",
        "BigQuery accepts GROUP BY 1, 2 and aliases.",
        "GROUP BY doesn't sort — add ORDER BY."
      ],
      quiz: [
        { type: "bug", q: "What is wrong?", code: "SELECT category, brand, COUNT(*) AS skus\nFROM `bigquery-public-data.thelook_ecommerce.products`\nGROUP BY category;", options: ["COUNT(*) needs a column", "brand is neither grouped nor aggregated", "category must be in quotes", "GROUP BY must come before FROM"], answer: 1, why: "Each category has many brands, so BigQuery can't pick one. Add brand to GROUP BY (finer buckets) or remove it." },
        { type: "predict", q: "How many rows come back?", code: "SELECT store, SUM(units) AS units\nFROM sales\nGROUP BY store;", table: { name: "sales", cols: ["store", "sku", "units"], rows: [["BLR", "A", 3], ["BLR", "B", 2], ["DEL", "A", 4], ["MUM", "C", 1], ["DEL", "C", 5]] }, options: ["5", "2", "3", "1"], answer: 2, why: "One row per distinct store: BLR (5), DEL (9), MUM (1) = 3 rows. 5 would be the raw rows; 1 would be no GROUP BY." },
        { type: "tf", q: "In BigQuery, GROUP BY 1 groups by the first column in the SELECT list.", answer: true, why: "Ordinal grouping is supported. It is quick to type but fragile if you reorder SELECT columns later." },
        { type: "fill", q: "Complete the query to get orders per status:", code: "SELECT status, COUNT(*) AS orders\nFROM `bigquery-public-data.thelook_ecommerce.orders`\n___ BY status;", answer: "GROUP", why: "GROUP BY status creates one bucket per status value. ORDER BY would only sort and would error here because COUNT(*) would then need grouping." },
        { type: "mcq", q: "Where do rows with a NULL category go in GROUP BY category?", options: ["They are dropped", "Each NULL becomes its own row", "All NULLs go into one shared group", "The query errors"], answer: 2, why: "GROUP BY treats all NULLs as one group. That's different from '=' comparisons, where NULL never equals NULL." },
        { type: "mcq", q: "You need monthly order counts from a TIMESTAMP created_at. What should you group by?", options: ["created_at", "DATE_TRUNC(DATE(created_at, 'Asia/Kolkata'), MONTH)", "EXTRACT(MONTH FROM created_at)", "FORMAT_TIMESTAMP('%b', created_at)"], answer: 1, why: "Truncating to month keeps the year and gives a real date to sort by. Raw created_at makes nearly one group per order; EXTRACT(MONTH) and '%b' mix different years." },
        { type: "order", q: "Put the clauses in the order you WRITE them", items: ["SELECT", "FROM", "WHERE", "GROUP BY", "ORDER BY"], why: "Written order is SELECT, FROM, WHERE, GROUP BY, ORDER BY. (The order BigQuery runs them is different — next lesson!)" }
      ],
      cards: [
        { f: "Golden rule of GROUP BY?", b: "Every SELECT column must be grouped or aggregated." },
        { f: "What does GROUP BY 1, 2 mean in BigQuery?", b: "Group by the 1st and 2nd SELECT columns." },
        { f: "Can you GROUP BY a SELECT alias in BigQuery?", b: "Yes." },
        { f: "Does GROUP BY sort results?", b: "No — use ORDER BY." },
        { f: "How are NULLs grouped?", b: "All NULLs form one group." }
      ],
      mission: {
        title: "Mission: Category scoreboard",
        steps: [
          "Run the starter query: SKUs and average price per category.",
          "Add department as a second grouping column and see the buckets split.",
          "Sort by avg_price DESC to find the priciest category."
        ],
        sql: "SELECT\n  category,\n  COUNT(*) AS skus,\n  ROUND(AVG(retail_price), 2) AS avg_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nGROUP BY category\nORDER BY skus DESC;",
        hint: "When you add department to SELECT, it must go into GROUP BY too: GROUP BY department, category."
      }
    },
    {
      id: "m05l03",
      title: "HAVING vs WHERE",
      minutes: 8,
      hook: "'Show me categories with more than 1,000 SKUs' — you can't do that with WHERE. Knowing when to use HAVING is a top-5 SQL interview question.",
      sections: [
        { h: "Two filters, two moments", p: "Picture sorting stock receipts:\n• **WHERE** throws away individual receipts **before** you put them into piles.\n• **HAVING** throws away whole **piles** after you've counted them.\nSo WHERE filters **rows**, HAVING filters **groups**." },
        { h: "WHERE can't see aggregates", p: "`WHERE COUNT(*) > 100` is an error — when WHERE runs, nothing has been counted yet. Use `HAVING COUNT(*) > 100`.", code: "SELECT category, COUNT(*) AS skus\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE department = 'Women'      -- row filter\nGROUP BY category\nHAVING COUNT(*) > 1000;         -- group filter" },
        { h: "The order BigQuery thinks in", p: "Logical order: **FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT**.\nThis explains most errors: WHERE runs before grouping, so it can't use aggregates. ORDER BY runs after SELECT, so it can use SELECT aliases." },
        { h: "Prefer WHERE when you can", p: "If a condition is about a plain column (like `department = 'Women'`), put it in **WHERE**. Fewer rows go into grouping, so it's faster and clearer.\nKeep HAVING for conditions on aggregates (COUNT, SUM, AVG…).\nNote: WHERE doesn't reduce bytes **scanned** on a normal table (partitioned tables are different) — but it still makes the work smaller." }
      ],
      example: {
        sql: "SELECT\n  brand,\n  COUNT(*) AS items_sold,\n  ROUND(SUM(oi.sale_price), 2) AS revenue\nFROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\nJOIN `bigquery-public-data.thelook_ecommerce.products` AS p\n  ON oi.product_id = p.id\nWHERE oi.status = 'Complete'\nGROUP BY brand\nHAVING SUM(oi.sale_price) > 50000\nORDER BY revenue DESC\nLIMIT 3;",
        explain: "Line 8: WHERE keeps only completed item rows (row filter).\nLine 9: pile them by brand.\nLine 10: HAVING keeps only brands whose total revenue is above 50,000 (group filter).\nLines 11–12: biggest first. (The JOIN links each sale to its product — you'll learn joins in the next module.) Numbers are illustrative.",
        result: { cols: ["brand", "items_sold", "revenue"], rows: [["Calvin Klein", 1500, 120000.4], ["Diesel", 900, 98000.1], ["True Religion", 700, 91000.9]] }
      },
      bigquery: "HAVING works as in standard SQL. BigQuery also has QUALIFY, which filters on window-function results (covered in the window functions module) — don't confuse it with HAVING. Remember: on non-partitioned tables, WHERE does not lower bytes billed; it only reduces rows processed after the scan.",
      mistakes: [
        "WHERE COUNT(*) > 10 → error 'Aggregate function COUNT not allowed in WHERE clause'. Fix: HAVING COUNT(*) > 10.",
        "Putting plain column filters in HAVING → works only for grouped columns and is less clear. Fix: move them to WHERE.",
        "Expecting HAVING to work without understanding the groups → check your GROUP BY first."
      ],
      remember: [
        "WHERE filters rows, HAVING filters groups.",
        "Aggregates belong in HAVING, never WHERE.",
        "Order: FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.",
        "Filter early with WHERE when you can."
      ],
      quiz: [
        { type: "bug", q: "What is wrong?", code: "SELECT category, COUNT(*) AS skus\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE COUNT(*) > 1000\nGROUP BY category;", options: ["category needs an alias", "Aggregates are not allowed in WHERE — use HAVING COUNT(*) > 1000 after GROUP BY", "1000 must be in quotes", "COUNT(*) must be COUNT(id)"], answer: 1, why: "WHERE runs before grouping, so there is nothing to count yet. HAVING runs after GROUP BY and can filter on aggregates." },
        { type: "order", q: "Put these in BigQuery's LOGICAL execution order", items: ["FROM", "WHERE", "GROUP BY", "HAVING", "SELECT", "ORDER BY", "LIMIT"], why: "Rows are fetched, filtered, grouped, groups filtered, columns computed, sorted, then cut. This is why WHERE can't use aggregates." },
        { type: "predict", q: "What rows come back?", code: "SELECT store, SUM(units) AS units\nFROM sales\nWHERE sku != 'C'\nGROUP BY store\nHAVING SUM(units) >= 4;", table: { name: "sales", cols: ["store", "sku", "units"], rows: [["BLR", "A", 3], ["BLR", "B", 2], ["DEL", "A", 4], ["MUM", "C", 1], ["DEL", "C", 5]] }, options: ["BLR 5, DEL 9", "BLR 5, DEL 4", "DEL 9 only", "BLR 5, DEL 4, MUM 1"], answer: 1, why: "WHERE first removes SKU C rows (MUM 1 and DEL 5). Then BLR = 5, DEL = 4. HAVING keeps both (>= 4). DEL 9 would ignore the WHERE." },
        { type: "tf", q: "A filter like department = 'Women' should normally go in WHERE, not HAVING.", answer: true, why: "It is about individual rows, so filter them early in WHERE. HAVING is for conditions on aggregate results." },
        { type: "fill", q: "Keep only brands with over 100 items sold:", code: "SELECT brand, COUNT(*) AS n\nFROM items\nGROUP BY brand\n___ COUNT(*) > 100;", answer: "HAVING", why: "HAVING filters groups after GROUP BY. WHERE here would be in the wrong place and can't use COUNT." },
        { type: "mcq", q: "Which statement is TRUE?", options: ["HAVING runs before GROUP BY", "WHERE can filter on SUM()", "HAVING filters groups after aggregation", "WHERE and HAVING are interchangeable"], answer: 2, why: "HAVING is applied to the grouped result. WHERE is applied to rows before grouping, which is why it can't see SUM()." }
      ],
      cards: [
        { f: "WHERE filters…?", b: "Rows, before grouping." },
        { f: "HAVING filters…?", b: "Groups, after aggregation." },
        { f: "Can WHERE use COUNT(*)?", b: "No — use HAVING." },
        { f: "Logical order of a query?", b: "FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT" },
        { f: "BigQuery clause that filters window-function results?", b: "QUALIFY" }
      ],
      mission: {
        title: "Mission: Find the big categories",
        steps: [
          "Run the starter query to list categories with more than 1,000 SKUs.",
          "Add WHERE department = 'Men' and see which categories survive.",
          "Change the HAVING to AVG(retail_price) > 50."
        ],
        sql: "SELECT\n  category,\n  COUNT(*) AS skus,\n  ROUND(AVG(retail_price), 2) AS avg_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nGROUP BY category\nHAVING COUNT(*) > 1000\nORDER BY skus DESC;",
        hint: "WHERE goes between FROM and GROUP BY. HAVING goes after GROUP BY."
      }
    },
    {
      id: "m05l04",
      title: "BigQuery aggregate goodies",
      minutes: 11,
      hook: "BigQuery has aggregate functions that save you from long CASE statements: COUNTIF, STRING_AGG, ARRAY_AGG, ROLLUP. Using them makes your queries shorter and shows interviewers you know GoogleSQL, not just generic SQL.",
      sections: [
        { h: "COUNTIF and LOGICAL_AND / OR", p: "`COUNTIF(condition)` counts rows where the condition is TRUE. Shorter than `SUM(CASE WHEN ... THEN 1 ELSE 0 END)`.\n`LOGICAL_AND(cond)` → TRUE if the condition is true for **every** row in the group. `LOGICAL_OR(cond)` → TRUE if it's true for **at least one**. (Both ignore NULLs.)", code: "SELECT\n  user_id,\n  COUNTIF(status = 'Returned') AS returns,\n  LOGICAL_AND(status = 'Complete') AS all_complete,\n  LOGICAL_OR(status = 'Cancelled') AS ever_cancelled\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nGROUP BY user_id;" },
        { h: "APPROX_COUNT_DISTINCT", p: "`APPROX_COUNT_DISTINCT(user_id)` gives an **estimate** of unique values (using the HyperLogLog++ algorithm). It's usually within a small error and uses far less memory, so it's faster on billions of rows.\nNote: it does **not** reduce bytes scanned — on-demand cost is the same. Use it for dashboards and exploration; use exact `COUNT(DISTINCT)` for finance or anything that must match to the unit." },
        { h: "ANY_VALUE", p: "`ANY_VALUE(col)` returns some value from the group — no promise which. Perfect when you know the value is the same for the whole group (e.g. product name per product_id) and you don't want to add it to GROUP BY." },
        { h: "STRING_AGG and ARRAY_AGG", p: "`STRING_AGG(name, ', ')` glues text from the group into one string — like a comma list in Excel. You can add `ORDER BY` and `DISTINCT` inside: `STRING_AGG(DISTINCT brand, ', ' ORDER BY brand)`.\n`ARRAY_AGG(x)` collects values into an **ARRAY** (a list inside one cell). If any value might be NULL, write `ARRAY_AGG(x IGNORE NULLS)` — a final array containing NULL raises an error. Pro trick: `ARRAY_AGG(x ORDER BY y DESC LIMIT 1)[OFFSET(0)]` = 'the latest x'.", code: "SELECT\n  category,\n  STRING_AGG(DISTINCT brand, ', ' ORDER BY brand LIMIT 5) AS sample_brands,\n  ARRAY_AGG(name IGNORE NULLS ORDER BY retail_price DESC LIMIT 1)[SAFE_OFFSET(0)] AS priciest_item\nFROM `bigquery-public-data.thelook_ecommerce.products`\nGROUP BY category;" },
        { h: "ROLLUP = subtotals and grand total", p: "`GROUP BY ROLLUP(department, category)` returns:\n• one row per department + category,\n• a **subtotal** row per department (category is NULL),\n• one **grand total** row (both NULL).\nLike Excel pivot tables with subtotals switched on.", code: "SELECT department, category, COUNT(*) AS skus\nFROM `bigquery-public-data.thelook_ecommerce.products`\nGROUP BY ROLLUP(department, category)\nORDER BY department, category;" }
      ],
      example: {
        sql: "SELECT\n  department,\n  category,\n  COUNT(*) AS skus\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE category IN ('Jeans', 'Swim')\nGROUP BY ROLLUP(department, category)\nORDER BY department, category;",
        explain: "Line 6: keep two categories to make the output small.\nLine 7: ROLLUP adds subtotal rows.\nRows where category is NULL are department subtotals; the row where both are NULL is the grand total. NULLs sort first in ascending ORDER BY. Numbers are illustrative.",
        result: { cols: ["department", "category", "skus"], rows: [[null, null, 3400], ["Men", null, 2000], ["Men", "Jeans", 1600], ["Men", "Swim", 400], ["Women", null, 1400], ["Women", "Jeans", 1100], ["Women", "Swim", 300]] }
      },
      bigquery: "COUNTIF, LOGICAL_AND, LOGICAL_OR, ANY_VALUE and APPROX_COUNT_DISTINCT are GoogleSQL names; other databases may name them differently (e.g. other databases use BOOL_AND or FILTER clauses). STRING_AGG and ARRAY_AGG accept DISTINCT, ORDER BY and LIMIT inside the brackets. ARRAY_AGG raises an error if the result array contains NULL — use IGNORE NULLS. APPROX_* functions save memory and time, not scanned bytes.",
      mistakes: [
        "Using APPROX_COUNT_DISTINCT for a finance report → numbers won't match exactly. Fix: COUNT(DISTINCT) when exactness matters.",
        "ARRAY_AGG over a column with NULLs → error 'Array cannot have a null element'. Fix: ARRAY_AGG(x IGNORE NULLS).",
        "Using ANY_VALUE for a column that differs within the group → you get a random-looking pick. Fix: use MAX/MIN or group by it.",
        "Reading ROLLUP output and treating NULL rows as real 'unknown category' data → they are subtotals. Label them in the report."
      ],
      remember: [
        "COUNTIF(cond) = count of TRUE rows.",
        "APPROX_COUNT_DISTINCT: fast estimate, same bytes scanned.",
        "STRING_AGG glues text; ARRAY_AGG builds a list.",
        "ARRAY_AGG(x ORDER BY y DESC LIMIT 1)[OFFSET(0)] = latest x.",
        "ROLLUP adds subtotal and grand-total rows."
      ],
      quiz: [
        { type: "fill", q: "Count returned orders per user in the shortest way:", code: "SELECT user_id, ___(status = 'Returned') AS returns\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nGROUP BY user_id;", answer: "COUNTIF", why: "COUNTIF counts rows where the condition is TRUE. COUNT(status = 'Returned') would count every non-NULL boolean, including FALSE!" },
        { type: "tf", q: "APPROX_COUNT_DISTINCT scans fewer bytes than COUNT(DISTINCT), so it costs less in on-demand pricing.", answer: false, why: "Both read the same column, so bytes billed are the same. APPROX saves memory and time, and returns an estimate." },
        { type: "mcq", q: "LOGICAL_AND(status = 'Complete') per user returns TRUE when…", options: ["at least one order is Complete", "every (non-NULL) order status is Complete", "no order is Complete", "the user has exactly one order"], answer: 1, why: "LOGICAL_AND is TRUE only if the condition is true for all rows (NULLs ignored). 'At least one' is LOGICAL_OR." },
        { type: "predict", q: "What does this return for store BLR?", code: "SELECT store, STRING_AGG(sku, '|' ORDER BY sku) AS skus\nFROM sales\nGROUP BY store;", table: { name: "sales", cols: ["store", "sku"], rows: [["BLR", "B"], ["BLR", "A"], ["DEL", "C"], ["BLR", "C"]] }, options: ["'B|A|C'", "'A|B|C'", "['A','B','C']", "'A, B, C'"], answer: 1, why: "STRING_AGG joins text with the given separator '|' and ORDER BY sorts inside the group. A bracketed list would be ARRAY_AGG." },
        { type: "bug", q: "This sometimes fails with 'Array cannot have a null element'. Why?", code: "SELECT user_id, ARRAY_AGG(returned_at) AS return_times\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nGROUP BY user_id;", options: ["returned_at is a TIMESTAMP, which ARRAY_AGG can't collect", "returned_at is often NULL; BigQuery arrays can't hold NULLs in results — use ARRAY_AGG(returned_at IGNORE NULLS)", "GROUP BY must include returned_at", "ARRAY_AGG needs an ORDER BY"], answer: 1, why: "Items not returned have NULL returned_at. IGNORE NULLS drops them. Any type can be collected and ORDER BY is optional." },
        { type: "mcq", q: "In GROUP BY ROLLUP(department, category), the row with department = 'Men' and category = NULL is…", options: ["Products with no category", "The Men subtotal across all categories", "The grand total", "An error row"], answer: 1, why: "ROLLUP uses NULL in rolled-up columns: category NULL = subtotal for that department; both NULL = grand total. (Real NULL categories could also exist — watch out.)" },
        { type: "mcq", q: "You need the name of each product_id, and name is the same for every row of that id. Cleanest option?", options: ["GROUP BY product_id, then SELECT name", "ANY_VALUE(name)", "STRING_AGG(name)", "COUNT(name)"], answer: 1, why: "ANY_VALUE picks a value from the group — fine when all values are equal. Selecting name ungrouped errors; STRING_AGG repeats the name many times." }
      ],
      cards: [
        { f: "COUNTIF(cond) does what?", b: "Counts rows where cond is TRUE." },
        { f: "Exact vs approximate distinct count?", b: "COUNT(DISTINCT) exact; APPROX_COUNT_DISTINCT estimate (less memory, same bytes)." },
        { f: "Avoid NULL error in ARRAY_AGG?", b: "ARRAY_AGG(x IGNORE NULLS)" },
        { f: "LOGICAL_OR(cond) is TRUE when?", b: "At least one row has cond TRUE." },
        { f: "Get the latest value per group with ARRAY_AGG?", b: "ARRAY_AGG(x ORDER BY ts DESC LIMIT 1)[OFFSET(0)]" },
        { f: "What does ROLLUP add?", b: "Subtotal rows and a grand total (NULL in rolled-up columns)." }
      ],
      mission: {
        title: "Mission: Customer profile in one query",
        steps: [
          "Run the starter query to see per-user order counts, return counts and a status list.",
          "Add APPROX_COUNT_DISTINCT(user_id) in a separate query without GROUP BY and compare with COUNT(DISTINCT user_id).",
          "Try a ROLLUP on products: GROUP BY ROLLUP(department, category)."
        ],
        sql: "SELECT\n  user_id,\n  COUNT(*) AS orders,\n  COUNTIF(status = 'Returned') AS returns,\n  STRING_AGG(DISTINCT status, ', ' ORDER BY status) AS statuses\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nGROUP BY user_id\nORDER BY orders DESC\nLIMIT 20;",
        hint: "When you use DISTINCT with ORDER BY inside STRING_AGG, the ORDER BY must be on the same expression (status)."
      }
    },
    {
      id: "m05l05",
      title: "Business metrics: rates, AOV and weeks of supply",
      minutes: 12,
      hook: "Managers don't want rows — they want rates: return rate, conversion rate, average order value, weeks of supply. These patterns appear in almost every retail analytics interview case study.",
      sections: [
        { h: "A rate = part ÷ whole", p: "Return rate = returned items ÷ all items. Conversion rate = buyers ÷ visitors.\nBoth numbers come from the **same** query using conditional counts.\nDivide with `SAFE_DIVIDE(a, b)`: it returns **NULL** instead of crashing when b is 0 (a brand-new store with zero sales won't kill your dashboard).", code: "SELECT\n  COUNTIF(status = 'Returned') AS returned,\n  COUNT(*) AS items,\n  ROUND(SAFE_DIVIDE(COUNTIF(status = 'Returned'), COUNT(*)), 4) AS return_rate\nFROM `bigquery-public-data.thelook_ecommerce.order_items`;" },
        { h: "Conditional aggregation = pivot", p: "Put a CASE inside SUM to make one column per category — like an Excel pivot with status across the top:\n`SUM(CASE WHEN status = 'Complete' THEN sale_price ELSE 0 END) AS complete_revenue`.\n`COUNTIF` is the short form for counts. One table scan, many metrics — cheap and fast.", code: "SELECT\n  DATE_TRUNC(DATE(created_at, 'Asia/Kolkata'), MONTH) AS month,\n  COUNTIF(status = 'Complete') AS complete,\n  COUNTIF(status = 'Returned') AS returned,\n  COUNTIF(status = 'Cancelled') AS cancelled,\n  SUM(CASE WHEN status = 'Complete' THEN sale_price ELSE 0 END) AS complete_revenue\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nGROUP BY month\nORDER BY month;" },
        { h: "Average order value (AOV)", p: "AOV = revenue ÷ number of **orders** (not items!).\n`SAFE_DIVIDE(SUM(sale_price), COUNT(DISTINCT order_id))` on order_items.\nTrap: `AVG(sale_price)` gives average **item** price, a different number." },
        { h: "Weeks of supply (WOS)", p: "WOS = units on hand ÷ average weekly units sold. \"If sales continue like this, how many weeks until the shelf is empty?\"\nIn thelook, an `inventory_items` row with `sold_at IS NULL` is a unit still on hand; rows sold in the last 4 weeks ÷ 4 give weekly sales.", code: "SELECT\n  product_category,\n  COUNTIF(sold_at IS NULL) AS on_hand,\n  COUNTIF(sold_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 28 DAY)) / 4 AS avg_weekly_sold,\n  ROUND(SAFE_DIVIDE(COUNTIF(sold_at IS NULL),\n        COUNTIF(sold_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 28 DAY)) / 4), 1) AS weeks_of_supply\nFROM `bigquery-public-data.thelook_ecommerce.inventory_items`\nGROUP BY product_category\nORDER BY weeks_of_supply DESC;" },
        { h: "Integer division is not a trap here", p: "In GoogleSQL, `/` on integers returns FLOAT64, so `3 / 4` = 0.75 (not 0 like some databases). `DIV(3, 4)` gives integer division (0). SAFE_DIVIDE also returns FLOAT64 for integer inputs." }
      ],
      example: {
        sql: "SELECT\n  p.category,\n  COUNT(DISTINCT oi.order_id) AS orders,\n  ROUND(SAFE_DIVIDE(SUM(oi.sale_price), COUNT(DISTINCT oi.order_id)), 2) AS aov,\n  ROUND(SAFE_DIVIDE(COUNTIF(oi.status = 'Returned'), COUNT(*)), 3) AS return_rate\nFROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\nJOIN `bigquery-public-data.thelook_ecommerce.products` AS p\n  ON oi.product_id = p.id\nGROUP BY p.category\nORDER BY return_rate DESC\nLIMIT 3;",
        explain: "Line 3: distinct orders containing that category.\nLine 4: category revenue ÷ those orders (an AOV view per category).\nLine 5: returned item lines ÷ all item lines; SAFE_DIVIDE protects against 0.\nLines 7–8: link each item to its product to get the category (joins are next module). Numbers are illustrative.",
        result: { cols: ["category", "orders", "aov", "return_rate"], rows: [["Outerwear & Coats", 8000, 150.2, 0.108], ["Jeans", 11000, 102.45, 0.104], ["Swim", 9000, 60.1, 0.101]] }
      },
      bigquery: "SAFE_DIVIDE(x, y) is BigQuery-specific: NULL when y = 0 (other databases use NULLIF(y, 0)). The '/' operator returns FLOAT64 even for INT64 inputs; use DIV() for integer division. BigQuery also has a PIVOT operator, but conditional aggregation with COUNTIF / SUM(CASE...) works everywhere and is easy to read.",
      mistakes: [
        "a / b when b can be 0 → 'division by zero' error kills the query. Fix: SAFE_DIVIDE(a, b).",
        "AOV as AVG(sale_price) on order_items → that's average item price. Fix: SUM(sale_price) / COUNT(DISTINCT order_id).",
        "Averaging rates across stores (AVG of each store's rate) → small stores weigh as much as big ones. Fix: SUM(parts) ÷ SUM(wholes).",
        "Forgetting ELSE 0 in SUM(CASE...) is fine for SUM (NULLs skipped), but in AVG(CASE ...) the missing ELSE changes the denominator. Be deliberate."
      ],
      remember: [
        "Rate = SAFE_DIVIDE(part, whole).",
        "COUNTIF / SUM(CASE...) = pivot in one scan.",
        "AOV = revenue ÷ COUNT(DISTINCT order_id).",
        "WOS = on hand ÷ avg weekly sales.",
        "In BigQuery, / on integers returns FLOAT64 (never integer division)."
      ],
      quiz: [
        { type: "predict", q: "What does this return?", code: "SELECT SAFE_DIVIDE(10, 0) AS a, 3 / 4 AS b;", options: ["Error, 0", "NULL, 0", "NULL, 0.75", "0, 0.75"], answer: 2, why: "SAFE_DIVIDE returns NULL when dividing by zero. In GoogleSQL '/' returns FLOAT64, so 3/4 = 0.75, not 0." },
        { type: "mcq", q: "Which correctly calculates average order value from order_items?", options: ["AVG(sale_price)", "SUM(sale_price) / COUNT(*)", "SAFE_DIVIDE(SUM(sale_price), COUNT(DISTINCT order_id))", "MAX(sale_price) / COUNT(order_id)"], answer: 2, why: "AOV is per order. order_items has one row per item, so COUNT(*) and AVG are per item. COUNT(DISTINCT order_id) counts orders." },
        { type: "fill", q: "Make a 'returned revenue' pivot column:", code: "SUM(___ WHEN status = 'Returned' THEN sale_price ELSE 0 END) AS returned_revenue", answer: "CASE", why: "CASE WHEN inside SUM adds sale_price only for matching rows — conditional aggregation." },
        { type: "tf", q: "Store A has a 50% return rate on 2 items and store B 10% on 1,000 items. The overall return rate is 30%.", answer: false, why: "30% is the average of the two rates. True overall = (1 + 100) ÷ (2 + 1000) ≈ 10.1%. Always divide summed parts by summed wholes." },
        { type: "mcq", q: "A SKU has 120 units on hand and sold 160 units over the last 4 weeks. Weeks of supply?", options: ["0.75", "1.33", "3", "4"], answer: 2, why: "Average weekly sales = 160 ÷ 4 = 40. WOS = 120 ÷ 40 = 3 weeks. 0.75 is 120/160 (forgot to make it weekly)." },
        { type: "bug", q: "The dashboard crashes when a new store has no sales yet. Why?", code: "SELECT store_id,\n  SUM(returned_units) / SUM(sold_units) AS return_rate\nFROM store_sales\nGROUP BY store_id;", options: ["SUM can't be divided", "Division by zero when SUM(sold_units) is 0 — use SAFE_DIVIDE", "store_id must be aggregated", "Integer division returns 0"], answer: 1, why: "'/' raises an error on division by zero. SAFE_DIVIDE returns NULL instead. In BigQuery, '/' doesn't do integer division, so that's not the problem." },
        { type: "order", q: "Put the steps to build a monthly return-rate report in order", items: ["FROM order_items", "GROUP BY month", "COUNTIF returned and COUNT all per month", "SAFE_DIVIDE returned by all", "ORDER BY month"], why: "Read the rows, bucket by month, compute part and whole in each bucket, divide safely, then sort for the report." }
      ],
      cards: [
        { f: "SAFE_DIVIDE(x, 0) returns?", b: "NULL" },
        { f: "3 / 4 in BigQuery?", b: "0.75 (FLOAT64). Use DIV(3, 4) for integer division." },
        { f: "AOV formula?", b: "Revenue ÷ COUNT(DISTINCT order_id)" },
        { f: "Weeks of supply formula?", b: "Units on hand ÷ average weekly units sold" },
        { f: "Correct way to combine rates across stores?", b: "SUM(parts) ÷ SUM(wholes), not AVG of rates." },
        { f: "Short form of SUM(CASE WHEN c THEN 1 ELSE 0 END)?", b: "COUNTIF(c)" }
      ],
      mission: {
        title: "Mission: Weeks of supply by category",
        steps: [
          "Run the starter query on inventory_items and check the bytes estimate.",
          "Find the category with the highest weeks of supply (overstock risk) and the lowest (stock-out risk).",
          "Change the window from 28 days / 4 weeks to 84 days / 12 weeks and compare."
        ],
        sql: "SELECT\n  product_category,\n  COUNTIF(sold_at IS NULL) AS on_hand,\n  COUNTIF(sold_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 28 DAY)) / 4 AS avg_weekly_sold,\n  ROUND(SAFE_DIVIDE(\n    COUNTIF(sold_at IS NULL),\n    COUNTIF(sold_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 28 DAY)) / 4), 1) AS weeks_of_supply\nFROM `bigquery-public-data.thelook_ecommerce.inventory_items`\nGROUP BY product_category\nORDER BY weeks_of_supply DESC;",
        hint: "SAFE_DIVIDE gives NULL for categories with no recent sales — those are dead stock. NULLs sort first in ascending order and last in DESC."
      }
    }
  ]
});

// ===================== m06: Joins =====================
window.CURRICULUM.push({
  id: "m06", order: 6, title: "Joins", emoji: "🔗", color: "#E71D36",
  tagline: "Connect orders to products to stores — the skill that separates analysts from engineers.",
  lessons: [
    {
      id: "m06l01",
      title: "Why joins exist + INNER JOIN",
      minutes: 9,
      hook: "Sales data says product_id 1234; the product table says 1234 is 'Levi's 511, Jeans'. Joining them is how you get 'revenue by brand'. You'll do this in every job and every SQL interview.",
      sections: [
        { h: "Why data is split into tables", p: "Imagine writing the full product name, brand, category and cost on **every** sales receipt. Millions of copies — and if a brand name changes, you must fix millions of rows.\nSo databases are **normalised**: product details live once in `products`, and each sale in `order_items` just stores `product_id`. A **join** reunites them when you need both. It's VLOOKUP, but for whole tables." },
        { h: "INNER JOIN with ON", p: "`INNER JOIN` keeps only rows that have a **match on both sides**. `ON` says how to match.\nGive tables short **aliases** (`oi`, `p`) and prefix columns with them so BigQuery knows which table each column comes from. Plain `JOIN` means INNER JOIN.", code: "SELECT oi.order_id, p.name, p.brand, oi.sale_price\nFROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\nINNER JOIN `bigquery-public-data.thelook_ecommerce.products` AS p\n  ON oi.product_id = p.id;" },
        { h: "USING: when the key has the same name", p: "If both tables call the key the same thing, `USING (order_id)` is a shortcut for `ON a.order_id = b.order_id`. The key then appears **once** in the output and you can write it without a prefix.\n`order_items.product_id` vs `products.id` have different names, so USING won't work there — use ON.", code: "SELECT order_id, o.num_of_item, oi.sale_price\nFROM `bigquery-public-data.thelook_ecommerce.orders` AS o\nJOIN `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  USING (order_id);" },
        { h: "Ambiguous columns", p: "`orders` and `order_items` **both** have `status`, `user_id` and `created_at`. Writing just `status` gives an error like \"Column name status is ambiguous\". Always prefix: `o.status` or `oi.status`." },
        { h: "What INNER JOIN drops", p: "A product that was never sold has no order_items row → it disappears from an INNER JOIN. Usually fine for 'sales by brand', but dangerous for 'list all products'. Next lesson: LEFT JOIN keeps them." }
      ],
      example: {
        sql: "SELECT\n  p.brand,\n  COUNT(*) AS items_sold,\n  ROUND(SUM(oi.sale_price), 2) AS revenue\nFROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\nJOIN `bigquery-public-data.thelook_ecommerce.products` AS p\n  ON oi.product_id = p.id\nWHERE oi.status = 'Complete'\nGROUP BY p.brand\nORDER BY revenue DESC\nLIMIT 3;",
        explain: "Lines 5–7: each sold item is matched to its product row by id.\nLine 8: keep completed items (oi.status — prefixed because only order_items has status here, but prefixing is a good habit).\nLines 9–10: revenue by brand, biggest first. Numbers are illustrative.",
        result: { cols: ["brand", "items_sold", "revenue"], rows: [["Calvin Klein", 1500, 120000.4], ["Diesel", 900, 98000.1], ["True Religion", 700, 91000.9]] }
      },
      bigquery: "GoogleSQL supports JOIN ... ON and JOIN ... USING. A comma between tables (FROM a, b) means CROSS JOIN. BigQuery bills for the columns you read from EVERY joined table, so select only the columns you need. Joins between tables in the same location (e.g. both in US) are required — public datasets are in US.",
      mistakes: [
        "Forgetting the ON clause condition or matching the wrong columns (oi.id = p.id) → nonsense results. Fix: match the foreign key to the primary key: oi.product_id = p.id.",
        "Unprefixed column that exists in both tables → 'ambiguous' error. Fix: use aliases (o.status).",
        "Using USING when key names differ → error. Fix: use ON.",
        "Expecting INNER JOIN to keep unmatched rows → they vanish. Fix: LEFT JOIN."
      ],
      remember: [
        "Normalised tables store each fact once; joins bring them together.",
        "INNER JOIN keeps only matched rows.",
        "USING (col) when the key name is the same in both tables.",
        "Always alias tables and prefix columns."
      ],
      quiz: [
        { type: "mcq", q: "Why does order_items store product_id instead of the full product name and brand?", options: ["BigQuery can't store text", "To store each product fact once and avoid copies going out of sync", "Joins are faster than reading text", "IDs are required by GoogleSQL"], answer: 1, why: "This is normalisation: product details live once in products. If a brand name changes you fix one row, not millions." },
        { type: "fill", q: "Join on a key with the same name in both tables:", code: "SELECT *\nFROM `bigquery-public-data.thelook_ecommerce.orders` AS o\nJOIN `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  ___ (order_id);", answer: "USING", why: "USING (order_id) matches o.order_id = oi.order_id and outputs order_id once." },
        { type: "predict", q: "How many rows does the INNER JOIN return?", code: "SELECT s.sku, p.name\nFROM sales AS s\nJOIN products AS p ON s.sku = p.sku;", table: { name: "sales / products", cols: ["sales.sku", "products.sku", "products.name"], rows: [["A", "A", "Tee"], ["A", "B", "Jeans"], ["C", "D", "Cap"]] }, options: ["3", "2", "1", "4"], answer: 1, why: "sales has A, A, C; products has A, B, D. Both A sales match product A → 2 rows. C has no product and B, D have no sales, so they are dropped." },
        { type: "bug", q: "What is wrong?", code: "SELECT order_id, status, sale_price\nFROM `bigquery-public-data.thelook_ecommerce.orders` AS o\nJOIN `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  ON o.order_id = oi.order_id;", options: ["JOIN must be written INNER JOIN", "order_id and status exist in both tables, so they are ambiguous — prefix them", "sale_price is not a real column", "ON must use USING"], answer: 1, why: "With ON, both o.order_id and oi.order_id exist, and status is in both tables. Write o.order_id, o.status. (With USING, order_id alone would be fine.)" },
        { type: "tf", q: "In GoogleSQL, plain JOIN means INNER JOIN.", answer: true, why: "JOIN without a type keyword is an INNER JOIN." },
        { type: "mcq", q: "Which ON clause correctly links sold items to their product?", options: ["oi.id = p.id", "oi.product_id = p.id", "oi.order_id = p.id", "oi.product_id = p.sku"], answer: 1, why: "order_items.product_id points to products.id. oi.id is the line-item id — matching it to p.id joins random rows by coincidence." }
      ],
      cards: [
        { f: "What does INNER JOIN keep?", b: "Only rows with a match on both sides." },
        { f: "When can you use USING?", b: "When the join key has the same name in both tables." },
        { f: "What does FROM a, b mean in GoogleSQL?", b: "A CROSS JOIN." },
        { f: "Key linking order_items to products in thelook?", b: "order_items.product_id = products.id" },
        { f: "Why normalise tables?", b: "Store each fact once so it can't go out of sync." },
        { f: "Fix for 'column is ambiguous'?", b: "Prefix it with the table alias." }
      ],
      mission: {
        title: "Mission: Revenue by brand",
        steps: [
          "Run the starter query. Check the bytes estimate — it covers columns from both tables.",
          "Change p.brand to p.category (in SELECT and GROUP BY).",
          "Add p.department and group by both."
        ],
        sql: "SELECT\n  p.brand,\n  ROUND(SUM(oi.sale_price), 2) AS revenue\nFROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\nJOIN `bigquery-public-data.thelook_ecommerce.products` AS p\n  ON oi.product_id = p.id\nGROUP BY p.brand\nORDER BY revenue DESC\nLIMIT 20;",
        hint: "Every non-aggregated column in SELECT must be in GROUP BY — joins don't change that rule."
      }
    },
    {
      id: "m06l02",
      title: "LEFT, RIGHT and FULL OUTER JOIN",
      minutes: 10,
      hook: "'Show ALL products with their sales, including zero sellers' — that's a LEFT JOIN. And the #1 silent join bug — a WHERE that secretly turns your LEFT JOIN into an INNER JOIN — is a favourite interview trick.",
      sections: [
        { h: "LEFT JOIN keeps everything on the left", p: "`A LEFT JOIN B` keeps **every row of A**. If B has a match, B's columns are filled. If not, B's columns are **NULL**.\nThink: product master list on the left, sales on the right. Products that never sold still show — with NULL sales.", code: "SELECT p.id, p.name, oi.id AS item_id, oi.sale_price\nFROM `bigquery-public-data.thelook_ecommerce.products` AS p\nLEFT JOIN `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  ON oi.product_id = p.id;" },
        { h: "RIGHT and FULL OUTER", p: "• `RIGHT JOIN` = mirror image: keeps every row of the right table. Most people just swap the tables and use LEFT — easier to read.\n• `FULL OUTER JOIN` keeps **all rows from both** sides; NULLs fill whichever side is missing. Great for reconciling two lists, e.g. system stock vs physical count." },
        { h: "Where NULLs come from", p: "After an outer join, a NULL in a right-side column can mean two things:\n1. No match (the row was added by the LEFT JOIN), or\n2. A real NULL in the data.\nTo test 'no match', check the right table's **join key** or primary key (`oi.id IS NULL`), which is never NULL for real rows.\nTo show 0 instead of NULL: `COALESCE(SUM(oi.sale_price), 0)`." },
        { h: "ON vs WHERE: the silent killer", p: "Filter on the right table in **WHERE** → rows with NULL (no match) fail the test and are removed. Your LEFT JOIN quietly becomes an INNER JOIN!\nFilter in **ON** → the filter only decides which right rows match; all left rows stay.", code: "-- Keeps ALL products; only Complete items count as matches\nSELECT p.id, COUNT(oi.id) AS complete_items\nFROM `bigquery-public-data.thelook_ecommerce.products` AS p\nLEFT JOIN `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  ON oi.product_id = p.id AND oi.status = 'Complete'\nGROUP BY p.id;\n\n-- Drops products with no Complete items (acts like INNER JOIN)\n-- ... LEFT JOIN ... ON oi.product_id = p.id\n-- WHERE oi.status = 'Complete'" },
        { h: "Filters on the LEFT table", p: "Conditions on the **left** table belong in WHERE (`WHERE p.department = 'Women'`). Putting them in a LEFT JOIN's ON does **not** remove left rows — it only stops them matching." }
      ],
      example: {
        sql: "SELECT\n  p.category,\n  COUNT(DISTINCT p.id) AS products,\n  COUNT(oi.id) AS items_sold,\n  COALESCE(ROUND(SUM(oi.sale_price), 2), 0) AS revenue\nFROM `bigquery-public-data.thelook_ecommerce.products` AS p\nLEFT JOIN `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  ON oi.product_id = p.id\n AND oi.status = 'Complete'\nGROUP BY p.category\nORDER BY items_sold\nLIMIT 3;",
        explain: "Line 6–9: all products stay; only Complete sales count as matches (filter in ON).\nLine 3: COUNT(DISTINCT p.id) because one product can match many items.\nLine 4: COUNT(oi.id) skips the NULLs from unmatched products — so zero-sellers add 0.\nLine 5: COALESCE shows 0 instead of NULL. Numbers are illustrative.",
        result: { cols: ["category", "products", "items_sold", "revenue"], rows: [["Clothing Sets", 90, 120, 9800.5], ["Jumpsuits & Rompers", 180, 600, 28000.2], ["Socks & Hosiery", 600, 1900, 31000.75]] }
      },
      bigquery: "GoogleSQL supports LEFT [OUTER], RIGHT [OUTER] and FULL [OUTER] JOIN. The OUTER keyword is optional. NULL handling is standard: unmatched columns are NULL, and NULL = NULL is not TRUE. Bytes billed don't depend on join type — only on columns read.",
      mistakes: [
        "WHERE right_table.col = 'x' after a LEFT JOIN → unmatched rows are removed (becomes INNER). Fix: move the condition into ON.",
        "COUNT(*) after a LEFT JOIN to count sales → unmatched products count as 1. Fix: COUNT(right_table.id).",
        "Showing NULL revenue for zero sellers → confuses business users. Fix: COALESCE(SUM(...), 0).",
        "Checking a nullable data column (like returned_at) to detect 'no match' → mixes real NULLs with unmatched rows. Fix: check the right table's key."
      ],
      remember: [
        "LEFT JOIN keeps all left rows; missing right side = NULL.",
        "Right-table filters go in ON, or the LEFT JOIN becomes INNER.",
        "Count matches with COUNT(right.id), not COUNT(*).",
        "FULL OUTER keeps everything from both sides."
      ],
      quiz: [
        { type: "predict", q: "How many rows does this return?", code: "SELECT p.sku, s.qty\nFROM products AS p\nLEFT JOIN sales AS s ON s.sku = p.sku;", table: { name: "products(sku) / sales(sku, qty)", cols: ["products.sku", "sales.sku", "sales.qty"], rows: [["A", "A", 2], ["B", "A", 1], ["C", "C", 5]] }, options: ["2", "3", "4", "5"], answer: 2, why: "A matches two sales rows (2 rows), B has no sale (1 row with NULL qty), C matches one (1 row). Total 4. A LEFT JOIN can return more rows than the left table when there are multiple matches." },
        { type: "bug", q: "Sujan wants ALL products, with zero for those that never sold Complete items. Why do some products disappear?", code: "SELECT p.id, COUNT(oi.id) AS sold\nFROM `bigquery-public-data.thelook_ecommerce.products` AS p\nLEFT JOIN `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  ON oi.product_id = p.id\nWHERE oi.status = 'Complete'\nGROUP BY p.id;", options: ["COUNT(oi.id) should be COUNT(*)", "The WHERE on oi.status removes unmatched rows (NULL status), turning it into an INNER JOIN — move it into ON", "LEFT JOIN can't be used with GROUP BY", "p.id must be p.sku"], answer: 1, why: "For unmatched products oi.status is NULL, and NULL = 'Complete' is not TRUE, so WHERE drops them. Put AND oi.status = 'Complete' in the ON clause." },
        { type: "tf", q: "FULL OUTER JOIN keeps unmatched rows from both tables.", answer: true, why: "It is LEFT and RIGHT combined: every row from both sides appears, with NULLs on the missing side." },
        { type: "fill", q: "Keep every store, even ones with no sales:", code: "SELECT st.store_id, SUM(s.units) AS units\nFROM stores AS st\n___ JOIN sales AS s ON s.store_id = st.store_id\nGROUP BY st.store_id;", answer: "LEFT", accept: ["LEFT OUTER"], why: "stores is on the left, so LEFT JOIN keeps every store. INNER would drop stores with no sales." },
        { type: "mcq", q: "After products LEFT JOIN order_items, what is the most reliable way to find products with no match?", options: ["WHERE oi.returned_at IS NULL", "WHERE oi.sale_price = 0", "WHERE oi.id IS NULL", "WHERE p.id IS NULL"], answer: 2, why: "oi.id is the right table's primary key; it is only NULL when there was no match. returned_at is NULL for many real items; p.id is from the left table and never NULL." },
        { type: "mcq", q: "Where should WHERE p.department = 'Women' (a LEFT-table filter) go in a products LEFT JOIN order_items query?", options: ["In WHERE", "In ON", "In HAVING", "It doesn't matter"], answer: 0, why: "Left-table filters go in WHERE. In a LEFT JOIN's ON, it wouldn't remove Men products — they'd just appear with NULL sales." }
      ],
      cards: [
        { f: "What does LEFT JOIN keep?", b: "All left rows; unmatched right columns are NULL." },
        { f: "WHERE on a right-table column after LEFT JOIN does what?", b: "Drops unmatched rows — acts like INNER JOIN." },
        { f: "Where should right-table filters go in a LEFT JOIN?", b: "In the ON clause." },
        { f: "How to count matches after a LEFT JOIN?", b: "COUNT(right_table.key), not COUNT(*)." },
        { f: "Join that keeps unmatched rows from both sides?", b: "FULL OUTER JOIN" },
        { f: "RIGHT JOIN equivalent most people use?", b: "Swap the tables and use LEFT JOIN." }
      ],
      mission: {
        title: "Mission: Spot the silent killer",
        steps: [
          "Run the starter query (filter in ON) and note the row count.",
          "Move AND oi.status = 'Returned' from ON to a WHERE clause and run again — compare the row counts.",
          "Explain to yourself why the second count is smaller."
        ],
        sql: "SELECT\n  p.id,\n  p.name,\n  COUNT(oi.id) AS returned_items\nFROM `bigquery-public-data.thelook_ecommerce.products` AS p\nLEFT JOIN `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  ON oi.product_id = p.id\n AND oi.status = 'Returned'\nGROUP BY p.id, p.name\nORDER BY returned_items;",
        hint: "Products with zero returns have NULL oi.status. WHERE oi.status = 'Returned' is not TRUE for NULL, so those products vanish."
      }
    },
    {
      id: "m06l03",
      title: "CROSS JOIN, self join, multi-key and range joins",
      minutes: 11,
      hook: "Building a 'store × week' grid, comparing a product with its siblings, applying the right promo price by date — these 'unusual' joins show up constantly in real retail work.",
      sections: [
        { h: "CROSS JOIN = every combination", p: "`A CROSS JOIN B` pairs **every** row of A with **every** row of B. 10 stores × 52 weeks = 520 rows.\nUse it to build a complete grid (so weeks with zero sales still appear), then LEFT JOIN the real sales onto it.\nCareful: 1 million × 1 million = 1 trillion rows. Only cross small tables.", code: "SELECT dc.name AS dc_name, week_start\nFROM `bigquery-public-data.thelook_ecommerce.distribution_centers` AS dc\nCROSS JOIN UNNEST(GENERATE_DATE_ARRAY(DATE '2024-01-01', DATE '2024-03-25', INTERVAL 1 WEEK)) AS week_start;" },
        { h: "Self join = a table joined to itself", p: "Give the same table two aliases and treat them as two copies. Example: for each product, find other products of the same brand and category that are cheaper.\nAdd `a.id != b.id` so a row doesn't match itself.", code: "SELECT a.name, b.name AS cheaper_alternative, a.retail_price, b.retail_price AS alt_price\nFROM `bigquery-public-data.thelook_ecommerce.products` AS a\nJOIN `bigquery-public-data.thelook_ecommerce.products` AS b\n  ON a.brand = b.brand\n AND a.category = b.category\n AND a.id != b.id\n AND b.retail_price < a.retail_price;" },
        { h: "Joining on multiple keys", p: "Sometimes one column isn't unique enough. Store stock might be keyed by **store + SKU + date**. Join on all of them with AND, or `USING (store_id, sku, snapshot_date)`.\nMissing one key = many accidental matches (see the fan-out lesson)." },
        { h: "Range joins", p: "The match can be a range, not just '='. Classic retail case: which promo was active when the item sold?\n`ON s.sku = pr.sku AND s.sale_date BETWEEN pr.start_date AND pr.end_date`.\nKeep an equality key (sku) alongside the range — it keeps the join fast and correct.", code: "SELECT s.sale_id, s.sku, s.sale_date, pr.promo_name\nFROM sales AS s\nLEFT JOIN promos AS pr\n  ON s.sku = pr.sku\n AND s.sale_date BETWEEN pr.start_date AND pr.end_date;" }
      ],
      example: {
        sql: "WITH promos AS (\n  SELECT 'A' AS sku, DATE '2024-03-01' AS start_date, DATE '2024-03-10' AS end_date, 'Holi Sale' AS promo_name\n),\nsales AS (\n  SELECT 1 AS sale_id, 'A' AS sku, DATE '2024-03-05' AS sale_date UNION ALL\n  SELECT 2, 'A', DATE '2024-03-15' UNION ALL\n  SELECT 3, 'B', DATE '2024-03-05'\n)\nSELECT s.sale_id, s.sku, s.sale_date, pr.promo_name\nFROM sales AS s\nLEFT JOIN promos AS pr\n  ON s.sku = pr.sku\n AND s.sale_date BETWEEN pr.start_date AND pr.end_date\nORDER BY s.sale_id;",
        explain: "Lines 1–8: WITH builds two tiny practice tables (you'll learn WITH properly later). Costs 0 bytes.\nLines 10–13: each sale looks for a promo on the same SKU whose date range contains the sale date.\nSale 1 is inside Holi Sale; sale 2 is after it ended; sale 3 is a different SKU — both get NULL thanks to LEFT JOIN.",
        result: { cols: ["sale_id", "sku", "sale_date", "promo_name"], rows: [[1, "A", "2024-03-05", "Holi Sale"], [2, "A", "2024-03-15", null], [3, "B", "2024-03-05", null]] }
      },
      bigquery: "CROSS JOIN can be written explicitly or with a comma (FROM a, b). 'CROSS JOIN UNNEST(array)' (or a comma) is the standard way to expand arrays into rows in BigQuery. BigQuery supports non-equality join conditions; including at least one equality key keeps them efficient. Self joins on big tables can explode in size — filter first.",
      mistakes: [
        "CROSS JOIN of two big tables → billions of rows and a slow, expensive query. Fix: only cross small dimension tables.",
        "Self join without a.id != b.id → every row matches itself. Fix: add the inequality.",
        "Joining stock on SKU only when it is keyed by store + SKU → each row matches every store. Fix: join on all key columns.",
        "Overlapping promo ranges → a sale matches two promos and is double counted. Fix: check promos don't overlap, or pick one per sale."
      ],
      remember: [
        "CROSS JOIN = every combination; use for grids.",
        "Self join = same table, two aliases.",
        "Join on the FULL key — every key column.",
        "Range join: equality key + BETWEEN."
      ],
      quiz: [
        { type: "predict", q: "How many rows?", code: "SELECT s.store, w.week\nFROM stores AS s\nCROSS JOIN weeks AS w;", table: { name: "stores (3 rows) / weeks (4 rows)", cols: ["stores.store", "weeks.week"], rows: [["BLR", "W1"], ["DEL", "W2"], ["MUM", "W3"], [null, "W4"]] }, options: ["4", "7", "12", "3"], answer: 2, why: "CROSS JOIN pairs every store with every week: 3 × 4 = 12. 7 would be adding, not multiplying." },
        { type: "fill", q: "Make sure a product does not match itself in a self join:", code: "SELECT a.id, b.id\nFROM products AS a\nJOIN products AS b\n  ON a.brand = b.brand\n AND a.id ___ b.id;", answer: "!=", accept: ["<>", "<"], why: "a.id != b.id stops a row matching itself. Using < also removes mirrored duplicate pairs (A,B and B,A)." },
        { type: "tf", q: "In GoogleSQL, FROM a, b is the same as a CROSS JOIN.", answer: true, why: "The comma is shorthand for CROSS JOIN. It's common with UNNEST: FROM t, UNNEST(t.items)." },
        { type: "bug", q: "Stock is stored per store per SKU. Why is total stock 10× too high?", code: "SELECT s.sku, SUM(st.units_on_hand) AS stock\nFROM sales AS s\nJOIN stock AS st ON s.sku = st.sku\nGROUP BY s.sku;", options: ["SUM should be COUNT", "The join is missing store_id, so each sale matches the stock rows of every store (and each stock row repeats per sale)", "sku must be cast to INT64", "The join should be CROSS JOIN"], answer: 1, why: "Join on the full key: ON s.sku = st.sku AND s.store_id = st.store_id. Missing a key multiplies rows. (Even then, summing stock per sale row repeats it — aggregate before joining.)" },
        { type: "mcq", q: "Which ON clause finds the promo active on the sale date?", options: ["ON s.sku = pr.sku AND s.sale_date = pr.start_date", "ON s.sku = pr.sku AND s.sale_date BETWEEN pr.start_date AND pr.end_date", "ON s.sale_date BETWEEN pr.start_date AND pr.end_date", "ON s.sku = pr.sku OR s.sale_date > pr.start_date"], answer: 1, why: "You need the same SKU AND the date within the range. Option 1 only catches the first day; option 3 matches any SKU's promo; OR causes a huge fan-out." },
        { type: "order", q: "Steps to build a 'sales per store per week including zero weeks' report", items: ["Build a list of weeks with GENERATE_DATE_ARRAY", "CROSS JOIN stores with the weeks to make the grid", "LEFT JOIN weekly sales onto the grid on store and week", "COALESCE missing sales to 0"], why: "The grid guarantees every store-week exists; LEFT JOIN brings in actual sales; COALESCE turns the gaps into zeros." }
      ],
      cards: [
        { f: "Row count of A CROSS JOIN B?", b: "rows(A) × rows(B)" },
        { f: "What is a self join?", b: "Joining a table to itself using two aliases." },
        { f: "Pattern for 'promo active on sale date'?", b: "ON s.sku = p.sku AND s.sale_date BETWEEN p.start_date AND p.end_date" },
        { f: "Danger of joining on only part of a composite key?", b: "Extra matches → duplicated rows and inflated sums." },
        { f: "Main use of CROSS JOIN in reporting?", b: "Building a complete grid (e.g. store × week)." }
      ],
      mission: {
        title: "Mission: DC × week grid",
        steps: [
          "Run the starter query to build a distribution-centre × week grid. How many rows? (DCs × weeks)",
          "Change INTERVAL 1 WEEK to INTERVAL 1 MONTH and see the row count change.",
          "Try the self-join query from the lesson with LIMIT 20 to find cheaper alternatives."
        ],
        sql: "SELECT dc.id, dc.name, week_start\nFROM `bigquery-public-data.thelook_ecommerce.distribution_centers` AS dc\nCROSS JOIN UNNEST(GENERATE_DATE_ARRAY(DATE '2024-01-01', DATE '2024-03-25', INTERVAL 1 WEEK)) AS week_start\nORDER BY dc.id, week_start;",
        hint: "distribution_centers is tiny, so crossing it is safe. Check the bytes estimate — it's almost nothing."
      }
    },
    {
      id: "m06l04",
      title: "Anti-joins and semi-joins",
      minutes: 9,
      hook: "'Which products have never sold?' (dead stock) and 'Which customers have ordered at least once?' — these are anti-join and semi-join questions, and interviewers love the NOT IN + NULL trap.",
      sections: [
        { h: "Two questions, two names", p: "• **Anti-join**: rows in A with **no** match in B. \"Products never sold.\"\n• **Semi-join**: rows in A with **at least one** match in B — but each A row returned **once**, no B columns. \"Customers who ordered.\"" },
        { h: "Anti-join #1: LEFT JOIN … IS NULL", p: "LEFT JOIN, then keep rows where the right key is NULL (= no match).", code: "SELECT p.id, p.name\nFROM `bigquery-public-data.thelook_ecommerce.products` AS p\nLEFT JOIN `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  ON oi.product_id = p.id\nWHERE oi.id IS NULL;" },
        { h: "Anti-join #2: NOT EXISTS", p: "Reads like English: \"products where there does **not exist** a sale for this product\". Clear, and safe with NULLs.", code: "SELECT p.id, p.name\nFROM `bigquery-public-data.thelook_ecommerce.products` AS p\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  WHERE oi.product_id = p.id\n);" },
        { h: "The NOT IN + NULL trap", p: "`WHERE p.id NOT IN (SELECT product_id FROM order_items)` looks fine. But if the subquery returns **even one NULL**, the result is **zero rows**.\nWhy? `5 NOT IN (1, NULL)` means `5 != 1 AND 5 != NULL` → TRUE AND unknown → unknown → row dropped.\nPrefer NOT EXISTS, or add `WHERE product_id IS NOT NULL` inside." },
        { h: "Semi-join: EXISTS or IN", p: "An INNER JOIN to order_items would repeat each customer once per item. EXISTS returns each customer **once**.", code: "SELECT u.id, u.first_name\nFROM `bigquery-public-data.thelook_ecommerce.users` AS u\nWHERE EXISTS (\n  SELECT 1\n  FROM `bigquery-public-data.thelook_ecommerce.orders` AS o\n  WHERE o.user_id = u.id\n);\n-- same idea: WHERE u.id IN (SELECT user_id FROM ...orders)" }
      ],
      example: {
        sql: "SELECT\n  p.category,\n  COUNT(*) AS never_sold\nFROM `bigquery-public-data.thelook_ecommerce.products` AS p\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  WHERE oi.product_id = p.id\n)\nGROUP BY p.category\nORDER BY never_sold DESC\nLIMIT 3;",
        explain: "Lines 5–9: for each product, check whether any order_items row points to it; keep only products with none.\nLines 2–3, 10: count those dead-stock products by category.\nThe real numbers may be small or even zero in thelook — that's a finding too! Numbers here are illustrative.",
        result: { cols: ["category", "never_sold"], rows: [["Intimates", 12], ["Accessories", 9], ["Socks", 7]] }
      },
      bigquery: "GoogleSQL supports EXISTS, NOT EXISTS, IN and NOT IN with subqueries, including correlated subqueries (that reference the outer table). The optimizer usually turns these into efficient semi/anti joins. NULL semantics follow standard SQL, so the NOT IN trap applies in BigQuery too. Remember bytes are billed for the columns read in subqueries as well.",
      mistakes: [
        "NOT IN with a subquery that can return NULL → zero rows, no error. Fix: NOT EXISTS, or filter NULLs out in the subquery.",
        "Using INNER JOIN for 'customers who ordered' → each customer repeated per order. Fix: EXISTS / IN (or SELECT DISTINCT).",
        "LEFT JOIN anti-join checking a nullable column (e.g. oi.returned_at IS NULL) → keeps matched rows too. Fix: check the right table's key.",
        "Putting the anti-join IS NULL test in ON instead of WHERE → it doesn't filter anything. Fix: WHERE oi.id IS NULL."
      ],
      remember: [
        "Anti-join = no match; semi-join = at least one match, returned once.",
        "LEFT JOIN … WHERE right.key IS NULL = anti-join.",
        "NOT EXISTS is NULL-safe; NOT IN is not.",
        "EXISTS avoids duplicate rows from joins."
      ],
      quiz: [
        { type: "predict", q: "order_items.product_id contains the values 1, 2 and NULL. products has ids 1, 2, 3. What does this return?", code: "SELECT id\nFROM products\nWHERE id NOT IN (SELECT product_id FROM order_items);", options: ["3", "3 and NULL", "No rows", "An error"], answer: 2, why: "3 NOT IN (1, 2, NULL) = 3!=1 AND 3!=2 AND 3!=NULL → unknown, so row 3 is dropped too. NOT EXISTS would correctly return 3." },
        { type: "fill", q: "Products never sold (NULL-safe):", code: "SELECT p.id\nFROM products AS p\nWHERE NOT ___ (\n  SELECT 1 FROM order_items AS oi WHERE oi.product_id = p.id\n);", answer: "EXISTS", why: "NOT EXISTS keeps rows for which the subquery returns no rows. It isn't affected by NULLs in order_items." },
        { type: "mcq", q: "Which is a semi-join?", options: ["Products with no sales", "Customers with at least one order, each listed once", "Every product paired with every store", "All products with their sales, including zero"], answer: 1, why: "Semi-join = has at least one match, returned once. 'No sales' is an anti-join; every pair is a CROSS JOIN; 'including zero' is a LEFT JOIN." },
        { type: "bug", q: "This should list never-sold products, but returns every product. Why?", code: "SELECT p.id\nFROM products AS p\nLEFT JOIN order_items AS oi\n  ON oi.product_id = p.id\n AND oi.id IS NULL;", options: ["LEFT JOIN should be RIGHT JOIN", "The IS NULL test is in ON, so it only affects matching — it must go in WHERE", "oi.id should be p.id", "You need GROUP BY p.id"], answer: 1, why: "In ON it means 'match only items with NULL id' (none), so every product is kept with NULLs. Put WHERE oi.id IS NULL after the join." },
        { type: "tf", q: "Using INNER JOIN users to orders to list 'customers who ordered' can return the same customer many times.", answer: true, why: "A customer with 5 orders matches 5 rows. EXISTS/IN returns each customer once." },
        { type: "order", q: "Put the logic of LEFT JOIN anti-join in order", items: ["Start from the table you want to keep (products)", "LEFT JOIN the table to check (order_items) on the key", "Unmatched rows get NULL in right-table columns", "WHERE right_table.key IS NULL keeps only unmatched rows"], why: "LEFT JOIN keeps everything, fills NULLs for no match, then the WHERE keeps only those NULL rows." }
      ],
      cards: [
        { f: "What is an anti-join?", b: "Rows in A with no matching row in B." },
        { f: "What is a semi-join?", b: "Rows in A with at least one match in B, each returned once." },
        { f: "Why avoid NOT IN with subqueries?", b: "One NULL in the subquery makes it return no rows." },
        { f: "NULL-safe anti-join?", b: "WHERE NOT EXISTS (SELECT 1 FROM b WHERE b.key = a.key)" },
        { f: "LEFT JOIN anti-join filter?", b: "WHERE right_table.key IS NULL" }
      ],
      mission: {
        title: "Mission: Find dead stock",
        steps: [
          "Run the starter NOT EXISTS query to count products never sold.",
          "Rewrite it as LEFT JOIN … WHERE oi.id IS NULL and check you get the same count.",
          "Bonus: find users who have never placed an order (users vs orders)."
        ],
        sql: "SELECT COUNT(*) AS never_sold_products\nFROM `bigquery-public-data.thelook_ecommerce.products` AS p\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  WHERE oi.product_id = p.id\n);",
        hint: "For the bonus: FROM users AS u WHERE NOT EXISTS (SELECT 1 FROM orders AS o WHERE o.user_id = u.id)."
      }
    },
    {
      id: "m06l05",
      title: "Join pitfalls: fan-out, grain and NULL keys",
      minutes: 11,
      hook: "The scariest SQL bug isn't an error — it's a query that runs fine and reports revenue 3× too high. Understanding fan-out and grain is what makes people trust your numbers (and it's asked in every analytics engineer interview).",
      sections: [
        { h: "Grain = what one row means", p: "Before joining, ask: **what is one row?**\n• `orders` → one row per **order**.\n• `order_items` → one row per **item** in an order.\n• `products` → one row per **product**.\nThis is called the table's **grain**. Joining tables of different grain changes the row count." },
        { h: "Fan-out: rows multiply", p: "Join `orders` (1 row) to `order_items` (3 items) → that order now appears **3 times**. If you then `SUM(o.num_of_item)` or sum an order-level field like a delivery fee, you count it 3 times.\nLike copying one invoice total onto every line of the invoice and then adding them up.", code: "-- WRONG: num_of_item is order-level, repeated per item row\nSELECT SUM(o.num_of_item) AS items\nFROM `bigquery-public-data.thelook_ecommerce.orders` AS o\nJOIN `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  USING (order_id);" },
        { h: "Fix: aggregate first, then join", p: "Bring both sides to the **same grain** before joining. Summarise items per order in a subquery, then join one-to-one.", code: "SELECT o.order_id, o.num_of_item, it.item_revenue\nFROM `bigquery-public-data.thelook_ecommerce.orders` AS o\nJOIN (\n  SELECT order_id, SUM(sale_price) AS item_revenue\n  FROM `bigquery-public-data.thelook_ecommerce.order_items`\n  GROUP BY order_id\n) AS it\n  USING (order_id);" },
        { h: "Check uniqueness before joining", p: "Is the key really unique on the 'one' side? Test it:\n`SELECT id, COUNT(*) FROM products GROUP BY id HAVING COUNT(*) > 1` → should return **no rows**.\nAlso compare `COUNT(*)` before and after a join. If a lookup join adds rows, something is duplicated.\n**Many-to-many** joins (both sides repeat the key) explode: 3 × 4 = 12 rows for one key. Almost always a bug." },
        { h: "NULL keys never match", p: "`NULL = NULL` is not TRUE, so rows with a NULL key never match in a join — not even to another NULL. They disappear in INNER JOIN, and get NULLs in LEFT JOIN.\nIf NULL should mean 'unknown store', replace it on **both** sides (e.g. `COALESCE(store_id, -1)`) or handle it separately. Always check `COUNTIF(key IS NULL)` first." }
      ],
      example: {
        sql: "SELECT\n  (SELECT COUNT(*) FROM `bigquery-public-data.thelook_ecommerce.orders`) AS orders_rows,\n  (SELECT COUNT(*)\n   FROM `bigquery-public-data.thelook_ecommerce.orders` AS o\n   JOIN `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n     USING (order_id)) AS joined_rows;",
        explain: "Line 2: rows at order grain.\nLines 3–6: rows after joining to items.\nIf joined_rows is bigger than orders_rows, the join fanned out — any order-level column you SUM after this join will be inflated. Numbers are illustrative.",
        result: { cols: ["orders_rows", "joined_rows"], rows: [[125000, 181000]] }
      },
      bigquery: "BigQuery has no enforced primary/foreign keys by default (you can declare unenforced PRIMARY KEY / FOREIGN KEY constraints, but BigQuery does not check them), so duplicates are entirely possible — always verify uniqueness yourself. Fan-out also costs money and time: larger intermediate results mean more slot work. Joins don't change bytes billed, but pre-aggregating keeps queries fast.",
      mistakes: [
        "Summing an order-level column after joining to items → inflated totals. Fix: aggregate items to order grain first, or sum at the right grain.",
        "Assuming a lookup table has unique keys → duplicate rows silently double sales. Fix: GROUP BY key HAVING COUNT(*) > 1 check.",
        "Using COUNT(*) after a fan-out join to count orders → counts items. Fix: COUNT(DISTINCT o.order_id).",
        "Joining on a key with NULLs and wondering where rows went → NULL never equals NULL. Fix: check COUNTIF(key IS NULL) and handle it."
      ],
      remember: [
        "Know the grain: what is one row?",
        "Joining to a finer grain duplicates the coarser rows.",
        "Aggregate first, then join.",
        "Check key uniqueness; compare row counts before/after.",
        "NULL keys never match."
      ],
      quiz: [
        { type: "predict", q: "What does SUM(o.delivery_fee) return?", code: "SELECT SUM(o.delivery_fee)\nFROM orders AS o\nJOIN order_items AS oi USING (order_id);", table: { name: "orders (with how many rows each order has in order_items)", cols: ["order_id", "delivery_fee", "rows_in_order_items"], rows: [[1, 50, 2], [2, 30, 1]] }, options: ["80", "130", "110", "50"], answer: 1, why: "Order 1 has 2 items, so its 50 appears twice; order 2 has 1 item → 50 + 50 + 30 = 130. The true total is 80 — that's fan-out." },
        { type: "tf", q: "In a join, a row with a NULL key matches other rows with a NULL key.", answer: false, why: "NULL = NULL is not TRUE in SQL, so NULL keys never match. (GROUP BY puts NULLs together — joins do not.)" },
        { type: "mcq", q: "What is the 'grain' of bigquery-public-data.thelook_ecommerce.order_items?", options: ["One row per order", "One row per item within an order", "One row per product", "One row per customer"], answer: 1, why: "Each row is one item sold in an order. An order with 3 items has 3 rows, which is why joining orders to it fans out." },
        { type: "bug", q: "Revenue by category is 2× too high. A quick check shows product id 42 appears twice in a product lookup table. What's the problem?", code: "SELECT p.category, SUM(oi.sale_price) AS revenue\nFROM order_items AS oi\nJOIN product_lookup AS p ON oi.product_id = p.id\nGROUP BY p.category;", options: ["SUM should be AVG", "The lookup has duplicate keys, so each sale matches 2 rows — dedupe the lookup or fix its grain", "JOIN must be LEFT JOIN", "category must be in the ON clause"], answer: 1, why: "If the 'one' side isn't unique, every match duplicates the sale. Check with GROUP BY id HAVING COUNT(*) > 1 and dedupe before joining. Changing to LEFT JOIN doesn't remove duplicates." },
        { type: "fill", q: "Find duplicate keys in a lookup table:", code: "SELECT id, COUNT(*) AS n\nFROM product_lookup\nGROUP BY id\n___ COUNT(*) > 1;", answer: "HAVING", why: "HAVING filters groups — any id with more than one row is a duplicate that will fan out joins." },
        { type: "order", q: "A safe way to report order-level fee and item revenue together", items: ["Check grain of orders and order_items", "Aggregate order_items to one row per order_id", "Join the aggregated items to orders on order_id", "Check row count equals the orders row count", "Sum fee and item revenue"], why: "Bring both sides to the same grain, join one-to-one, verify no fan-out, then aggregate." },
        { type: "mcq", q: "A key appears 3 times in table A and 4 times in table B. How many rows does an INNER JOIN produce for that key?", options: ["3", "4", "7", "12"], answer: 3, why: "Every A row matches every B row with that key: 3 × 4 = 12. This many-to-many explosion is almost always a bug." }
      ],
      cards: [
        { f: "What is a table's grain?", b: "What one row represents (e.g. one item per order)." },
        { f: "What is fan-out?", b: "A join duplicating rows so sums get inflated." },
        { f: "Fix for fan-out?", b: "Aggregate to the same grain first, then join." },
        { f: "How to check key uniqueness?", b: "GROUP BY key HAVING COUNT(*) > 1 → should return no rows." },
        { f: "Do NULL keys match in joins?", b: "No — NULL = NULL is not TRUE." },
        { f: "Rows from many-to-many join for a key with 3 and 4 rows?", b: "12" }
      ],
      mission: {
        title: "Mission: Catch a fan-out",
        steps: [
          "Run the starter query: it sums num_of_item at order grain and again after joining to order_items.",
          "Compare the two totals — the second is inflated.",
          "Add COUNT(*) FROM order_items as a third subquery and see which total it matches."
        ],
        sql: "SELECT\n  (SELECT SUM(num_of_item)\n   FROM `bigquery-public-data.thelook_ecommerce.orders`) AS correct_items,\n  (SELECT SUM(o.num_of_item)\n   FROM `bigquery-public-data.thelook_ecommerce.orders` AS o\n   JOIN `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n     USING (order_id)) AS fanned_out_items;",
        hint: "An order with 3 items has num_of_item = 3 and appears 3 times after the join, contributing 9 instead of 3."
      }
    }
  ]
});
