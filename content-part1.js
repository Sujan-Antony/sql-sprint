window.CURRICULUM = window.CURRICULUM || [];

// ───────────────────────────── m01 Foundations ─────────────────────────────
window.CURRICULUM.push({
  id: "m01", order: 1, title: "Foundations", emoji: "🧱", color: "#FF5E5B",
  tagline: "Learn the shop floor before you stock the shelves — tables, SELECT and how BigQuery thinks.",
  lessons: [
    {
      id: "m01l01",
      title: "Databases, Tables, SQL & BigQuery Studio",
      minutes: 9,
      hook: "Every retail report you have ever seen — stock levels, daily sales, returns — started as a SQL query on a table. Knowing how BigQuery stores and charges for data is the first thing interviewers check for data/analytics engineer roles.",
      sections: [
        { h: "Database and table — the warehouse analogy", p: "Think of a **database** as a big warehouse. Inside are **tables** — like Excel sheets with fixed columns. Each **row** is one record (one order, one product). Each **column** is one fact about it (price, status, created_at).\nUnlike Excel, every column has one **data type** (number, text, date…), and tables can hold billions of rows." },
        { h: "What is SQL?", p: "**SQL** (Structured Query Language) is how you *ask* a database questions. You describe **what** you want (\"orders that were returned last week\"), and the database works out **how** to get it.\nBigQuery speaks a dialect called **GoogleSQL**. Most SQL you know works, with a few BigQuery twists you will learn in this course." },
        { h: "BigQuery's address system: project.dataset.table", p: "In BigQuery every table has a 3-part address:\n• **project** — the billing/permission container (like the company)\n• **dataset** — a folder of tables (like a store)\n• **table** — the data itself (like a shelf)\nBecause public project names contain hyphens, wrap the full name in **backticks**.", code: "SELECT name, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nLIMIT 5;" },
        { h: "Columnar, serverless, pay per bytes scanned", p: "**Columnar**: BigQuery stores each column separately. If you ask for 2 columns, it reads only those 2 columns — not the whole row.\n**Serverless**: no servers to set up; Google runs the machines.\n**Pay per bytes scanned** (on-demand pricing): you are charged by how much data your query *reads*, not by how many rows it returns. So picking fewer columns = cheaper query." },
        { h: "A tour of BigQuery Studio", p: "• **Explorer** (left): browse projects → datasets → tables. Click a table to see its **Schema**, **Details** and **Preview**.\n• **Query editor**: where you type SQL.\n• **Query validator** (top-right of the editor): a green tick plus \"This query will process X MB when run\" — check it *before* you click Run.\n• **Results** pane: your output rows, plus Job information and Execution details.\n• **Job history** (bottom): every query you ran, so you can reopen old work." }
      ],
      example: {
        sql: "SELECT\n  'SKU-1001' AS sku,\n  25 AS units_in_stock,\n  CURRENT_DATE() AS checked_on;",
        explain: "This query reads no table at all, so it processes 0 bytes — a free way to test syntax.\nLine 2: a text value we name sku.\nLine 3: a number we name units_in_stock.\nLine 4: CURRENT_DATE() returns today's date (UTC by default). Your date will differ from the sample below.",
        result: { cols: ["sku", "units_in_stock", "checked_on"], rows: [["SKU-1001", 25, "2025-01-15"]] }
      },
      bigquery: "BigQuery is a columnar data warehouse built for analytics (big reads), not for fast single-row updates like an app database. On-demand queries are billed by bytes read from the columns you reference; the first 1 TiB per month is free. The validator estimate is shown before you run. Re-running the exact same query can return **cached results** at no cost. Table **Preview** in the console is free because it does not run a query.",
      mistakes: [
        "Thinking you pay per row returned — you pay for bytes scanned in the columns you touch. Fix: select only the columns you need.",
        "Forgetting backticks around `bigquery-public-data.thelook_ecommerce.orders` — the hyphens break the name. Fix: wrap the full path in backticks.",
        "Clicking Run without reading the validator — fix: always check \"This query will process X\" first, especially on big tables."
      ],
      remember: [
        "Address = `project.dataset.table` — company → store → shelf.",
        "BigQuery reads columns, not rows: fewer columns = cheaper.",
        "Check the validator's byte estimate before every Run.",
        "Serverless: you write SQL, Google runs the machines."
      ],
      quiz: [
        { type: "mcq", q: "In `bigquery-public-data.thelook_ecommerce.orders`, what is `thelook_ecommerce`?", options: ["The project", "The table", "The dataset", "A column"], answer: 2, why: "The pattern is project.dataset.table. `bigquery-public-data` is the project, `thelook_ecommerce` is the dataset (folder), and `orders` is the table." },
        { type: "tf", q: "On BigQuery on-demand pricing, a query that returns only 10 rows is always cheap.", answer: false, why: "You pay for bytes **scanned**, not rows returned. A query can read terabytes and still return 10 rows (for example, a SUM over a huge table)." },
        { type: "mcq", q: "Why does selecting 2 columns cost less than SELECT * in BigQuery?", options: ["BigQuery compresses the output", "BigQuery stores data by column and reads only the columns you reference", "SELECT * is blocked in BigQuery", "Fewer columns means fewer rows"], answer: 1, why: "BigQuery is columnar: each column is stored separately, so only referenced columns are read and billed. Row count is not changed by choosing columns." },
        { type: "fill", q: "Complete the 3-part address of the products table.", code: "SELECT name FROM `bigquery-public-data.thelook_ecommerce.___`;", answer: "products", why: "The table name comes last: project.dataset.**table**." },
        { type: "mcq", q: "Where in BigQuery Studio do you see how many bytes a query will process before running it?", options: ["Job history", "The Explorer panel", "The Preview tab", "The query validator in the editor"], answer: 3, why: "The query validator shows \"This query will process X\" as you type. Job history shows queries you already ran; Preview shows sample rows of a table." },
        { type: "tf", q: "'Serverless' means BigQuery has no servers at all.", answer: false, why: "Serverless means **you** don't manage servers — Google runs and scales them for you. There are still machines; you just never see them." },
        { type: "bug", q: "What is wrong with this query?", code: "SELECT name\nFROM bigquery-public-data.thelook_ecommerce.products;", options: ["SELECT must come after FROM", "The table name needs backticks because of the hyphens", "`name` is a reserved word", "You must add LIMIT"], answer: 1, why: "`bigquery-public-data` contains hyphens, which SQL would read as minus signs. Wrap the whole path in backticks: `bigquery-public-data.thelook_ecommerce.products`." }
      ],
      cards: [
        { f: "BigQuery table address format?", b: "project.dataset.table" },
        { f: "What does on-demand BigQuery bill you for?", b: "Bytes scanned (read) by the query." },
        { f: "What does 'columnar storage' mean?", b: "Each column is stored separately; queries read only the columns they use." },
        { f: "Where do you see the bytes estimate before running?", b: "The query validator in the editor." },
        { f: "Is the table Preview tab billed as a query?", b: "No — Preview is free." },
        { f: "What dialect of SQL does BigQuery use?", b: "GoogleSQL." }
      ],
      mission: {
        title: "Mission: Walk the warehouse",
        steps: [
          "Open the BigQuery Sandbox (console.cloud.google.com/bigquery) — no credit card needed.",
          "In Explorer, search for `thelook_ecommerce` in `bigquery-public-data` and click the `products` table. Look at the Schema and Preview tabs (free).",
          "Paste the starter query. Before running, read the validator: how many bytes will it process?",
          "Run it, then open Job history and find your query there."
        ],
        sql: "SELECT name, brand, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nLIMIT 10;",
        hint: "If you get 'Syntax error: Unexpected \"-\"', you forgot the backticks around the full table name."
      }
    },
    {
      id: "m01l02",
      title: "SELECT & FROM",
      minutes: 8,
      hook: "SELECT and FROM are in literally every query you will write. Getting them right — and choosing only the columns you need — is the cheapest performance trick in BigQuery.",
      sections: [
        { h: "The two words you always need", p: "**FROM** says *which shelf* (table). **SELECT** says *which facts* (columns) you want to see.\nYou write SELECT first, but think FROM first: \"Go to the products shelf, bring me the name and price.\"", code: "SELECT name, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`;" },
        { h: "SELECT * — the 'bring me everything' button", p: "`SELECT *` returns every column. Fine on a tiny table, but in BigQuery it scans (and bills) **every column**. Use it rarely.\nBigQuery has handy extras: `SELECT * EXCEPT (col)` drops columns, `SELECT * REPLACE (expr AS col)` swaps one column's value.", code: "SELECT * EXCEPT (sku, distribution_center_id)\nFROM `bigquery-public-data.thelook_ecommerce.products`;" },
        { h: "Expressions: do maths in SELECT", p: "A column in SELECT can be a calculation, like an Excel formula. It runs on every row.\nHere we compute the profit margin per product.", code: "SELECT\n  name,\n  retail_price,\n  cost,\n  retail_price - cost AS margin\nFROM `bigquery-public-data.thelook_ecommerce.products`;" },
        { h: "Backticks and fully qualified names", p: "**Backticks** (`` ` ``) wrap identifiers (names of projects, datasets, tables, columns). You need them when a name has hyphens or other special characters, or clashes with a keyword.\nA **fully qualified** name includes the project: `` `project.dataset.table` ``. Inside your own project you can write just `dataset.table`, but fully qualified is always safe.\nText values use **quotes** ('Jeans'), not backticks." },
        { h: "Commas and semicolons", p: "Separate columns with commas. The last column has **no** comma before FROM. The semicolon at the end is optional for a single query but required between statements in a script." }
      ],
      example: {
        sql: "WITH shelf AS (\n  SELECT * FROM UNNEST([\n    STRUCT('SKU-1' AS sku, 'Jeans' AS name, 40.0 AS retail_price, 18.0 AS cost),\n    ('SKU-2', 'T-Shirt', 15.0, 5.0),\n    ('SKU-3', 'Hoodie', 55.0, 30.0)\n  ])\n)\nSELECT\n  name,\n  retail_price,\n  retail_price - cost AS margin\nFROM shelf;",
        explain: "Lines 1–7 just build a tiny pretend shelf table so you can run this for free — don't worry about WITH/UNNEST yet; we cover them later.\nSELECT picks three things: name, retail_price, and a calculated column margin = retail_price - cost.\nFROM shelf tells BigQuery which table to read. Every row gets its own margin.",
        result: { cols: ["name", "retail_price", "margin"], rows: [["Jeans", 40.0, 22.0], ["T-Shirt", 15.0, 10.0], ["Hoodie", 55.0, 25.0]] }
      },
      bigquery: "`SELECT * EXCEPT (...)` and `SELECT * REPLACE (...)` are GoogleSQL features many other databases lack. Identifiers are quoted with backticks (not double quotes like PostgreSQL); in GoogleSQL, double quotes make a **string**, not a column name. Column names are case-insensitive. Because storage is columnar, SELECT * is the most expensive way to read a table.",
      mistakes: [
        "Writing SELECT * on a big table just to look at it — fix: use the free Preview tab, or select only needed columns.",
        "A trailing comma before FROM (`SELECT name, price, FROM ...`) — BigQuery tolerates it in the SELECT list, but many other databases throw an error. Fix: remove the last comma to keep your SQL clean and portable.",
        "Using double quotes for a column name (\"retail_price\") — in GoogleSQL that is a text value, so every row shows the word retail_price. Fix: use backticks or no quotes."
      ],
      remember: [
        "FROM = which shelf, SELECT = which facts.",
        "SELECT * scans every column — and bills you for it.",
        "SELECT * EXCEPT (col) is a BigQuery shortcut to drop columns.",
        "Backticks for names, quotes for text values."
      ],
      quiz: [
        { type: "mcq", q: "Which clause tells BigQuery which table to read?", options: ["SELECT", "FROM", "LIMIT", "WHERE"], answer: 1, why: "FROM names the table. SELECT picks columns; WHERE filters rows; LIMIT caps output rows." },
        { type: "tf", q: "In BigQuery, `SELECT * EXCEPT (cost)` returns all columns except cost.", answer: true, why: "EXCEPT inside SELECT * removes the listed columns from the output. It also means those columns are not scanned." },
        { type: "predict", q: "What does this return for the Jeans row?", code: "SELECT name, retail_price - cost AS margin\nFROM shelf;", table: { name: "shelf", cols: ["name", "retail_price", "cost"], rows: [["Jeans", 40, 18], ["Cap", 12, 4]] }, options: ["Jeans, 58", "Jeans, 40", "Jeans, -22", "Jeans, 22"], answer: 3, why: "margin = 40 - 18 = 22. The expression is computed per row; 58 would be adding instead of subtracting." },
        { type: "fill", q: "Return every column except sku.", code: "SELECT * ___ (sku)\nFROM `bigquery-public-data.thelook_ecommerce.products`;", answer: "EXCEPT", why: "`SELECT * EXCEPT (col)` drops columns from the star. It is BigQuery-specific." },
        { type: "bug", q: "What is wrong?", code: "SELECT \"name\", retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`;", options: ["Nothing, it works as expected", "\"name\" is a string literal, so every row shows the text name", "retail_price needs backticks", "FROM must come first"], answer: 1, why: "In GoogleSQL, double quotes create a STRING value, not a column reference. Use `name` or `` `name` ``. The query runs but gives the wrong output — a sneaky bug." },
        { type: "mcq", q: "Which query is likely cheapest on a wide table?", options: ["SELECT * FROM t", "SELECT * FROM t LIMIT 10", "SELECT order_id FROM t", "SELECT *, order_id FROM t"], answer: 2, why: "Cost depends on columns read. Only `SELECT order_id` reads one column. LIMIT does not reduce bytes scanned on normal tables." },
        { type: "order", q: "Put these parts of the query in the correct written order.", items: ["SELECT", "name, retail_price", "FROM", "`bigquery-public-data.thelook_ecommerce.products`"], why: "You write SELECT, then the column list, then FROM, then the table." }
      ],
      cards: [
        { f: "What does FROM do?", b: "Names the table to read." },
        { f: "BigQuery syntax to drop columns from SELECT *?", b: "SELECT * EXCEPT (col1, col2)" },
        { f: "In GoogleSQL, what are \"double quotes\" for?", b: "String literals (text values), not column names." },
        { f: "What quotes wrap table/column names in BigQuery?", b: "Backticks `like_this`." },
        { f: "Why avoid SELECT * in BigQuery?", b: "It scans and bills every column." },
        { f: "What is a fully qualified table name?", b: "One including the project: `project.dataset.table`." }
      ],
      mission: {
        title: "Mission: Price tag check",
        steps: [
          "Paste the starter query and note the validator's byte estimate.",
          "Change it to `SELECT *` and compare the estimate (don't run it, just look).",
          "Switch back, then add a column `retail_price - cost AS margin` and run.",
          "Try `SELECT * EXCEPT (sku, distribution_center_id)` and see how the estimate changes."
        ],
        sql: "SELECT name, category, retail_price, cost\nFROM `bigquery-public-data.thelook_ecommerce.products`\nLIMIT 20;",
        hint: "The estimate grows as you add columns — that's columnar billing in action."
      }
    },
    {
      id: "m01l03",
      title: "Aliases, Comments, LIMIT & Preview",
      minutes: 8,
      hook: "Clean column names and comments make your queries readable for your team. And knowing that LIMIT does not save money in BigQuery can save your company real money — a classic interview question.",
      sections: [
        { h: "Aliases with AS — name tags", p: "An **alias** is a nickname. `retail_price - cost AS margin` names a calculated column. You can also alias tables: `FROM products AS p`, then write `p.name`.\n`AS` is optional (`retail_price price` works) but writing AS is clearer.", code: "SELECT\n  p.name AS product_name,\n  p.retail_price AS price\nFROM `bigquery-public-data.thelook_ecommerce.products` AS p;" },
        { h: "Comments — notes for humans", p: "Comments are ignored by BigQuery. Use them to explain *why*.\n• `-- one line`\n• `# one line` (BigQuery also allows #)\n• `/* many\n   lines */`", code: "-- Daily stock check for the Jeans category\nSELECT name /* product title */, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`;" },
        { h: "LIMIT — show only N rows", p: "`LIMIT 10` returns at most 10 rows. Great for a quick look.\nBut here's the BigQuery twist: on normal tables, **LIMIT does not reduce bytes scanned**. BigQuery still reads the full columns, then trims the output. It's like photocopying the whole register and then showing only the first page.", code: "SELECT name\nFROM `bigquery-public-data.thelook_ecommerce.products`\nLIMIT 10;  -- same bytes as without LIMIT" },
        { h: "So how do I look at data cheaply?", p: "• Use the table's **Preview** tab — free, no query runs.\n• SELECT only the columns you need.\n• Filter on partitioned columns (you'll learn partitions later).\n• Check the validator estimate before you run." },
        { h: "Without ORDER BY, LIMIT is random-ish", p: "LIMIT 10 without ORDER BY gives *some* 10 rows, not 'the first 10'. Tables have no guaranteed order. If you want the top 10 most expensive, add `ORDER BY retail_price DESC` before LIMIT." }
      ],
      example: {
        sql: "-- Top 3 most expensive items on our pretend shelf\nWITH shelf AS (\n  SELECT * FROM UNNEST([\n    STRUCT('Jeans' AS name, 40.0 AS retail_price),\n    ('T-Shirt', 15.0),\n    ('Coat', 120.0),\n    ('Hoodie', 55.0)\n  ])\n)\nSELECT\n  s.name AS product,\n  s.retail_price AS price  # alias for a cleaner header\nFROM shelf AS s\nORDER BY price DESC\nLIMIT 3;",
        explain: "The first line is a comment — BigQuery ignores it.\nThe WITH part builds a small pretend table (covered later).\n`shelf AS s` gives the table a short alias, so we write s.name.\n`AS product` and `AS price` rename the output columns.\nORDER BY price DESC sorts most expensive first (ORDER BY can use the alias), and LIMIT 3 keeps the top 3.",
        result: { cols: ["product", "price"], rows: [["Coat", 120.0], ["Hoodie", 55.0], ["Jeans", 40.0]] }
      },
      bigquery: "BigQuery supports `--`, `#` and `/* */` comments. On standard (non-clustered) tables LIMIT does not reduce bytes billed; the Preview tab is free. ORDER BY can use SELECT aliases, but WHERE cannot (WHERE runs before SELECT — see the next lesson). Aliases containing spaces or special characters need backticks: `` AS `unit price` ``.",
      mistakes: [
        "Adding LIMIT 10 to 'save money' on a huge table — the bytes billed stay the same. Fix: select fewer columns or use Preview.",
        "Assuming LIMIT without ORDER BY returns the 'first' rows — tables have no fixed order. Fix: add ORDER BY.",
        "Using an alias in WHERE (`WHERE margin > 10`) — error, because WHERE runs before SELECT. Fix: repeat the expression in WHERE."
      ],
      remember: [
        "AS gives columns and tables nicknames.",
        "Comments: --, # or /* */.",
        "LIMIT trims output, not cost (on normal tables).",
        "Preview tab = free peek at a table.",
        "No ORDER BY = no guaranteed order."
      ],
      quiz: [
        { type: "tf", q: "Adding LIMIT 100 to a SELECT on a normal BigQuery table reduces the bytes billed.", answer: false, why: "BigQuery reads the full referenced columns first and only trims the output. Bytes billed are the same. Choose fewer columns to save money." },
        { type: "mcq", q: "Which of these is NOT a valid comment in BigQuery?", options: ["-- note", "# note", "/* note */", "// note"], answer: 3, why: "BigQuery supports --, # and /* */. // is a comment in JavaScript, not GoogleSQL." },
        { type: "fill", q: "Rename the column to `price`.", code: "SELECT retail_price ___ price\nFROM `bigquery-public-data.thelook_ecommerce.products`;", answer: "AS", why: "AS creates an alias. (It is technically optional, but writing it is clearer.)" },
        { type: "mcq", q: "What is the cheapest way to peek at sample rows of a table in the console?", options: ["SELECT * ... LIMIT 10", "The Preview tab", "SELECT * ... LIMIT 1", "Job history"], answer: 1, why: "Preview reads no query bytes. SELECT * with any LIMIT still scans all columns." },
        { type: "predict", q: "What happens when you run this?", code: "SELECT retail_price - cost AS margin\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE margin > 10;", options: ["Returns products with margin above 10", "Error: unrecognized name margin", "Returns all products", "Returns zero rows"], answer: 1, why: "WHERE is evaluated before SELECT, so the alias margin doesn't exist yet. Write `WHERE retail_price - cost > 10` instead." },
        { type: "bug", q: "Sujan wants the 5 cheapest products. What is wrong?", code: "SELECT name, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nLIMIT 5;", options: ["LIMIT must be before FROM", "Missing ORDER BY retail_price, so the 5 rows are arbitrary", "retail_price needs an alias", "LIMIT only works with SELECT *"], answer: 1, why: "Without ORDER BY there is no guaranteed order — you get any 5 rows. Add `ORDER BY retail_price` (ascending) before LIMIT." }
      ],
      cards: [
        { f: "Does LIMIT reduce bytes billed on a normal BigQuery table?", b: "No — it only trims output rows." },
        { f: "Three comment styles in BigQuery?", b: "-- line, # line, /* block */" },
        { f: "Free way to see sample rows?", b: "The table's Preview tab." },
        { f: "Can WHERE use a SELECT alias?", b: "No — WHERE runs before SELECT." },
        { f: "Can ORDER BY use a SELECT alias?", b: "Yes." },
        { f: "LIMIT without ORDER BY returns…?", b: "Arbitrary rows — no guaranteed order." }
      ],
      mission: {
        title: "Mission: The LIMIT myth-buster",
        steps: [
          "Paste the starter query and write down the validator estimate.",
          "Delete the LIMIT line. Does the estimate change? (It shouldn't.)",
          "Now remove the `email` column. Watch the estimate drop.",
          "Add an alias `AS signup_time` to created_at and a comment explaining what you learned."
        ],
        sql: "SELECT first_name, email, country, created_at\nFROM `bigquery-public-data.thelook_ecommerce.users`\nLIMIT 10;",
        hint: "Columns change the estimate; LIMIT doesn't. That's the whole lesson in one experiment."
      }
    },
    {
      id: "m01l04",
      title: "How a Query Runs: The Logical Order",
      minutes: 9,
      hook: "Why can't WHERE see your alias? Why does HAVING exist? One mental map — the logical order of clauses — answers most 'why is this an error?' moments, and it's a favourite interview question.",
      sections: [
        { h: "Written order vs. thinking order", p: "You **write** SELECT first, but BigQuery **thinks** in a different order. Imagine packing an order in a warehouse: first go to the right aisle (FROM), pick only good items (WHERE), group them into boxes (GROUP BY), throw away small boxes (HAVING), label them (SELECT)… and so on." },
        { h: "The map of the course", p: "Logical order:\n1. **FROM** — which table(s)\n2. **WHERE** — filter rows\n3. **GROUP BY** — make groups\n4. **HAVING** — filter groups\n5. **SELECT** — pick/compute columns (window functions are computed here)\n6. **QUALIFY** — filter on window function results\n7. **ORDER BY** — sort\n8. **LIMIT** — cut the output\nEach later module zooms into one of these steps.", code: "SELECT status, COUNT(*) AS num_orders      -- 5\nFROM `bigquery-public-data.thelook_ecommerce.orders`  -- 1\nWHERE gender = 'F'                        -- 2\nGROUP BY status                           -- 3\nHAVING COUNT(*) > 100                     -- 4\nORDER BY num_orders DESC                  -- 7\nLIMIT 3;                                  -- 8" },
        { h: "Why it matters #1: aliases", p: "SELECT runs at step 5. So WHERE (step 2) can't see an alias made in SELECT. But ORDER BY (step 7) can.\nIn BigQuery, GROUP BY can also refer to a SELECT alias or position as a convenience — but WHERE never can." },
        { h: "Why it matters #2: WHERE vs HAVING", p: "WHERE filters **rows before** grouping — it can't use COUNT() or SUM().\nHAVING filters **groups after** grouping — it can.\nRule of thumb: filter as early as possible (WHERE) — it's clearer and less work." },
        { h: "Why it matters #3: QUALIFY", p: "Window functions (like ROW_NUMBER) are computed with SELECT, so WHERE can't filter them. **QUALIFY** is BigQuery's clean way to filter on them, e.g. 'latest order per user'. You'll master this in the window functions module — for now, just know where it sits." }
      ],
      example: {
        sql: "SELECT\n  status,\n  COUNT(*) AS num_orders\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE num_of_item >= 2\nGROUP BY status\nHAVING COUNT(*) > 1000\nORDER BY num_orders DESC;",
        explain: "Read it in logical order:\n1. FROM: take the orders table.\n2. WHERE: keep orders with 2 or more items.\n3. GROUP BY: put remaining orders into one bucket per status.\n4. HAVING: keep only statuses with more than 1000 such orders.\n5. SELECT: show status and the count, named num_orders.\n7. ORDER BY: biggest count first (alias allowed here).\nThe actual numbers depend on the current data, so run it to see them."
      },
      bigquery: "QUALIFY is supported in GoogleSQL (not in every database — e.g. MySQL and PostgreSQL lack it). BigQuery lets GROUP BY and ORDER BY reference SELECT aliases and column positions (GROUP BY 1). Logical order is about meaning, not physical execution: the optimizer may reorder work internally, but results behave as if this order were followed.",
      mistakes: [
        "Using COUNT(*) in WHERE (`WHERE COUNT(*) > 5`) — error, aggregates aren't known yet. Fix: use HAVING.",
        "Using a SELECT alias in WHERE — error. Fix: repeat the expression, or wrap the query in a subquery/CTE.",
        "Filtering in HAVING something that could go in WHERE (`HAVING status = 'Complete'`) — works only if grouped, and is less clear. Fix: filter plain columns in WHERE."
      ],
      remember: [
        "FROM → WHERE → GROUP BY → HAVING → SELECT → QUALIFY → ORDER BY → LIMIT.",
        "WHERE filters rows; HAVING filters groups.",
        "WHERE can't see SELECT aliases; ORDER BY can.",
        "QUALIFY filters window-function results."
      ],
      quiz: [
        { type: "order", q: "Put these clauses in their LOGICAL (execution) order.", items: ["FROM", "WHERE", "GROUP BY", "HAVING", "SELECT", "ORDER BY", "LIMIT"], why: "BigQuery logically finds the table, filters rows, groups, filters groups, builds the output columns, sorts, then cuts. QUALIFY (not shown) sits between SELECT and ORDER BY." },
        { type: "mcq", q: "Which clause filters GROUPS after aggregation?", options: ["WHERE", "QUALIFY", "LIMIT", "HAVING"], answer: 3, why: "HAVING runs after GROUP BY and can use aggregates like COUNT(*). WHERE runs before grouping; QUALIFY filters window function results." },
        { type: "tf", q: "ORDER BY can refer to an alias defined in SELECT.", answer: true, why: "ORDER BY runs after SELECT, so the alias already exists. WHERE runs before SELECT, so it cannot." },
        { type: "bug", q: "What is wrong?", code: "SELECT status, COUNT(*) AS n\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE COUNT(*) > 100\nGROUP BY status;", options: ["GROUP BY must come before WHERE", "status must be aliased", "Aggregate COUNT(*) can't be used in WHERE — use HAVING", "COUNT(*) needs a column name"], answer: 2, why: "WHERE filters single rows before groups exist, so aggregates aren't allowed there. Move it: `HAVING COUNT(*) > 100` after GROUP BY." },
        { type: "fill", q: "Which BigQuery clause filters on window function results?", code: "SELECT user_id, order_id,\n  ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) AS rn\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE status = 'Complete'\n___ rn = 1;", answer: "QUALIFY", why: "QUALIFY runs after window functions are computed, so it can filter on rn. WHERE runs too early to see it." },
        { type: "mcq", q: "In logical order, which happens right after FROM?", options: ["SELECT", "WHERE", "GROUP BY", "ORDER BY"], answer: 1, why: "After choosing the table (FROM), rows are filtered (WHERE) before anything is grouped or selected." },
        { type: "predict", q: "What happens?", code: "SELECT num_of_item * 2 AS double_items\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nORDER BY double_items DESC\nLIMIT 1;", options: ["Error: alias not allowed in ORDER BY", "Returns one row with the largest double_items", "Returns all rows sorted", "Error: LIMIT needs WHERE"], answer: 1, why: "ORDER BY is evaluated after SELECT, so the alias works. LIMIT 1 keeps only the top row." }
      ],
      cards: [
        { f: "Logical order of a query (8 clauses)?", b: "FROM, WHERE, GROUP BY, HAVING, SELECT, QUALIFY, ORDER BY, LIMIT" },
        { f: "WHERE vs HAVING?", b: "WHERE filters rows before grouping; HAVING filters groups after." },
        { f: "Why can't WHERE use a SELECT alias?", b: "WHERE runs before SELECT." },
        { f: "What does QUALIFY filter?", b: "Results of window functions." },
        { f: "Can you use COUNT(*) in WHERE?", b: "No — use HAVING." },
        { f: "Which clause runs last logically?", b: "LIMIT." }
      ],
      mission: {
        title: "Mission: Read a query backwards",
        steps: [
          "Run the starter query.",
          "Next to each line, write a comment with its logical step number (FROM = 1 … LIMIT = 8).",
          "Try moving the condition `COUNT(*) > 500` into WHERE and read the error message.",
          "Move it back to HAVING and try ORDER BY using the alias `n`."
        ],
        sql: "SELECT status, COUNT(*) AS n\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE gender = 'M'\nGROUP BY status\nHAVING COUNT(*) > 500\nORDER BY n DESC\nLIMIT 5;",
        hint: "Error messages are your friends: BigQuery tells you exactly which clause can't use aggregates."
      }
    }
  ]
});

// ───────────────────────────── m02 Filtering & Sorting ─────────────────────────────
window.CURRICULUM.push({
  id: "m02", order: 2, title: "Filtering & Sorting", emoji: "🔍", color: "#00B4D8",
  tagline: "Find exactly the rows you need — and put them in the right order.",
  lessons: [
    {
      id: "m02l01",
      title: "WHERE, AND/OR/NOT & Parentheses",
      minutes: 9,
      hook: "\"Show me cancelled orders from women with 3+ items\" — every business question has filters. One missing bracket around OR can silently double your numbers in a report, so let's get it right.",
      sections: [
        { h: "WHERE — the bouncer at the door", p: "WHERE checks each row. If the condition is **TRUE**, the row comes in. If FALSE (or unknown/NULL), it stays out.", code: "SELECT order_id, status\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE status = 'Cancelled';" },
        { h: "Comparison operators", p: "`=` equal, `!=` or `<>` not equal, `<`, `<=`, `>`, `>=`.\nText values go in quotes: `'Cancelled'`. Text comparison is **case-sensitive**: `'cancelled'` won't match `'Cancelled'`.\nNumbers have no quotes: `num_of_item >= 3`." },
        { h: "AND, OR, NOT", p: "• **AND**: both must be true (stricter → fewer rows).\n• **OR**: at least one true (looser → more rows).\n• **NOT**: flips true/false.\nAnalogy: 'Jeans AND size 32' is a tiny pile; 'Jeans OR size 32' is a big pile.", code: "SELECT order_id, status, num_of_item\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE status = 'Complete'\n  AND num_of_item >= 3\n  AND NOT gender = 'M';" },
        { h: "Parentheses — the bracket trap", p: "**AND is evaluated before OR** (like × before + in maths). So:\n`status = 'Cancelled' OR status = 'Returned' AND gender = 'F'`\nmeans Cancelled (any gender) OR (Returned AND F). Usually not what you meant!\nAlways add brackets when mixing AND with OR.", code: "WHERE (status = 'Cancelled' OR status = 'Returned')\n  AND gender = 'F'" },
        { h: "Filtering timestamps", p: "created_at is a TIMESTAMP. Compare it with a TIMESTAMP literal. Use `>=` start and `<` next day to catch the whole period.", code: "WHERE created_at >= TIMESTAMP '2023-01-01'\n  AND created_at <  TIMESTAMP '2023-02-01'" }
      ],
      example: {
        sql: "WITH orders AS (\n  SELECT * FROM UNNEST([\n    STRUCT(1 AS order_id, 'Cancelled' AS status, 'F' AS gender),\n    (2, 'Returned', 'M'),\n    (3, 'Returned', 'F'),\n    (4, 'Complete', 'F'),\n    (5, 'Cancelled', 'M')\n  ])\n)\nSELECT order_id, status, gender\nFROM orders\nWHERE (status = 'Cancelled' OR status = 'Returned')\n  AND gender = 'F'\nORDER BY order_id;",
        explain: "The WITH part builds a 5-row pretend orders table.\nThe brackets make BigQuery first ask: is it Cancelled or Returned? (orders 1, 2, 3, 5).\nThen AND gender = 'F' keeps only women's orders: 1 and 3.\nWithout brackets, order 5 (Cancelled, M) would sneak in, because AND binds tighter than OR.",
        result: { cols: ["order_id", "status", "gender"], rows: [[1, "Cancelled", "F"], [3, "Returned", "F"]] }
      },
      bigquery: "GoogleSQL supports both `!=` and `<>`. String comparisons are case-sensitive (use LOWER()/UPPER() for case-insensitive matching). Double quotes also make strings in GoogleSQL, but single quotes are the common habit. WHERE does not by itself reduce bytes scanned on a normal table — the columns are still read; it only reduces bytes when filtering on a **partitioned** (or clustered) column (later module).",
      mistakes: [
        "Mixing AND/OR without brackets — results silently include extra rows. Fix: wrap the OR part in parentheses.",
        "Wrong case in text: `WHERE status = 'complete'` returns nothing. Fix: match the exact case ('Complete') or use LOWER(status) = 'complete'.",
        "Expecting WHERE to cut the bill on a normal table — the filter columns are still scanned. Fix: select fewer columns; use partition filters where available."
      ],
      remember: [
        "WHERE keeps rows where the condition is TRUE.",
        "AND before OR — use brackets when mixing.",
        "Text matching is case-sensitive.",
        "Dates/times: >= start AND < next period."
      ],
      quiz: [
        { type: "mcq", q: "Which operator means 'not equal' in GoogleSQL?", options: ["=!", "<>", "NOT=", "=/="], answer: 1, why: "GoogleSQL accepts both `<>` and `!=`. The other options are not valid operators." },
        { type: "tf", q: "In GoogleSQL, AND is evaluated before OR when there are no parentheses.", answer: true, why: "AND has higher precedence, like multiplication before addition. That's why brackets matter when mixing them." },
        { type: "predict", q: "How many rows does this return?", code: "SELECT order_id FROM t\nWHERE status = 'Cancelled' OR status = 'Returned' AND gender = 'F';", table: { name: "t", cols: ["order_id", "status", "gender"], rows: [[1, "Cancelled", "F"], [2, "Returned", "M"], [3, "Returned", "F"], [4, "Cancelled", "M"]] }, options: ["1", "2", "3", "4"], answer: 2, why: "Without brackets it means Cancelled OR (Returned AND F): rows 1, 4 (Cancelled) and 3 (Returned F) → 3 rows. With brackets around the OR it would be 2." },
        { type: "bug", q: "Sujan gets zero rows. Why?", code: "SELECT order_id\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE status = 'shipped';", options: ["status needs backticks", "Text comparison is case-sensitive; the value is 'Shipped'", "You can't filter on status", "WHERE must come before FROM"], answer: 1, why: "The data stores 'Shipped' with a capital S. GoogleSQL string equality is case-sensitive. Use 'Shipped' or LOWER(status) = 'shipped'." },
        { type: "fill", q: "Keep orders that are Complete AND have at least 2 items.", code: "WHERE status = 'Complete' ___ num_of_item >= 2", answer: "AND", why: "Both conditions must be true, so use AND. OR would keep rows matching either one." },
        { type: "mcq", q: "Which filter catches ALL of January 2023 for a TIMESTAMP column?", options: ["created_at BETWEEN TIMESTAMP '2023-01-01' AND TIMESTAMP '2023-01-31'", "created_at = '2023-01'", "created_at >= TIMESTAMP '2023-01-01' AND created_at < TIMESTAMP '2023-02-01'", "created_at LIKE '2023-01%'"], answer: 2, why: "TIMESTAMP '2023-01-31' means midnight at the start of Jan 31, so BETWEEN misses almost all of that day. '>= start AND < next month' is exact." },
        { type: "tf", q: "On a normal (non-partitioned) table, adding a WHERE filter reduces the bytes billed.", answer: false, why: "BigQuery still reads the full columns you reference, then filters. Only partition (and clustering) filters can cut bytes scanned." }
      ],
      cards: [
        { f: "Which is evaluated first: AND or OR?", b: "AND." },
        { f: "Two 'not equal' operators in GoogleSQL?", b: "!= and <>" },
        { f: "Is 'complete' = 'Complete' TRUE in BigQuery?", b: "No — string comparison is case-sensitive." },
        { f: "Safe pattern to filter a month on a TIMESTAMP?", b: ">= first day AND < first day of next month" },
        { f: "Which rows does WHERE keep?", b: "Only rows where the condition is TRUE (not FALSE, not NULL)." }
      ],
      mission: {
        title: "Mission: Find the problem orders",
        steps: [
          "Run the starter query to find cancelled or returned orders from women.",
          "Remove the brackets and run again. Compare the row counts in the results footer.",
          "Add a filter to keep only orders with 2 or more items.",
          "Bonus: limit it to orders created in 2023 using >= and <."
        ],
        sql: "SELECT order_id, status, gender, num_of_item, created_at\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE (status = 'Cancelled' OR status = 'Returned')\n  AND gender = 'F';",
        hint: "For the bonus: `AND created_at >= TIMESTAMP '2023-01-01' AND created_at < TIMESTAMP '2024-01-01'`."
      }
    },
    {
      id: "m02l02",
      title: "IN, BETWEEN, LIKE & Pattern Matching",
      minutes: 9,
      hook: "Finding all 'Jeans' SKUs, products in a price band, or stores in a list of states is daily analyst work. These shortcuts make filters shorter and easier to read.",
      sections: [
        { h: "IN — a shopping list", p: "`status IN ('Cancelled', 'Returned')` is a short way to write `status = 'Cancelled' OR status = 'Returned'`.\n`NOT IN` excludes the list (careful with NULLs — next lesson).", code: "SELECT order_id, status\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE status IN ('Cancelled', 'Returned');" },
        { h: "BETWEEN — a range, both ends included", p: "`retail_price BETWEEN 20 AND 50` means `retail_price >= 20 AND retail_price <= 50`. **Both ends are included.**\nPut the smaller value first: `BETWEEN 50 AND 20` returns nothing.", code: "SELECT name, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE retail_price BETWEEN 20 AND 50;" },
        { h: "LIKE — search with wildcards", p: "• `%` = any number of characters (even zero)\n• `_` = exactly one character\nExamples:\n`name LIKE 'Levi%'` → starts with Levi\n`name LIKE '%Jeans%'` → contains Jeans\n`sku LIKE 'A_1'` → A, any one char, 1\nLIKE is **case-sensitive** in BigQuery.", code: "SELECT name\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE LOWER(name) LIKE '%jeans%';" },
        { h: "STARTS_WITH and REGEXP_CONTAINS (teaser)", p: "`STARTS_WITH(name, 'Levi')` returns TRUE if name begins with 'Levi' — clearer than LIKE 'Levi%'.\n`REGEXP_CONTAINS(name, r'(?i)hoodie|sweater')` uses a **regular expression** (a powerful pattern language). `r'...'` is a raw string; `(?i)` makes it case-insensitive; `|` means OR. We'll go deeper later.", code: "SELECT name\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE REGEXP_CONTAINS(name, r'(?i)hoodie|sweater');" }
      ],
      example: {
        sql: "WITH products AS (\n  SELECT * FROM UNNEST([\n    STRUCT('Levi 501 Jeans' AS name, 'Jeans' AS category, 69.0 AS retail_price),\n    ('Basic Tee', 'Tops & Tees', 12.0),\n    ('Slim jeans', 'Jeans', 45.0),\n    ('Wool Coat', 'Outerwear & Coats', 150.0)\n  ])\n)\nSELECT name, retail_price\nFROM products\nWHERE category IN ('Jeans', 'Outerwear & Coats')\n  AND retail_price BETWEEN 40 AND 100\n  AND name LIKE '%Jeans%';",
        explain: "IN keeps Jeans and Outerwear & Coats (3 rows).\nBETWEEN 40 AND 100 drops the 150 coat (2 rows left).\nLIKE '%Jeans%' is case-sensitive, so 'Slim jeans' (lowercase j) is dropped! Only the Levi row survives. Use LOWER(name) LIKE '%jeans%' to keep both.",
        result: { cols: ["name", "retail_price"], rows: [["Levi 501 Jeans", 69.0]] }
      },
      bigquery: "BigQuery has no ILIKE; for case-insensitive matching use LOWER()/UPPER() with LIKE, or REGEXP_CONTAINS with (?i). REGEXP_CONTAINS uses the RE2 regex library; write patterns as raw strings r'...' so backslashes aren't double-escaped. STARTS_WITH and ENDS_WITH are built-in GoogleSQL functions. IN also accepts a subquery or `IN UNNEST(array)`.",
      mistakes: [
        "Forgetting LIKE is case-sensitive — '%jeans%' misses 'Jeans'. Fix: LOWER(name) LIKE '%jeans%'.",
        "Writing LIKE without wildcards (`name LIKE 'Jeans'`) — it acts like =. Fix: add % where you need 'anything'.",
        "Putting BETWEEN bounds backwards (BETWEEN 100 AND 10) — returns no rows. Fix: low value first."
      ],
      remember: [
        "IN = a neat list of ORs.",
        "BETWEEN includes both ends; low value first.",
        "% = any characters, _ = exactly one.",
        "LIKE is case-sensitive — use LOWER() to ignore case.",
        "REGEXP_CONTAINS for powerful patterns, with r'...' strings."
      ],
      quiz: [
        { type: "mcq", q: "Which pattern finds names that END with 'Shirt'?", options: ["'Shirt%'", "'%Shirt%'", "'_Shirt'", "'%Shirt'"], answer: 3, why: "% before means 'anything before'; nothing after means it must end there. 'Shirt%' = starts with; '%Shirt%' = contains; '_Shirt' = exactly one char then Shirt." },
        { type: "tf", q: "`retail_price BETWEEN 20 AND 50` includes products priced exactly 50.", answer: true, why: "BETWEEN is inclusive on both ends: it's the same as >= 20 AND <= 50." },
        { type: "predict", q: "Which names match `name LIKE 'T_e%'`?", code: "SELECT name FROM t WHERE name LIKE 'T_e%';", table: { name: "t", cols: ["name"], rows: [["Tee"], ["Tree"], ["The Coat"], ["tie"]] }, options: ["Tee, The Coat", "Tee, Tree, The Coat", "Only Tee", "Tee, The Coat, tie"], answer: 1, why: "Pattern = capital 'T', then exactly one character (_), then 'e', then anything (%). Tee (T-e-e) ✓, Tree (T-r-e…) ✓, The Coat (T-h-e…) ✓. 'tie' fails because LIKE is case-sensitive and it starts with a lowercase t." },
        { type: "fill", q: "Rewrite `status = 'Cancelled' OR status = 'Returned'` with a list.", code: "WHERE status ___ ('Cancelled', 'Returned')", answer: "IN", why: "IN checks if the value equals any item in the list — shorter and clearer than chained ORs." },
        { type: "bug", q: "Why does this miss 'Slim jeans'?", code: "SELECT name\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE name LIKE '%Jeans%';", options: ["% only works at the end", "LIKE is case-sensitive, so 'jeans' ≠ 'Jeans'", "LIKE needs REGEXP", "name needs backticks"], answer: 1, why: "LIKE in BigQuery is case-sensitive. Use `LOWER(name) LIKE '%jeans%'` or `REGEXP_CONTAINS(name, r'(?i)jeans')`." },
        { type: "mcq", q: "Which function returns TRUE if name begins with 'Levi'?", options: ["STARTS_WITH(name, 'Levi')", "BEGINS(name, 'Levi')", "name START 'Levi'", "PREFIX(name, 'Levi')"], answer: 0, why: "STARTS_WITH(value, prefix) is the GoogleSQL function. The others don't exist." }
      ],
      cards: [
        { f: "LIKE wildcard for 'any number of characters'?", b: "%" },
        { f: "LIKE wildcard for 'exactly one character'?", b: "_" },
        { f: "Is BETWEEN inclusive?", b: "Yes, both ends." },
        { f: "Is LIKE case-sensitive in BigQuery?", b: "Yes (no ILIKE) — use LOWER()." },
        { f: "Flag for case-insensitive regex in REGEXP_CONTAINS?", b: "(?i) at the start of the pattern." },
        { f: "What does r'...' mean?", b: "A raw string — backslashes are kept as-is (handy for regex)." }
      ],
      mission: {
        title: "Mission: Denim detective",
        steps: [
          "Run the starter query to find products whose name contains 'jeans' in any case.",
          "Add `AND retail_price BETWEEN 30 AND 80`.",
          "Add `AND department IN ('Men')` and see how many rows remain.",
          "Rewrite the name filter using REGEXP_CONTAINS(name, r'(?i)jeans') and check you get the same rows."
        ],
        sql: "SELECT name, brand, department, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE LOWER(name) LIKE '%jeans%';",
        hint: "The row count is shown at the bottom of the Results pane — use it to compare versions."
      }
    },
    {
      id: "m02l03",
      title: "NULL: The Empty Shelf",
      minutes: 10,
      hook: "NULLs cause more wrong reports than any other SQL feature — missing returns, unknown delivery dates, blank stock counts. Interviewers love the 'why does = NULL return nothing?' question.",
      sections: [
        { h: "What NULL means", p: "**NULL = unknown / missing.** It is not 0 and not an empty string ''.\nAnalogy: a shelf label with no count written on it. You don't know if it's 0 or 50.\nIn thelook, `returned_at` is NULL when an order was never returned." },
        { h: "IS NULL and IS NOT NULL", p: "To test for NULL you must use **IS NULL** or **IS NOT NULL**.", code: "SELECT order_id, status\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE returned_at IS NOT NULL;  -- orders that were returned" },
        { h: "Three-valued logic: TRUE, FALSE, UNKNOWN", p: "Any comparison with NULL gives **NULL (unknown)**, not TRUE or FALSE.\n`5 = NULL` → NULL. `NULL = NULL` → NULL (two unknowns aren't known to be equal!).\nWHERE keeps only TRUE rows, so NULL rows are dropped.\nAND/OR rules: `FALSE AND NULL` = FALSE, `TRUE AND NULL` = NULL, `TRUE OR NULL` = TRUE, `FALSE OR NULL` = NULL, `NOT NULL` = NULL." },
        { h: "Why `= NULL` fails silently", p: "`WHERE returned_at = NULL` is never TRUE, so it returns **zero rows** — no error, just an empty result. Always write `IS NULL`.", code: "-- WRONG: always 0 rows\nWHERE returned_at = NULL\n-- RIGHT\nWHERE returned_at IS NULL" },
        { h: "Hidden NULL traps", p: "• `status != 'Complete'` does **not** return rows where status is NULL.\n• `NOT IN (...)` returns nothing if the list contains a NULL.\n• To treat NULLs as comparable values, GoogleSQL has `IS DISTINCT FROM` / `IS NOT DISTINCT FROM`." }
      ],
      example: {
        sql: "WITH stock AS (\n  SELECT * FROM UNNEST([\n    STRUCT('SKU-1' AS sku, 12 AS on_hand),\n    ('SKU-2', NULL),\n    ('SKU-3', 0)\n  ])\n)\nSELECT\n  sku,\n  on_hand,\n  on_hand = 0      AS is_zero,\n  on_hand IS NULL  AS is_unknown\nFROM stock;",
        explain: "SKU-2 has no count recorded (NULL).\n`on_hand = 0` gives NULL for SKU-2, not FALSE — comparing with unknown is unknown.\n`on_hand IS NULL` always returns TRUE or FALSE, never NULL.\nSKU-3 has a real 0 — that is a known value, different from NULL.",
        result: { cols: ["sku", "on_hand", "is_zero", "is_unknown"], rows: [["SKU-1", 12, false, false], ["SKU-2", null, null, true], ["SKU-3", 0, true, false]] }
      },
      bigquery: "GoogleSQL follows standard three-valued logic. It supports `IS [NOT] DISTINCT FROM` for NULL-safe comparison. Aggregate functions like SUM and AVG ignore NULLs, while COUNT(*) counts all rows (covered later). A NULL in an IN list never matches; NOT IN with a NULL in the list returns no rows. Note `IS TRUE`/`IS FALSE` are also available and never return NULL.",
      mistakes: [
        "Writing `= NULL` or `!= NULL` — always unknown, so 0 rows. Fix: IS NULL / IS NOT NULL.",
        "Assuming `status != 'Complete'` includes NULL statuses — it doesn't. Fix: `status != 'Complete' OR status IS NULL` (or IS DISTINCT FROM).",
        "Using NOT IN with a subquery/list that can contain NULL — returns nothing. Fix: filter NULLs out of the list, or use NOT EXISTS."
      ],
      remember: [
        "NULL = unknown, not 0 and not ''.",
        "Test with IS NULL / IS NOT NULL, never = NULL.",
        "Anything compared with NULL is NULL; WHERE drops it.",
        "NOT IN + a NULL in the list = no rows."
      ],
      quiz: [
        { type: "tf", q: "In GoogleSQL, `NULL = NULL` evaluates to TRUE.", answer: false, why: "It evaluates to NULL (unknown). Two unknown values are not known to be equal. Use IS NULL, or IS NOT DISTINCT FROM for NULL-safe equality." },
        { type: "predict", q: "How many rows are returned?", code: "SELECT sku FROM stock WHERE on_hand != 0;", table: { name: "stock", cols: ["sku", "on_hand"], rows: [["A", 5], ["B", 0], ["C", null], ["D", 3]] }, options: ["4", "3", "1", "2"], answer: 3, why: "A and D are TRUE. B is FALSE. C gives NULL != 0 → NULL, which WHERE drops. So 2 rows." },
        { type: "bug", q: "Sujan wants orders that were never returned but gets 0 rows. What's wrong?", code: "SELECT order_id\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE returned_at = NULL;", options: ["Should be `returned_at IS NULL`", "returned_at must be cast to STRING", "Use '' instead of NULL", "NULL must be in quotes"], answer: 0, why: "`= NULL` is always unknown, so no row passes. IS NULL is the correct test. 'NULL' in quotes would be the text NULL, and '' is an empty string, not NULL." },
        { type: "mcq", q: "What is `FALSE AND NULL`?", options: ["NULL", "TRUE", "FALSE", "Error"], answer: 2, why: "With AND, one FALSE makes the whole thing FALSE no matter what the unknown is. `TRUE AND NULL` would be NULL." },
        { type: "fill", q: "Keep only orders that HAVE a delivery time.", code: "WHERE delivered_at IS ___ NULL", answer: "NOT", why: "IS NOT NULL keeps rows with a real value." },
        { type: "mcq", q: "`WHERE x NOT IN (1, 2, NULL)` returns…", options: ["Rows where x is not 1 or 2", "No rows", "Only rows where x is NULL", "An error"], answer: 1, why: "x NOT IN (1,2,NULL) means x!=1 AND x!=2 AND x!=NULL. The last part is always NULL, so the whole condition is never TRUE → no rows." },
        { type: "tf", q: "`TRUE OR NULL` evaluates to TRUE.", answer: true, why: "With OR, one TRUE is enough — the unknown part can't change the result." }
      ],
      cards: [
        { f: "What does NULL mean?", b: "Unknown or missing — not 0, not ''." },
        { f: "Correct way to test for NULL?", b: "IS NULL / IS NOT NULL" },
        { f: "Result of 5 = NULL?", b: "NULL (unknown)." },
        { f: "FALSE AND NULL = ?", b: "FALSE" },
        { f: "NULL-safe equality in GoogleSQL?", b: "IS NOT DISTINCT FROM" },
        { f: "NOT IN with a NULL in the list returns?", b: "No rows." }
      ],
      mission: {
        title: "Mission: Track the returns",
        steps: [
          "Run the starter query: how many order_items have been returned (returned_at IS NOT NULL)?",
          "Change it to `returned_at = NULL` and see the 0-row result with no error.",
          "Find items that were shipped but not yet delivered: shipped_at IS NOT NULL AND delivered_at IS NULL.",
          "Bonus: try `WHERE status != 'Complete'` and think about whether any NULL statuses could be hiding."
        ],
        sql: "SELECT id, order_id, status, shipped_at, delivered_at, returned_at\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nWHERE returned_at IS NOT NULL;",
        hint: "Look at the row count in the results footer each time you change the filter."
      }
    },
    {
      id: "m02l04",
      title: "ORDER BY & DISTINCT",
      minutes: 8,
      hook: "Top-selling products, latest orders, the list of unique categories — sorting and de-duplicating are how you turn raw rows into something a manager can read.",
      sections: [
        { h: "ORDER BY — sort the rows", p: "`ORDER BY retail_price` sorts low → high (**ASC**, the default). Add **DESC** for high → low.\nWithout ORDER BY, row order is **not guaranteed** — even if it looks sorted today.", code: "SELECT name, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nORDER BY retail_price DESC\nLIMIT 10;" },
        { h: "Multiple columns", p: "Sort by the first column, then break ties with the next. Each column gets its own ASC/DESC.\nLike sorting a stock sheet by category A→Z, and within each category by price high→low.", code: "ORDER BY category ASC, retail_price DESC" },
        { h: "Where do NULLs go?", p: "In BigQuery, NULLs come **first** with ASC and **last** with DESC by default. Override with **NULLS FIRST** / **NULLS LAST**.", code: "SELECT order_id, delivered_at\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nORDER BY delivered_at ASC NULLS LAST;" },
        { h: "DISTINCT — remove duplicate rows", p: "`SELECT DISTINCT status` returns each status once. DISTINCT works on the **whole selected row**: `SELECT DISTINCT category, brand` gives each unique (category, brand) pair, not unique categories.\nNULLs count as one value for DISTINCT — you get one NULL row." },
        { h: "Sort by alias or position", p: "You can ORDER BY an alias (`ORDER BY margin DESC`) or a column position (`ORDER BY 2 DESC`). Positions are quick for exploring but fragile if you edit the SELECT list later." }
      ],
      example: {
        sql: "WITH products AS (\n  SELECT * FROM UNNEST([\n    STRUCT('Jeans' AS category, 'Levi' AS brand, 69.0 AS retail_price),\n    ('Jeans', 'Levi', 59.0),\n    ('Jeans', 'Wrangler', 49.0),\n    ('Tops', 'Gap', 15.0),\n    ('Tops', CAST(NULL AS STRING), 9.0)\n  ])\n)\nSELECT DISTINCT category, brand\nFROM products\nORDER BY category, brand NULLS LAST;",
        explain: "DISTINCT collapses the two (Jeans, Levi) rows into one — it checks the whole row, not one column.\nORDER BY category sorts A→Z; within each category, brand is sorted A→Z.\nNULLS LAST pushes the unknown brand after 'Gap' (by default ASC would put it first).",
        result: { cols: ["category", "brand"], rows: [["Jeans", "Levi"], ["Jeans", "Wrangler"], ["Tops", "Gap"], ["Tops", null]] }
      },
      bigquery: "Default NULL ordering in GoogleSQL: NULLS FIRST for ASC, NULLS LAST for DESC; NULLS FIRST/LAST can override. ORDER BY on a huge result without LIMIT can be slow or fail with 'Resources exceeded' — sort only what you need, ideally with a LIMIT. DISTINCT doesn't work directly on ARRAY or JSON columns. SELECT DISTINCT is a quick way to explore a column's values, e.g. all order statuses.",
      mistakes: [
        "Expecting DISTINCT to apply to only the first column — it applies to the whole row. Fix: select only the column(s) you want unique.",
        "Relying on the 'natural' order of a table — there isn't one. Fix: always ORDER BY when order matters.",
        "Forgetting DESC when you want 'top' items — you get the cheapest instead. Fix: ORDER BY x DESC."
      ],
      remember: [
        "ORDER BY default is ASC; add DESC for biggest first.",
        "Multiple sort keys: first wins, next breaks ties.",
        "BigQuery: NULLs first in ASC, last in DESC — override with NULLS FIRST/LAST.",
        "DISTINCT de-duplicates the whole selected row."
      ],
      quiz: [
        { type: "mcq", q: "In BigQuery, with `ORDER BY delivered_at ASC`, where do NULLs appear by default?", options: ["Last", "First", "They are removed", "Randomly"], answer: 1, why: "GoogleSQL puts NULLs first for ASC and last for DESC. Use NULLS LAST to push them to the bottom." },
        { type: "predict", q: "How many rows does this return?", code: "SELECT DISTINCT category, brand FROM p;", table: { name: "p", cols: ["category", "brand"], rows: [["Jeans", "Levi"], ["Jeans", "Levi"], ["Jeans", "Gap"], ["Tops", "Gap"]] }, options: ["2", "4", "1", "3"], answer: 3, why: "Unique pairs are (Jeans, Levi), (Jeans, Gap), (Tops, Gap) = 3. DISTINCT looks at the whole row, not just category (which would give 2)." },
        { type: "fill", q: "Sort the most expensive products first.", code: "SELECT name, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nORDER BY retail_price ___;", answer: "DESC", why: "DESC = descending, high to low. The default ASC would show cheapest first." },
        { type: "tf", q: "Without ORDER BY, BigQuery returns rows in the order they were inserted.", answer: false, why: "There is no guaranteed order without ORDER BY. BigQuery processes data in parallel, so order can change between runs." },
        { type: "order", q: "Put the clauses in WRITTEN order for a query listing unique statuses sorted A→Z.", items: ["SELECT DISTINCT status", "FROM `bigquery-public-data.thelook_ecommerce.orders`", "ORDER BY status", "LIMIT 10"], why: "SELECT (with DISTINCT right after it), then FROM, then ORDER BY, then LIMIT." },
        { type: "bug", q: "Sujan wants the 5 newest orders but gets very old ones. What's wrong?", code: "SELECT order_id, created_at\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nORDER BY created_at\nLIMIT 5;", options: ["LIMIT must come before ORDER BY", "created_at can't be sorted", "Needs DISTINCT", "Missing DESC — ASC gives the oldest first"], answer: 3, why: "ORDER BY defaults to ASC (oldest first). Use `ORDER BY created_at DESC` for the newest." }
      ],
      cards: [
        { f: "Default ORDER BY direction?", b: "ASC (ascending)." },
        { f: "BigQuery default NULL position with ASC?", b: "NULLS FIRST." },
        { f: "BigQuery default NULL position with DESC?", b: "NULLS LAST." },
        { f: "What does DISTINCT de-duplicate on?", b: "The entire selected row (all selected columns together)." },
        { f: "How do you put NULLs at the bottom of an ASC sort?", b: "ORDER BY col ASC NULLS LAST" },
        { f: "Is row order guaranteed without ORDER BY?", b: "No." }
      ],
      mission: {
        title: "Mission: Brand league table",
        steps: [
          "Run the starter query to list unique category/brand pairs.",
          "Change the sort to category A→Z and brand Z→A.",
          "Write a new query: the 10 most expensive products (name, brand, retail_price).",
          "Bonus: list distinct order statuses from the orders table."
        ],
        sql: "SELECT DISTINCT category, brand\nFROM `bigquery-public-data.thelook_ecommerce.products`\nORDER BY category, brand NULLS LAST\nLIMIT 50;",
        hint: "Each ORDER BY column gets its own direction: `ORDER BY category ASC, brand DESC`."
      }
    }
  ]
});

// ───────────────────────────── m03 Data Types & Functions ─────────────────────────────
window.CURRICULUM.push({
  id: "m03", order: 3, title: "Data Types & Functions", emoji: "🧰", color: "#8E44AD",
  tagline: "Know your data's shape, then clean, calculate and label it like a pro.",
  lessons: [
    {
      id: "m03l01",
      title: "GoogleSQL Data Types, CAST & SAFE_CAST",
      minutes: 11,
      hook: "Wrong data types cause broken joins, rounding errors in money and failed pipelines. Picking NUMERIC vs FLOAT64, or TIMESTAMP vs DATETIME, is a real data engineering decision interviewers ask about.",
      sections: [
        { h: "Why types matter", p: "Every column has one **type**. Think of shelf bins: a bin for screws, a bin for bolts. You can't put text in a number bin.\nThe type decides what you can do: add numbers, cut text, subtract dates." },
        { h: "Numbers and true/false", p: "• **INT64** — whole numbers (units sold, stock count). INT, INTEGER and BIGINT are aliases.\n• **NUMERIC** — exact decimals (up to 38 digits, 9 after the point). Best for **money**. **BIGNUMERIC** — even bigger/more precise.\n• **FLOAT64** — approximate decimals, fast, good for science/ratios, but `0.1 + 0.2` is not exactly `0.3`.\n• **BOOL** — TRUE / FALSE (or NULL)." },
        { h: "Text and bytes", p: "• **STRING** — text (UTF-8): names, SKUs, statuses.\n• **BYTES** — raw binary data (e.g. hashes). Rare in analytics.\nTip: store IDs like SKU codes or PIN codes as STRING if they can have leading zeros ('007')." },
        { h: "Dates and times", p: "• **DATE** — a calendar day: `DATE '2024-03-15'`.\n• **DATETIME** — date + time, **no time zone** (like a wall clock).\n• **TIME** — time of day only.\n• **TIMESTAMP** — an exact moment in time (stored as UTC). thelook's created_at is a TIMESTAMP.\nThe Dates & Time module covers these deeply." },
        { h: "Special types (overview)", p: "• **GEOGRAPHY** — points/shapes on Earth, e.g. `ST_GEOGPOINT(longitude, latitude)` for a distribution centre.\n• **JSON** — semi-structured data.\n• **ARRAY** — an ordered list of values of the same type in one cell, e.g. `['S','M','L']`.\n• **STRUCT** — a mini-row with named fields in one cell, e.g. `STRUCT('Mumbai' AS city, 'MH' AS state)`.\nARRAY and STRUCT get their own module later." },
        { h: "CAST vs SAFE_CAST", p: "**CAST(x AS type)** converts a value. If it can't, the **whole query fails**.\n**SAFE_CAST(x AS type)** returns **NULL** instead of failing — perfect for messy spreadsheet uploads.", code: "SELECT\n  CAST('42' AS INT64)         AS ok,       -- 42\n  SAFE_CAST('42 pcs' AS INT64) AS messy,   -- NULL\n  CAST(12.5 AS INT64)         AS rounded;  -- 13 (rounds half away from zero)" }
      ],
      example: {
        sql: "WITH upload AS (\n  SELECT * FROM UNNEST([\n    STRUCT('SKU-1' AS sku, '120' AS qty_text, '2024-03-01' AS date_text),\n    ('SKU-2', 'N/A', '2024-02-30'),\n    ('SKU-3', '45', '2024-03-05')\n  ])\n)\nSELECT\n  sku,\n  SAFE_CAST(qty_text AS INT64) AS qty,\n  SAFE_CAST(date_text AS DATE) AS stock_date\nFROM upload;",
        explain: "This mimics a messy stock file where everything arrived as text.\nSAFE_CAST(qty_text AS INT64) turns '120' into 120, but 'N/A' becomes NULL instead of crashing.\nSAFE_CAST(date_text AS DATE) turns valid dates into DATE values; '2024-02-30' doesn't exist, so it becomes NULL.\nWith plain CAST, the whole query would fail on row SKU-2.",
        result: { cols: ["sku", "qty", "stock_date"], rows: [["SKU-1", 120, "2024-03-01"], ["SKU-2", null, null], ["SKU-3", 45, "2024-03-05"]] }
      },
      bigquery: "GoogleSQL type names: INT64 (aliases INT, INTEGER, BIGINT, SMALLINT, TINYINT, BYTEINT), NUMERIC (alias DECIMAL), BIGNUMERIC (alias BIGDECIMAL), FLOAT64, BOOL, STRING, BYTES, DATE, DATETIME, TIME, TIMESTAMP, INTERVAL, GEOGRAPHY, JSON, ARRAY, STRUCT, RANGE. A literal like `5` is INT64 and `5.0` is FLOAT64; write `NUMERIC '5.00'` for an exact decimal. Casting FLOAT64 to INT64 rounds to the nearest integer (halfway cases away from zero), it doesn't chop. Besides SAFE_CAST, many functions accept a `SAFE.` prefix (e.g. `SAFE.PARSE_DATE(...)`) to return NULL instead of an error.",
      mistakes: [
        "Using FLOAT64 for money — tiny rounding errors add up in totals. Fix: use NUMERIC for currency.",
        "Using CAST on dirty text data — one bad row kills the whole query. Fix: SAFE_CAST, then check for NULLs.",
        "Storing SKU/PIN codes as INT64 — leading zeros vanish ('007' → 7). Fix: keep codes as STRING.",
        "Expecting CAST(12.7 AS INT64) to give 12 — it gives 13. Fix: use TRUNC or FLOOR first if you want to chop."
      ],
      remember: [
        "INT64 for counts, NUMERIC for money, FLOAT64 for approximate maths.",
        "TIMESTAMP = exact moment (UTC); DATETIME = wall clock without zone.",
        "CAST fails the query on bad data; SAFE_CAST returns NULL.",
        "ARRAY = list in a cell; STRUCT = mini-row in a cell."
      ],
      quiz: [
        { type: "mcq", q: "Which type is best for storing product prices exactly?", options: ["FLOAT64", "STRING", "INT64", "NUMERIC"], answer: 3, why: "NUMERIC stores exact decimals (up to 9 decimal places). FLOAT64 is approximate and can create small errors; INT64 can't hold decimals; STRING can't be summed." },
        { type: "predict", q: "What does this return?", code: "SELECT SAFE_CAST('12 units' AS INT64) AS qty;", options: ["12", "Error: bad int64 value", "NULL", "0"], answer: 2, why: "'12 units' isn't a valid integer. SAFE_CAST returns NULL instead of failing. Plain CAST would raise an error." },
        { type: "tf", q: "In BigQuery, `CAST(12.5 AS INT64)` returns 12.", answer: false, why: "Casting FLOAT64 to INT64 rounds to the nearest integer, with halfway cases rounding away from zero, so 12.5 → 13." },
        { type: "fill", q: "Convert text to a number without failing on bad rows.", code: "SELECT ___(qty_text AS INT64) AS qty FROM upload;", answer: "SAFE_CAST", why: "SAFE_CAST returns NULL for values it can't convert, so one bad row doesn't stop the query." },
        { type: "mcq", q: "Which type represents an exact moment in time, independent of time zone?", options: ["TIMESTAMP", "DATETIME", "DATE", "TIME"], answer: 0, why: "TIMESTAMP is an absolute point in time (stored in UTC). DATETIME has no time zone — it's like a wall clock reading." },
        { type: "mcq", q: "A cell holding `['S','M','L']` is which type?", options: ["STRUCT<STRING>", "JSON", "ARRAY<STRING>", "STRING"], answer: 2, why: "Square brackets with values of the same type = ARRAY. A STRUCT has named fields; JSON is a separate semi-structured type." },
        { type: "bug", q: "The query fails on 1 bad row out of a million. Best fix?", code: "SELECT CAST(qty_text AS INT64) AS qty\nFROM `my_project.inventory.raw_upload`;", options: ["Use CAST(qty_text AS FLOAT64)", "Use SAFE_CAST so bad values become NULL", "Add LIMIT 1000", "Use CAST(qty_text AS NUMERIC)"], answer: 1, why: "Any CAST raises an error on a non-numeric value. SAFE_CAST returns NULL for the bad row so you can find and fix it. LIMIT doesn't skip bad rows reliably." }
      ],
      cards: [
        { f: "Best GoogleSQL type for money?", b: "NUMERIC (exact decimal)." },
        { f: "CAST vs SAFE_CAST on bad input?", b: "CAST errors; SAFE_CAST returns NULL." },
        { f: "TIMESTAMP vs DATETIME?", b: "TIMESTAMP = absolute moment (UTC); DATETIME = no time zone." },
        { f: "Type of the literal 5.0 in GoogleSQL?", b: "FLOAT64." },
        { f: "CAST(2.5 AS INT64) = ?", b: "3 (rounds half away from zero)." },
        { f: "What is a STRUCT?", b: "A container of named fields — a mini-row inside one cell." }
      ],
      mission: {
        title: "Mission: Type inspector",
        steps: [
          "Open the `distribution_centers` and `products` tables in Explorer and read the Schema tab — note each column's type.",
          "Run the starter query to try CAST and SAFE_CAST on bad text.",
          "Change SAFE_CAST to CAST on the bad value and read the error message.",
          "Bonus: build a GEOGRAPHY point with ST_GEOGPOINT(longitude, latitude) from distribution_centers."
        ],
        sql: "SELECT\n  name,\n  CAST(id AS STRING) AS id_text,\n  SAFE_CAST('not a number' AS INT64) AS bad_value,\n  ST_GEOGPOINT(longitude, latitude) AS location\nFROM `bigquery-public-data.thelook_ecommerce.distribution_centers`;",
        hint: "ST_GEOGPOINT takes longitude FIRST, then latitude — a classic mix-up."
      }
    },
    {
      id: "m03l02",
      title: "String Functions",
      minutes: 10,
      hook: "Real retail data is messy: '  Levi  ', 'levi', 'LEVI'. Cleaning text — trimming, fixing case, cutting SKU codes — is half of an analyst's daily work.",
      sections: [
        { h: "Joining text: CONCAT and ||", p: "`CONCAT('SKU-', '1001')` → 'SKU-1001'. The `||` operator does the same: `'SKU-' || '1001'`.\n⚠️ If **any** piece is NULL, the result is NULL. Wrap risky pieces in COALESCE (lesson 4).", code: "SELECT CONCAT(first_name, ' ', last_name) AS full_name,\n       city || ', ' || country AS location\nFROM `bigquery-public-data.thelook_ecommerce.users`;" },
        { h: "Cleaning: UPPER, LOWER, TRIM", p: "• `UPPER('levi')` → 'LEVI', `LOWER('LEVI')` → 'levi' — standardise case before comparing.\n• `TRIM('  Levi  ')` → 'Levi' — removes spaces from both ends. `LTRIM`/`RTRIM` do one side.\n• `TRIM('**Sale**', '*')` → 'Sale' — remove other characters too." },
        { h: "Measuring and cutting: LENGTH, SUBSTR", p: "`LENGTH('Jeans')` → 5 (characters).\n`SUBSTR(text, start, length)` — **positions start at 1**, not 0.\n• `SUBSTR('SKU-12345', 1, 3)` → 'SKU'\n• `SUBSTR('SKU-12345', 5)` → '12345' (to the end)\n• `SUBSTR('SKU-12345', -3)` → '345' (negative = count from the end)" },
        { h: "Changing and splitting: REPLACE, SPLIT", p: "`REPLACE('S-M-L', '-', '/')` → 'S/M/L' (replaces **every** match).\n`SPLIT('S,M,L', ',')` → an ARRAY ['S','M','L']. Pick one piece with `[OFFSET(0)]` (0-based) or `[SAFE_OFFSET(n)]` (NULL if missing).", code: "SELECT SPLIT('WH-MUM-0042', '-')[OFFSET(1)] AS city_code;  -- 'MUM'" },
        { h: "FORMAT — build pretty text", p: "`FORMAT(pattern, values…)` fills placeholders:\n• `%s` any value as text, `%d` integer, `%.2f` decimal with 2 places, `%'d` integer with thousands separators.", code: "SELECT\n  FORMAT('%s has %d units', 'SKU-1', 25) AS msg,   -- 'SKU-1 has 25 units'\n  FORMAT('%.2f', 3.14159)                AS price, -- '3.14'\n  FORMAT(\"%'d\", 1234567)                 AS big;   -- '1,234,567'" }
      ],
      example: {
        sql: "WITH raw AS (\n  SELECT * FROM UNNEST([\n    STRUCT('  levi  ' AS brand, 'jns-00123-blu' AS sku),\n    ('WRANGLER', 'jns-00456-blk')\n  ])\n)\nSELECT\n  UPPER(TRIM(brand))                 AS brand_clean,\n  UPPER(SUBSTR(sku, 1, 3))           AS category_code,\n  SPLIT(sku, '-')[OFFSET(1)]         AS item_no,\n  LENGTH(TRIM(brand))                AS brand_len,\n  CONCAT(UPPER(TRIM(brand)), ' / ', UPPER(sku)) AS label\nFROM raw;",
        explain: "TRIM removes the spaces around '  levi  ', then UPPER makes it 'LEVI'. Functions nest from the inside out.\nSUBSTR(sku, 1, 3) takes the first 3 characters ('jns'), and UPPER makes it 'JNS'.\nSPLIT breaks the SKU at '-' into an array; [OFFSET(1)] picks the 2nd piece.\nLENGTH counts characters after trimming.\nCONCAT glues the pieces into a printable label.",
        result: { cols: ["brand_clean", "category_code", "item_no", "brand_len", "label"], rows: [["LEVI", "JNS", "00123", 4, "LEVI / JNS-00123-BLU"], ["WRANGLER", "JNS", "00456", 8, "WRANGLER / JNS-00456-BLK"]] }
      },
      bigquery: "String positions in SUBSTR are 1-based, but array OFFSET is 0-based (ORDINAL is 1-based) — a classic BigQuery mix-up. LENGTH on STRING counts characters (LENGTH('Café') = 4), while BYTE_LENGTH counts UTF-8 bytes (5). CONCAT and || return NULL if any input is NULL. BigQuery also has INITCAP, LPAD/RPAD, STARTS_WITH/ENDS_WITH, STRPOS and REGEXP_EXTRACT/REGEXP_REPLACE. SPLIT with no delimiter splits on commas.",
      mistakes: [
        "CONCAT with a NULL piece returns NULL for the whole label. Fix: CONCAT(first_name, ' ', COALESCE(last_name, '')).",
        "Starting SUBSTR at 0 like in Python — use 1 for the first character.",
        "Comparing brands without cleaning (`'Levi ' = 'levi'` is FALSE). Fix: compare LOWER(TRIM(a)) = LOWER(TRIM(b)).",
        "Using [OFFSET(n)] when a piece may be missing — query error. Fix: [SAFE_OFFSET(n)] returns NULL."
      ],
      remember: [
        "CONCAT / || glue text — any NULL makes it all NULL.",
        "Clean before compare: LOWER(TRIM(x)).",
        "SUBSTR counts from 1; negative start counts from the end.",
        "SPLIT gives an ARRAY — pick with [OFFSET(0)] or [SAFE_OFFSET(n)].",
        "FORMAT('%.2f', x) for pretty numbers."
      ],
      quiz: [
        { type: "predict", q: "What does this return?", code: "SELECT SUBSTR('SKU-12345', 5, 3) AS part;", options: ["'-12'", "'123'", "'234'", "'12345'"], answer: 1, why: "SUBSTR is 1-based: position 5 is '1' (S=1, K=2, U=3, -=4). Take 3 characters → '123'." },
        { type: "tf", q: "`CONCAT('Levi', NULL)` returns 'Levi'.", answer: false, why: "If any argument is NULL, CONCAT returns NULL. Use COALESCE(x, '') on pieces that may be NULL." },
        { type: "mcq", q: "Which expression returns 'MUM' from 'WH-MUM-0042'?", options: ["SPLIT('WH-MUM-0042', '-')[OFFSET(2)]", "SPLIT('WH-MUM-0042', '-')[OFFSET(1)]", "SUBSTR('WH-MUM-0042', 3, 3)", "SPLIT('WH-MUM-0042')[OFFSET(1)]"], answer: 1, why: "SPLIT on '-' gives ['WH','MUM','0042']; OFFSET is 0-based, so OFFSET(1) = 'MUM'. SUBSTR(…,3,3) gives '-MU'. SPLIT without a delimiter splits on commas, so there'd be only one element." },
        { type: "fill", q: "Remove spaces from both ends of brand.", code: "SELECT ___(brand) AS brand_clean FROM products;", answer: "TRIM", why: "TRIM removes leading and trailing whitespace. LTRIM/RTRIM only do one side." },
        { type: "predict", q: "What does this return?", code: "SELECT FORMAT('%.2f', 7.456) AS price;", options: ["'7.45'", "7.46", "'7.46'", "'7.456'"], answer: 2, why: "FORMAT returns a STRING. %.2f rounds to 2 decimals → '7.46'. The answer without quotes would be a number, but FORMAT always gives text." },
        { type: "bug", q: "Sujan expects 'Levi' rows to match but gets none. Why?", code: "SELECT * FROM products\nWHERE brand = 'levi';\n-- data contains '  Levi ' with spaces", options: ["= can't compare strings", "Strings need double quotes", "Case and spaces differ; use LOWER(TRIM(brand)) = 'levi'", "Should use LIKE 'levi'"], answer: 2, why: "String equality is exact: case and spaces must match. Cleaning with LOWER(TRIM(...)) fixes both. LIKE without % still needs an exact, case-sensitive match." },
        { type: "mcq", q: "What is `LENGTH('Café')` in BigQuery?", options: ["5", "3", "4", "NULL"], answer: 2, why: "LENGTH counts characters for STRING, so 4. BYTE_LENGTH would give 5, because 'é' uses 2 bytes in UTF-8." }
      ],
      cards: [
        { f: "What does CONCAT return if any input is NULL?", b: "NULL." },
        { f: "Is SUBSTR 0-based or 1-based?", b: "1-based." },
        { f: "Array index for the first element with OFFSET?", b: "OFFSET(0)." },
        { f: "Safe way to get an array element that may not exist?", b: "[SAFE_OFFSET(n)] → NULL instead of error." },
        { f: "FORMAT pattern for 2 decimal places?", b: "'%.2f'" },
        { f: "FORMAT pattern for thousands separators?", b: "\"%'d\" (e.g. 1,234,567)" },
        { f: "Shorthand operator for CONCAT?", b: "||" }
      ],
      mission: {
        title: "Mission: Label maker",
        steps: [
          "Run the starter query to build full names and locations for users.",
          "Add a column with the email domain: SPLIT(email, '@')[SAFE_OFFSET(1)].",
          "Add UPPER(SUBSTR(country, 1, 3)) AS country_code.",
          "Bonus: on the products table, build FORMAT('%s (%s) - $%.2f', name, brand, retail_price)."
        ],
        sql: "SELECT\n  CONCAT(first_name, ' ', last_name) AS full_name,\n  city || ', ' || country AS location,\n  LOWER(email) AS email\nFROM `bigquery-public-data.thelook_ecommerce.users`\nLIMIT 20;",
        hint: "SPLIT returns an array — you need [SAFE_OFFSET(1)] to pick the part after '@'."
      }
    },
    {
      id: "m03l03",
      title: "Math & Numbers",
      minutes: 9,
      hook: "Margins, weeks of supply, sell-through rates — retail runs on arithmetic. One divide-by-zero on a new SKU with no sales can crash a whole dashboard, so learn the safe way.",
      sections: [
        { h: "Basic operators", p: "`+ - * /` work as expected. Calculate margin: `retail_price - cost`; markup %: `(retail_price - cost) / cost * 100`.\nUse brackets to control order (× and ÷ before + and −)." },
        { h: "Division in BigQuery: / never does integer division", p: "In BigQuery, `/` on whole numbers (INT64) **returns FLOAT64**, even when it divides evenly: `7 / 2` → 3.5 and `6 / 2` → 3.0.\n(Some databases give 3 for 7/2 — not BigQuery!)\nWant whole-number division? Use **DIV(x, y)**: `DIV(7, 2)` → 3. DIV rounds toward zero: `DIV(-7, 2)` → -3.\nRemainder: **MOD(x, y)**: `MOD(7, 2)` → 1. GoogleSQL has no `%` operator — use MOD.", code: "SELECT 7 / 2 AS float_div,   -- 3.5\n       DIV(7, 2) AS int_div, -- 3\n       MOD(7, 2) AS remainder; -- 1" },
        { h: "Rounding family", p: "• `ROUND(3.14159, 2)` → 3.14. `ROUND(2.5)` → 3 (halves go away from zero). `ROUND(1234.5, -2)` → 1200.\n• `TRUNC(2.79)` → 2 — just chops decimals. `TRUNC(-2.7)` → -2.\n• `CEIL(2.1)` → 3 (always up). `FLOOR(2.9)` → 2 (always down). `FLOOR(-2.1)` → -3!\n• `ABS(-5)` → 5 (distance from zero — e.g. size of a stock variance)." },
        { h: "SAFE_DIVIDE — never crash on zero", p: "`10 / 0` raises a **division by zero error** and the whole query fails.\n`SAFE_DIVIDE(10, 0)` returns **NULL** instead.\nRetail example — weeks of supply = stock ÷ average weekly sales. A brand-new SKU with 0 sales would crash `/`.", code: "SELECT sku,\n  ROUND(SAFE_DIVIDE(on_hand, avg_weekly_sales), 1) AS weeks_of_supply\nFROM stock;" }
      ],
      example: {
        sql: "WITH stock AS (\n  SELECT * FROM UNNEST([\n    STRUCT('SKU-1' AS sku, 120 AS on_hand, 30 AS avg_weekly_sales),\n    ('SKU-2', 45, 0),\n    ('SKU-3', 50, 7)\n  ])\n)\nSELECT\n  sku,\n  ROUND(SAFE_DIVIDE(on_hand, avg_weekly_sales), 1) AS weeks_of_supply,\n  DIV(on_hand, 12) AS full_cartons,\n  MOD(on_hand, 12) AS loose_units\nFROM stock;",
        explain: "SAFE_DIVIDE: SKU-1 = 120/30 = 4.0; SKU-2 sells 0 a week, so NULL instead of a crash; SKU-3 = 50/7 ≈ 7.142…, rounded to 7.1.\nDIV(on_hand, 12) counts full cartons of 12: 120 → 10, 45 → 3, 50 → 4.\nMOD(on_hand, 12) gives the leftover units: 0, 9, 2.",
        result: { cols: ["sku", "weeks_of_supply", "full_cartons", "loose_units"], rows: [["SKU-1", 4.0, 10, 0], ["SKU-2", null, 3, 9], ["SKU-3", 7.1, 4, 2]] }
      },
      bigquery: "In GoogleSQL the `/` operator returns FLOAT64 for INT64 inputs (and NUMERIC for NUMERIC inputs) — it never does integer division. Use DIV() for integer division and MOD() for remainders (there is no `%` operator). SAFE_DIVIDE returns NULL on divide-by-zero; IEEE_DIVIDE returns +inf/-inf/NaN instead. Division by zero with `/` is a runtime error that fails the query. FLOAT64 is approximate — use NUMERIC for exact money sums.",
      mistakes: [
        "Expecting 7 / 2 = 3 as in some other databases — BigQuery gives 3.5. Fix: use DIV(7, 2) for whole numbers.",
        "Dividing by a column that can be 0 — the whole query fails. Fix: SAFE_DIVIDE(a, b).",
        "Writing `x % 2` — GoogleSQL has no % operator. Fix: MOD(x, 2).",
        "Using FLOOR to 'drop decimals' on negatives — FLOOR(-2.5) is -3. Fix: TRUNC if you want to chop toward zero."
      ],
      remember: [
        "/ on integers returns FLOAT64 in BigQuery: 7/2 = 3.5.",
        "DIV for integer division, MOD for remainder (no % operator).",
        "SAFE_DIVIDE returns NULL instead of a divide-by-zero error.",
        "ROUND to nearest, TRUNC chops, CEIL up, FLOOR down."
      ],
      quiz: [
        { type: "predict", q: "What does this return in BigQuery?", code: "SELECT 7 / 2 AS x;", options: ["3", "3.5", "4", "Error"], answer: 1, why: "In GoogleSQL, / always returns FLOAT64 for integers, so 7/2 = 3.5. Some other databases would return 3 — that's DIV(7,2) in BigQuery." },
        { type: "mcq", q: "Which returns NULL instead of an error when dividing by zero?", options: ["DIV(10, 0)", "10 / 0", "MOD(10, 0)", "SAFE_DIVIDE(10, 0)"], answer: 3, why: "SAFE_DIVIDE returns NULL for a zero divisor. 10/0 and DIV(10,0) raise division-by-zero errors." },
        { type: "fill", q: "Get the leftover units after packing cartons of 12.", code: "SELECT ___(on_hand, 12) AS loose_units FROM stock;", answer: "MOD", why: "MOD returns the remainder. GoogleSQL has no % operator, so MOD is the way." },
        { type: "tf", q: "`FLOOR(-2.3)` returns -2.", answer: false, why: "FLOOR always rounds down (toward minus infinity), so FLOOR(-2.3) = -3. TRUNC(-2.3) would give -2." },
        { type: "predict", q: "What does this return?", code: "SELECT ROUND(1234.567, -2) AS r;", options: ["1234.57", "1200.0", "1235.0", "1300.0"], answer: 1, why: "A negative second argument rounds to the left of the decimal point: to the nearest hundred → 1200. ROUND(x, 2) would give 1234.57." },
        { type: "bug", q: "This weeks-of-supply report suddenly fails. Why?", code: "SELECT sku, on_hand / avg_weekly_sales AS wos\nFROM `my_project.inventory.stock`;", options: ["on_hand must be cast to FLOAT64", "A new SKU has avg_weekly_sales = 0, causing division by zero", "/ is not allowed on INT64", "wos is a reserved word"], answer: 1, why: "Any row with a 0 divisor makes `/` raise an error and the whole query fails. Use SAFE_DIVIDE(on_hand, avg_weekly_sales) to get NULL instead. No cast is needed: / already returns FLOAT64." },
        { type: "mcq", q: "What is `DIV(-7, 2)`?", options: ["-4", "-3.5", "-3", "3"], answer: 2, why: "DIV does integer division rounding toward zero, so -3.5 becomes -3 (not -4)." }
      ],
      cards: [
        { f: "What does 7 / 2 return in BigQuery?", b: "3.5 (FLOAT64)." },
        { f: "Integer division function in BigQuery?", b: "DIV(x, y)" },
        { f: "Remainder function (no % operator)?", b: "MOD(x, y)" },
        { f: "SAFE_DIVIDE(x, 0) returns?", b: "NULL" },
        { f: "TRUNC vs FLOOR on -2.7?", b: "TRUNC → -2, FLOOR → -3." },
        { f: "ROUND(2.5) in BigQuery?", b: "3 (halves round away from zero)." }
      ],
      mission: {
        title: "Mission: Margin calculator",
        steps: [
          "Run the starter query to compute margin and margin % for products.",
          "Check that margin_pct uses SAFE_DIVIDE — what would happen if a retail_price were 0?",
          "Add CEIL(retail_price) AS price_rounded_up and FLOOR(cost) AS cost_rounded_down.",
          "Sort by margin_pct DESC to find the most profitable items."
        ],
        sql: "SELECT\n  name,\n  retail_price,\n  cost,\n  ROUND(retail_price - cost, 2) AS margin,\n  ROUND(SAFE_DIVIDE(retail_price - cost, retail_price) * 100, 1) AS margin_pct\nFROM `bigquery-public-data.thelook_ecommerce.products`\nLIMIT 20;",
        hint: "ORDER BY can use the alias: `ORDER BY margin_pct DESC` (put it before LIMIT)."
      }
    },
    {
      id: "m03l04",
      title: "Conditional Logic: CASE, IF, COALESCE, IFNULL, NULLIF",
      minutes: 10,
      hook: "Labelling stock as 'Out', 'Low' or 'OK', filling in missing values, avoiding divide-by-zero — conditional logic turns raw numbers into business decisions. CASE WHEN appears in almost every interview SQL test.",
      sections: [
        { h: "CASE WHEN — if/else for SQL", p: "CASE checks conditions **top to bottom** and returns the first match. If nothing matches, it returns ELSE — or **NULL** if there's no ELSE.\nLike an Excel nested IF, but readable.", code: "CASE\n  WHEN on_hand IS NULL THEN 'Unknown'\n  WHEN on_hand = 0     THEN 'Out of stock'\n  WHEN on_hand < 10    THEN 'Low'\n  ELSE 'OK'\nEND AS stock_status" },
        { h: "Simple CASE", p: "When you compare one column to fixed values, there's a shorter form. It uses `=` under the hood, so `WHEN NULL` never matches.", code: "CASE status\n  WHEN 'Complete'  THEN 'Done'\n  WHEN 'Cancelled' THEN 'Lost'\n  ELSE 'In progress'\nEND" },
        { h: "IF — the two-way shortcut", p: "`IF(condition, value_if_true, value_if_false)`. If the condition is FALSE **or NULL**, you get the false value.", code: "IF(returned_at IS NOT NULL, 'Returned', 'Kept') AS return_flag" },
        { h: "COALESCE and IFNULL — fill the gaps", p: "`COALESCE(a, b, c)` returns the **first non-NULL** value. Great for fallbacks: `COALESCE(delivered_at, shipped_at, created_at)`.\n`IFNULL(a, b)` is the 2-argument version: `IFNULL(on_hand, 0)`.\n⚠️ Only replace NULL with 0 when 'unknown' really means 'zero'." },
        { h: "NULLIF — turn a value into NULL", p: "`NULLIF(a, b)` returns NULL if a = b, otherwise a.\nClassic trick: `on_hand / NULLIF(avg_weekly_sales, 0)` — dividing by NULL gives NULL instead of an error. (SAFE_DIVIDE does the same job.)\nAlso handy to clean junk: `NULLIF(TRIM(brand), '')` turns empty strings into NULL." }
      ],
      example: {
        sql: "WITH stock AS (\n  SELECT * FROM UNNEST([\n    STRUCT('SKU-1' AS sku, 0 AS on_hand, 5 AS weekly_sales),\n    ('SKU-2', 8, 0),\n    ('SKU-3', 40, 10),\n    ('SKU-4', NULL, 3)\n  ])\n)\nSELECT\n  sku,\n  CASE\n    WHEN on_hand IS NULL THEN 'Unknown'\n    WHEN on_hand = 0     THEN 'Out of stock'\n    WHEN on_hand < 10    THEN 'Low'\n    ELSE 'OK'\n  END AS stock_status,\n  IFNULL(on_hand, 0) AS on_hand_filled,\n  on_hand / NULLIF(weekly_sales, 0) AS weeks_of_supply,\n  IF(weekly_sales = 0, 'No sales', 'Selling') AS sales_flag\nFROM stock;",
        explain: "CASE checks top-down: SKU-4 is NULL → 'Unknown' (the NULL check comes first on purpose); SKU-1 is 0 → 'Out of stock'; SKU-2 is 8 → 'Low'; SKU-3 → 'OK'.\nIFNULL replaces SKU-4's NULL with 0 for display.\nNULLIF(weekly_sales, 0) turns SKU-2's 0 into NULL, so 8 / NULL = NULL instead of a crash. SKU-1: 0/5 = 0.0; SKU-3: 40/10 = 4.0; SKU-4: NULL/3 = NULL.\nIF gives a simple two-way label.",
        result: { cols: ["sku", "stock_status", "on_hand_filled", "weeks_of_supply", "sales_flag"], rows: [["SKU-1", "Out of stock", 0, 0.0, "Selling"], ["SKU-2", "Low", 8, null, "No sales"], ["SKU-3", "OK", 40, 4.0, "Selling"], ["SKU-4", "Unknown", 0, null, "Selling"]] }
      },
      bigquery: "IF() and IFNULL() are GoogleSQL conveniences (standard SQL uses CASE and COALESCE, which BigQuery also supports). All result branches of CASE/IF/COALESCE must share a common type — mixing 'Low' with 0 is an error. COALESCE only evaluates arguments as needed, from left to right. For safe division prefer SAFE_DIVIDE(a, b), though NULLIF(b, 0) is portable to other databases and common in interviews.",
      mistakes: [
        "Putting the broad condition first (`WHEN on_hand < 10` before `WHEN on_hand = 0`) — 0 gets labelled 'Low'. Fix: most specific conditions first.",
        "Forgetting NULLs in CASE — a NULL stock falls to ELSE 'OK'. Fix: add `WHEN x IS NULL` at the top.",
        "Mixing types in branches (`THEN 'Low' ELSE 0`) — type error. Fix: return the same type in every branch.",
        "Blindly IFNULL(x, 0) on unknown stock — hides missing data. Fix: only fill when NULL truly means zero."
      ],
      remember: [
        "CASE returns the FIRST matching WHEN; no ELSE → NULL.",
        "IF(cond, a, b): FALSE or NULL → b.",
        "COALESCE = first non-NULL; IFNULL = 2-argument version.",
        "NULLIF(x, 0) makes division safe by turning 0 into NULL.",
        "All branches must return the same type."
      ],
      quiz: [
        { type: "predict", q: "What label does SKU 'B' (on_hand = 0) get?", code: "SELECT sku,\n  CASE\n    WHEN on_hand < 10 THEN 'Low'\n    WHEN on_hand = 0  THEN 'Out'\n    ELSE 'OK'\n  END AS label\nFROM stock;", table: { name: "stock", cols: ["sku", "on_hand"], rows: [["A", 25], ["B", 0]] }, options: ["'Out'", "'OK'", "NULL", "'Low'"], answer: 3, why: "CASE stops at the first TRUE condition. 0 < 10 is TRUE, so it returns 'Low' and never reaches the 'Out' check. Put the most specific condition first." },
        { type: "mcq", q: "What does `COALESCE(NULL, NULL, 'Mumbai', 'Delhi')` return?", options: ["NULL", "'Delhi'", "'Mumbai'", "Error"], answer: 2, why: "COALESCE returns the first non-NULL argument, reading left to right: 'Mumbai'." },
        { type: "tf", q: "A CASE expression with no ELSE returns NULL when no WHEN matches.", answer: true, why: "Without ELSE, the default is NULL. Add ELSE if you want a fallback label." },
        { type: "fill", q: "Return NULL when weekly_sales is 0, to avoid divide-by-zero.", code: "SELECT on_hand / ___(weekly_sales, 0) AS wos FROM stock;", answer: "NULLIF", why: "NULLIF(a, b) returns NULL when a = b. Dividing by NULL gives NULL instead of an error." },
        { type: "bug", q: "Why does this fail?", code: "SELECT sku,\n  CASE WHEN on_hand < 10 THEN 'Low' ELSE on_hand END AS label\nFROM stock;", options: ["CASE needs at least two WHENs", "on_hand < 10 is invalid", "Branches return different types (STRING vs INT64)", "ELSE is not allowed in CASE"], answer: 2, why: "Every branch must return a compatible type. 'Low' is STRING and on_hand is INT64. Fix: ELSE CAST(on_hand AS STRING), or return labels in every branch." },
        { type: "predict", q: "What does this return when weekly_sales is NULL?", code: "SELECT IF(weekly_sales > 0, 'Selling', 'Not selling') AS flag;", options: ["'Not selling'", "NULL", "'Selling'", "Error"], answer: 0, why: "NULL > 0 is NULL (unknown). IF treats anything that isn't TRUE as false, so it returns the third argument: 'Not selling'." },
        { type: "order", q: "Order these WHEN branches so each SKU gets the right label (top to bottom).", items: ["WHEN on_hand IS NULL THEN 'Unknown'", "WHEN on_hand = 0 THEN 'Out'", "WHEN on_hand < 10 THEN 'Low'", "ELSE 'OK'"], why: "CASE takes the first TRUE branch. Handle NULL first, then the most specific value (0), then the broader range (<10), and ELSE last." }
      ],
      cards: [
        { f: "CASE with no matching WHEN and no ELSE returns?", b: "NULL." },
        { f: "IF(cond, a, b) when cond is NULL returns?", b: "b (the false value)." },
        { f: "What does COALESCE return?", b: "The first non-NULL argument." },
        { f: "IFNULL(a, b) is equivalent to?", b: "COALESCE(a, b)." },
        { f: "NULLIF(a, b) returns?", b: "NULL if a = b, else a." },
        { f: "Classic divide-by-zero guard using NULLIF?", b: "x / NULLIF(y, 0)" }
      ],
      mission: {
        title: "Mission: Order status board",
        steps: [
          "Run the starter query to label orders with CASE.",
          "Add `IF(returned_at IS NOT NULL, 'Returned', 'Kept') AS return_flag`.",
          "Add `COALESCE(delivered_at, shipped_at, created_at) AS last_event_at` — the latest known milestone.",
          "Bonus: add `num_of_item / NULLIF(num_of_item - 1, 0) AS test_ratio` and spot the NULLs for single-item orders."
        ],
        sql: "SELECT\n  order_id,\n  status,\n  CASE status\n    WHEN 'Complete'  THEN 'Done'\n    WHEN 'Returned'  THEN 'Came back'\n    WHEN 'Cancelled' THEN 'Lost'\n    ELSE 'In progress'\n  END AS status_group,\n  num_of_item\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nLIMIT 50;",
        hint: "COALESCE reads left to right — list the columns in the order you'd trust them: delivered, then shipped, then created."
      }
    }
  ]
});
