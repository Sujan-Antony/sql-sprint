window.CURRICULUM = window.CURRICULUM || [];

// m13 - Power Tools: Advanced GoogleSQL
window.CURRICULUM.push({
  id: "m13", order: 13, title: "Power Tools: Advanced GoogleSQL", emoji: "🧰", color: "#00F5D4",
  tagline: "Small tricks that save you 20 lines of SQL and make you look like a pro.",
  lessons: [
    {
      id: "m13l01",
      title: "SELECT * EXCEPT, SELECT * REPLACE & GROUP BY ALL",
      minutes: 8,
      hook: "Your product table has 30 columns and you need 29 of them. Typing 29 names is boring and easy to get wrong. GoogleSQL has shortcuts for exactly this, and interviewers like to see that you know them.",
      sections: [
        {
          h: "The lazy-but-smart idea",
          p: "Think of a shop shelf with 30 boxes. You want all boxes **except** the broken one. You don't list the 29 good boxes. You just say \"everything except that one\".\nGoogleSQL lets you say the same thing in SQL: start from `*` and then **remove** or **change** a few columns."
        },
        {
          h: "SELECT * EXCEPT: drop columns",
          p: "`SELECT * EXCEPT (col1, col2)` returns every column **except** the ones you list. The brackets are required, even for one column.\nBonus: BigQuery stores data by column, so columns you remove with EXCEPT are **not read**. That means fewer bytes processed than a plain `SELECT *`.",
          code: "SELECT * EXCEPT (email, last_name)\nFROM `bigquery-public-data.thelook_ecommerce.users`\nLIMIT 10;"
        },
        {
          h: "SELECT * REPLACE: fix a column in place",
          p: "`SELECT * REPLACE (expression AS col)` keeps all columns, but swaps the value of `col` with your expression. The column keeps its **name and position**. Great for cleaning one messy column without rewriting the whole select list.\nYou can use EXCEPT and REPLACE together. EXCEPT comes first.",
          code: "SELECT * EXCEPT (sku)\n         REPLACE (ROUND(retail_price, 0) AS retail_price,\n                  UPPER(category) AS category)\nFROM `bigquery-public-data.thelook_ecommerce.products`\nLIMIT 10;"
        },
        {
          h: "GROUP BY ALL: no more repeating yourself",
          p: "Normally every non-aggregated column in SELECT must be repeated in GROUP BY. Forget one and you get the famous error: *SELECT list expression references column ... which is neither grouped nor aggregated*.\n`GROUP BY ALL` tells BigQuery: \"group by every SELECT item that is not an aggregate\". It skips aggregates (like `SUM`), window functions and constants automatically. GROUP BY ALL is generally available (GA) in BigQuery.",
          code: "SELECT department, category, COUNT(*) AS products, ROUND(AVG(retail_price), 2) AS avg_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nGROUP BY ALL\nORDER BY products DESC;"
        },
        {
          h: "When NOT to use them",
          p: "These are shortcuts, not magic.\n• In a **production view** or pipeline, `SELECT * EXCEPT` will silently pick up any **new** column someone adds to the source table. Sometimes that is good, sometimes it breaks a report.\n• `GROUP BY ALL` groups by **everything** you select. Add a column like `name` by mistake and your 20 category rows become 20,000 product rows, with no error.\nFor exploring: use them freely. For final code: be deliberate."
        }
      ],
      example: {
        sql: "WITH stock AS (\n  SELECT 'SKU-1' AS sku, 'shirts' AS category, 120 AS qty, 'old note' AS note UNION ALL\n  SELECT 'SKU-2', 'shirts', 30, 'check rack' UNION ALL\n  SELECT 'SKU-3', 'jeans', 75, 'ok'\n),\nclean AS (\n  SELECT * EXCEPT (note)\n           REPLACE (UPPER(category) AS category)\n  FROM stock\n)\nSELECT category, SUM(qty) AS total_qty, COUNT(*) AS skus\nFROM clean\nGROUP BY ALL\nORDER BY category;",
        explain: "1. `stock` is a tiny fake inventory table with a useless `note` column.\n2. In `clean`, `* EXCEPT (note)` drops the note column.\n3. `REPLACE (UPPER(category) AS category)` keeps the column called `category` but makes the values uppercase.\n4. The final SELECT has one plain column (`category`) and two aggregates. `GROUP BY ALL` works out that it should group by `category` only.\n5. Shirts: 120 + 30 = 150 units over 2 SKUs. Jeans: 75 units, 1 SKU.",
        result: { cols: ["category", "total_qty", "skus"], rows: [["JEANS", 75, 1], ["SHIRTS", 150, 2]] }
      },
      bigquery: "`SELECT * EXCEPT` and `SELECT * REPLACE` are GoogleSQL features; many other databases (for example older MySQL or SQL Server) don't have them, though some like Snowflake and DuckDB have similar syntax (Snowflake calls it EXCLUDE). Because BigQuery is columnar and you pay for the columns you read, EXCEPT can really cut cost when you drop wide columns. `GROUP BY ALL` is GA in BigQuery. Don't confuse `SELECT * EXCEPT (col)` with the set operator `EXCEPT DISTINCT`, which removes rows, not columns.",
      mistakes: [
        "Writing `SELECT * EXCEPT email` without brackets → syntax error. Fix: `SELECT * EXCEPT (email)`.",
        "Listing a column in EXCEPT that doesn't exist (typo) → BigQuery throws an error. Fix: check the schema tab for the exact column name.",
        "Using REPLACE with a new name, like `REPLACE (UPPER(category) AS cat)` → error, because REPLACE can only replace an existing column. Fix: use the same name, or add a new column with `SELECT *, UPPER(category) AS cat`.",
        "Adding a detail column to a GROUP BY ALL query and not noticing the row count explode. Fix: check the number of rows after every change, or list GROUP BY columns explicitly in final code."
      ],
      remember: [
        "`* EXCEPT (cols)` = everything minus these columns, and those columns are not scanned.",
        "`* REPLACE (expr AS col)` = same column, same place, new value.",
        "`GROUP BY ALL` groups by every non-aggregate item in SELECT.",
        "Column EXCEPT (in SELECT) ≠ set EXCEPT DISTINCT (between queries).",
        "Shortcuts for exploring; be explicit in production code."
      ],
      quiz: [
        {
          type: "mcq",
          q: "Which query returns all columns of `users` except `email` and `last_name`?",
          options: [
            "SELECT * -email, -last_name FROM users",
            "SELECT * WITHOUT (email, last_name) FROM users",
            "SELECT * EXCEPT (email, last_name) FROM users",
            "SELECT * EXCLUDE email, last_name FROM users"
          ],
          answer: 2,
          why: "GoogleSQL uses `* EXCEPT (...)` with brackets. `EXCLUDE` is a keyword in some other databases (like Snowflake), not in BigQuery, and `WITHOUT` or minus signs are not SQL."
        },
        {
          type: "tf",
          q: "`SELECT * EXCEPT (big_text_column)` can process fewer bytes than `SELECT *` on the same table.",
          answer: true,
          why: "BigQuery stores columns separately and charges for the columns it reads. A column removed with EXCEPT is not read, so the bytes processed go down. (LIMIT, by contrast, does not reduce bytes on a normal table.)"
        },
        {
          type: "fill",
          q: "Keep every column but round the price, keeping the same column name and position:",
          code: "SELECT * ___ (ROUND(retail_price, 0) AS retail_price)\nFROM `bigquery-public-data.thelook_ecommerce.products`;",
          answer: "REPLACE",
          why: "`* REPLACE (expr AS col)` swaps the value of an existing column. EXCEPT would remove it, and a plain extra column would give you two price columns."
        },
        {
          type: "predict",
          q: "How many rows does this return?",
          code: "SELECT store, category, SUM(qty) AS units\nFROM stock\nGROUP BY ALL;",
          table: { name: "stock", cols: ["store", "category", "qty"], rows: [["Pune", "Jeans", 10], ["Pune", "Jeans", 5], ["Pune", "Tops", 3], ["Delhi", "Jeans", 7]] },
          options: ["1", "2", "3", "4"],
          answer: 2,
          why: "GROUP BY ALL groups by `store` and `category` (the non-aggregate items). The distinct pairs are (Pune, Jeans), (Pune, Tops), (Delhi, Jeans) → 3 rows. It is not 2, because it groups by both columns, not just store."
        },
        {
          type: "bug",
          q: "What is wrong with this query?",
          code: "SELECT * REPLACE (LOWER(status) AS status_clean)\nFROM `bigquery-public-data.thelook_ecommerce.orders`;",
          options: [
            "REPLACE cannot use functions",
            "REPLACE must name an existing column; `status_clean` doesn't exist",
            "REPLACE needs a GROUP BY",
            "Nothing is wrong"
          ],
          answer: 1,
          why: "REPLACE replaces the value of a column that already exists, so the alias must match an existing column (`status`). To add a new column instead, write `SELECT *, LOWER(status) AS status_clean`. Functions are fine inside REPLACE."
        },
        {
          type: "mcq",
          q: "Which SELECT items does `GROUP BY ALL` leave OUT of the grouping keys?",
          options: [
            "Only columns from the first table in FROM",
            "Columns with NULL values",
            "Every column with a name alias",
            "Aggregates (like SUM), window functions and constants"
          ],
          answer: 3,
          why: "GROUP BY ALL looks at the SELECT list and groups by every item that is not an aggregate, a window function or a constant. Aliases and NULLs have nothing to do with it."
        },
        {
          type: "tf",
          q: "`SELECT * EXCEPT (col)` and `query1 EXCEPT DISTINCT query2` do the same kind of job.",
          answer: false,
          why: "Different tools with the same word. `* EXCEPT (col)` removes columns from one SELECT. `EXCEPT DISTINCT` is a set operator that removes rows found in the second query."
        },
        {
          type: "order",
          q: "Put the parts of this select list in the correct order.",
          items: ["SELECT", "*", "EXCEPT (note)", "REPLACE (UPPER(category) AS category)", "FROM stock"],
          why: "The star comes first, then EXCEPT, then REPLACE, then FROM. EXCEPT must come before REPLACE when you use both."
        }
      ],
      cards: [
        { f: "Syntax to drop columns from SELECT *?", b: "SELECT * EXCEPT (col1, col2)" },
        { f: "Syntax to change one column's value but keep its name and position?", b: "SELECT * REPLACE (expr AS col)" },
        { f: "Does SELECT * EXCEPT (col) read the excluded column?", b: "No, so it can lower bytes processed." },
        { f: "What does GROUP BY ALL group by?", b: "Every SELECT item that is not an aggregate, window function or constant." },
        { f: "If you use both, which comes first: EXCEPT or REPLACE?", b: "EXCEPT, then REPLACE." },
        { f: "Main risk of GROUP BY ALL?", b: "An extra detail column silently changes the grain (more rows), with no error." }
      ],
      mission: {
        title: "Mission: The 29-of-30 Columns Challenge",
        steps: [
          "Open BigQuery Studio in your Sandbox project.",
          "Paste the starter query. Before running, note the \"This query will process X\" estimate.",
          "Change it to `SELECT *` (no EXCEPT) and compare the estimate. Which is smaller?",
          "Now write a second query on `products`: `SELECT department, category, COUNT(*) AS skus, ROUND(AVG(retail_price),2) AS avg_price ... GROUP BY ALL`. Then add `brand` to the SELECT and watch the row count jump."
        ],
        sql: "SELECT * EXCEPT (email, first_name, last_name)\n         REPLACE (UPPER(country) AS country)\nFROM `bigquery-public-data.thelook_ecommerce.users`\nLIMIT 20;",
        hint: "The estimate is shown in the top-right of the editor before you run. Removing text columns like email and names should lower it. LIMIT does not change the estimate."
      }
    },
    {
      id: "m13l02",
      title: "Regular Expressions: REGEXP_CONTAINS, EXTRACT & REPLACE",
      minutes: 11,
      hook: "Real retail data is messy: SKUs like 'TS-BLU-M', notes like 'refund for order #4521', phone numbers typed ten different ways. Regular expressions let you search and cut text by pattern, not just exact words. Data engineers use them every week.",
      sections: [
        {
          h: "What is a regular expression?",
          p: "A **regular expression** (regex) is a tiny pattern language for text. Think of it like describing a SKU format to a new shop helper: \"two capital letters, a dash, three capital letters\". In regex that is `[A-Z]{2}-[A-Z]{3}`.\n`LIKE` only knows `%` (anything) and `_` (one character). Regex can say \"only digits\", \"exactly 6 characters\", \"at the start\", and much more."
        },
        {
          h: "The pattern cheat sheet",
          p: "• `\\d` = a digit, `\\w` = letter/digit/underscore, `\\s` = space\n• `.` = any character\n• `[A-Z]` = one capital letter, `[0-9]` = one digit\n• `+` = one or more, `*` = zero or more, `?` = optional, `{3}` = exactly 3\n• `^` = start of text, `$` = end of text\n• `( )` = a **capturing group**: the part you want to pull out\n• `(?i)` at the start = ignore upper/lower case\nBigQuery uses Google's **RE2** regex engine. RE2 is fast and safe, but it does **not** support look-ahead/look-behind or backreferences *inside the pattern*."
        },
        {
          h: "Always use raw strings: r'...'",
          p: "In a normal string, the backslash is special: `'\\d'` gets interpreted before the regex sees it. Put an `r` in front to make a **raw string**: `r'\\d+'`. Now the backslash goes straight to the regex engine.\nRule of thumb: **every regex in BigQuery = r'...'**."
        },
        {
          h: "The four functions",
          p: "• `REGEXP_CONTAINS(text, r'pattern')` → TRUE/FALSE. Does the pattern appear **anywhere**? Use it in WHERE.\n• `REGEXP_EXTRACT(text, r'pattern')` → the **first** match as a STRING, or NULL if none. If the pattern has one capturing group `( )`, you get just that group.\n• `REGEXP_EXTRACT_ALL(text, r'pattern')` → an **ARRAY** of all matches.\n• `REGEXP_REPLACE(text, r'pattern', 'replacement')` → replaces every match. In the replacement, `\\1` means \"what group 1 captured\".",
          code: "SELECT\n  REGEXP_CONTAINS('Order #4521', r'#\\d+')                AS has_ref,     -- true\n  REGEXP_EXTRACT('Order #4521', r'#(\\d+)')               AS ref,         -- '4521'\n  REGEXP_EXTRACT_ALL('#12 and #34', r'#(\\d+)')           AS refs,        -- ['12','34']\n  REGEXP_REPLACE('2024-03-15', r'(\\d+)-(\\d+)-(\\d+)', r'\\3/\\2/\\1') AS dmy; -- '15/03/2024'"
        },
        {
          h: "Contains vs full match",
          p: "`REGEXP_CONTAINS` is TRUE if the pattern matches **any part** of the text. So `REGEXP_CONTAINS('ABC-123-XYZ', r'\\d{3}')` is TRUE.\nTo check that the **whole** value follows a format (data validation!), anchor it with `^` and `$`: `r'^[A-Z]{2}-\\d{3}$'`.\nInterview tip: \"find invalid SKUs/emails/pincodes\" is a classic data-quality question. Answer: `WHERE NOT REGEXP_CONTAINS(col, r'^...$')`."
        }
      ],
      example: {
        sql: "WITH items AS (\n  SELECT 'TS-BLU-M' AS sku, 'Order #4521 returned, size issue' AS note UNION ALL\n  SELECT 'JN-BLK-32', 'Order #4588 and #4601 merged' UNION ALL\n  SELECT 'SOCK-WHT', 'no order ref'\n)\nSELECT\n  sku,\n  REGEXP_CONTAINS(sku, r'^[A-Z]{2}-')          AS two_letter_prefix,\n  REGEXP_EXTRACT(sku, r'^[A-Z]+-([A-Z]{3})')   AS colour,\n  REGEXP_EXTRACT_ALL(note, r'#(\\d+)')          AS order_refs,\n  REGEXP_REPLACE(note, r'\\d', '*')             AS masked_note\nFROM items;",
        explain: "1. `^[A-Z]{2}-` = start, exactly 2 capital letters, then a dash. 'SOCK-WHT' has 4 letters before the dash, so it is FALSE.\n2. `^[A-Z]+-([A-Z]{3})` = some letters, a dash, then capture the next 3 letters. That gives the colour code for all three SKUs.\n3. `REGEXP_EXTRACT_ALL` with `#(\\d+)` returns every order number after a `#`, as an ARRAY. No match → empty array.\n4. `REGEXP_REPLACE(note, r'\\d', '*')` swaps every single digit with a star (handy for masking numbers in shared reports).",
        result: {
          cols: ["sku", "two_letter_prefix", "colour", "order_refs", "masked_note"],
          rows: [
            ["TS-BLU-M", true, "BLU", "[4521]", "Order #**** returned, size issue"],
            ["JN-BLK-32", true, "BLK", "[4588, 4601]", "Order #**** and #**** merged"],
            ["SOCK-WHT", false, "WHT", "[]", "no order ref"]
          ]
        }
      },
      bigquery: "BigQuery uses the RE2 library, so some features from other engines (look-ahead `(?=...)`, look-behind, backreferences like `\\1` inside the pattern) are not supported. Backreferences ARE allowed in the replacement text of REGEXP_REPLACE. Use raw strings `r'...'` to avoid double-escaping. Other databases use different names: PostgreSQL uses `~` and `regexp_match`, MySQL/Snowflake have `REGEXP_LIKE`. `REGEXP_EXTRACT` errors if the pattern has more than one capturing group; use `REGEXP_EXTRACT` once per group, or wrap extra brackets as non-capturing `(?:...)`. Regex runs on every row, so it uses CPU, but you are billed on bytes read, same as any other function.",
      mistakes: [
        "Forgetting the `r` prefix: `'\\d+'` instead of `r'\\d+'`. The backslash is handled as a string escape first and you get errors or wrong matches. Fix: always write `r'...'`.",
        "Using REGEXP_CONTAINS to validate a format without anchors: `r'\\d{6}'` also matches '1234567890'. Fix: `r'^\\d{6}$'` for an exact 6-digit pincode.",
        "Putting two capturing groups in REGEXP_EXTRACT (`r'(\\w+)-(\\w+)'`) → error. Fix: keep one group, or make the others non-capturing with `(?:...)`.",
        "Expecting REGEXP_EXTRACT to return all matches. It returns only the first. Fix: use REGEXP_EXTRACT_ALL and UNNEST the array if you need rows.",
        "Using `.` to mean a literal dot (like in an email domain). `.` means any character. Fix: escape it: `r'\\.com$'`."
      ],
      remember: [
        "Every regex in BigQuery: raw string r'...'.",
        "CONTAINS = yes/no; EXTRACT = first match; EXTRACT_ALL = array of all; REPLACE = swap all.",
        "One `( )` group in EXTRACT = return only that part.",
        "Anchor with ^ and $ to check the whole value.",
        "BigQuery regex = RE2: no look-ahead or look-behind."
      ],
      quiz: [
        {
          type: "mcq",
          q: "Which function returns an ARRAY of every match?",
          options: ["REGEXP_CONTAINS", "REGEXP_EXTRACT", "REGEXP_REPLACE", "REGEXP_EXTRACT_ALL"],
          answer: 3,
          why: "REGEXP_EXTRACT_ALL returns an ARRAY<STRING> of all matches. REGEXP_EXTRACT returns only the first match, CONTAINS returns a BOOL, and REPLACE returns the changed string."
        },
        {
          type: "predict",
          q: "What does this return?",
          code: "SELECT REGEXP_EXTRACT('Refund for order #7788 approved', r'#(\\d+)') AS ref;",
          options: ["'#7788'", "'7788'", "7788 (INT64)", "NULL"],
          answer: 1,
          why: "With one capturing group, REGEXP_EXTRACT returns only what the group captured: the digits, as a STRING. The `#` is outside the group so it is not included. You would need CAST(... AS INT64) to get a number."
        },
        {
          type: "tf",
          q: "`REGEXP_CONTAINS('SKU12345678', r'\\d{6}')` returns TRUE.",
          answer: true,
          why: "Without `^` and `$`, the pattern only needs to appear somewhere in the text, and '123456' is inside. To demand exactly 6 digits, use `r'^\\d{6}$'`."
        },
        {
          type: "fill",
          q: "Make this pattern a raw string so the backslash reaches the regex engine:",
          code: "SELECT REGEXP_CONTAINS(phone, ___'^\\d{10}$') FROM customers;",
          answer: "r",
          accept: ["R"],
          why: "The `r` prefix makes a raw string. Without it, backslashes are treated as string escapes first."
        },
        {
          type: "bug",
          q: "This query fails. Why?",
          code: "SELECT REGEXP_EXTRACT(sku, r'([A-Z]+)-([A-Z]+)') AS parts\nFROM `my_dataset.skus`;",
          options: [
            "REGEXP_EXTRACT does not allow `+`",
            "The pattern has two capturing groups; REGEXP_EXTRACT allows at most one",
            "It needs a GROUP BY",
            "Raw strings can't contain brackets"
          ],
          answer: 1,
          why: "REGEXP_EXTRACT returns one string, so it errors when the pattern has more than one capturing group. Extract each part with its own call, or use `(?:...)` for groups you don't need to capture. `+` and brackets are fine."
        },
        {
          type: "predict",
          q: "What does this return?",
          code: "SELECT REGEXP_REPLACE('2024-03-15', r'(\\d+)-(\\d+)-(\\d+)', r'\\3/\\2/\\1') AS d;",
          options: ["'2024/03/15'", "'15/03/2024'", "'\\3/\\2/\\1'", "An error: RE2 does not support backreferences"],
          answer: 1,
          why: "In the REPLACEMENT text, `\\1`, `\\2`, `\\3` mean what groups 1, 2, 3 captured (2024, 03, 15). Rearranged as 3/2/1 that gives '15/03/2024'. RE2 forbids backreferences inside the *pattern*, but they are fine in the replacement."
        },
        {
          type: "mcq",
          q: "You want every user whose email ends in '.org' (any case). Which WHERE is correct?",
          options: [
            "WHERE REGEXP_CONTAINS(email, r'(?i)\\.org$')",
            "WHERE REGEXP_CONTAINS(email, r'.org')",
            "WHERE email LIKE '%.ORG%'",
            "WHERE REGEXP_EXTRACT(email, r'.org$') = TRUE"
          ],
          answer: 0,
          why: "`(?i)` ignores case, `\\.` is a literal dot, and `$` anchors to the end. `r'.org'` has an unescaped `.` (any character) and no anchor. LIKE is case-sensitive in BigQuery, and REGEXP_EXTRACT returns a string, not a BOOL."
        }
      ],
      cards: [
        { f: "Which regex engine does BigQuery use?", b: "RE2 (no look-ahead/look-behind)." },
        { f: "Why write regex as r'...'?", b: "Raw string: backslashes go straight to the regex engine." },
        { f: "REGEXP_EXTRACT with no match returns?", b: "NULL" },
        { f: "REGEXP_EXTRACT with one ( ) group returns?", b: "Only the text captured by the group." },
        { f: "Function to get ALL matches as an array?", b: "REGEXP_EXTRACT_ALL" },
        { f: "How to make a regex ignore upper/lower case?", b: "Start the pattern with (?i)" },
        { f: "Regex for 'exactly 6 digits, nothing else'?", b: "r'^\\d{6}$'" }
      ],
      mission: {
        title: "Mission: Email Domain Detective",
        steps: [
          "Run the starter query: it pulls the domain out of every user's email and counts users per domain.",
          "Add a second column: `COUNTIF(REGEXP_CONTAINS(email, r'^[a-z]+\\.[a-z]+@'))` to count emails shaped like firstname.lastname@.",
          "On `products`, use `REGEXP_EXTRACT(name, r'(?i)(\\d+)\\s*pack')` to find multi-pack items (try `WHERE ... IS NOT NULL`).",
          "Bonus: use `REGEXP_REPLACE(email, r'^[^@]+', '***')` to mask the name part of the email."
        ],
        sql: "SELECT\n  REGEXP_EXTRACT(email, r'@(.+)$') AS domain,\n  COUNT(*) AS users\nFROM `bigquery-public-data.thelook_ecommerce.users`\nGROUP BY domain\nORDER BY users DESC;",
        hint: "`@(.+)$` means: find the @, then capture everything after it up to the end. `[^@]+` means one or more characters that are NOT @."
      }
    },
    {
      id: "m13l03",
      title: "PIVOT & UNPIVOT: Turning Rows into Columns (and Back)",
      minutes: 10,
      hook: "Your manager wants an Excel-style report: stores down the side, quarters across the top. That is a pivot table. In BigQuery you can build it in SQL with PIVOT, and undo it with UNPIVOT. 'Pivot this table' is a very common interview task.",
      sections: [
        {
          h: "The Excel pivot table, in SQL",
          p: "**Long** data: one row per (store, quarter, units). Easy for machines.\n**Wide** data: one row per store, one column per quarter. Easy for humans.\n`PIVOT` turns long → wide. `UNPIVOT` turns wide → long. Same as dragging a field to \"Columns\" in an Excel pivot table."
        },
        {
          h: "PIVOT syntax",
          p: "PIVOT goes **after** the table in FROM:\n`FROM t PIVOT (AGG(value_col) FOR pivot_col IN ('v1', 'v2', ...))`\n• `AGG(value_col)` = what to put in each cell (SUM, COUNT, MAX...).\n• `pivot_col` = the column whose values become new column names.\n• `IN (...)` = the exact list of values you want as columns. They must be **constants** you type in; BigQuery can't discover them for you in plain SQL.\n• Every **other** column in the input becomes a grouping column automatically.",
          code: "SELECT *\nFROM (SELECT store, qtr, units FROM sales)\nPIVOT (SUM(units) FOR qtr IN ('Q1', 'Q2', 'Q3'));"
        },
        {
          h: "The hidden trap: extra columns",
          p: "Because every non-mentioned column becomes a grouping key, an extra column like `order_id` would give you one row per order instead of one row per store. That's why you almost always feed PIVOT a **subquery or CTE** with only the columns you need.\nYou can also rename the new columns with aliases: `IN ('Complete' AS complete, 'Returned' AS returned)`. Use aliases when values have spaces or are numbers."
        },
        {
          h: "UNPIVOT: wide back to long",
          p: "`FROM t UNPIVOT (value_name FOR name_col IN (col1, col2, col3))`\n• `value_name` = the new column holding the cell values.\n• `name_col` = the new column holding which old column it came from.\n• The columns in IN must have the **same data type**.\n• By default rows with NULL values are **dropped** (EXCLUDE NULLS). Write `UNPIVOT INCLUDE NULLS (...)` to keep them.",
          code: "SELECT *\nFROM wide_sales\nUNPIVOT (units FOR qtr IN (Q1, Q2, Q3));"
        },
        {
          h: "The classic alternative: conditional aggregation",
          p: "Before PIVOT existed (and in every other database), people wrote:\n`SUM(IF(qtr = 'Q1', units, 0)) AS Q1` or `COUNTIF(status = 'Returned')`.\nIt is longer but very flexible: each column can have its own logic. Interviewers often expect this version because it works everywhere. Small difference: `SUM(IF(..., units, 0))` gives 0 for no data, while PIVOT gives NULL.",
          code: "SELECT store,\n  SUM(IF(qtr = 'Q1', units, 0)) AS Q1,\n  SUM(IF(qtr = 'Q2', units, 0)) AS Q2,\n  SUM(IF(qtr = 'Q3', units, 0)) AS Q3\nFROM sales\nGROUP BY store;"
        }
      ],
      example: {
        sql: "WITH sales AS (\n  SELECT 'Bengaluru' AS store, 'Q1' AS qtr, 100 AS units UNION ALL\n  SELECT 'Bengaluru', 'Q2', 120 UNION ALL\n  SELECT 'Bengaluru', 'Q3', 90 UNION ALL\n  SELECT 'Pune', 'Q1', 80 UNION ALL\n  SELECT 'Pune', 'Q3', 30 UNION ALL\n  SELECT 'Pune', 'Q3', 40\n)\nSELECT *\nFROM sales\nPIVOT (SUM(units) FOR qtr IN ('Q1', 'Q2', 'Q3'))\nORDER BY store;",
        explain: "1. `sales` is long: one row per store per quarter (Pune has two Q3 rows and no Q2 row).\n2. PIVOT makes one column per value in IN: Q1, Q2, Q3.\n3. `store` is not mentioned in the PIVOT, so it becomes the grouping column → one row per store.\n4. Each cell = SUM(units) for that store and quarter. Pune Q3 = 30 + 40 = 70.\n5. Pune has no Q2 sales, so the cell is NULL (not 0).",
        result: { cols: ["store", "Q1", "Q2", "Q3"], rows: [["Bengaluru", 100, 120, 90], ["Pune", 80, null, 70]] }
      },
      bigquery: "PIVOT and UNPIVOT are built into GoogleSQL (SQL Server and Snowflake have similar operators; PostgreSQL and MySQL don't). The IN list must be constant values; if you need dynamic columns, you build the SQL string in a script and run it with EXECUTE IMMEDIATE. All UNPIVOT columns must share one data type, so CAST first if needed. Cost-wise, PIVOT is just an aggregation: you pay for the columns read by the input, so pre-select only what you need.",
      mistakes: [
        "Pivoting a whole table with extra columns (like order_id) → far too many rows. Fix: feed PIVOT a subquery with only the group column, pivot column and value column.",
        "Trying `IN (SELECT DISTINCT qtr FROM sales)` → not allowed; the IN list must be constants. Fix: type the values, or generate the SQL with EXECUTE IMMEDIATE in a script.",
        "UNPIVOT-ing columns of different types (INT64 and STRING) → error. Fix: CAST them to one type first.",
        "Being surprised that rows disappeared after UNPIVOT. NULL cells are excluded by default. Fix: `UNPIVOT INCLUDE NULLS (...)`.",
        "Expecting 0 for missing combos in PIVOT. You get NULL. Fix: wrap in COALESCE in the outer SELECT, or use conditional aggregation with IF(..., x, 0)."
      ],
      remember: [
        "PIVOT = long → wide (rows become columns). UNPIVOT = wide → long.",
        "PIVOT (AGG(value) FOR col IN ('a','b')): the IN list must be constants.",
        "Every other input column becomes a group key, so pre-select columns.",
        "UNPIVOT drops NULLs unless you say INCLUDE NULLS.",
        "SUM(IF(...)) / COUNTIF = the portable pivot that works everywhere."
      ],
      quiz: [
        {
          type: "mcq",
          q: "Your table has one row per (store, month, sales). You want one row per store and one column per month. Which operator?",
          options: ["UNPIVOT", "UNNEST", "PIVOT", "ROLLUP"],
          answer: 2,
          why: "Turning row values (months) into columns is a PIVOT. UNPIVOT goes the other way, UNNEST flattens arrays, and ROLLUP adds subtotal rows."
        },
        {
          type: "tf",
          q: "In PIVOT, the IN list can be a subquery like `IN (SELECT DISTINCT status FROM orders)`.",
          answer: false,
          why: "The IN list must be constant values written in the query. For dynamic lists you build the query text in a script and use EXECUTE IMMEDIATE."
        },
        {
          type: "predict",
          q: "How many rows does this return?",
          code: "SELECT *\nFROM sales\nPIVOT (SUM(units) FOR qtr IN ('Q1', 'Q2'));",
          table: { name: "sales", cols: ["store", "order_id", "qtr", "units"], rows: [["Pune", 1, "Q1", 5], ["Pune", 2, "Q1", 3], ["Pune", 3, "Q2", 4], ["Delhi", 4, "Q1", 7]] },
          options: ["1", "2", "3", "4"],
          answer: 3,
          why: "Both `store` AND `order_id` are not mentioned in the PIVOT, so both become grouping columns. Each order_id is unique → 4 rows. This is the classic trap; select only store, qtr, units first to get 2 rows."
        },
        {
          type: "fill",
          q: "Keep NULL cells when turning wide data back into long rows:",
          code: "SELECT *\nFROM wide_sales\nUNPIVOT ___ NULLS (units FOR qtr IN (Q1, Q2, Q3));",
          answer: "INCLUDE",
          why: "UNPIVOT uses EXCLUDE NULLS by default. `UNPIVOT INCLUDE NULLS` keeps rows where the cell was NULL."
        },
        {
          type: "bug",
          q: "This UNPIVOT fails. Why?",
          code: "SELECT *\nFROM product_info\nUNPIVOT (val FOR attribute IN (retail_price, brand, cost));",
          options: [
            "UNPIVOT needs GROUP BY",
            "The columns have different types (FLOAT64 and STRING); UNPIVOT needs one type",
            "UNPIVOT only works on 2 columns",
            "`val` is a reserved word"
          ],
          answer: 1,
          why: "All columns in an UNPIVOT IN list must share a data type, because they all land in one column (`val`). Cast them first, e.g. `CAST(retail_price AS STRING)` in a subquery."
        },
        {
          type: "mcq",
          q: "Which conditional-aggregation expression gives the number of returned orders per user?",
          options: [
            "SUM(status = 'Returned')",
            "COUNTIF(status = 'Returned')",
            "COUNT(status = 'Returned')",
            "IF(status = 'Returned', COUNT(*), 0)"
          ],
          answer: 1,
          why: "COUNTIF counts rows where the condition is TRUE. SUM of a BOOL is not allowed in BigQuery, COUNT(condition) counts every non-NULL BOOL (TRUE and FALSE!), and `IF(status = 'Returned', COUNT(*), 0)` mixes a row value with an aggregate."
        },
        {
          type: "order",
          q: "Put the PIVOT clause parts in the correct order.",
          items: ["FROM (SELECT store, qtr, units FROM sales)", "PIVOT (", "SUM(units)", "FOR qtr", "IN ('Q1', 'Q2', 'Q3'))"],
          why: "Input first, then PIVOT, the aggregate, FOR the pivot column, then the IN list of values that become columns."
        }
      ],
      cards: [
        { f: "PIVOT turns ___ data into ___ data.", b: "Long → wide (row values become columns)." },
        { f: "What happens to input columns not mentioned in PIVOT?", b: "They become grouping columns." },
        { f: "Can PIVOT's IN list be a subquery?", b: "No, it must be constants." },
        { f: "UNPIVOT default for NULL cells?", b: "EXCLUDE NULLS (rows dropped). Use INCLUDE NULLS to keep." },
        { f: "Rule for the columns in UNPIVOT's IN list?", b: "They must all have the same data type." },
        { f: "Portable pivot without PIVOT?", b: "Conditional aggregation: SUM(IF(cond, x, 0)) or COUNTIF(cond)." }
      ],
      mission: {
        title: "Mission: Order Status by Year",
        steps: [
          "Run the starter query: one row per year, one column per order status.",
          "Rewrite the same report with conditional aggregation (`COUNTIF(status = 'Complete') AS complete`, ...). Compare results.",
          "Save the pivot result as a table in your own dataset with `CREATE OR REPLACE TABLE your_dataset.status_by_year AS ...`.",
          "UNPIVOT it back: `SELECT * FROM your_dataset.status_by_year UNPIVOT (orders FOR status IN (complete, shipped, processing, cancelled, returned))`."
        ],
        sql: "SELECT *\nFROM (\n  SELECT EXTRACT(YEAR FROM created_at) AS yr, status, order_id\n  FROM `bigquery-public-data.thelook_ecommerce.orders`\n)\nPIVOT (\n  COUNT(order_id) FOR status IN (\n    'Complete' AS complete, 'Shipped' AS shipped, 'Processing' AS processing,\n    'Cancelled' AS cancelled, 'Returned' AS returned)\n)\nORDER BY yr;",
        hint: "The aliases (AS complete) give clean lowercase column names, which makes the UNPIVOT step easier. All five columns are INT64 counts, so UNPIVOT is happy."
      }
    },
    {
      id: "m13l04",
      title: "Date Spines, Gap Filling & Subtotals (ROLLUP, CUBE, GROUPING SETS)",
      minutes: 12,
      hook: "A daily sales chart that skips the days with zero sales is lying to you: the line jumps straight over the bad days. And finance always wants subtotals and a grand total in the same report. This lesson fixes both, and both are popular interview questions.",
      sections: [
        {
          h: "Why gaps happen",
          p: "`GROUP BY DATE(created_at)` only makes rows for days that **have** orders. A day with zero sales has no rows, so it simply vanishes from the result. Your 7-day average, your chart and your \"days out of stock\" count are all wrong.\nThe fix is a **date spine**: a list of every date, like the left column of a calendar in Excel, that you attach the sales to."
        },
        {
          h: "Build the spine: GENERATE_DATE_ARRAY + UNNEST",
          p: "`GENERATE_DATE_ARRAY(start, end, INTERVAL 1 DAY)` makes an ARRAY of dates (both ends included). `UNNEST` turns the array into rows. Now you have one row per day, with no gaps.\nYou can also step by week: `INTERVAL 1 WEEK`.",
          code: "SELECT day\nFROM UNNEST(GENERATE_DATE_ARRAY(DATE '2024-01-01', DATE '2024-01-07', INTERVAL 1 DAY)) AS day;"
        },
        {
          h: "LEFT JOIN the facts onto the spine",
          p: "Spine on the **left**, sales on the right, `LEFT JOIN` on the date. Days with no sales keep their row, with NULLs for the sales columns. Then `COALESCE(SUM(units), 0)` turns NULL into 0.\nGolden rule: **filter the sales table before the join** (in a CTE or in the ON clause). A WHERE on the sales columns after the LEFT JOIN would throw away the zero-sale days again."
        },
        {
          h: "Subtotals in one query: ROLLUP",
          p: "`GROUP BY ROLLUP(department, category)` gives you three levels in one result:\n• (department, category) detail rows\n• (department) subtotal rows, with category = NULL\n• () one grand-total row, with both NULL\nIt follows a **hierarchy** from left to right, like the subtotal feature in Excel.",
          code: "SELECT department, category, COUNT(*) AS skus\nFROM `bigquery-public-data.thelook_ecommerce.products`\nGROUP BY ROLLUP (department, category)\nORDER BY department, category;"
        },
        {
          h: "CUBE and GROUPING SETS",
          p: "• `CUBE(a, b)` = **every** combination: (a,b), (a), (b), (). Good for \"slice any way\" reports.\n• `GROUPING SETS ((a,b), (a), ())` = **you choose** exactly which groupings you want. ROLLUP and CUBE are just shortcuts for common grouping sets.\nOne query instead of several queries glued with UNION ALL, and BigQuery reads the table once."
        },
        {
          h: "GROUPING(): is this NULL real or a subtotal?",
          p: "A subtotal row shows NULL in the rolled-up column. But your data might also contain real NULLs. `GROUPING(col)` returns **1** if the row is a subtotal for that column, and **0** if it's a normal value. Use it to label rows nicely.",
          code: "SELECT\n  IF(GROUPING(department) = 1, 'ALL DEPARTMENTS', department) AS department,\n  COUNT(*) AS skus\nFROM `bigquery-public-data.thelook_ecommerce.products`\nGROUP BY ROLLUP (department);"
        }
      ],
      example: {
        sql: "WITH sales AS (\n  SELECT DATE '2024-01-01' AS sale_date, 5 AS units UNION ALL\n  SELECT DATE '2024-01-03', 2 UNION ALL\n  SELECT DATE '2024-01-03', 4\n),\nspine AS (\n  SELECT day\n  FROM UNNEST(GENERATE_DATE_ARRAY(DATE '2024-01-01', DATE '2024-01-04', INTERVAL 1 DAY)) AS day\n)\nSELECT s.day, COALESCE(SUM(x.units), 0) AS units\nFROM spine AS s\nLEFT JOIN sales AS x ON x.sale_date = s.day\nGROUP BY s.day\nORDER BY s.day;",
        explain: "1. `sales` only has rows on Jan 1 and Jan 3.\n2. `spine` makes 4 rows: Jan 1, 2, 3, 4 (end date included).\n3. LEFT JOIN keeps every spine day. Jan 2 and Jan 4 find no sales, so `x.units` is NULL.\n4. SUM over only NULLs is NULL; COALESCE turns it into 0.\n5. Jan 3 = 2 + 4 = 6.",
        result: { cols: ["day", "units"], rows: [["2024-01-01", 5], ["2024-01-02", 0], ["2024-01-03", 6], ["2024-01-04", 0]] }
      },
      bigquery: "GENERATE_DATE_ARRAY (and GENERATE_TIMESTAMP_ARRAY) are GoogleSQL functions; PostgreSQL uses generate_series instead. Both ends of the range are included. When you build a spine from TIMESTAMP data, remember `DATE(created_at)` uses UTC unless you pass a time zone, e.g. `DATE(created_at, 'Asia/Kolkata')`. ROLLUP, CUBE, GROUPING SETS and the GROUPING() function are all supported in BigQuery GROUP BY. A spine is tiny and costs almost nothing; the bytes billed come from the fact table you join.",
      mistakes: [
        "Putting the sales table on the left of the LEFT JOIN. Then missing days still disappear. Fix: spine on the LEFT.",
        "Adding `WHERE x.status = 'Complete'` after the LEFT JOIN. This removes the NULL rows, so zero days vanish again. Fix: filter inside a CTE, or move it into the ON clause.",
        "Using COUNT(*) to count orders per day after a LEFT JOIN: empty days show 1, not 0. Fix: `COUNT(x.order_id)`, which ignores NULLs.",
        "Reading a NULL in a ROLLUP result as missing data. Fix: use `GROUPING(col) = 1` to detect subtotal rows.",
        "Writing `ROLLUP(category, department)` when you wanted department subtotals. ROLLUP order matters: the leftmost column is the top of the hierarchy."
      ],
      remember: [
        "Date spine = GENERATE_DATE_ARRAY + UNNEST, then LEFT JOIN facts onto it.",
        "Spine on the left; filter facts before the join; COALESCE to 0.",
        "ROLLUP(a,b) = (a,b), (a), (): a hierarchy of subtotals.",
        "CUBE = all combinations; GROUPING SETS = pick your own.",
        "GROUPING(col) = 1 means 'this row is a subtotal for col'."
      ],
      quiz: [
        {
          type: "mcq",
          q: "How many rows does `UNNEST(GENERATE_DATE_ARRAY(DATE '2024-03-01', DATE '2024-03-10'))` give?",
          options: ["9", "10", "11", "It errors without an INTERVAL"],
          answer: 1,
          why: "Both ends are included, so March 1 to March 10 is 10 days. The step defaults to INTERVAL 1 DAY if you leave it out."
        },
        {
          type: "bug",
          q: "The zero-sale days are still missing. What is wrong?",
          code: "SELECT s.day, COALESCE(SUM(o.num_of_item), 0) AS items\nFROM spine AS s\nLEFT JOIN orders AS o ON DATE(o.created_at) = s.day\nWHERE o.status = 'Complete'\nGROUP BY s.day;",
          options: [
            "COALESCE should be outside SUM",
            "The WHERE on o.status removes the rows where o is NULL, which are exactly the zero days",
            "LEFT JOIN should be RIGHT JOIN",
            "You can't join on DATE(...)"
          ],
          answer: 1,
          why: "For days with no orders, o.status is NULL, and `NULL = 'Complete'` is not TRUE, so WHERE drops them. Move the condition into the ON clause or pre-filter orders in a CTE."
        },
        {
          type: "predict",
          q: "How many rows does this return?",
          code: "SELECT dept, cat, SUM(units) AS units\nFROM sales\nGROUP BY ROLLUP (dept, cat);",
          table: { name: "sales", cols: ["dept", "cat", "units"], rows: [["Men", "Jeans", 10], ["Men", "Tops", 5], ["Women", "Tops", 7]] },
          options: ["3", "5", "6", "8"],
          answer: 2,
          why: "3 detail rows (Men-Jeans, Men-Tops, Women-Tops) + 2 department subtotals (Men, Women) + 1 grand total = 6. CUBE would also add per-category totals (Jeans, Tops) for 8."
        },
        {
          type: "tf",
          q: "`GROUP BY CUBE(a, b)` produces the groupings (a,b), (a), (b) and ().",
          answer: true,
          why: "CUBE makes every combination of the listed columns, including the grand total (). ROLLUP would skip (b) because it only follows the left-to-right hierarchy."
        },
        {
          type: "fill",
          q: "Show 'TOTAL' on the grand-total row instead of NULL:",
          code: "SELECT IF(___(store) = 1, 'TOTAL', store) AS store, SUM(units) AS units\nFROM sales\nGROUP BY ROLLUP (store);",
          answer: "GROUPING",
          why: "GROUPING(store) returns 1 on rows where store was rolled up (subtotal/total), and 0 on normal rows. Checking `store IS NULL` would also catch real NULL stores by mistake."
        },
        {
          type: "mcq",
          q: "You need totals by (region, month), by region only, and a grand total, but NOT by month only. Which is the most exact fit?",
          options: [
            "GROUP BY CUBE(region, month)",
            "GROUP BY GROUPING SETS ((region, month), (region), ())",
            "GROUP BY region, month",
            "GROUP BY ALL"
          ],
          answer: 1,
          why: "GROUPING SETS lets you list exactly the groupings you need. (ROLLUP(region, month) gives the same three here too.) CUBE would add month-only rows you don't want, and plain GROUP BY gives only the detail."
        },
        {
          type: "order",
          q: "Put the steps for a gap-free daily sales report in order.",
          items: [
            "Generate the dates with GENERATE_DATE_ARRAY",
            "UNNEST the array into one row per day",
            "Filter the sales table in a CTE",
            "LEFT JOIN sales onto the spine",
            "GROUP BY day and COALESCE the sum to 0"
          ],
          why: "Build the spine first, prepare the (filtered) facts, join facts onto the spine, then aggregate and replace NULL with 0. Filtering after the join would re-create the gaps."
        }
      ],
      cards: [
        { f: "Function that makes an array of dates?", b: "GENERATE_DATE_ARRAY(start, end, INTERVAL 1 DAY)" },
        { f: "Is the end date included in GENERATE_DATE_ARRAY?", b: "Yes, both ends are included." },
        { f: "Which side of the LEFT JOIN does the date spine go?", b: "The left." },
        { f: "ROLLUP(a, b) produces which groupings?", b: "(a,b), (a), ()" },
        { f: "CUBE(a, b) produces which groupings?", b: "(a,b), (a), (b), ()" },
        { f: "What does GROUPING(col) = 1 mean?", b: "This row is a subtotal where col was rolled up." }
      ],
      mission: {
        title: "Mission: Find the Silent Days",
        steps: [
          "Run the starter query: daily 'Returned' orders for January 2022, including days with zero returns.",
          "Count how many days had 0 returns with an outer `SELECT COUNTIF(returns = 0) FROM (...)`.",
          "Break it: move `status = 'Returned'` to a WHERE after the join and see the zero days disappear. Then fix it back.",
          "Bonus: on `products`, run `GROUP BY ROLLUP (department, category)` with `GROUPING()` labels to get category, department and grand totals in one result."
        ],
        sql: "WITH spine AS (\n  SELECT day\n  FROM UNNEST(GENERATE_DATE_ARRAY(DATE '2022-01-01', DATE '2022-01-31')) AS day\n),\nreturns AS (\n  SELECT DATE(created_at) AS d, order_id\n  FROM `bigquery-public-data.thelook_ecommerce.orders`\n  WHERE status = 'Returned'\n    AND created_at >= TIMESTAMP '2022-01-01' AND created_at < TIMESTAMP '2022-02-01'\n)\nSELECT s.day, COUNT(r.order_id) AS returns\nFROM spine AS s\nLEFT JOIN returns AS r ON r.d = s.day\nGROUP BY s.day\nORDER BY s.day;",
        hint: "COUNT(r.order_id) ignores NULLs, so empty days show 0. If every day has returns, try a smaller filter (e.g. one state via a join to users) to create gaps."
      }
    },
    {
      id: "m13l05",
      title: "Sampling, Approximations & Pipe Syntax",
      minutes: 10,
      hook: "On a 5 TB table, an exact answer can cost real money and minutes of waiting, while a 99%-right answer can be cheap and instant. Knowing when 'roughly right' is good enough is a senior-analyst skill. Plus, a sneak peek at BigQuery's newer pipe syntax.",
      sections: [
        {
          h: "TABLESAMPLE: taste the soup, don't drink the pot",
          p: "`FROM t TABLESAMPLE SYSTEM (10 PERCENT)` reads a random ~10% of the table's **storage blocks**, not the whole table. Because fewer blocks are read, fewer bytes are billed.\nThings to know:\n• It samples **blocks**, not individual rows, so the % is approximate.\n• You get a different sample each run.\n• Small tables may sit in one block, so you can get all rows or none.\nCompare with `WHERE RAND() < 0.1`: that picks random rows fairly, but it still **scans the whole table**.",
          code: "SELECT product_id, sale_price\nFROM `bigquery-public-data.thelook_ecommerce.order_items` TABLESAMPLE SYSTEM (10 PERCENT);"
        },
        {
          h: "APPROX_COUNT_DISTINCT",
          p: "`COUNT(DISTINCT user_id)` must remember every id it has seen: heavy on huge data. `APPROX_COUNT_DISTINCT(user_id)` uses a clever algorithm (HyperLogLog++) that gives an estimate with a small error, using much less memory and time.\nGreat for dashboards (\"about 1.2 million unique shoppers\"). **Not** for finance or anything that must reconcile exactly."
        },
        {
          h: "APPROX_QUANTILES and APPROX_TOP_COUNT",
          p: "• `APPROX_QUANTILES(x, 4)` returns an **ARRAY of 5 values**: min, 25%, median, 75%, max. Pick one with `[OFFSET(2)]` for the median. `APPROX_QUANTILES(x, 100)` gives percentiles.\n• `APPROX_TOP_COUNT(x, 5)` returns the 5 most frequent values as an ARRAY of STRUCT<value, count>. Perfect for \"top 5 best-selling SKUs\" at a glance.",
          code: "SELECT\n  APPROX_QUANTILES(sale_price, 4)            AS quartiles,\n  APPROX_QUANTILES(sale_price, 4)[OFFSET(2)] AS approx_median,\n  APPROX_TOP_COUNT(product_id, 5)            AS top_products\nFROM `bigquery-public-data.thelook_ecommerce.order_items`;"
        },
        {
          h: "Pipe syntax: a newer, optional way to write SQL",
          p: "Normal SQL is written in a strange order: SELECT first, but it runs FROM first. GoogleSQL now also supports **pipe syntax**, where you write steps top-to-bottom in the order they run, each step after `|>`. Like a pipeline on a factory belt.\nIt is **optional**: normal SQL still works everywhere, and most code you will see at work is still normal SQL. Pipe syntax is mostly a BigQuery (GoogleSQL) feature, so don't use it in interviews unless asked.",
          code: "FROM `bigquery-public-data.thelook_ecommerce.orders`\n|> WHERE status = 'Returned'\n|> AGGREGATE COUNT(*) AS returns GROUP BY gender\n|> ORDER BY returns DESC;"
        },
        {
          h: "Reading pipe syntax",
          p: "• Starts with `FROM table`.\n• `|> WHERE` filters (it replaces WHERE, HAVING and QUALIFY: just put the filter after the step it should apply to).\n• `|> AGGREGATE ... GROUP BY ...` = aggregation. The output has the group columns first, then the aggregates.\n• `|> SELECT`, `|> ORDER BY`, `|> LIMIT`, `|> JOIN` work like their normal cousins.\nThe pricing is the same: bytes read by the columns you use."
        }
      ],
      example: {
        sql: "FROM (\n  SELECT 'Jeans' AS category, 50 AS price UNION ALL\n  SELECT 'Jeans', 70 UNION ALL\n  SELECT 'Tops', 20 UNION ALL\n  SELECT 'Socks', 5\n) AS items\n|> WHERE price >= 10\n|> AGGREGATE COUNT(*) AS n, SUM(price) AS revenue GROUP BY category\n|> ORDER BY revenue DESC;",
        explain: "1. `FROM (...) AS items` starts the pipe with a tiny 4-row table.\n2. `|> WHERE price >= 10` removes the Socks row (price 5).\n3. `|> AGGREGATE ... GROUP BY category` counts rows and sums price per category. Group column first, then the aggregates.\n4. `|> ORDER BY revenue DESC` sorts the final result.\nThe same in normal SQL: `SELECT category, COUNT(*) AS n, SUM(price) AS revenue FROM items WHERE price >= 10 GROUP BY category ORDER BY revenue DESC`.",
        result: { cols: ["category", "n", "revenue"], rows: [["Jeans", 2, 120], ["Tops", 1, 20]] }
      },
      bigquery: "TABLESAMPLE SYSTEM samples storage blocks, so it can actually reduce bytes billed, unlike LIMIT or `WHERE RAND() < x`. APPROX_COUNT_DISTINCT, APPROX_QUANTILES, APPROX_TOP_COUNT and APPROX_TOP_SUM are GoogleSQL approximate aggregate functions; their results can vary slightly and are not exact. For pre-aggregated distinct counts you can merge later, look at the HLL_COUNT functions. Pipe syntax (`|>`) is a newer GoogleSQL feature; it is optional and can be mixed with normal SQL, but most other databases don't support it.",
      mistakes: [
        "Using APPROX_COUNT_DISTINCT for an exact KPI such as 'number of invoices to bill'. Fix: use COUNT(DISTINCT ...) when the number must reconcile.",
        "Thinking `WHERE RAND() < 0.1` saves money. It still scans every row. Fix: TABLESAMPLE SYSTEM reduces bytes read.",
        "Expecting `APPROX_QUANTILES(x, 4)` to return 4 values. It returns 5 (min, 3 cut points, max). Fix: the median is `[OFFSET(2)]`.",
        "Trusting a TABLESAMPLE result as stable. It changes every run and is block-based. Fix: use it for exploring and rough checks only.",
        "Forgetting the `|>` before each step in pipe syntax, or mixing up the order. Fix: each step on its own line, starting with `|>`."
      ],
      remember: [
        "TABLESAMPLE SYSTEM (n PERCENT) reads fewer blocks → fewer bytes billed.",
        "WHERE RAND() < x samples rows but still scans everything.",
        "APPROX_* = fast, cheap, slightly wrong: dashboards yes, finance no.",
        "APPROX_QUANTILES(x, 4) → 5 values; median = [OFFSET(2)].",
        "Pipe syntax: FROM first, then |> steps in run order. Optional and newer."
      ],
      quiz: [
        {
          type: "mcq",
          q: "Which option reduces the bytes billed when you just want a rough look at a huge table?",
          options: [
            "LIMIT 1000",
            "WHERE RAND() < 0.01",
            "TABLESAMPLE SYSTEM (1 PERCENT)",
            "ORDER BY RAND() LIMIT 1000"
          ],
          answer: 2,
          why: "TABLESAMPLE SYSTEM reads only some storage blocks, so it reads fewer bytes. LIMIT and RAND() filters are applied after reading the columns, so they scan the full table."
        },
        {
          type: "predict",
          q: "How many elements are in the array returned here?",
          code: "SELECT APPROX_QUANTILES(sale_price, 4) AS q\nFROM `bigquery-public-data.thelook_ecommerce.order_items`;",
          options: ["3", "4", "5", "It depends on the data"],
          answer: 2,
          why: "APPROX_QUANTILES(x, n) returns n + 1 values: the minimum, the n − 1 cut points and the maximum. For n = 4 that is 5 values, and `[OFFSET(2)]` is the median."
        },
        {
          type: "tf",
          q: "APPROX_COUNT_DISTINCT always returns exactly the same number as COUNT(DISTINCT ...).",
          answer: false,
          why: "It is an estimate (HyperLogLog++) with a small error, traded for speed and lower memory. Use COUNT(DISTINCT) when you need an exact number."
        },
        {
          type: "fill",
          q: "Get the 3 most frequent product_ids with their counts:",
          code: "SELECT ___(product_id, 3) AS top3\nFROM `bigquery-public-data.thelook_ecommerce.order_items`;",
          answer: "APPROX_TOP_COUNT",
          why: "APPROX_TOP_COUNT(x, n) returns an ARRAY of STRUCT<value, count> for the n most frequent values. APPROX_TOP_SUM ranks by a sum of weights instead."
        },
        {
          type: "bug",
          q: "A colleague says this pipe query is broken. What is the problem?",
          code: "FROM `bigquery-public-data.thelook_ecommerce.orders`\n|> AGGREGATE COUNT(*) AS n GROUP BY status\nWHERE n > 1000;",
          options: [
            "AGGREGATE must come before FROM",
            "The last step is missing `|>`; it should be `|> WHERE n > 1000`",
            "Pipe syntax cannot filter after aggregating",
            "COUNT(*) is not allowed in pipe syntax"
          ],
          answer: 1,
          why: "Every step after FROM starts with `|>`. With it, `|> WHERE n > 1000` filters the aggregated rows (the job HAVING does in normal SQL). Filtering after AGGREGATE is fine."
        },
        {
          type: "mcq",
          q: "When is APPROX_COUNT_DISTINCT a GOOD choice?",
          options: [
            "Counting distinct invoices for a tax filing",
            "A daily dashboard tile showing roughly how many unique visitors came",
            "Checking that a primary key has no duplicates",
            "Reconciling stock counts between two systems"
          ],
          answer: 1,
          why: "Dashboards that show trends can live with a tiny error. Tax filings, key checks and reconciliations need exact answers, so use COUNT(DISTINCT) there."
        },
        {
          type: "order",
          q: "Put this pipe-syntax query in the correct order.",
          items: [
            "FROM `bigquery-public-data.thelook_ecommerce.order_items`",
            "|> WHERE status = 'Complete'",
            "|> AGGREGATE SUM(sale_price) AS revenue GROUP BY product_id",
            "|> ORDER BY revenue DESC",
            "|> LIMIT 10"
          ],
          why: "Pipe syntax is written in the order it runs: start FROM a table, filter rows, aggregate, sort, then limit."
        }
      ],
      cards: [
        { f: "Syntax to read roughly 10% of a table's blocks?", b: "FROM t TABLESAMPLE SYSTEM (10 PERCENT)" },
        { f: "Does WHERE RAND() < 0.1 reduce bytes scanned?", b: "No, it still scans the whole table." },
        { f: "Algorithm behind APPROX_COUNT_DISTINCT?", b: "HyperLogLog++" },
        { f: "APPROX_QUANTILES(x, 4)[OFFSET(2)] gives?", b: "The approximate median." },
        { f: "What does APPROX_TOP_COUNT return?", b: "ARRAY of STRUCT<value, count> for the most frequent values." },
        { f: "What symbol starts each step in pipe syntax?", b: "|>" }
      ],
      mission: {
        title: "Mission: Fast & Roughly Right",
        steps: [
          "Run the starter query and look at the exact vs approximate unique buyers. How big is the difference in %?",
          "Add `APPROX_QUANTILES(sale_price, 4)` and `APPROX_TOP_COUNT(product_id, 5)` to the same SELECT.",
          "Try `TABLESAMPLE SYSTEM (10 PERCENT)` on order_items and compare the bytes estimate with the full table. (The table is small, so the sample may be the whole table or empty; that's expected.)",
          "Rewrite the starter query in pipe syntax: `FROM ... |> AGGREGATE ...`."
        ],
        sql: "SELECT\n  COUNT(DISTINCT user_id)        AS exact_buyers,\n  APPROX_COUNT_DISTINCT(user_id) AS approx_buyers\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nWHERE status = 'Complete';",
        hint: "Difference % = (approx − exact) / exact × 100. On this small table both run fast; the speed win of APPROX shows up on billions of rows."
      }
    }
  ]
});

// m14 - Governance, Security & Time Travel
window.CURRICULUM.push({
  id: "m14", order: 14, title: "Governance, Security & Time Travel", emoji: "🛡️", color: "#F15BB5",
  tagline: "Keep data in the right place, in the right hands, and get it back when someone deletes it.",
  lessons: [
    {
      id: "m14l01",
      title: "Resource Hierarchy & Data Locations",
      minutes: 8,
      hook: "\"Why can't I join this table?\" is one of the most common BigQuery errors in a new job, and the reason is often location, not SQL. Knowing how organizations, projects, datasets and locations fit together is basic knowledge for any data engineer.",
      sections: [
        {
          h: "The big picture: a company of shelves",
          p: "Think of a retail company:\n• **Organization** = the whole company (e.g. your company's Google Cloud domain).\n• **Folders** (optional) = departments, like Supply Chain or Marketing.\n• **Project** = one store. It has its own **billing**, its own permissions and a globally unique **project ID**.\n• **Dataset** = a shelf in that store. It groups tables and views, and it has a **location**.\n• **Table / view** = a box on the shelf.\nThat's why full table names have three parts: `project.dataset.table`."
        },
        {
          h: "Who pays for what?",
          p: "• **Storage** is billed to the project that owns the dataset.\n• **Query compute** is billed to the project that **runs the query job**, even if the data belongs to someone else.\nThat's how public datasets work: Google stores `bigquery-public-data`, but when you query it, the bytes count against **your** project (your free 1 TiB in the sandbox)."
        },
        {
          h: "Dataset locations: multi-region vs region",
          p: "When you create a dataset you choose where its data physically lives:\n• **Multi-regions**: `US` or `EU`. Data is spread across several data centres inside that large area.\n• **Regions**: a specific place, for example `asia-south1` (Mumbai) or `asia-south2` (Delhi).\nCompanies pick a location for speed, cost and rules about where data may be stored (data residency).\n**You cannot change a dataset's location after creating it.** To move it you must copy the data into a new dataset in the new location."
        },
        {
          h: "Why you can't join across locations",
          p: "A query job runs **in one location**, next to the data. Every table in one query must be in that same location. If `orders` is in `US` and `stores` is in `asia-south1`, the join fails with a \"dataset not found in location\" style error. It's not a permissions problem.\nFix: copy one of the tables so both are in the same location.\nMost public datasets, including `thelook_ecommerce`, are in the **US** multi-region. So for practice, create your own datasets in **US** so you can join them with public data."
        },
        {
          h: "See your datasets' locations with SQL",
          p: "`INFORMATION_SCHEMA.SCHEMATA` lists datasets with their location. The `region-us` part tells BigQuery which location to look in.",
          code: "SELECT schema_name, location, creation_time\nFROM `region-us`.INFORMATION_SCHEMA.SCHEMATA\nORDER BY creation_time DESC;"
        }
      ],
      example: {
        sql: "-- Runs in your own project. Your dataset names will be different.\nSELECT schema_name AS dataset, location\nFROM `region-us`.INFORMATION_SCHEMA.SCHEMATA\nORDER BY dataset;",
        explain: "1. `region-us` = look at datasets in the US multi-region of your current project.\n2. `SCHEMATA` = one row per dataset (in BigQuery, 'schema' means 'dataset').\n3. The result below is an example: a learner with two practice datasets in US. A dataset in Mumbai would only appear if you query `region-asia-south1` instead.",
        result: { cols: ["dataset", "location"], rows: [["sql_practice", "US"], ["sujan_retail", "US"]] }
      },
      bigquery: "In BigQuery, 'dataset' = 'schema' in other databases, which is why the SQL keyword is `CREATE SCHEMA` and the metadata view is `SCHEMATA`. Location is set per dataset and is permanent. A single query can only read data from one location. The project that runs the job pays for the query, while the project that owns the data pays for storage. In the console, the query's location is normally detected from the tables you reference.",
      mistakes: [
        "Creating your practice dataset in `asia-south1` and then trying to join it with `bigquery-public-data.thelook_ecommerce` (US) → location error. Fix: create practice datasets in `US`.",
        "Thinking you can edit a dataset's location later. You can't. Fix: create a new dataset in the right location and copy the tables.",
        "Confusing project **name** with project **ID**. SQL uses the project ID (globally unique, can't be changed). Fix: copy the ID from the project picker.",
        "Assuming the data owner pays for your queries on their data. Your project pays for the query bytes."
      ],
      remember: [
        "Organization → (folders) → project → dataset → table.",
        "Project = billing + permissions boundary; dataset = location + sharing unit.",
        "Location is chosen at dataset creation and can't be changed.",
        "One query = one location; you can't join US data with asia-south1 data.",
        "Query cost goes to the project running the job."
      ],
      quiz: [
        {
          type: "order",
          q: "Put these from biggest container to smallest.",
          items: ["Organization", "Folder", "Project", "Dataset", "Table"],
          why: "Organization holds folders, folders hold projects, projects hold datasets, datasets hold tables and views. Folders are optional."
        },
        {
          type: "mcq",
          q: "Your dataset is in `asia-south1`. The public `thelook_ecommerce` dataset is in `US`. What happens when you join them in one query?",
          options: [
            "It works but costs double",
            "It works after a slow automatic copy",
            "It fails, because one query can only use data from one location",
            "It works only with LEFT JOIN"
          ],
          answer: 2,
          why: "A query job runs in one location, so all referenced tables must be in that location. BigQuery does not copy data across locations for you during a query."
        },
        {
          type: "tf",
          q: "You can change a dataset's location from EU to US in the dataset settings.",
          answer: false,
          why: "Location is fixed when the dataset is created. To 'move' it, create a new dataset in the target location and copy the data there."
        },
        {
          type: "mcq",
          q: "You run a query from your project `sujan-sandbox` on `bigquery-public-data.thelook_ecommerce.orders`. Who is billed for the bytes processed?",
          options: ["Google (bigquery-public-data)", "sujan-sandbox", "Nobody, public data is always free", "Both projects split it"],
          answer: 1,
          why: "Compute is billed to the project that runs the job. Google pays to store public data, but your project pays for querying it (in the sandbox, from your free 1 TiB per month)."
        },
        {
          type: "fill",
          q: "In BigQuery, a dataset is called a ___ in SQL keywords (e.g. CREATE ___).",
          code: "CREATE ___ IF NOT EXISTS sujan_retail OPTIONS (location = 'US');",
          answer: "SCHEMA",
          why: "BigQuery uses `CREATE SCHEMA` to create a dataset, and `INFORMATION_SCHEMA.SCHEMATA` to list datasets. Dataset and schema mean the same thing here."
        },
        {
          type: "bug",
          q: "This query returns no rows, even though you have a dataset in Mumbai. Why?",
          code: "SELECT schema_name, location\nFROM `region-us`.INFORMATION_SCHEMA.SCHEMATA\nWHERE location = 'asia-south1';",
          options: [
            "SCHEMATA has no location column",
            "`region-us` only shows datasets in the US location; use `region-asia-south1`",
            "Location values are uppercase only",
            "You need SELECT * for INFORMATION_SCHEMA"
          ],
          answer: 1,
          why: "Region-qualified INFORMATION_SCHEMA views only look at one location. To see your Mumbai datasets, query `region-asia-south1`.INFORMATION_SCHEMA.SCHEMATA."
        },
        {
          type: "mcq",
          q: "Which is a multi-region location?",
          options: ["asia-south1", "EU", "asia-south2", "europe-west2"],
          answer: 1,
          why: "`US` and `EU` are multi-regions. The others are single regions (asia-south1 = Mumbai, asia-south2 = Delhi, europe-west2 = London)."
        }
      ],
      cards: [
        { f: "BigQuery resource hierarchy, top to bottom?", b: "Organization → folders → project → dataset → table/view." },
        { f: "Which level holds billing?", b: "The project." },
        { f: "Which level has a location?", b: "The dataset." },
        { f: "Can you change a dataset's location?", b: "No, copy it to a new dataset instead." },
        { f: "Can one query join tables in US and asia-south1?", b: "No, one query runs in one location." },
        { f: "Location of most public datasets (incl. thelook)?", b: "US multi-region." }
      ],
      mission: {
        title: "Mission: Map Your Own Warehouse",
        steps: [
          "In BigQuery Studio, click the three dots next to your project → Create dataset. Name it `sql_practice` and choose location `US` (multi-region).",
          "Run the starter query to list your datasets and their locations.",
          "Run this and confirm it works (same location!): CREATE OR REPLACE TABLE sql_practice.dc AS SELECT * FROM `bigquery-public-data.thelook_ecommerce.distribution_centers`;",
          "Bonus: create a second dataset in `asia-south1` and try the same CREATE TABLE there. Read the error message carefully."
        ],
        sql: "SELECT schema_name, location, creation_time\nFROM `region-us`.INFORMATION_SCHEMA.SCHEMATA\nORDER BY creation_time DESC;",
        hint: "If the list is empty, you have no US datasets yet. Remember sandbox tables expire after 60 days, so recreate them if they vanish."
      }
    },
    {
      id: "m14l02",
      title: "IAM for BigQuery: Who Can Do What",
      minutes: 10,
      hook: "Giving everyone 'admin' is the fastest way to a data leak, or a deleted production table. Knowing the main BigQuery roles and the principle of least privilege is expected of every data engineer, and it comes up in interviews and certifications.",
      sections: [
        {
          h: "IAM in one sentence",
          p: "**IAM** (Identity and Access Management) answers: **who** can do **what** on **which** resource.\n• **Who** = a *principal*: a user (`user:sujan@company.com`), a Google group (`group:analysts@company.com`), or a service account.\n• **What** = a *role*: a bundle of permissions, like \"can read tables\".\n• **Which** = the *resource*: a project, a dataset, a table or a view.\nLike a store: a cashier gets the till key, not the warehouse key."
        },
        {
          h: "The main BigQuery roles",
          p: "• `roles/bigquery.dataViewer`: read table data and metadata.\n• `roles/bigquery.dataEditor`: dataViewer + create, change and delete tables and their data.\n• `roles/bigquery.dataOwner`: dataEditor + manage who has access (sharing) and delete the dataset.\n• `roles/bigquery.jobUser`: run jobs (queries, loads) in a project. No data access by itself!\n• `roles/bigquery.user`: run jobs and create datasets in the project, plus list datasets.\n• `roles/bigquery.admin`: full control of all BigQuery resources in the project."
        },
        {
          h: "To run a query you need TWO things",
          p: "1. Permission to **run a job** in some project (e.g. `bigquery.jobUser` on your project).\n2. Permission to **read the data** (e.g. `bigquery.dataViewer` on the dataset).\nThis split is very common at work: analysts run jobs in their team's project, but read data that lives in a central data project. It's also a favourite interview question."
        },
        {
          h: "Where to grant: project, dataset or table",
          p: "Roles are **inherited downwards**. A role granted on a **project** applies to every dataset in it. A role on a **dataset** applies to all its tables. You can also grant on a single **table or view**.\n**Principle of least privilege**: give the smallest role, on the smallest resource, that lets the person do their job. Example: the store-ops team needs to read `retail_mart` only → `dataViewer` on that dataset, not on the whole project.\nTip: grant roles to **groups**, not individual people, so joining/leaving the team is one change.",
          code: "-- BigQuery DCL: grant and revoke with SQL\nGRANT `roles/bigquery.dataViewer`\nON SCHEMA `my-project.retail_mart`\nTO \"group:store-ops@example.com\";\n\nREVOKE `roles/bigquery.dataViewer`\nON SCHEMA `my-project.retail_mart`\nFROM \"group:store-ops@example.com\";"
        },
        {
          h: "Service accounts in plain words",
          p: "A **service account** is a **robot user** for programs, not people. It has an email like `etl-runner@my-project.iam.gserviceaccount.com`. Your nightly pipeline (Airflow, Cloud Run, dbt...) logs in as this robot and gets only the roles it needs, e.g. `dataEditor` on the target dataset + `jobUser` on the project.\nWhy? If a person leaves the company, the pipeline doesn't break. And you can see exactly what the robot did in the audit logs. Treat service account keys like passwords: avoid downloading key files when another login method is available."
        }
      ],
      example: {
        sql: "-- Give a dashboard robot read access to ONE dataset only\nGRANT `roles/bigquery.dataViewer`\nON SCHEMA `my-project.retail_mart`\nTO \"serviceAccount:looker-reader@my-project.iam.gserviceaccount.com\";\n\n-- Who am I right now?\nSELECT SESSION_USER() AS me;",
        explain: "1. `GRANT role ON SCHEMA dataset TO principal` is BigQuery's DCL (data control language). SCHEMA = dataset.\n2. The principal string starts with its type: `user:`, `group:`, `serviceAccount:`.\n3. dataViewer on one dataset = least privilege: the robot can read `retail_mart`, nothing else. It still needs `jobUser` on some project to actually run queries.\n4. `SESSION_USER()` returns the email of whoever is running the query. Handy for checking which identity a tool uses.",
        result: { cols: ["me"], rows: [["sujan@example.com"]] }
      },
      bigquery: "BigQuery permissions are managed by Google Cloud IAM, not by per-database users and passwords as in MySQL or PostgreSQL. You can grant roles in the console (Share / Manage permissions), with gcloud/bq, or with BigQuery DCL statements (`GRANT` / `REVOKE` on SCHEMA, TABLE or VIEW). Roles are inherited from project → dataset → table. `jobUser` controls running jobs (and therefore who pays); `dataViewer`/`dataEditor`/`dataOwner` control data. In the sandbox you are the owner of your own project, so you already have full access there.",
      mistakes: [
        "Giving `roles/bigquery.admin` on the project to an analyst who only reads one dataset. Fix: `dataViewer` on that dataset (+ `jobUser` on their project).",
        "Granting `dataViewer` and wondering why the user still can't run a query. They also need permission to run jobs, e.g. `jobUser` in some project.",
        "Granting roles to 20 individual emails. Fix: grant to a Google group and manage membership there.",
        "Running production pipelines with a person's account. Fix: use a service account with only the roles the pipeline needs.",
        "Thinking `dataEditor` lets someone share the dataset. Managing access needs `dataOwner` (or admin)."
      ],
      remember: [
        "IAM = who (principal) + what (role) + which (resource).",
        "dataViewer reads, dataEditor changes, dataOwner also shares.",
        "Running a query = jobUser (run jobs) + dataViewer (read data).",
        "Least privilege: smallest role on the smallest resource; grant to groups.",
        "Service account = robot identity for pipelines."
      ],
      quiz: [
        {
          type: "mcq",
          q: "An analyst must read tables in the `retail_mart` dataset and nothing else. Which grant follows least privilege?",
          options: [
            "roles/bigquery.admin on the project",
            "roles/bigquery.dataOwner on the project",
            "roles/bigquery.dataViewer on the retail_mart dataset",
            "roles/bigquery.dataEditor on the project"
          ],
          answer: 2,
          why: "dataViewer allows reading, and granting it on just that dataset limits the scope. The other options give write or admin rights, and on the whole project."
        },
        {
          type: "tf",
          q: "`roles/bigquery.jobUser` on its own lets a user read every table in the project.",
          answer: false,
          why: "jobUser only lets you run jobs (like queries). To read data you also need a data role like dataViewer on the dataset or table."
        },
        {
          type: "order",
          q: "Order these dataset roles from LEAST to MOST power.",
          items: ["roles/bigquery.dataViewer", "roles/bigquery.dataEditor", "roles/bigquery.dataOwner", "roles/bigquery.admin"],
          why: "Viewer reads; Editor also writes; Owner also manages access to the dataset; admin controls all BigQuery resources in the project."
        },
        {
          type: "fill",
          q: "Complete the DCL statement that gives a group read access to a dataset:",
          code: "___ `roles/bigquery.dataViewer`\nON SCHEMA `my-project.retail_mart`\nTO \"group:store-ops@example.com\";",
          answer: "GRANT",
          why: "BigQuery DCL uses GRANT ... ON ... TO to give a role, and REVOKE ... ON ... FROM to take it away."
        },
        {
          type: "mcq",
          q: "What is a service account?",
          options: [
            "A paid support plan from Google",
            "A shared password for the whole team",
            "An identity for programs and pipelines, with its own email and roles",
            "The billing account of a project"
          ],
          answer: 2,
          why: "A service account is a non-human identity (like etl@project.iam.gserviceaccount.com) used by applications. It gets IAM roles just like a user. It's not about billing or support."
        },
        {
          type: "bug",
          q: "A pipeline loads data into `staging` and must create/replace tables there. It fails with 'Access Denied'. What's wrong with this setup?",
          code: "-- Roles granted to etl@my-project.iam.gserviceaccount.com\n-- roles/bigquery.jobUser   on project my-project\n-- roles/bigquery.dataViewer on dataset staging",
          options: [
            "jobUser should be removed",
            "dataViewer can only read; the robot needs dataEditor on staging to create and change tables",
            "Service accounts can never write to BigQuery",
            "It needs roles/bigquery.admin on the organization"
          ],
          answer: 1,
          why: "Creating and replacing tables is writing, which needs dataEditor (on that dataset is enough). admin on the organization would work but breaks least privilege, and jobUser is still needed to run the jobs."
        },
        {
          type: "tf",
          q: "A role granted at the project level also applies to the datasets inside that project.",
          answer: true,
          why: "IAM is inherited downwards: project → dataset → table. That's why project-level grants are powerful and should be used carefully."
        }
      ],
      cards: [
        { f: "Role to read BigQuery table data?", b: "roles/bigquery.dataViewer" },
        { f: "Role to create/change/delete tables in a dataset?", b: "roles/bigquery.dataEditor" },
        { f: "Extra power of dataOwner over dataEditor?", b: "Managing access (sharing) and deleting the dataset." },
        { f: "Role that only lets you run jobs/queries in a project?", b: "roles/bigquery.jobUser" },
        { f: "Principle of least privilege?", b: "Smallest role, on the smallest resource, needed for the job." },
        { f: "What is a service account?", b: "A robot identity (email) for programs, with its own IAM roles." },
        { f: "SQL function that returns who is running the query?", b: "SESSION_USER()" }
      ],
      mission: {
        title: "Mission: Look at the Keys",
        steps: [
          "Run the starter query to see which identity you are querying as.",
          "In the console, open your `sql_practice` dataset → Share → Manage permissions. Note which roles your account has and where they come from (inherited from the project?).",
          "Open IAM & Admin → IAM for your project and find your own row. Which role do you have?",
          "Read-along (don't actually share with strangers): write the GRANT statement that would give a friend `dataViewer` on just `sql_practice`, and the REVOKE that would remove it."
        ],
        sql: "SELECT SESSION_USER() AS me, CURRENT_TIMESTAMP() AS checked_at;",
        hint: "In your own sandbox project you are usually the Owner, which is why everything works. At work, you'll normally see narrower roles like jobUser + dataViewer."
      }
    },
    {
      id: "m14l03",
      title: "Sharing Safely: Authorized Views, Row & Column Security",
      minutes: 11,
      hook: "The Mumbai store manager should see Mumbai sales, not Delhi's. The marketing team needs customer counts, but not phone numbers. BigQuery can enforce these rules inside the warehouse, so every tool and every query obeys them.",
      sections: [
        {
          h: "Three levels of 'need to know'",
          p: "Imagine a stock register:\n• **Whole register, but only a summary page** → an **authorized view**.\n• **Only some rows** (my store's rows) → **row-level security**.\n• **All rows, but some columns hidden or blurred** (cost price, customer email) → **column-level security** and **data masking**.\nAll three are enforced by BigQuery itself, not by trusting each dashboard."
        },
        {
          h: "Authorized views",
          p: "Normally, to query a view you also need access to the tables underneath. An **authorized view** is a view that has been given permission to read the source dataset **on behalf of** its users.\nSetup:\n1. Put the view in a separate dataset, e.g. `shared_views`.\n2. Give users `dataViewer` on `shared_views` only.\n3. In the **source** dataset's sharing settings, authorize that view.\nNow users can query the view's columns and rows, but can't touch the raw tables.",
          code: "CREATE OR REPLACE VIEW `my-project.shared_views.daily_store_sales` AS\nSELECT store_id, DATE(created_at) AS sale_date, SUM(sale_price) AS revenue\nFROM `my-project.raw_sales.order_items`\nGROUP BY store_id, sale_date;"
        },
        {
          h: "Row-level security: CREATE ROW ACCESS POLICY",
          p: "A **row access policy** is a filter that BigQuery adds automatically for certain people.\nImportant rule: once a table has **any** row access policy, a user who is not granted by any policy sees **zero rows** (no error, just empty). Users still need normal read access (dataViewer) too.\nIf a user is in several policies, they see the rows of all of them combined.",
          code: "CREATE OR REPLACE ROW ACCESS POLICY mumbai_only\nON `my-project.retail.store_sales`\nGRANT TO (\"group:mumbai-managers@example.com\")\nFILTER USING (city = 'Mumbai');\n\n-- Admins see everything\nCREATE OR REPLACE ROW ACCESS POLICY all_rows\nON `my-project.retail.store_sales`\nGRANT TO (\"group:data-admins@example.com\")\nFILTER USING (TRUE);"
        },
        {
          h: "Column-level security with policy tags",
          p: "For sensitive columns (email, phone, cost price) you create a **taxonomy** of **policy tags** (for example `PII > High`) and attach a tag to the column in the table schema.\n• People with the **Fine-Grained Reader** role on that tag can read the real values.\n• Others get an **access denied** error if their query uses that column. They can still query the other columns, e.g. with `SELECT * EXCEPT (email)`."
        },
        {
          h: "Dynamic data masking (concept)",
          p: "Masking builds on policy tags. Instead of an error, some users see a **masked** value. You attach a **data policy** with a masking rule to the policy tag, for example: return NULL, return a SHA-256 **hash**, return a **default value**, or show only the **last four characters**.\nUsers with the **Masked Reader** role get the masked version. A hash is useful: analysts can still COUNT DISTINCT or JOIN on hashed emails without seeing the real email."
        }
      ],
      example: {
        sql: "-- Table store_sales has rows for Mumbai and Delhi.\nCREATE OR REPLACE ROW ACCESS POLICY mumbai_only\nON `my-project.retail.store_sales`\nGRANT TO (\"group:mumbai-managers@example.com\")\nFILTER USING (city = 'Mumbai');\n\n-- A Mumbai manager runs:\nSELECT city, SUM(revenue) AS revenue\nFROM `my-project.retail.store_sales`\nGROUP BY city;",
        explain: "1. The policy says: members of mumbai-managers only see rows where city = 'Mumbai'.\n2. The manager's query has no WHERE, but BigQuery silently adds the filter for them.\n3. So they get only the Mumbai row. Delhi rows are invisible to them.\n4. A user in no policy at all would get an empty result, because the table now has a policy.\n5. Results shown are sample numbers.",
        result: { cols: ["city", "revenue"], rows: [["Mumbai", 482500.0]] }
      },
      bigquery: "Row access policies are created with DDL (`CREATE ROW ACCESS POLICY ... GRANT TO (...) FILTER USING (...)`) and removed with `DROP ROW ACCESS POLICY name ON table` or `DROP ALL ROW ACCESS POLICIES ON table`. The filter can use `SESSION_USER()` for per-user rules. Column-level security uses policy tags from a taxonomy managed in Google Cloud, and dynamic masking uses data policies on those tags with the Masked Reader role. Authorized views are set up in the source dataset's sharing settings. These controls apply to every tool that queries BigQuery (console, Looker Studio, Python), which is safer than filtering in each dashboard.",
      mistakes: [
        "Creating one row access policy for a region team and then hearing 'my report is empty!' from everyone else. Any policy hides rows from users not covered. Fix: add policies for other groups, e.g. a `FILTER USING (TRUE)` policy for admins.",
        "Putting an 'authorized' view in the same dataset as the raw tables and granting users that whole dataset. They can then read the raw tables directly. Fix: keep shared views in a separate dataset.",
        "Hiding a sensitive column only in the dashboard. Anyone with SQL access can still read it. Fix: policy tags / masking in BigQuery.",
        "Thinking a row access policy replaces IAM. Users still need read access (e.g. dataViewer) on the table; the policy only narrows which rows they see.",
        "Expecting an error when a user isn't covered by any policy. They get zero rows, silently. Always test with a non-admin account."
      ],
      remember: [
        "Authorized view = share a view, not the raw tables behind it.",
        "Row access policy: GRANT TO (who) FILTER USING (which rows).",
        "Once a table has any row policy, uncovered users see zero rows.",
        "Column security = policy tags; Fine-Grained Reader sees real values.",
        "Masking = Masked Reader sees NULL / hash / default instead of real data."
      ],
      quiz: [
        {
          type: "mcq",
          q: "Store managers should only see their own city's rows in `store_sales`. Which feature fits best?",
          options: ["Column-level security", "Row-level security (row access policy)", "Table snapshot", "Dataset location"],
          answer: 1,
          why: "Limiting which rows someone sees is row-level security. Column-level security hides columns, snapshots save a copy in time, and location is about where data is stored."
        },
        {
          type: "fill",
          q: "Complete the row access policy:",
          code: "CREATE ROW ACCESS POLICY delhi_only\nON `my-project.retail.store_sales`\nGRANT TO (\"group:delhi-managers@example.com\")\n___ USING (city = 'Delhi');",
          answer: "FILTER",
          why: "The syntax is `GRANT TO (principals) FILTER USING (condition)`. The condition decides which rows those principals can see."
        },
        {
          type: "tf",
          q: "After a table gets its first row access policy, users who are not in any policy's GRANT TO list see zero rows.",
          answer: true,
          why: "Once any row access policy exists, rows are only visible through a policy. Users not covered get an empty result, not an error. Add a `FILTER USING (TRUE)` policy for people who must see everything."
        },
        {
          type: "predict",
          q: "A user is in BOTH groups. What do they see when they run `SELECT DISTINCT city FROM store_sales`?",
          code: "CREATE ROW ACCESS POLICY p1 ON `my-project.retail.store_sales`\nGRANT TO (\"group:west@example.com\") FILTER USING (city = 'Mumbai');\n\nCREATE ROW ACCESS POLICY p2 ON `my-project.retail.store_sales`\nGRANT TO (\"group:north@example.com\") FILTER USING (city = 'Delhi');",
          table: { name: "store_sales", cols: ["city", "revenue"], rows: [["Mumbai", 100], ["Delhi", 80], ["Chennai", 60]] },
          options: ["Mumbai only", "Delhi only", "Mumbai and Delhi", "No rows: the policies cancel out"],
          answer: 2,
          why: "When a user is covered by several policies, they see rows allowed by any of them, so Mumbai and Delhi. Chennai isn't allowed by any policy they're in, so it stays hidden."
        },
        {
          type: "mcq",
          q: "Marketing must count unique customers but must never see real email addresses. Which approach is best?",
          options: [
            "Give them dataViewer and ask them not to look",
            "Policy tag on email + a data masking rule that returns a hash, and give them Masked Reader",
            "Row access policy with FILTER USING (FALSE)",
            "Move the table to the EU location"
          ],
          answer: 1,
          why: "A hash mask hides the real email but keeps the same output for the same input, so COUNT DISTINCT and joins still work. A FALSE row filter hides everything, and location doesn't hide anything."
        },
        {
          type: "bug",
          q: "Users were given dataViewer on `analytics` only, but they still get 'Access Denied' on this view. What's missing?",
          code: "-- View in dataset analytics:\nCREATE VIEW `my-project.analytics.sales_summary` AS\nSELECT city, SUM(revenue) AS revenue\nFROM `my-project.raw.store_sales`\nGROUP BY city;",
          options: [
            "Views can't use GROUP BY",
            "The view hasn't been authorized in the `raw` dataset, so users need direct access to raw tables",
            "The view must be a materialized view",
            "Users need dataOwner on analytics"
          ],
          answer: 1,
          why: "A normal view runs with the user's own permissions, so they'd need access to `raw`. Authorizing the view in the `raw` dataset's sharing settings lets it read raw data for them, without giving them the raw tables."
        },
        {
          type: "order",
          q: "Put the steps to share data with an authorized view in order.",
          items: [
            "Create a separate dataset for shared views",
            "Create the view that selects only the allowed rows/columns",
            "Grant users dataViewer on the shared-views dataset",
            "Authorize the view in the source dataset's sharing settings",
            "Test the view with a non-admin account"
          ],
          why: "Create the home for the view, build the view, give users access to its dataset, authorize the view on the source, then test as a normal user. (Granting and authorizing can be swapped, but both are needed before the test.)"
        }
      ],
      cards: [
        { f: "What is an authorized view?", b: "A view allowed to read a source dataset on behalf of its users, so they don't need access to the raw tables." },
        { f: "Row access policy syntax core?", b: "CREATE ROW ACCESS POLICY name ON table GRANT TO (...) FILTER USING (condition)" },
        { f: "User not covered by any row policy sees?", b: "Zero rows (no error)." },
        { f: "Feature that hides specific columns?", b: "Column-level security with policy tags." },
        { f: "Role to read real values of a policy-tagged column?", b: "Fine-Grained Reader." },
        { f: "Role that gets masked values instead?", b: "Masked Reader." },
        { f: "How to remove all row policies from a table?", b: "DROP ALL ROW ACCESS POLICIES ON table" }
      ],
      mission: {
        title: "Mission: Build a Safe Summary View",
        steps: [
          "In your `sql_practice` dataset (location US), create the view in the starter SQL. It shares revenue per country without any personal columns.",
          "Query the view and check that no emails, names or user_ids are exposed.",
          "Make a small table to play with: CREATE OR REPLACE TABLE sql_practice.users_small AS SELECT id, country, state FROM `bigquery-public-data.thelook_ecommerce.users` LIMIT 1000;",
          "Optional: try `CREATE ROW ACCESS POLICY brazil_only ON sql_practice.users_small GRANT TO (\"user:YOUR_EMAIL\") FILTER USING (country = 'Brasil');`, then `SELECT DISTINCT country FROM sql_practice.users_small`. Afterwards run `DROP ALL ROW ACCESS POLICIES ON sql_practice.users_small;`. If the sandbox blocks it, read along."
        ],
        sql: "CREATE OR REPLACE VIEW sql_practice.revenue_by_country AS\nSELECT u.country, ROUND(SUM(oi.sale_price), 2) AS revenue, COUNT(DISTINCT oi.order_id) AS orders\nFROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\nJOIN `bigquery-public-data.thelook_ecommerce.users` AS u ON u.id = oi.user_id\nWHERE oi.status = 'Complete'\nGROUP BY u.country;",
        hint: "Check the exact country spellings first with `SELECT DISTINCT country FROM sql_practice.users_small` and use one that exists in your filter. Replace YOUR_EMAIL with the email shown by SELECT SESSION_USER()."
      }
    },
    {
      id: "m14l04",
      title: "Time Travel, Fail-safe, Snapshots & Clones",
      minutes: 11,
      hook: "Someone ran a DELETE without a WHERE on the stock table at 4 pm. Panic? Not in BigQuery. Time travel lets you see and restore the table as it was at 3:59 pm. Every data engineer should know this before the bad day comes.",
      sections: [
        {
          h: "Time travel = CCTV for your tables",
          p: "BigQuery keeps the **history** of every table for a while, like CCTV footage of your shelves. You can query the table **as it looked at an earlier moment** with `FOR SYSTEM_TIME AS OF`.\nIt goes right after the table name in FROM.",
          code: "SELECT *\nFROM `my-project.retail.stock` FOR SYSTEM_TIME AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 HOUR);"
        },
        {
          h: "How far back? The time travel window",
          p: "By default you can go back **7 days**. The window is set per **dataset** and can be anything from **2 to 7 days** (48 to 168 hours, in steps of 24 hours).\nYou can't go back before the table was created, or further than the window.\nWhy shorten it? With the **physical** storage billing model, time-travel bytes are billed, so some teams shorten the window to save storage cost.",
          code: "ALTER SCHEMA `my-project.retail`\nSET OPTIONS (max_time_travel_hours = 48);"
        },
        {
          h: "Restoring: deleted rows and dropped tables",
          p: "**Rows deleted or changed by mistake** (table still exists): read the old version with time travel and write it to a new table, then check it and swap it in.\n**Whole table dropped**: `FOR SYSTEM_TIME AS OF` can't read a table that no longer exists. Instead, copy it back with the `bq` command-line tool using a time decorator `@<milliseconds>`. `@-3600000` means \"as it was one hour ago\".",
          code: "-- Rows: rebuild from 1 hour ago into a new table\nCREATE OR REPLACE TABLE `my-project.retail.stock_restored` AS\nSELECT *\nFROM `my-project.retail.stock` FOR SYSTEM_TIME AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 HOUR);\n\n-- Dropped table (run in Cloud Shell / terminal, not SQL):\n-- bq cp my-project:retail.stock@-3600000 my-project:retail.stock_restored"
        },
        {
          h: "Fail-safe: the last safety net",
          p: "After the time travel window ends, BigQuery keeps the data for **another 7 days** in **fail-safe**. You can't query it or restore it yourself. Only Google Cloud Customer Care can recover it, for emergencies. Think of it as the insurance company, not your own CCTV."
        },
        {
          h: "Snapshots and clones",
          p: "Time travel only lasts days. For longer, make a copy in time:\n• **Table snapshot** = a **read-only** photo of a table at a moment. Keep it as long as you like (set an expiration if you want). Storage is billed only for data that differs from the base table. Restore by cloning the snapshot into a new table.\n• **Table clone** = a **writable** copy that starts out sharing storage with the base table. You pay only for data you change or add. Great for a test/dev copy of a big table.",
          code: "-- Month-end stock photo, kept 90 days\nCREATE SNAPSHOT TABLE `my-project.retail.stock_snap_2024_03_31`\nCLONE `my-project.retail.stock`\nOPTIONS (expiration_timestamp = TIMESTAMP_ADD(CURRENT_TIMESTAMP(), INTERVAL 90 DAY));\n\n-- Writable copy for testing\nCREATE TABLE `my-project.dev.stock_test`\nCLONE `my-project.retail.stock`;"
        }
      ],
      example: {
        sql: "-- 10:00 table had 3 SKUs. At 10:30 someone deleted SKU-2.\n-- Now it's 11:00. Compare now vs 1 hour ago:\nSELECT 'now' AS version, COUNT(*) AS skus, SUM(qty) AS units\nFROM `my-project.retail.stock`\nUNION ALL\nSELECT '1h ago', COUNT(*), SUM(qty)\nFROM `my-project.retail.stock` FOR SYSTEM_TIME AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 HOUR);",
        explain: "1. The first SELECT reads the table as it is now: 2 SKUs left.\n2. The second reads the same table as it was at 10:00, before the delete: 3 SKUs.\n3. UNION ALL puts both counts side by side, a quick damage report.\n4. Next step would be: CREATE TABLE ... AS SELECT from the 1h-ago version, check it, then use it to fix the main table. (Numbers are sample values.)",
        result: { cols: ["version", "skus", "units"], rows: [["now", 2, 195], ["1h ago", 3, 225]] }
      },
      bigquery: "Time travel is automatic in BigQuery: no setup needed, default 7 days, configurable per dataset from 2 to 7 days with `max_time_travel_hours`. Fail-safe adds 7 more days that only Google support can recover. Snowflake has similar ideas (Time Travel, Fail-safe, zero-copy clones), but the syntax differs: BigQuery uses `FOR SYSTEM_TIME AS OF`. Snapshots (`CREATE SNAPSHOT TABLE ... CLONE ...`) are read-only; clones (`CREATE TABLE ... CLONE ...`) are writable; both are billed only for data that differs from the base. Restoring a dropped table uses a copy with a time decorator (`table@milliseconds`). In the free sandbox you can't run DELETE (DML), but you can still query with FOR SYSTEM_TIME AS OF.",
      mistakes: [
        "Trying `SELECT ... FOR SYSTEM_TIME AS OF` on a table that was dropped → not found. Fix: restore a dropped table with a copy using a time decorator (`bq cp dataset.table@-3600000 dataset.table_restored`).",
        "Asking for a time older than the window (or before the table existed) → error. Fix: act fast, and take snapshots for anything you may need later.",
        "Restoring straight over the live table without checking. Fix: restore into a new table first, compare counts, then swap.",
        "Relying on fail-safe as a backup plan. You can't access it yourself. Fix: snapshots for long-term recovery points.",
        "Confusing snapshot and clone: snapshots are read-only; clones are writable."
      ],
      remember: [
        "FOR SYSTEM_TIME AS OF ts = read the table as it was at ts.",
        "Time travel window: default 7 days, configurable 2–7 days per dataset.",
        "Fail-safe = 7 more days, only Google support can recover.",
        "Dropped table → copy back with table@milliseconds decorator.",
        "Snapshot = read-only photo; clone = writable copy; pay only for differences."
      ],
      quiz: [
        {
          type: "fill",
          q: "Read the stock table as it was 2 hours ago:",
          code: "SELECT *\nFROM `my-project.retail.stock` FOR ___ AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 2 HOUR);",
          answer: "SYSTEM_TIME",
          why: "The clause is `FOR SYSTEM_TIME AS OF timestamp`, placed after the table name. It reads the historical version within the time travel window."
        },
        {
          type: "mcq",
          q: "What is BigQuery's default time travel window?",
          options: ["24 hours", "2 days", "7 days", "30 days"],
          answer: 2,
          why: "The default is 7 days. You can set it per dataset to anything from 2 to 7 days (48 to 168 hours)."
        },
        {
          type: "tf",
          q: "You can query data in fail-safe with FOR SYSTEM_TIME AS OF if you add the right timestamp.",
          answer: false,
          why: "Fail-safe data can't be queried or restored by you. Only Google Cloud Customer Care can recover it, in emergencies. FOR SYSTEM_TIME AS OF only works inside the time travel window."
        },
        {
          type: "mcq",
          q: "You need a read-only copy of the sales table as of month-end, kept for a year for audit. Best choice?",
          options: ["Rely on time travel", "Table snapshot with an expiration", "Table clone", "A view on the table"],
          answer: 1,
          why: "A snapshot is a read-only point-in-time copy you can keep as long as you want. Time travel lasts at most 7 days, a clone is writable (not ideal for audit), and a view always shows current data."
        },
        {
          type: "bug",
          q: "The `stock` table was DROPPED 30 minutes ago. This query fails. Why?",
          code: "CREATE TABLE `my-project.retail.stock_back` AS\nSELECT *\nFROM `my-project.retail.stock` FOR SYSTEM_TIME AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 HOUR);",
          options: [
            "INTERVAL must be in days",
            "FOR SYSTEM_TIME AS OF can't read a table that no longer exists; restore it with a copy using a time decorator",
            "CREATE TABLE AS SELECT doesn't allow time travel",
            "The window is only 15 minutes"
          ],
          answer: 1,
          why: "Time travel queries need the table to exist. For a dropped table, copy it back with `bq cp my-project:retail.stock@-3600000 my-project:retail.stock_back` (time in milliseconds). CTAS with time travel works fine for tables that still exist."
        },
        {
          type: "predict",
          q: "Table created on Monday 09:00. On Monday 10:00 you run this. What happens?",
          code: "SELECT COUNT(*)\nFROM `my-project.retail.stock` FOR SYSTEM_TIME AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 DAY);",
          options: [
            "Returns 0",
            "Returns the current row count",
            "Error: the timestamp is before the table was created",
            "Returns NULL"
          ],
          answer: 2,
          why: "One day ago, the table didn't exist yet, so BigQuery returns an error. Time travel can't go before the creation time, even if it's inside the 7-day window."
        },
        {
          type: "order",
          q: "Someone deleted rows by mistake an hour ago. Put the safe recovery steps in order.",
          items: [
            "Find roughly when the bad change happened",
            "Query the table FOR SYSTEM_TIME AS OF a moment before that",
            "Write that old version into a new table",
            "Compare counts/totals between old and current versions",
            "Use the restored table to fix the live table"
          ],
          why: "Locate the time, read the old version, save it separately, verify, and only then fix the live table. Restoring directly over production without checking is risky."
        }
      ],
      cards: [
        { f: "Clause to query a table as it was in the past?", b: "FOR SYSTEM_TIME AS OF timestamp" },
        { f: "Default time travel window?", b: "7 days." },
        { f: "Allowed range for the time travel window?", b: "2 to 7 days (48–168 hours), per dataset." },
        { f: "How long is fail-safe, and who can recover from it?", b: "7 days; only Google Cloud Customer Care." },
        { f: "Snapshot vs clone?", b: "Snapshot = read-only; clone = writable. Both billed for differences only." },
        { f: "How to restore a dropped table?", b: "Copy it with a time decorator, e.g. bq cp dataset.table@-3600000 dataset.new_table" }
      ],
      mission: {
        title: "Mission: Your First Time Travel",
        steps: [
          "Run the starter query to create a small table in your `sql_practice` dataset.",
          "Wait at least 2 minutes. Then run: `SELECT COUNT(*) FROM sql_practice.orders_tt FOR SYSTEM_TIME AS OF TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 MINUTE);`",
          "Now try `INTERVAL 1 DAY` instead. Read the error: the table didn't exist then.",
          "Optional: `CREATE SNAPSHOT TABLE sql_practice.orders_tt_snap CLONE sql_practice.orders_tt;` and `CREATE TABLE sql_practice.orders_tt_dev CLONE sql_practice.orders_tt;`. If the sandbox blocks either, read along. Note: DML like DELETE is blocked in the free sandbox, so you can't practise a real 'oops DELETE' here; it works once billing is enabled."
        ],
        sql: "CREATE OR REPLACE TABLE sql_practice.orders_tt AS\nSELECT order_id, user_id, status, created_at\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE created_at >= TIMESTAMP '2023-01-01' AND created_at < TIMESTAMP '2023-01-08';",
        hint: "Time travel needs the timestamp to be after the table's creation. If 1 MINUTE errors, wait a bit longer and try again."
      }
    },
    {
      id: "m14l05",
      title: "INFORMATION_SCHEMA: Metadata, Costly Queries & Data Quality",
      minutes: 11,
      hook: "How many tables do we have? Which column is the partition key? Who ran the 3 TB query last week? Is our order data clean? You can answer all of these with plain SQL, using INFORMATION_SCHEMA. This is everyday work for analytics engineers.",
      sections: [
        {
          h: "Data about your data",
          p: "**Metadata** is the label on the box, not what's inside: table names, column types, row counts, who ran which query. BigQuery exposes it as read-only views called **INFORMATION_SCHEMA**. You query them with normal SELECT.\nTwo ways to point at them:\n• **Dataset-qualified**: `project.dataset.INFORMATION_SCHEMA.TABLES` → just that dataset.\n• **Region-qualified**: `region-us`.INFORMATION_SCHEMA.TABLES → all datasets in that location in your current project."
        },
        {
          h: "TABLES and COLUMNS",
          p: "• `TABLES`: one row per table/view: `table_name`, `table_type` (e.g. BASE TABLE, VIEW), `creation_time`, and `ddl` (the CREATE statement!).\n• `COLUMNS`: one row per column: `table_name`, `column_name`, `ordinal_position`, `data_type`, `is_nullable`, `is_partitioning_column`, `clustering_ordinal_position`.\nThis works on public datasets too, so it's a great way to explore a new dataset.",
          code: "SELECT table_name, column_name, data_type\nFROM `bigquery-public-data.thelook_ecommerce.INFORMATION_SCHEMA.COLUMNS`\nWHERE data_type = 'TIMESTAMP'\nORDER BY table_name, ordinal_position;"
        },
        {
          h: "PARTITIONS: how full is each day?",
          p: "For partitioned tables in your own datasets, `PARTITIONS` shows one row per partition: `table_name`, `partition_id` (e.g. '20240315'), `total_rows`, `total_logical_bytes`, `last_modified_time`. Use it to spot a day that loaded 0 rows or 10× the usual rows.",
          code: "SELECT partition_id, total_rows, last_modified_time\nFROM `my-project.retail.INFORMATION_SCHEMA.PARTITIONS`\nWHERE table_name = 'daily_sales'\nORDER BY partition_id DESC\nLIMIT 14;"
        },
        {
          h: "JOBS: find the most expensive queries",
          p: "`JOBS` must be **region-qualified**: `region-us`.INFORMATION_SCHEMA.JOBS. Each row is a job in your project: `creation_time`, `user_email`, `job_type`, `statement_type`, `state`, `total_bytes_processed`, `total_bytes_billed`, `total_slot_ms`, `cache_hit`, `query`.\nThe view is partitioned by `creation_time`, so **always filter on it** to keep the query cheap. Viewing other people's jobs needs extra permission; in your own sandbox project you can see your own.",
          code: "SELECT user_email,\n       ROUND(total_bytes_billed / POW(1024, 3), 2) AS gib_billed,\n       LEFT(query, 80) AS query_start\nFROM `region-us`.INFORMATION_SCHEMA.JOBS\nWHERE creation_time >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)\n  AND job_type = 'QUERY'\nORDER BY total_bytes_billed DESC\nLIMIT 10;"
        },
        {
          h: "Data quality checks in SQL",
          p: "A data engineer's morning check, written as SQL. Each check should return 0 when data is healthy:\n• **Uniqueness**: `COUNT(*) - COUNT(DISTINCT id)` → duplicates.\n• **Completeness**: `COUNTIF(user_id IS NULL)` → missing values.\n• **Validity**: `COUNTIF(sale_price <= 0)` → impossible values.\n• **Consistency**: `COUNTIF(delivered_at < shipped_at)` → events in the wrong order.\n• **Referential integrity**: order_items whose order_id is not in orders (LEFT JOIN ... WHERE o.order_id IS NULL).\nTools like dbt tests and Dataform assertions are basically these queries, run automatically."
        }
      ],
      example: {
        sql: "SELECT table_name, table_type\nFROM `bigquery-public-data.thelook_ecommerce.INFORMATION_SCHEMA.TABLES`\nORDER BY table_name;",
        explain: "1. Dataset-qualified INFORMATION_SCHEMA: only the `thelook_ecommerce` dataset.\n2. `TABLES` has one row per table or view.\n3. All of them are normal tables (BASE TABLE). Notice `events`: a table not listed in this course's dataset notes, and you just discovered it with metadata.\n4. Next step: query `COLUMNS` for any table to see its schema.",
        result: {
          cols: ["table_name", "table_type"],
          rows: [
            ["distribution_centers", "BASE TABLE"],
            ["events", "BASE TABLE"],
            ["inventory_items", "BASE TABLE"],
            ["order_items", "BASE TABLE"],
            ["orders", "BASE TABLE"],
            ["products", "BASE TABLE"],
            ["users", "BASE TABLE"]
          ]
        }
      },
      bigquery: "INFORMATION_SCHEMA views are read-only and queried with normal SQL. Some are dataset-qualified (TABLES, COLUMNS, PARTITIONS), and some need a region qualifier such as `region-us` (JOBS, SCHEMATA; TABLES can be either). Queries on INFORMATION_SCHEMA are billed like other queries, with a minimum of 10 MB processed under on-demand pricing. JOBS is partitioned by creation_time, so filter on it. `total_bytes_billed` (not processed) is what on-demand pricing charges, and it's 0 for cache hits. Other databases have INFORMATION_SCHEMA too, but BigQuery's region-qualified JOBS view is special to BigQuery.",
      mistakes: [
        "Writing `SELECT * FROM INFORMATION_SCHEMA.JOBS` without a region → error. Fix: `region-us`.INFORMATION_SCHEMA.JOBS (use your data's location).",
        "Querying JOBS with no creation_time filter. It scans more history than needed. Fix: `WHERE creation_time >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)`.",
        "Ranking cost by `total_bytes_processed`. On-demand charges use `total_bytes_billed`, which includes minimums and is 0 for cache hits. Fix: sort by total_bytes_billed.",
        "Using `COUNT(column)` to find NULLs. It skips NULLs, so you won't see them. Fix: `COUNTIF(column IS NULL)`.",
        "Checking for orphans with an INNER JOIN. Unmatched rows disappear. Fix: LEFT JOIN and `WHERE right_table.key IS NULL`."
      ],
      remember: [
        "INFORMATION_SCHEMA = metadata views you query with SQL.",
        "Dataset-qualified: project.dataset.INFORMATION_SCHEMA.TABLES / COLUMNS / PARTITIONS.",
        "JOBS needs a region: `region-us`.INFORMATION_SCHEMA.JOBS; filter creation_time.",
        "Most expensive queries: ORDER BY total_bytes_billed DESC.",
        "Quality checks = queries that should return 0: duplicates, NULLs, invalid values, orphans."
      ],
      quiz: [
        {
          type: "mcq",
          q: "Which view lists every column and its data type for a dataset?",
          options: ["INFORMATION_SCHEMA.TABLES", "INFORMATION_SCHEMA.COLUMNS", "INFORMATION_SCHEMA.JOBS", "INFORMATION_SCHEMA.PARTITIONS"],
          answer: 1,
          why: "COLUMNS has one row per column with column_name, data_type, is_nullable and more. TABLES lists tables, JOBS lists query/load jobs, PARTITIONS lists partitions."
        },
        {
          type: "bug",
          q: "This query fails. What is wrong?",
          code: "SELECT user_email, total_bytes_billed\nFROM INFORMATION_SCHEMA.JOBS\nWHERE creation_time >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 DAY);",
          options: [
            "JOBS has no user_email column",
            "JOBS must be region-qualified, e.g. `region-us`.INFORMATION_SCHEMA.JOBS",
            "You can't filter on creation_time",
            "INFORMATION_SCHEMA must be lowercase"
          ],
          answer: 1,
          why: "Jobs live in a location, so the JOBS view needs a region qualifier like `region-us`. user_email and creation_time are real columns, and filtering on creation_time is recommended."
        },
        {
          type: "fill",
          q: "Sort jobs by what on-demand pricing actually charges:",
          code: "SELECT job_id, user_email\nFROM `region-us`.INFORMATION_SCHEMA.JOBS\nWHERE creation_time >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)\nORDER BY ___ DESC\nLIMIT 10;",
          answer: "total_bytes_billed",
          why: "On-demand cost is based on bytes billed, which includes minimums and is 0 for cached results. total_bytes_processed can differ from what you are charged."
        },
        {
          type: "predict",
          q: "What does this data quality check return?",
          code: "SELECT COUNT(*) - COUNT(DISTINCT order_id) AS duplicate_rows,\n       COUNTIF(user_id IS NULL) AS missing_users\nFROM orders;",
          table: { name: "orders", cols: ["order_id", "user_id"], rows: [[1, 10], [2, 11], [2, 11], [3, null]] },
          options: ["0, 0", "1, 1", "2, 1", "1, 0"],
          answer: 1,
          why: "4 rows and 3 distinct order_ids → 4 − 3 = 1 duplicate row. One row has user_id NULL → COUNTIF gives 1. A plain COUNT(user_id) would have hidden that NULL."
        },
        {
          type: "tf",
          q: "You can query INFORMATION_SCHEMA.TABLES of a public dataset like `bigquery-public-data.thelook_ecommerce` from your sandbox.",
          answer: true,
          why: "Dataset-qualified metadata views of public datasets are readable, like the data itself. It's a cheap way to explore a new dataset's tables and columns."
        },
        {
          type: "mcq",
          q: "Which query finds order_items whose order_id does NOT exist in orders?",
          options: [
            "SELECT oi.id FROM order_items oi JOIN orders o ON o.order_id = oi.order_id",
            "SELECT oi.id FROM order_items oi LEFT JOIN orders o ON o.order_id = oi.order_id WHERE o.order_id IS NULL",
            "SELECT oi.id FROM order_items oi WHERE oi.order_id IS NULL",
            "SELECT COUNT(DISTINCT order_id) FROM order_items"
          ],
          answer: 1,
          why: "LEFT JOIN keeps every order item; where no order matches, o.order_id is NULL. That's the classic orphan check. An INNER JOIN would drop exactly the rows you're looking for."
        },
        {
          type: "order",
          q: "Put this 'most expensive queries' SQL in the correct clause order.",
          items: [
            "SELECT user_email, total_bytes_billed, LEFT(query, 80)",
            "FROM `region-us`.INFORMATION_SCHEMA.JOBS",
            "WHERE creation_time >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)",
            "ORDER BY total_bytes_billed DESC",
            "LIMIT 10"
          ],
          why: "Standard clause order: SELECT, FROM, WHERE, ORDER BY, LIMIT. The WHERE on creation_time also keeps the metadata query cheap."
        }
      ],
      cards: [
        { f: "What is INFORMATION_SCHEMA?", b: "Read-only views of metadata (tables, columns, jobs...) queried with SQL." },
        { f: "Full name to list tables of one dataset?", b: "`project.dataset.INFORMATION_SCHEMA.TABLES`" },
        { f: "How must the JOBS view be qualified?", b: "By region, e.g. `region-us`.INFORMATION_SCHEMA.JOBS" },
        { f: "Column to sort by for most expensive on-demand queries?", b: "total_bytes_billed" },
        { f: "Which column should you always filter on in JOBS?", b: "creation_time (the view is partitioned by it)." },
        { f: "SQL check for duplicate keys?", b: "COUNT(*) - COUNT(DISTINCT key) should be 0." },
        { f: "Which COLUMNS field tells you the partition column?", b: "is_partitioning_column" }
      ],
      mission: {
        title: "Mission: Be Your Own Data Auditor",
        steps: [
          "Run the starter query: list thelook's tables and how many columns each has.",
          "Check your own query history: run the JOBS query from this lesson (`region-us`, last 7 days). Which of your queries billed the most bytes?",
          "Write a data quality report on `bigquery-public-data.thelook_ecommerce.order_items` with: duplicate ids, `COUNTIF(sale_price <= 0)`, `COUNTIF(delivered_at < shipped_at)`, and `COUNTIF(user_id IS NULL)`.",
          "Bonus: count order_items whose order_id is missing from orders using a LEFT JOIN."
        ],
        sql: "SELECT t.table_name, COUNT(c.column_name) AS num_columns\nFROM `bigquery-public-data.thelook_ecommerce.INFORMATION_SCHEMA.TABLES` AS t\nJOIN `bigquery-public-data.thelook_ecommerce.INFORMATION_SCHEMA.COLUMNS` AS c\n  ON c.table_name = t.table_name\nGROUP BY t.table_name\nORDER BY num_columns DESC;",
        hint: "Each quality check should ideally return 0. If it doesn't, that's not a failure of your SQL; you found a real data issue to investigate!"
      }
    }
  ]
});
