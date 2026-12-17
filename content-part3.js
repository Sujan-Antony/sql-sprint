window.CURRICULUM = window.CURRICULUM || [];

window.CURRICULUM.push({
  id: "m07", order: 7, title: "Subqueries, CTEs & Set Operations", emoji: "🧩", color: "#3A86FF",
  tagline: "Break big questions into small, readable steps — like a stock report built one tab at a time.",
  lessons: [
    {
      id: "m07l01",
      title: "Subqueries: a query inside a query",
      minutes: 9,
      hook: "\"Which products are priced above the average?\" needs two answers: first the average, then the filter. Subqueries let you do both in one query — a classic interview warm-up.",
      sections: [
        { h: "The idea: ask a small question first", p: "Imagine your manager asks: \"Which SKUs cost more than our average SKU?\" You would first work out the average on a calculator, then scan the list.\nA **subquery** is exactly that: a small query in brackets `( ... )` that runs inside a bigger query and hands its answer to it." },
        { h: "Scalar subquery = one single value", p: "A **scalar** subquery returns exactly **one row and one column** — a single value, like a single Excel cell. You can use it anywhere you would use a number or text: in SELECT, in WHERE, in a calculation.\nIf it returns **zero rows**, you get `NULL`. If it returns **more than one row**, BigQuery throws an error.", code: "SELECT name, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE retail_price > (\n  SELECT AVG(retail_price)\n  FROM `bigquery-public-data.thelook_ecommerce.products`\n)" },
        { h: "Subquery in FROM = a temporary table", p: "You can put a whole query in the FROM clause. Its result behaves like a table that exists only for this query. Give it an **alias** (a short name) so you can refer to its columns.\nThis is handy when you need to aggregate first and then filter or aggregate again.", code: "SELECT category, avg_price\nFROM (\n  SELECT category, AVG(retail_price) AS avg_price\n  FROM `bigquery-public-data.thelook_ecommerce.products`\n  GROUP BY category\n) AS cat\nWHERE avg_price > 50" },
        { h: "IN (subquery) = a list of values", p: "`IN (subquery)` checks whether a value is in a **list** that the subquery produces. The subquery must return **one column** (many rows are fine).\nExample: orders that contain at least one Jeans item.", code: "SELECT order_id, status\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE order_id IN (\n  SELECT oi.order_id\n  FROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  JOIN `bigquery-public-data.thelook_ecommerce.products` AS p\n    ON oi.product_id = p.id\n  WHERE p.category = 'Jeans'\n)" },
        { h: "Read it inside-out", p: "When you see a subquery, read the **innermost brackets first**: \"what does this small piece return — one value, a list, or a table?\" Then read the outer query using that answer. This habit makes even scary-looking SQL easy." }
      ],
      example: {
        sql: "WITH products AS (\n  SELECT 'Jeans' AS name, 40.0 AS retail_price UNION ALL\n  SELECT 'Tee', 10.0 UNION ALL\n  SELECT 'Jacket', 90.0 UNION ALL\n  SELECT 'Socks', 4.0\n)\nSELECT\n  name,\n  retail_price,\n  (SELECT AVG(retail_price) FROM products) AS avg_price\nFROM products\nWHERE retail_price > (SELECT AVG(retail_price) FROM products)\nORDER BY retail_price DESC",
        explain: "1) The WITH block just creates 4 sample products so you can run this anywhere.\n2) The scalar subquery (SELECT AVG(retail_price) FROM products) returns one value: (40+10+90+4)/4 = 36.\n3) In WHERE we keep only products priced above 36 → Jacket and Jeans.\n4) The same scalar subquery in SELECT shows the average next to every row, so you can compare.\n5) ORDER BY sorts the most expensive first.",
        result: { cols: ["name", "retail_price", "avg_price"], rows: [["Jacket", 90.0, 36.0], ["Jeans", 40.0, 36.0]] }
      },
      bigquery: "GoogleSQL supports scalar subqueries, FROM subqueries, IN / NOT IN subqueries, EXISTS, and ARRAY subqueries (ARRAY(SELECT ...)), which you will meet in the nested-data module. A scalar subquery that returns more than one row fails at run time with an error like \"Scalar subquery produced more than one element\". In BigQuery the alias after a FROM subquery is optional but strongly recommended. Cost tip: every table a subquery reads is scanned and billed, so select only the columns you need inside subqueries too.",
      mistakes: [
        "Using = with a subquery that can return many rows (e.g. WHERE id = (SELECT user_id FROM orders)). Fix: use IN (subquery), or make sure the subquery returns one row (aggregate it or filter by a unique key).",
        "Returning two columns from an IN subquery (WHERE id IN (SELECT id, name FROM ...)). Fix: the subquery must return exactly one column.",
        "Forgetting that a scalar subquery with zero rows gives NULL, so comparisons like price > NULL keep no rows. Fix: check the subquery on its own first, or wrap it with IFNULL/COALESCE if a default makes sense."
      ],
      remember: [
        "Subquery = a query in brackets that answers a smaller question first.",
        "Scalar subquery: 1 row × 1 column; 0 rows → NULL; 2+ rows → error.",
        "Subquery in FROM acts like a temporary table — give it an alias.",
        "IN (subquery) needs exactly one column; read subqueries inside-out."
      ],
      quiz: [
        { type: "mcq", q: "What must a scalar subquery return?", options: ["Any number of rows, one column", "Exactly one column and at most one row", "Exactly one row, any number of columns", "A whole table"], answer: 1, why: "Scalar = one single value, like one Excel cell. One column, and at most one row (zero rows gives NULL). More than one row is an error. 'Any number of rows' describes an IN subquery." },
        { type: "tf", q: "In BigQuery, if a scalar subquery returns zero rows, its value is NULL.", answer: true, why: "An empty scalar subquery becomes NULL. That is why WHERE price > (empty subquery) silently returns no rows — any comparison with NULL is not TRUE." },
        { type: "fill", q: "Complete the filter to keep orders whose order_id appears in the list returned by the subquery.", code: "SELECT order_id\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE order_id ___ (\n  SELECT order_id\n  FROM `bigquery-public-data.thelook_ecommerce.order_items`\n  WHERE sale_price > 100\n)", answer: "IN", why: "The subquery returns many order_ids (a list), so you need IN. Using = would fail when more than one row comes back." },
        { type: "predict", q: "What does this return?", code: "SELECT name\nFROM stock\nWHERE qty < (SELECT AVG(qty) FROM stock)", table: { name: "stock", cols: ["name", "qty"], rows: [["Pen", 10], ["Bag", 50], ["Cap", 30]] }, options: ["Pen only", "Pen and Cap", "Bag only", "An error"], answer: 0, why: "AVG(qty) = (10+50+30)/3 = 30. Only Pen (10) is strictly less than 30. Cap equals 30, and < does not include equal values." },
        { type: "bug", q: "What is wrong?", code: "SELECT name\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE retail_price = (\n  SELECT retail_price\n  FROM `bigquery-public-data.thelook_ecommerce.products`\n  WHERE category = 'Jeans'\n)", options: ["Subqueries are not allowed in WHERE", "The subquery returns many rows, so = fails at run time", "retail_price must be wrapped in CAST", "The subquery needs an alias"], answer: 1, why: "There are many Jeans products, so the subquery returns many prices. A scalar subquery with more than one row is an error. Use IN (...) or aggregate it (e.g. MAX(retail_price)). Subqueries in WHERE are perfectly fine." },
        { type: "mcq", q: "You want the average of each category's average price (an 'average of averages'). Where does the inner GROUP BY query go?", options: ["In the WHERE clause", "In the ORDER BY clause", "In the FROM clause, as a temporary table", "In the LIMIT clause"], answer: 2, why: "First build a per-category table in FROM (category, avg_price), then the outer query does AVG(avg_price). You cannot nest AVG(AVG(...)) directly, so the FROM subquery is the clean way." },
        { type: "order", q: "Put these in the correct order for how you should READ a query with a subquery in WHERE.", items: ["Find the innermost brackets", "Work out what the subquery returns (value, list, or table)", "Read the outer FROM and WHERE using that answer", "Read the outer SELECT to see the final columns"], why: "Inside-out reading: the inner query is a small helper question. Once you know its answer, the outer query is just a normal query." }
      ],
      cards: [
        { f: "What is a subquery?", b: "A query inside brackets, used inside another query." },
        { f: "Scalar subquery returns…?", b: "One value: one column, at most one row." },
        { f: "Scalar subquery returns 0 rows → ?", b: "NULL." },
        { f: "Scalar subquery returns 2+ rows → ?", b: "A run-time error." },
        { f: "How many columns may an IN (subquery) return?", b: "Exactly one." },
        { f: "Why give a FROM subquery an alias?", b: "So you can refer to its columns clearly (alias.column)." }
      ],
      mission: {
        title: "Mission: Find the premium products",
        steps: [
          "Open the BigQuery Sandbox and paste the starter query. Check the 'This query will process X' estimate first.",
          "Run it: it lists products priced above the overall average price.",
          "Change it so it shows only products from the 'Jeans' category priced above the overall average.",
          "Bonus: add the average as a column using a scalar subquery in SELECT."
        ],
        sql: "SELECT name, category, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE retail_price > (\n  SELECT AVG(retail_price)\n  FROM `bigquery-public-data.thelook_ecommerce.products`\n)\nORDER BY retail_price DESC\nLIMIT 20",
        hint: "Add AND category = 'Jeans' to the outer WHERE (not inside the subquery, unless you want the Jeans average instead)."
      }
    },
    {
      id: "m07l02",
      title: "Correlated subqueries, EXISTS & NOT EXISTS",
      minutes: 10,
      hook: "\"Customers who never ordered\" and \"products priced above their own category average\" are everyday retail questions — and EXISTS / NOT EXISTS are favourite interview tools for them.",
      sections: [
        { h: "Correlated = the inner query looks at the outer row", p: "A normal subquery runs once and gives one answer. A **correlated** subquery uses a column from the **outer** row, so (logically) it is re-asked for every outer row.\nAnalogy: for each shelf item, you ask \"what is the average price **on this item's own shelf**?\"", code: "SELECT p.name, p.category, p.retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products` AS p\nWHERE p.retail_price > (\n  SELECT AVG(p2.retail_price)\n  FROM `bigquery-public-data.thelook_ecommerce.products` AS p2\n  WHERE p2.category = p.category   -- links to the outer row\n)" },
        { h: "EXISTS: is there at least one match?", p: "`EXISTS (subquery)` is TRUE if the subquery returns **at least one row**, FALSE if it returns none. It does not care what columns you select inside — people often write `SELECT 1`.\nThink: \"Does this customer have **any** order? Yes/No.\"", code: "SELECT u.id, u.first_name\nFROM `bigquery-public-data.thelook_ecommerce.users` AS u\nWHERE EXISTS (\n  SELECT 1\n  FROM `bigquery-public-data.thelook_ecommerce.orders` AS o\n  WHERE o.user_id = u.id\n)" },
        { h: "NOT EXISTS: find the missing ones", p: "`NOT EXISTS` keeps rows that have **no** match. Perfect for: customers with no orders, SKUs that never sold, stores with no deliveries.\nThis is called an **anti-join**. You can also write it as LEFT JOIN ... WHERE right.key IS NULL." },
        { h: "The NOT IN + NULL trap", p: "`NOT IN (subquery)` looks similar, but if the subquery returns even **one NULL**, the whole NOT IN becomes unknown and you get **zero rows**. Why? `5 NOT IN (1, NULL)` means `5 != 1 AND 5 != NULL`, and `5 != NULL` is NULL (unknown).\n**NOT EXISTS** does not have this problem — prefer it, or filter `WHERE x IS NOT NULL` inside the NOT IN subquery." }
      ],
      example: {
        sql: "WITH users AS (\n  SELECT 1 AS id, 'Asha' AS name UNION ALL\n  SELECT 2, 'Ravi' UNION ALL\n  SELECT 3, 'Meera'\n),\norders AS (\n  SELECT 101 AS order_id, 1 AS user_id UNION ALL\n  SELECT 102, 1 UNION ALL\n  SELECT 103, 3 UNION ALL\n  SELECT 104, NULL\n)\nSELECT u.id, u.name\nFROM users AS u\nWHERE NOT EXISTS (\n  SELECT 1 FROM orders AS o WHERE o.user_id = u.id\n)",
        explain: "1) Sample data: 3 users, 4 orders (one order has a NULL user_id, like messy real data).\n2) For each user u, the inner query looks for orders where o.user_id = u.id — it is correlated because it uses u.id.\n3) Asha (1) and Meera (3) have orders, so NOT EXISTS is FALSE for them.\n4) Ravi (2) has no order, so he is kept.\n5) If you wrote WHERE u.id NOT IN (SELECT user_id FROM orders), you would get ZERO rows because of the NULL user_id.",
        result: { cols: ["id", "name"], rows: [[2, "Ravi"]] }
      },
      bigquery: "BigQuery supports correlated subqueries in WHERE and SELECT and rewrites them internally into joins, so they usually run fine. Some deeply correlated patterns can still fail with an error asking you to rewrite as a join — if that happens, use a JOIN, a CTE, or a window function (e.g. AVG(...) OVER (PARTITION BY category), coming in the next module). Remember billing is by bytes scanned per table read, not by how many times a correlated subquery is 'logically' repeated.",
      mistakes: [
        "Using NOT IN (SELECT col ...) when col can be NULL — returns zero rows. Fix: use NOT EXISTS, or add WHERE col IS NOT NULL inside the subquery.",
        "Forgetting the correlation condition inside EXISTS (WHERE o.user_id = u.id). Without it, EXISTS is TRUE for every row as long as the orders table is not empty. Fix: always link inner and outer tables.",
        "Using the same alias for inner and outer tables (products p inside products p). Fix: use different aliases (p and p2) so it is clear which row you mean."
      ],
      remember: [
        "Correlated subquery = inner query uses a column from the outer row.",
        "EXISTS asks: is there at least one matching row? (TRUE/FALSE)",
        "NOT EXISTS = anti-join: rows with no match.",
        "NOT IN + a single NULL in the list = zero rows. Prefer NOT EXISTS."
      ],
      quiz: [
        { type: "mcq", q: "What makes a subquery 'correlated'?", options: ["It uses GROUP BY", "It references a column from the outer query", "It returns more than one column", "It is written in a WITH clause"], answer: 1, why: "Correlated means the inner query depends on the current outer row (e.g. WHERE p2.category = p.category). GROUP BY or WITH have nothing to do with it." },
        { type: "tf", q: "EXISTS (SELECT 1 FROM ...) and EXISTS (SELECT * FROM ...) give the same TRUE/FALSE result.", answer: true, why: "EXISTS only checks whether at least one row comes back. The selected columns do not matter, which is why SELECT 1 is a common style." },
        { type: "predict", q: "What does this return?", code: "SELECT sku\nFROM catalog\nWHERE sku NOT IN (SELECT sku FROM sales)", table: { name: "catalog / sales", cols: ["catalog.sku", "sales.sku"], rows: [["A", "A"], ["B", null], ["C", "A"]] }, options: ["B and C", "Only B", "No rows at all", "A only"], answer: 2, why: "sales.sku contains a NULL. 'B' NOT IN ('A', NULL, 'A') becomes B != A AND B != NULL → TRUE AND NULL → NULL, which is not TRUE. So every row is dropped. NOT EXISTS would correctly return B and C." },
        { type: "fill", q: "Complete the query to list users who have NO orders.", code: "SELECT u.id\nFROM `bigquery-public-data.thelook_ecommerce.users` AS u\nWHERE ___ EXISTS (\n  SELECT 1\n  FROM `bigquery-public-data.thelook_ecommerce.orders` AS o\n  WHERE o.user_id = u.id\n)", answer: "NOT", why: "NOT EXISTS keeps users for whom the inner query finds no rows — an anti-join." },
        { type: "bug", q: "What is wrong? (Goal: users who have at least one Cancelled order.)", code: "SELECT u.id\nFROM `bigquery-public-data.thelook_ecommerce.users` AS u\nWHERE EXISTS (\n  SELECT 1\n  FROM `bigquery-public-data.thelook_ecommerce.orders` AS o\n  WHERE o.status = 'Cancelled'\n)", options: ["EXISTS cannot be used with WHERE", "SELECT 1 must be SELECT *", "The subquery is not linked to the outer user, so every user is returned", "'Cancelled' must be lowercase"], answer: 2, why: "Without o.user_id = u.id, the inner query just asks 'is there any cancelled order anywhere?' That is TRUE, so all users pass. Add the correlation condition." },
        { type: "mcq", q: "Which is the safest way to find SKUs in the catalog that have never been sold, when sales.sku may contain NULLs?", options: ["WHERE sku NOT IN (SELECT sku FROM sales)", "WHERE NOT EXISTS (SELECT 1 FROM sales s WHERE s.sku = c.sku)", "WHERE sku != (SELECT sku FROM sales)", "WHERE sku IN (SELECT NULL FROM sales)"], answer: 1, why: "NOT EXISTS ignores NULLs safely. NOT IN breaks with NULLs, != with a multi-row subquery errors, and the last option is nonsense." },
        { type: "order", q: "Put these in the correct order to build 'products priced above their own category average' with a correlated subquery.", items: ["Select from products with alias p", "Write WHERE p.retail_price > ( ... )", "Inside, SELECT AVG(p2.retail_price) FROM products AS p2", "Link it: WHERE p2.category = p.category", "Close the bracket and run"], why: "Outer query first, then the inner aggregate, then the link that makes it correlated (same category as the outer row)." }
      ],
      cards: [
        { f: "Correlated subquery — definition?", b: "A subquery that references a column of the outer query's current row." },
        { f: "EXISTS returns TRUE when…?", b: "The subquery returns at least one row." },
        { f: "Another name for NOT EXISTS pattern?", b: "Anti-join." },
        { f: "x NOT IN (1, NULL) evaluates to…?", b: "NULL (unknown) — so the row is filtered out." },
        { f: "Safe alternative to NOT IN when NULLs are possible?", b: "NOT EXISTS (or filter IS NOT NULL inside)." },
        { f: "Join-based anti-join pattern?", b: "LEFT JOIN ... WHERE right.key IS NULL." }
      ],
      mission: {
        title: "Mission: Find sign-ups who never ordered",
        steps: [
          "Run the starter query. It counts users who have no orders using NOT EXISTS. Check the bytes estimate first.",
          "Change NOT EXISTS to EXISTS and compare the counts — together they should add up to the total users.",
          "Bonus: break the result down by traffic_source to see which channel brings 'window shoppers'."
        ],
        sql: "SELECT COUNT(*) AS users_without_orders\nFROM `bigquery-public-data.thelook_ecommerce.users` AS u\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM `bigquery-public-data.thelook_ecommerce.orders` AS o\n  WHERE o.user_id = u.id\n)",
        hint: "For the bonus: SELECT u.traffic_source, COUNT(*) ... GROUP BY u.traffic_source, keeping the same WHERE NOT EXISTS."
      }
    },
    {
      id: "m07l03",
      title: "CTEs with WITH: build queries like a pipeline",
      minutes: 10,
      hook: "Real analytics SQL is long. CTEs turn a messy nested query into clean named steps — exactly how data engineers write dbt models, and what interviewers love to see.",
      sections: [
        { h: "CTE = a named step", p: "A **CTE** (Common Table Expression) is a named, temporary result you define at the top with `WITH name AS ( ... )`. Then you use it like a table below.\nAnalogy: in Excel you make Sheet1 = raw data, Sheet2 = cleaned, Sheet3 = summary. CTEs are those sheets, but inside one query.", code: "WITH complete_orders AS (\n  SELECT order_id, user_id, created_at\n  FROM `bigquery-public-data.thelook_ecommerce.orders`\n  WHERE status = 'Complete'\n)\nSELECT COUNT(*) AS n_complete\nFROM complete_orders" },
        { h: "Many CTEs, separated by commas", p: "Write `WITH` **once**, then list CTEs separated by **commas**. No comma after the last one. A later CTE can use an earlier one — this is **chaining**, like a pipeline: raw → clean → aggregate → final.", code: "WITH\n  items AS (\n    SELECT order_id, product_id, sale_price\n    FROM `bigquery-public-data.thelook_ecommerce.order_items`\n    WHERE status = 'Complete'\n  ),\n  order_totals AS (\n    SELECT order_id, SUM(sale_price) AS order_value\n    FROM items\n    GROUP BY order_id\n  )\nSELECT AVG(order_value) AS avg_order_value\nFROM order_totals" },
        { h: "Why CTEs beat deep nesting", p: "Nested subqueries must be read inside-out. CTEs read **top to bottom**, like a recipe. Each step has a meaningful name (`complete_orders`, `daily_sales`).\nDebug trick: to check a step, change the final SELECT to `SELECT * FROM that_step LIMIT 10`." },
        { h: "Building step by step", p: "A great habit: write CTE 1, run it with a quick final SELECT, check it looks right. Then add CTE 2 and check again. Small steps = fewer bugs. This is how analysts and analytics engineers build reliable queries." },
        { h: "Rules to remember", p: "• A CTE can only refer to CTEs defined **before** it (not after).\n• CTE names only live inside this one query — they are not saved tables.\n• The query must end with a final SELECT (or other statement) that uses the CTEs." }
      ],
      example: {
        sql: "WITH\n  orders AS (\n    SELECT 1 AS order_id, 'Delhi' AS store, 'Complete' AS status, 500 AS amount UNION ALL\n    SELECT 2, 'Delhi', 'Cancelled', 300 UNION ALL\n    SELECT 3, 'Mumbai', 'Complete', 700 UNION ALL\n    SELECT 4, 'Mumbai', 'Complete', 100 UNION ALL\n    SELECT 5, 'Delhi', 'Complete', 200\n  ),\n  complete_orders AS (\n    SELECT store, amount\n    FROM orders\n    WHERE status = 'Complete'\n  ),\n  store_sales AS (\n    SELECT store, SUM(amount) AS sales, COUNT(*) AS n_orders\n    FROM complete_orders\n    GROUP BY store\n  )\nSELECT store, sales, n_orders, sales / n_orders AS avg_order\nFROM store_sales\nORDER BY sales DESC",
        explain: "1) orders: 5 sample orders (in real life this would be a real table).\n2) complete_orders: step 1 of the pipeline — drop the cancelled order.\n3) store_sales: step 2 — total sales and order count per store, reading from complete_orders (chaining).\n4) Final SELECT: step 3 — average order value and sort.\nDelhi: 500+200 = 700 from 2 orders → 350.0. Mumbai: 700+100 = 800 from 2 orders → 400.0. Note: / always returns FLOAT64 in BigQuery.",
        result: { cols: ["store", "sales", "n_orders", "avg_order"], rows: [["Mumbai", 800, 2, 400.0], ["Delhi", 700, 2, 350.0]] }
      },
      bigquery: "BigQuery does not save (materialise) the result of a normal, non-recursive CTE. If you reference the same CTE several times, BigQuery may compute it once per reference — so a CTE reading a huge table twice can cost more than you expect. If you reuse a heavy step many times, consider saving it with CREATE TABLE ... AS SELECT (works in the sandbox; tables expire after 60 days there). BigQuery also supports WITH RECURSIVE for hierarchies, but that is an advanced topic. CTE names do not need backticks; real table names do.",
      mistakes: [
        "Writing WITH before every CTE (WITH a AS (...), WITH b AS (...)). Fix: write WITH once, separate CTEs with commas.",
        "Putting a comma after the last CTE before the final SELECT. Fix: no comma before SELECT.",
        "Using a CTE before it is defined (CTE b reads from c, but c comes later). Fix: order CTEs so each one only uses earlier ones.",
        "Thinking a CTE is saved and querying it in a new query tab. Fix: CTEs only exist inside the one statement; use CREATE TABLE/VIEW to save."
      ],
      remember: [
        "WITH name AS (...) = a named temporary step, used like a table.",
        "One WITH, many CTEs, commas between, no comma before the final SELECT.",
        "Chain CTEs like a pipeline: raw → clean → aggregate → final.",
        "Debug by SELECT * FROM any_step LIMIT 10.",
        "BigQuery may re-run a CTE each time it is referenced."
      ],
      quiz: [
        { type: "mcq", q: "How do you define two CTEs in one query?", options: ["WITH a AS (...) WITH b AS (...)", "WITH a AS (...), b AS (...)", "WITH a AS (...); b AS (...)", "WITH a, b AS (...)"], answer: 1, why: "One WITH keyword, then CTEs separated by commas. Repeating WITH or using semicolons breaks the statement." },
        { type: "tf", q: "A CTE can reference another CTE that is defined later in the same WITH clause.", answer: false, why: "In a normal (non-recursive) WITH, each CTE can only use CTEs defined before it. Order your steps top to bottom." },
        { type: "fill", q: "Complete the keyword that starts a CTE.", code: "___ daily AS (\n  SELECT DATE(created_at) AS day, COUNT(*) AS n\n  FROM `bigquery-public-data.thelook_ecommerce.orders`\n  GROUP BY day\n)\nSELECT * FROM daily ORDER BY day", answer: "WITH", why: "WITH starts the list of CTEs. Each CTE is name AS (query)." },
        { type: "bug", q: "What is wrong?", code: "WITH\n  items AS (\n    SELECT order_id, sale_price\n    FROM `bigquery-public-data.thelook_ecommerce.order_items`\n  ),\n  totals AS (\n    SELECT order_id, SUM(sale_price) AS total\n    FROM items\n    GROUP BY order_id\n  ),\nSELECT AVG(total) FROM totals", options: ["CTE names must be in backticks", "There is an extra comma after the last CTE", "SUM cannot be used in a CTE", "GROUP BY is not allowed in a CTE"], answer: 1, why: "The comma after the totals CTE tells BigQuery another CTE is coming, but SELECT appears instead → syntax error. Remove that last comma." },
        { type: "order", q: "Put these pipeline steps in the most sensible CTE order for 'average order value of completed orders per month'.", items: ["raw: select needed columns from order_items", "clean: keep only status = 'Complete'", "per_order: SUM(sale_price) per order_id and month", "per_month: AVG(order total) per month", "final SELECT ... ORDER BY month"], why: "Pipeline thinking: get data, clean it, aggregate to the order level, then aggregate again to the month level, then present." },
        { type: "predict", q: "What does this return?", code: "WITH s AS (\n  SELECT 'A' AS sku, 5 AS qty UNION ALL\n  SELECT 'B', 0 UNION ALL\n  SELECT 'C', 12\n),\nin_stock AS (\n  SELECT * FROM s WHERE qty > 0\n)\nSELECT COUNT(*) AS n, SUM(qty) AS units FROM in_stock", options: ["n = 3, units = 17", "n = 2, units = 17", "n = 2, units = 5", "An error: CTE s is used twice"], answer: 1, why: "in_stock keeps A (5) and C (12). COUNT(*) = 2 and SUM = 17. Using one CTE inside another is normal chaining." },
        { type: "mcq", q: "You reference a CTE that scans a 200 GB table three times in the final query. What is the cost risk in BigQuery?", options: ["None — CTEs are always cached", "BigQuery may evaluate the CTE for each reference, scanning more data", "CTEs are free in BigQuery", "BigQuery refuses to run it"], answer: 1, why: "Non-recursive CTEs are not materialised, so each reference may be computed separately. For heavy reused steps, save a table with CREATE TABLE ... AS SELECT." }
      ],
      cards: [
        { f: "What does CTE stand for?", b: "Common Table Expression." },
        { f: "Keyword that starts CTEs?", b: "WITH" },
        { f: "Separator between multiple CTEs?", b: "A comma (no comma after the last one)." },
        { f: "Can a CTE use a CTE defined after it?", b: "No — only earlier ones (non-recursive WITH)." },
        { f: "Does BigQuery materialise non-recursive CTEs?", b: "No — it may compute them once per reference." },
        { f: "Quick way to debug a CTE step?", b: "Final query: SELECT * FROM that_step LIMIT 10." }
      ],
      mission: {
        title: "Mission: Monthly sales pipeline",
        steps: [
          "Run the starter query (check the bytes estimate). It builds monthly revenue from completed order items in 2 CTE steps.",
          "Add a third CTE that also counts distinct orders per month, and show average order value = revenue / orders.",
          "Debug practice: temporarily change the final SELECT to SELECT * FROM clean LIMIT 10 to inspect step 1."
        ],
        sql: "WITH\n  clean AS (\n    SELECT order_id, sale_price, DATE_TRUNC(DATE(created_at), MONTH) AS month\n    FROM `bigquery-public-data.thelook_ecommerce.order_items`\n    WHERE status = 'Complete'\n  ),\n  monthly AS (\n    SELECT month, ROUND(SUM(sale_price), 2) AS revenue\n    FROM clean\n    GROUP BY month\n  )\nSELECT *\nFROM monthly\nORDER BY month",
        hint: "In the monthly CTE add COUNT(DISTINCT order_id) AS n_orders, then in the final SELECT compute ROUND(revenue / n_orders, 2) AS aov."
      }
    },
    {
      id: "m07l04",
      title: "Set operations: UNION ALL, INTERSECT, EXCEPT",
      minutes: 9,
      hook: "Stacking sales from two stores, finding SKUs stocked in both warehouses, or SKUs listed but never sold — set operations do these in one line. BigQuery has its own strict syntax here, and it trips up many people.",
      sections: [
        { h: "JOIN goes sideways, set operations go up-down", p: "A JOIN adds **columns** (puts tables side by side). A set operation stacks **rows** (one result on top of another), like pasting a second Excel list under the first.\nBoth queries must have the **same number of columns**, in a matching order, with compatible types." },
        { h: "UNION ALL vs UNION DISTINCT", p: "`UNION ALL` stacks everything and **keeps duplicates**. It is fast.\n`UNION DISTINCT` stacks and then **removes duplicate rows** (extra work).\nIn BigQuery you **must** write ALL or DISTINCT — a bare `UNION` is a syntax error.", code: "SELECT sku FROM delhi_stock\nUNION ALL\nSELECT sku FROM mumbai_stock" },
        { h: "INTERSECT DISTINCT and EXCEPT DISTINCT", p: "`INTERSECT DISTINCT` = rows that appear in **both** results (SKUs stocked in both stores).\n`EXCEPT DISTINCT` = rows in the **first** result but **not** in the second (SKUs in Delhi that Mumbai does not have). Order matters for EXCEPT!\nIn BigQuery these must be written with DISTINCT; there is no INTERSECT ALL / EXCEPT ALL." },
        { h: "Column rules", p: "• Columns are matched by **position**, not by name (unless you add the optional CORRESPONDING / BY NAME modifier). Put them in the same order!\n• Types must match or be coercible (e.g. INT64 and FLOAT64 can combine into FLOAT64; STRING and INT64 cannot — CAST first).\n• The final column names come from the **first** query.\n• ORDER BY / LIMIT at the end apply to the whole combined result." },
        { h: "Mixing different set operations", p: "BigQuery does not let you mix different set operators (e.g. UNION ALL and EXCEPT DISTINCT) in one chain without brackets. Use parentheses to make the order explicit.", code: "(SELECT sku FROM delhi_stock\n UNION ALL\n SELECT sku FROM pune_stock)\nEXCEPT DISTINCT\nSELECT sku FROM discontinued" }
      ],
      example: {
        sql: "WITH\n  delhi AS (\n    SELECT 'SKU-1' AS sku UNION ALL SELECT 'SKU-2' UNION ALL SELECT 'SKU-3'\n  ),\n  mumbai AS (\n    SELECT 'SKU-2' AS sku UNION ALL SELECT 'SKU-3' UNION ALL SELECT 'SKU-4'\n  )\nSELECT 'in both' AS bucket, sku FROM (\n  SELECT sku FROM delhi\n  INTERSECT DISTINCT\n  SELECT sku FROM mumbai\n)\nUNION ALL\nSELECT 'only Delhi', sku FROM (\n  SELECT sku FROM delhi\n  EXCEPT DISTINCT\n  SELECT sku FROM mumbai\n)\nORDER BY bucket, sku",
        explain: "1) Two small stock lists: Delhi has SKU-1,2,3 and Mumbai has SKU-2,3,4.\n2) INTERSECT DISTINCT finds SKUs in both stores: SKU-2 and SKU-3.\n3) EXCEPT DISTINCT finds SKUs in Delhi but not Mumbai: SKU-1.\n4) Each piece is wrapped in a FROM subquery and labelled with a bucket text column, so the two pieces have the same 2 columns.\n5) UNION ALL stacks them; column names come from the first query (bucket, sku). ORDER BY sorts the combined result.",
        result: { cols: ["bucket", "sku"], rows: [["in both", "SKU-2"], ["in both", "SKU-3"], ["only Delhi", "SKU-1"]] }
      },
      bigquery: "GoogleSQL requires an explicit keyword: UNION ALL or UNION DISTINCT — bare UNION fails. INTERSECT and EXCEPT are only available as INTERSECT DISTINCT and EXCEPT DISTINCT. Columns pair up by position and the result takes column names from the first query. Mixing different set operators needs parentheses. Cost: each SELECT in the set operation scans its own table, and UNION DISTINCT adds de-duplication work — prefer UNION ALL when you know there are no duplicates (or duplicates are fine).",
      mistakes: [
        "Writing bare UNION (habit from MySQL/Postgres). Fix: in BigQuery write UNION ALL or UNION DISTINCT.",
        "Putting columns in a different order in the second query (SELECT sku, qty ... UNION ALL SELECT qty, sku ...). Fix: columns match by position — keep the same order.",
        "Combining STRING with INT64 in the same position. Fix: CAST one side so types match, e.g. CAST(store_id AS STRING).",
        "Swapping the sides of EXCEPT DISTINCT. Fix: A EXCEPT DISTINCT B = in A, not in B; reverse it for the other question."
      ],
      remember: [
        "Set operations stack rows; JOINs add columns.",
        "BigQuery: UNION ALL or UNION DISTINCT — never bare UNION.",
        "INTERSECT DISTINCT = in both; EXCEPT DISTINCT = in first, not in second.",
        "Same column count, matched by position; names come from the first query.",
        "Mixing different set operators needs parentheses."
      ],
      quiz: [
        { type: "bug", q: "What is wrong in BigQuery?", code: "SELECT sku FROM `proj.ds.delhi_stock`\nUNION\nSELECT sku FROM `proj.ds.mumbai_stock`", options: ["Table names must not use backticks", "Bare UNION is not allowed — write UNION ALL or UNION DISTINCT", "UNION needs an ON clause", "You cannot select the same column name twice"], answer: 1, why: "GoogleSQL insists you say whether you want duplicates kept (ALL) or removed (DISTINCT). Set operations have no ON clause — that is for JOINs." },
        { type: "predict", q: "How many rows does this return?", code: "SELECT x FROM UNNEST([1, 2, 2]) AS x\nUNION ALL\nSELECT x FROM UNNEST([2, 3]) AS x", options: ["3", "4", "5", "2"], answer: 2, why: "UNION ALL keeps every row: 3 rows (1,2,2) + 2 rows (2,3) = 5. UNION DISTINCT would return 3 rows (1,2,3)." },
        { type: "mcq", q: "Which gives SKUs that are in the catalog but have never been sold?", options: ["catalog UNION ALL sold", "catalog INTERSECT DISTINCT sold", "sold EXCEPT DISTINCT catalog", "catalog EXCEPT DISTINCT sold"], answer: 3, why: "A EXCEPT DISTINCT B returns rows in A that are not in B. Catalog minus sold = never sold. Reversing it would give sold SKUs missing from the catalog." },
        { type: "fill", q: "Complete to find SKUs stocked in BOTH warehouses.", code: "SELECT sku FROM wh_a\nINTERSECT ___\nSELECT sku FROM wh_b", answer: "DISTINCT", why: "In BigQuery INTERSECT must be written as INTERSECT DISTINCT." },
        { type: "tf", q: "In a set operation, BigQuery matches columns by their names, so column order does not matter.", answer: false, why: "Columns are matched by position. If you swap the order, values land in the wrong column (or types clash and you get an error). The output names come from the first query. (Newer GoogleSQL has an optional CORRESPONDING / BY NAME modifier to match by name, but a normal UNION ALL / INTERSECT / EXCEPT matches by position.)" },
        { type: "mcq", q: "Query 1 returns (store STRING, sales INT64). Query 2 returns (store STRING, sales FLOAT64). What happens with UNION ALL?", options: ["Error: types differ", "Works; sales becomes FLOAT64", "Works; sales becomes INT64 and decimals are cut", "Works; sales becomes STRING"], answer: 1, why: "INT64 can be coerced to FLOAT64, so the combined column is FLOAT64. STRING vs INT64 would be an error and need a CAST." },
        { type: "order", q: "Put these in the correct order to write 'all SKUs from Delhi and Pune, minus discontinued ones'.", items: ["Open a bracket", "SELECT sku FROM delhi UNION ALL SELECT sku FROM pune", "Close the bracket", "EXCEPT DISTINCT", "SELECT sku FROM discontinued"], why: "Different set operators can't be mixed without parentheses in BigQuery, so group the UNION ALL first, then subtract with EXCEPT DISTINCT." }
      ],
      cards: [
        { f: "UNION ALL vs UNION DISTINCT?", b: "ALL keeps duplicates; DISTINCT removes them." },
        { f: "Is bare UNION valid in BigQuery?", b: "No — you must write ALL or DISTINCT." },
        { f: "A EXCEPT DISTINCT B returns…?", b: "Distinct rows in A that are not in B." },
        { f: "Set operation columns are matched by…?", b: "Position (not name)." },
        { f: "Where do output column names come from?", b: "The first query." },
        { f: "Mixing UNION ALL with EXCEPT DISTINCT needs…?", b: "Parentheses." }
      ],
      mission: {
        title: "Mission: Brands in Men vs Women",
        steps: [
          "Run the starter query: it lists brands sold in BOTH the Men and Women departments using INTERSECT DISTINCT. Check the bytes estimate.",
          "Change INTERSECT DISTINCT to EXCEPT DISTINCT to see brands only in Men.",
          "Swap the two SELECTs to find brands only in Women.",
          "Bonus: wrap it in SELECT COUNT(*) FROM ( ... ) to count each set."
        ],
        sql: "SELECT brand\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE department = 'Men'\nINTERSECT DISTINCT\nSELECT brand\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE department = 'Women'\nORDER BY brand\nLIMIT 50",
        hint: "If you are unsure of department values, first run SELECT DISTINCT department FROM the products table."
      }
    }
  ]
});

window.CURRICULUM.push({
  id: "m08", order: 8, title: "Window Functions", emoji: "🪟", color: "#FB5607",
  tagline: "The #1 interview topic: rank, compare and run totals without losing a single row.",
  lessons: [
    {
      id: "m08l01",
      title: "OVER(): aggregates that keep every row",
      minutes: 10,
      hook: "\"Show each order AND its share of the store's total\" — GROUP BY can't do that alone. Window functions can, and almost every analytics interview has at least one window question.",
      sections: [
        { h: "GROUP BY squashes, OVER() keeps rows", p: "GROUP BY is like folding a long receipt into a summary: 100 rows become 3 store totals, and the detail rows are gone.\nA **window function** calculates the same kind of total, but writes it **next to every row** — nothing is squashed. The magic word is `OVER( )`.", code: "SELECT\n  order_id, sale_price,\n  SUM(sale_price) OVER () AS grand_total\nFROM `bigquery-public-data.thelook_ecommerce.order_items`" },
        { h: "PARTITION BY = separate groups", p: "`PARTITION BY` splits rows into groups (like GROUP BY), but rows stay. The calculation restarts for each group.\nThe 'window' is simply: the set of rows the function looks at for the current row.", code: "SUM(sales) OVER (PARTITION BY store) AS store_total" },
        { h: "ORDER BY inside OVER = sequence", p: "`ORDER BY` inside OVER tells the function the row sequence. It is required for RANK/DENSE_RANK and LAG/LEAD, and you always want it for ROW_NUMBER and running totals.\nWith an aggregate like SUM, adding ORDER BY turns it into a **running total** (more in lesson 4).\nNote: ORDER BY inside OVER does **not** sort your output — use a normal ORDER BY at the end for that." },
        { h: "Where can window functions go?", p: "Window functions are computed **after** WHERE, GROUP BY and HAVING. So you can use them in SELECT and ORDER BY, but **not in WHERE**. To filter on them, use a CTE/subquery, or BigQuery's `QUALIFY` (lesson 5).\nOrder of work: FROM → WHERE → GROUP BY → HAVING → **window** → QUALIFY → SELECT list output → ORDER BY → LIMIT." }
      ],
      example: {
        sql: "WITH sales AS (\n  SELECT 'Delhi' AS store, 'SKU-1' AS sku, 300 AS amount UNION ALL\n  SELECT 'Delhi', 'SKU-2', 100 UNION ALL\n  SELECT 'Mumbai', 'SKU-1', 400 UNION ALL\n  SELECT 'Mumbai', 'SKU-3', 400\n)\nSELECT\n  store, sku, amount,\n  SUM(amount) OVER (PARTITION BY store) AS store_total,\n  ROUND(100 * amount / SUM(amount) OVER (PARTITION BY store), 1) AS pct_of_store\nFROM sales\nORDER BY store, sku",
        explain: "1) Four sales rows across two stores.\n2) SUM(amount) OVER (PARTITION BY store) adds up amounts per store but keeps all 4 rows: Delhi = 400, Mumbai = 800.\n3) pct_of_store divides each row by its store total: 300/400 = 75%, 100/400 = 25%, 400/800 = 50%.\n4) The final ORDER BY controls display order. With GROUP BY store you'd only get 2 rows and lose the SKU detail.",
        result: { cols: ["store", "sku", "amount", "store_total", "pct_of_store"], rows: [["Delhi", "SKU-1", 300, 400, 75.0], ["Delhi", "SKU-2", 100, 400, 25.0], ["Mumbai", "SKU-1", 400, 800, 50.0], ["Mumbai", "SKU-3", 400, 800, 50.0]] }
      },
      bigquery: "BigQuery calls these 'window function calls' (older docs: analytic functions). Syntax: function(...) OVER (PARTITION BY ... ORDER BY ... frame). You can reuse a window with a named WINDOW clause: ... OVER w ... FROM t WINDOW w AS (PARTITION BY store). Window functions are not allowed in WHERE; BigQuery offers QUALIFY to filter on them. A window with no PARTITION BY over a huge table sends all rows to one worker and can be slow or hit resource limits — partition when you can.",
      mistakes: [
        "Putting a window function in WHERE (WHERE ROW_NUMBER() OVER (...) = 1). Fix: use QUALIFY, or compute it in a CTE and filter outside.",
        "Expecting ORDER BY inside OVER to sort the output. Fix: add a normal ORDER BY at the end of the query.",
        "Adding ORDER BY inside SUM(...) OVER when you wanted a group total — you get a running total instead. Fix: for a plain group total use OVER (PARTITION BY ...) without ORDER BY."
      ],
      remember: [
        "GROUP BY squashes rows; OVER() keeps every row.",
        "PARTITION BY = restart the calculation per group.",
        "ORDER BY inside OVER = sequence for ranking/running totals, not output sorting.",
        "Window functions can't go in WHERE — use QUALIFY or a CTE."
      ],
      quiz: [
        { type: "mcq", q: "A table has 10 rows across 2 stores. How many rows does SELECT store, SUM(sales) OVER (PARTITION BY store) FROM t return?", options: ["2", "1", "10", "20"], answer: 2, why: "Window functions keep every row: 10 rows in, 10 rows out. GROUP BY store would give 2." },
        { type: "tf", q: "ORDER BY inside OVER(...) also sorts the final output of the query.", answer: false, why: "It only sets the sequence the function uses. The output order is only guaranteed by a final ORDER BY clause." },
        { type: "fill", q: "Complete to show each item's category total next to it.", code: "SELECT name, category, retail_price,\n  SUM(retail_price) OVER (___ BY category) AS cat_total\nFROM `bigquery-public-data.thelook_ecommerce.products`", answer: "PARTITION", why: "PARTITION BY category makes the SUM restart for each category while keeping all product rows." },
        { type: "bug", q: "What is wrong?", code: "SELECT order_id, sale_price\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nWHERE sale_price > AVG(sale_price) OVER ()", options: ["AVG cannot be used with OVER", "Window functions are not allowed in WHERE", "OVER () needs PARTITION BY", "sale_price must be cast to FLOAT64"], answer: 1, why: "WHERE runs before window functions are computed. Compute AVG(...) OVER () in a CTE (or use QUALIFY) and filter after. Empty OVER () is valid — it means 'all rows'." },
        { type: "predict", q: "What is store_total for the Pune row?", code: "SELECT store, qty,\n  SUM(qty) OVER (PARTITION BY store) AS store_total\nFROM stock", table: { name: "stock", cols: ["store", "qty"], rows: [["Pune", 5], ["Pune", 7], ["Goa", 3]] }, options: ["5", "12", "15", "7"], answer: 1, why: "The Pune partition has 5 + 7 = 12, and both Pune rows show 12. Goa's row shows 3. 15 would be OVER () (all rows)." },
        { type: "order", q: "Put these steps in the order BigQuery logically evaluates them.", items: ["FROM / JOIN", "WHERE", "GROUP BY and HAVING", "Window functions (OVER)", "QUALIFY", "ORDER BY", "LIMIT"], why: "Window functions run after grouping and before the final sort. That's why WHERE can't see them, but QUALIFY and ORDER BY can." },
        { type: "mcq", q: "Which question needs a window function rather than plain GROUP BY?", options: ["Total sales per store", "Number of orders per day", "Each order with its percentage of that day's sales", "Average price per category"], answer: 2, why: "You need the detail row (each order) AND a group total (the day's sales) side by side — that's exactly what OVER (PARTITION BY day) gives. The others are pure summaries." }
      ],
      cards: [
        { f: "Key difference: GROUP BY vs window function?", b: "GROUP BY collapses rows; window functions keep every row." },
        { f: "What does PARTITION BY do?", b: "Splits rows into groups; the window calculation restarts per group." },
        { f: "What does OVER () with nothing inside mean?", b: "The window is all rows of the result." },
        { f: "Can you use a window function in WHERE?", b: "No — use QUALIFY or a CTE." },
        { f: "Does ORDER BY inside OVER sort the output?", b: "No — only the final ORDER BY does." },
        { f: "Clause to reuse a window definition?", b: "WINDOW w AS (PARTITION BY ... ORDER BY ...), then OVER w." }
      ],
      mission: {
        title: "Mission: Category share of each product",
        steps: [
          "Run the starter query (check the bytes estimate — the products table is small).",
          "Look at pct_of_category: what share of its category's total list price does each product have?",
          "Add a column AVG(retail_price) OVER (PARTITION BY category) and a column showing price minus that average."
        ],
        sql: "SELECT\n  category, name, retail_price,\n  SUM(retail_price) OVER (PARTITION BY category) AS category_total,\n  ROUND(100 * retail_price / SUM(retail_price) OVER (PARTITION BY category), 2) AS pct_of_category\nFROM `bigquery-public-data.thelook_ecommerce.products`\nORDER BY category, retail_price DESC\nLIMIT 100",
        hint: "retail_price - AVG(retail_price) OVER (PARTITION BY category) AS diff_from_avg"
      }
    },
    {
      id: "m08l02",
      title: "ROW_NUMBER, RANK, DENSE_RANK & top-N per group",
      minutes: 10,
      hook: "\"Top 3 best-selling products in each category\" is probably THE most asked SQL interview question. Ranking functions solve it in a few lines.",
      sections: [
        { h: "Three ways to number rows", p: "Always put `ORDER BY` inside OVER (that decides who is #1). RANK and DENSE_RANK require it; ROW_NUMBER without it just numbers rows in a random order.\n• `ROW_NUMBER()` → 1, 2, 3, 4… always unique, even for ties.\n• `RANK()` → ties share a rank, then **skips**: 1, 1, 3.\n• `DENSE_RANK()` → ties share a rank, **no gaps**: 1, 1, 2.\nAnalogy: a race. Two runners tie for gold. RANK says the next is 3rd (Olympic style). DENSE_RANK says the next is 2nd." },
        { h: "See them side by side", p: "Scores 100, 100, 80:\n• ROW_NUMBER: 1, 2, 3 (who gets 1 vs 2 among the tie is not guaranteed)\n• RANK: 1, 1, 3\n• DENSE_RANK: 1, 1, 2", code: "SELECT sku, units,\n  ROW_NUMBER() OVER (ORDER BY units DESC) AS rn,\n  RANK()       OVER (ORDER BY units DESC) AS rnk,\n  DENSE_RANK() OVER (ORDER BY units DESC) AS drnk\nFROM sku_sales" },
        { h: "Top-N per group", p: "Add `PARTITION BY` so ranking restarts in each group, then keep rank <= N. Because you can't filter a window function in WHERE, use a CTE (or QUALIFY, lesson 5).", code: "WITH ranked AS (\n  SELECT category, name, retail_price,\n    ROW_NUMBER() OVER (PARTITION BY category ORDER BY retail_price DESC) AS rn\n  FROM `bigquery-public-data.thelook_ecommerce.products`\n)\nSELECT * FROM ranked WHERE rn <= 3" },
        { h: "Which one should I pick?", p: "• Exactly N rows per group, ties broken somehow → ROW_NUMBER (add a tie-breaker column in ORDER BY to make it repeatable, e.g. `ORDER BY units DESC, sku`).\n• Include everyone tied at the boundary → RANK or DENSE_RANK.\n• \"Nth highest distinct value\" (e.g. 2nd highest price) → DENSE_RANK.\nIn interviews, say out loud how you handle ties — interviewers love that." }
      ],
      example: {
        sql: "WITH sku_sales AS (\n  SELECT 'Tops' AS category, 'Tee' AS sku, 50 AS units UNION ALL\n  SELECT 'Tops', 'Polo', 50 UNION ALL\n  SELECT 'Tops', 'Hoodie', 30 UNION ALL\n  SELECT 'Tops', 'Tank', 10 UNION ALL\n  SELECT 'Jeans', 'Slim', 80 UNION ALL\n  SELECT 'Jeans', 'Bootcut', 20\n)\nSELECT category, sku, units,\n  ROW_NUMBER() OVER (PARTITION BY category ORDER BY units DESC, sku) AS rn,\n  RANK()       OVER (PARTITION BY category ORDER BY units DESC) AS rnk,\n  DENSE_RANK() OVER (PARTITION BY category ORDER BY units DESC) AS drnk\nFROM sku_sales\nORDER BY category, rn",
        explain: "1) PARTITION BY category: ranking restarts for Jeans and Tops.\n2) In Tops, Tee and Polo tie at 50 units. ROW_NUMBER still gives 1 and 2 — the tie-breaker 'sku' (alphabetical) puts Polo first.\n3) RANK gives both 1, then jumps to 3 for Hoodie (one rank skipped).\n4) DENSE_RANK gives both 1, then 2 for Hoodie (no gap).\n5) To keep the top 2 per category you would filter rn <= 2.",
        result: { cols: ["category", "sku", "units", "rn", "rnk", "drnk"], rows: [["Jeans", "Slim", 80, 1, 1, 1], ["Jeans", "Bootcut", 20, 2, 2, 2], ["Tops", "Polo", 50, 1, 1, 1], ["Tops", "Tee", 50, 2, 1, 1], ["Tops", "Hoodie", 30, 3, 3, 2], ["Tops", "Tank", 10, 4, 4, 3]] }
      },
      bigquery: "ROW_NUMBER, RANK, DENSE_RANK, NTILE, PERCENT_RANK and CUME_DIST are 'numbering functions' in GoogleSQL. They take no frame clause (ROWS/RANGE is not allowed with them). RANK and DENSE_RANK need an ORDER BY in OVER. If ORDER BY has ties, ROW_NUMBER's order among tied rows is non-deterministic and can change between runs — add a unique tie-breaker. To filter on the rank, BigQuery supports QUALIFY directly.",
      mistakes: [
        "Using ROW_NUMBER for 'top 3' when ties matter — a tied 3rd product is silently dropped. Fix: use RANK/DENSE_RANK if all tied rows should be kept.",
        "Forgetting PARTITION BY, so you get the top 3 overall instead of per category. Fix: PARTITION BY the group column.",
        "Sorting ASC by mistake (ORDER BY units) and getting the worst sellers ranked first. Fix: ORDER BY units DESC for 'top'.",
        "Filtering rn in the same SELECT's WHERE. Fix: wrap in a CTE or use QUALIFY."
      ],
      remember: [
        "ROW_NUMBER: always unique 1,2,3.",
        "RANK: ties share, then skip (1,1,3).",
        "DENSE_RANK: ties share, no gaps (1,1,2).",
        "Top-N per group = PARTITION BY group ORDER BY metric DESC, keep rank <= N.",
        "Add a tie-breaker column for repeatable ROW_NUMBER."
      ],
      quiz: [
        { type: "predict", q: "What does RANK() OVER (ORDER BY score DESC) return for the scores 90, 90, 70 (in that order)?", code: "SELECT score, RANK() OVER (ORDER BY score DESC) AS r\nFROM t", table: { name: "t", cols: ["score"], rows: [[90], [90], [70]] }, options: ["1, 2, 3", "1, 1, 2", "1, 1, 3", "2, 2, 3"], answer: 2, why: "RANK lets ties share rank 1, then skips to 3 because two rows are already ahead. 1,1,2 would be DENSE_RANK; 1,2,3 would be ROW_NUMBER." },
        { type: "mcq", q: "You need the 2nd highest DISTINCT price in each category. Which function fits best?", options: ["ROW_NUMBER", "RANK", "DENSE_RANK", "COUNT"], answer: 2, why: "DENSE_RANK gives each distinct price a consecutive number, so rank 2 is always the 2nd highest distinct price. With RANK, ties at the top could make rank 2 not exist." },
        { type: "fill", q: "Complete to number products within each category, most expensive first.", code: "SELECT category, name,\n  ROW_NUMBER() OVER (PARTITION BY category ORDER BY retail_price ___) AS rn\nFROM `bigquery-public-data.thelook_ecommerce.products`", answer: "DESC", why: "DESC puts the highest price first, so rn = 1 is the most expensive in each category." },
        { type: "tf", q: "ROW_NUMBER can give two rows the same number if they tie in ORDER BY.", answer: false, why: "ROW_NUMBER is always unique within a partition. With ties it just picks some order (non-deterministic unless you add a tie-breaker)." },
        { type: "bug", q: "Goal: top 3 products by price PER CATEGORY. What is wrong?", code: "WITH r AS (\n  SELECT category, name, retail_price,\n    ROW_NUMBER() OVER (ORDER BY retail_price DESC) AS rn\n  FROM `bigquery-public-data.thelook_ecommerce.products`\n)\nSELECT * FROM r WHERE rn <= 3", options: ["ROW_NUMBER needs an argument", "PARTITION BY category is missing, so it's the top 3 overall", "You can't filter rn in a CTE", "ORDER BY should be ASC"], answer: 1, why: "Without PARTITION BY the numbering runs across the whole table. Add PARTITION BY category so it restarts per category." },
        { type: "order", q: "Put these in the correct order to get the top 5 SKUs per store.", items: ["Aggregate units per store and SKU (GROUP BY)", "Add ROW_NUMBER() OVER (PARTITION BY store ORDER BY units DESC)", "Wrap that in a CTE", "Filter WHERE rn <= 5 in the outer query"], why: "First get one row per store+SKU, then rank within each store, then filter on the rank outside (since WHERE can't see window results directly)." },
        { type: "mcq", q: "Ranks for scores 50, 50, 50, 40 with DENSE_RANK (DESC) are…", options: ["1,1,1,4", "1,1,1,2", "1,2,3,4", "3,3,3,4"], answer: 1, why: "DENSE_RANK never leaves gaps, so 40 gets 2. RANK would give 4 (1,1,1,4)." }
      ],
      cards: [
        { f: "ROW_NUMBER with ties gives…?", b: "Unique numbers 1,2,3 (tie order not guaranteed)." },
        { f: "RANK for 100,100,80?", b: "1, 1, 3" },
        { f: "DENSE_RANK for 100,100,80?", b: "1, 1, 2" },
        { f: "Top-N per group recipe?", b: "Rank with PARTITION BY group ORDER BY metric DESC, then keep rank <= N." },
        { f: "Best function for 'Nth highest distinct value'?", b: "DENSE_RANK" },
        { f: "How to make ROW_NUMBER repeatable?", b: "Add a unique tie-breaker column to ORDER BY." }
      ],
      mission: {
        title: "Mission: Top 3 products per category by revenue",
        steps: [
          "Run the starter query (check the bytes estimate). It sums revenue per product and ranks within each category.",
          "Keep only the top 3 per category by filtering rn <= 3.",
          "Swap ROW_NUMBER for RANK and see if any category now returns more than 3 rows (ties)."
        ],
        sql: "WITH product_rev AS (\n  SELECT p.category, p.name, ROUND(SUM(oi.sale_price), 2) AS revenue\n  FROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  JOIN `bigquery-public-data.thelook_ecommerce.products` AS p\n    ON oi.product_id = p.id\n  WHERE oi.status = 'Complete'\n  GROUP BY p.category, p.name\n),\nranked AS (\n  SELECT *,\n    ROW_NUMBER() OVER (PARTITION BY category ORDER BY revenue DESC, name) AS rn\n  FROM product_rev\n)\nSELECT *\nFROM ranked\nORDER BY category, rn",
        hint: "Add WHERE rn <= 3 to the final SELECT (before ORDER BY)."
      }
    },
    {
      id: "m08l03",
      title: "LAG, LEAD, FIRST_VALUE & LAST_VALUE",
      minutes: 10,
      hook: "\"How did today's sales change vs yesterday?\" and \"How many days between a customer's orders?\" — LAG and LEAD let a row peek at its neighbours. Very common in retail reporting and interviews.",
      sections: [
        { h: "LAG looks back, LEAD looks ahead", p: "Imagine rows as a queue of days. `LAG(col)` grabs the value from the **previous** row; `LEAD(col)` from the **next** row. The order comes from ORDER BY inside OVER.\nThe first row has no previous row, so LAG gives NULL (the last row's LEAD is NULL too).", code: "SELECT day, sales,\n  LAG(sales)  OVER (ORDER BY day) AS prev_day_sales,\n  LEAD(sales) OVER (ORDER BY day) AS next_day_sales\nFROM daily_sales" },
        { h: "Offset and default", p: "`LAG(col, offset, default)`: offset = how many rows back (default 1). default = value to use instead of NULL when there is no such row.\nExample: `LAG(sales, 7)` = same day last week (if you have one row per day).", code: "LAG(sales, 1, 0) OVER (ORDER BY day) AS prev_or_zero" },
        { h: "Day-over-day change", p: "Change = today − yesterday. Percent change = (today − yesterday) / yesterday. Use `SAFE_DIVIDE` so a zero yesterday doesn't crash the query.", code: "sales - LAG(sales) OVER (ORDER BY day) AS dod_change,\nSAFE_DIVIDE(sales - LAG(sales) OVER (ORDER BY day),\n            LAG(sales) OVER (ORDER BY day)) AS dod_pct" },
        { h: "Previous order per customer", p: "Add PARTITION BY user so each customer's history is separate. Then LAG(created_at) gives the customer's previous order time — great for 'days between orders' (repeat-purchase analysis)." },
        { h: "FIRST_VALUE / LAST_VALUE and the frame gotcha", p: "`FIRST_VALUE(col)` = value from the first row of the window; `LAST_VALUE(col)` = from the last row.\n**Gotcha:** with ORDER BY, the default window ends at the **current row**, so LAST_VALUE just returns the current row's value! Fix: add `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.", code: "LAST_VALUE(price) OVER (\n  PARTITION BY sku ORDER BY day\n  ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING\n) AS latest_price" }
      ],
      example: {
        sql: "WITH daily AS (\n  SELECT DATE '2024-03-01' AS day, 100 AS sales UNION ALL\n  SELECT DATE '2024-03-02', 120 UNION ALL\n  SELECT DATE '2024-03-03', 90 UNION ALL\n  SELECT DATE '2024-03-04', 0\n)\nSELECT\n  day, sales,\n  LAG(sales) OVER (ORDER BY day) AS prev_sales,\n  sales - LAG(sales) OVER (ORDER BY day) AS dod_change,\n  ROUND(SAFE_DIVIDE(sales - LAG(sales) OVER (ORDER BY day), LAG(sales) OVER (ORDER BY day)), 2) AS dod_pct,\n  FIRST_VALUE(sales) OVER (ORDER BY day) AS first_day_sales\nFROM daily\nORDER BY day",
        explain: "1) Four days of store sales.\n2) LAG(sales) gives yesterday's sales; March 1 has no yesterday → NULL.\n3) dod_change = today − yesterday: +20, −30, −90.\n4) dod_pct = change / yesterday: 20/100 = 0.2, −30/120 = −0.25, −90/90 = −1.0. Anything with NULL stays NULL.\n5) FIRST_VALUE with ORDER BY day always returns the first day's 100 (the default frame starts at the first row, so FIRST_VALUE is safe; LAST_VALUE is the risky one).",
        result: { cols: ["day", "sales", "prev_sales", "dod_change", "dod_pct", "first_day_sales"], rows: [["2024-03-01", 100, null, null, null, 100], ["2024-03-02", 120, 100, 20, 0.2, 100], ["2024-03-03", 90, 120, -30, -0.25, 100], ["2024-03-04", 0, 90, -90, -1.0, 100]] }
      },
      bigquery: "In GoogleSQL, LAG and LEAD are navigation functions: LAG(value [, offset [, default_value]]) OVER (... ORDER BY ...). They require ORDER BY and do not accept a window frame. FIRST_VALUE, LAST_VALUE and NTH_VALUE do accept a frame, and support IGNORE NULLS / RESPECT NULLS (e.g. LAST_VALUE(price IGNORE NULLS) OVER (...)) — handy to carry the last known stock count forward. LAG/LEAD move by rows, not by dates: if a day is missing in your data, LAG returns the previous existing row, not 'yesterday'.",
      mistakes: [
        "Assuming LAG(sales) is always 'yesterday'. If days are missing, it's the previous available row. Fix: build a complete calendar (e.g. GENERATE_DATE_ARRAY) and LEFT JOIN, or compare dates with DATE_DIFF.",
        "Using LAST_VALUE with ORDER BY and no frame — it returns the current row. Fix: add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING.",
        "Forgetting PARTITION BY user_id for 'previous order per customer', so a customer's first order gets the previous customer's order. Fix: PARTITION BY user_id ORDER BY created_at.",
        "Dividing by LAG(...) with / and crashing on 0. Fix: SAFE_DIVIDE returns NULL instead of an error."
      ],
      remember: [
        "LAG = previous row, LEAD = next row (order from OVER's ORDER BY).",
        "LAG(col, n, default): n rows back, default instead of NULL.",
        "Day-over-day change = value − LAG(value); use SAFE_DIVIDE for %.",
        "LAST_VALUE needs ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING.",
        "LAG moves by rows, not by calendar days."
      ],
      quiz: [
        { type: "predict", q: "What is prev for the row with day 3?", code: "SELECT day, qty,\n  LAG(qty) OVER (ORDER BY day) AS prev\nFROM t", table: { name: "t", cols: ["day", "qty"], rows: [[1, 10], [2, 15], [3, 12]] }, options: ["10", "15", "12", "NULL"], answer: 1, why: "LAG looks one row back in day order. For day 3, the previous row is day 2 with qty 15. Day 1 would get NULL." },
        { type: "mcq", q: "Which gives the same weekday's sales from last week, assuming exactly one row per day with no gaps?", options: ["LEAD(sales, 7) OVER (ORDER BY day)", "LAG(sales, 7) OVER (ORDER BY day)", "LAG(sales) OVER (ORDER BY day DESC)", "FIRST_VALUE(sales) OVER (ORDER BY day)"], answer: 1, why: "LAG with offset 7 goes 7 rows back = 7 days back when there is one row per day. LEAD goes forward. LAG with ORDER BY day DESC actually looks at the next day." },
        { type: "fill", q: "Complete to get each customer's previous order time.", code: "SELECT user_id, created_at,\n  ___(created_at) OVER (PARTITION BY user_id ORDER BY created_at) AS prev_order_at\nFROM `bigquery-public-data.thelook_ecommerce.orders`", answer: "LAG", why: "LAG returns the value from the previous row in the window (the same user's earlier order). LEAD would give the next order." },
        { type: "bug", q: "Goal: show the latest price for each SKU on every row. What is wrong?", code: "SELECT sku, day, price,\n  LAST_VALUE(price) OVER (PARTITION BY sku ORDER BY day) AS latest_price\nFROM price_history", options: ["LAST_VALUE does not exist in BigQuery", "The default frame stops at the current row, so it returns the current price", "PARTITION BY is not allowed with LAST_VALUE", "It must be ORDER BY day DESC LIMIT 1"], answer: 1, why: "With ORDER BY, the default frame is from the start up to the current row (and its ties). So the 'last' row is the current row. Add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING (or use FIRST_VALUE with ORDER BY day DESC)." },
        { type: "tf", q: "LAG(sales, 1, 0) returns 0 instead of NULL for the first row of each partition.", answer: true, why: "The third argument is the default used when the offset row doesn't exist. Note: if the previous row exists but its value is NULL, you still get NULL." },
        { type: "mcq", q: "Why use SAFE_DIVIDE for day-over-day percent change?", options: ["It rounds the result", "It returns NULL instead of an error when yesterday's value is 0", "It is faster than /", "It converts to INT64"], answer: 1, why: "A store with 0 sales yesterday would cause a division-by-zero error with /. SAFE_DIVIDE returns NULL instead, so the query keeps running." },
        { type: "order", q: "Put these in order to compute 'days between a customer's consecutive orders'.", items: ["Select user_id and created_at from orders", "Add LAG(created_at) OVER (PARTITION BY user_id ORDER BY created_at) AS prev_at", "Wrap it in a CTE", "Compute TIMESTAMP_DIFF(created_at, prev_at, DAY) in the outer query"], why: "Get the previous order per customer with LAG, then measure the gap. Doing it in a CTE keeps the outer calculation readable." }
      ],
      cards: [
        { f: "LAG(col) returns…?", b: "col from the previous row in the window order." },
        { f: "LEAD(col) returns…?", b: "col from the next row in the window order." },
        { f: "3rd argument of LAG/LEAD?", b: "Default value when the offset row doesn't exist." },
        { f: "Why does LAST_VALUE often look 'wrong'?", b: "Default frame ends at the current row; widen it to UNBOUNDED FOLLOWING." },
        { f: "Do LAG/LEAD accept a ROWS frame?", b: "No — they require ORDER BY but take no frame." },
        { f: "Does LAG move by calendar days?", b: "No — by rows. Missing days are skipped." }
      ],
      mission: {
        title: "Mission: Daily orders, day-over-day",
        steps: [
          "Run the starter query (check the bytes estimate). It counts orders per day for one month.",
          "Add prev_day = LAG(n_orders) OVER (ORDER BY day) and dod_change = n_orders - prev_day.",
          "Add dod_pct using SAFE_DIVIDE and ROUND to 2 decimals.",
          "Bonus: add LAG(n_orders, 7) to compare with the same weekday last week."
        ],
        sql: "WITH daily AS (\n  SELECT DATE(created_at) AS day, COUNT(*) AS n_orders\n  FROM `bigquery-public-data.thelook_ecommerce.orders`\n  WHERE DATE(created_at) BETWEEN '2023-01-01' AND '2023-01-31'\n  GROUP BY day\n)\nSELECT day, n_orders\nFROM daily\nORDER BY day",
        hint: "ROUND(SAFE_DIVIDE(n_orders - LAG(n_orders) OVER (ORDER BY day), LAG(n_orders) OVER (ORDER BY day)), 2) AS dod_pct"
      }
    },
    {
      id: "m08l04",
      title: "Running totals & moving averages (window frames)",
      minutes: 11,
      hook: "Cumulative sales to date, 7-day moving average of demand, rolling stock levels — frames are how you build them. The 'default frame' gotcha is a classic interview trick question.",
      sections: [
        { h: "A frame = a sliding window of rows", p: "Inside OVER, after ORDER BY, you can say **which rows around the current row** to include. That is the **frame**.\nAnalogy: a ruler sliding down your Excel column. For each row, you sum only what's under the ruler." },
        { h: "Running total", p: "From the very first row up to the current row:", code: "SUM(sales) OVER (\n  ORDER BY day\n  ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n) AS running_total" },
        { h: "Moving average", p: "A 7-day moving average = the current row plus the 6 before it. It smooths daily noise so you can see the trend (great for demand planning).\n`n PRECEDING` = n rows before; `n FOLLOWING` = n rows after; `CURRENT ROW` = this row.", code: "AVG(units) OVER (\n  PARTITION BY sku\n  ORDER BY day\n  ROWS BETWEEN 6 PRECEDING AND CURRENT ROW\n) AS units_7d_avg" },
        { h: "ROWS vs RANGE", p: "**ROWS** counts physical rows: '6 PRECEDING' = 6 rows back.\n**RANGE** works on the ORDER BY **value**: all rows whose value is within the range, and **tied rows (same value) are included together**.\nWith RANGE and a number offset, ORDER BY must be a single numeric expression. Trick for 'last 7 calendar days' even with missing days: ORDER BY UNIX_DATE(day) RANGE BETWEEN 6 PRECEDING AND CURRENT ROW.", code: "SUM(sales) OVER (\n  ORDER BY UNIX_DATE(day)\n  RANGE BETWEEN 6 PRECEDING AND CURRENT ROW\n) AS sales_last_7_days" },
        { h: "The default frame gotcha", p: "If you write ORDER BY in OVER and **no frame**, BigQuery uses `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`.\nBecause it's RANGE, rows with the **same** ORDER BY value are summed together. Two orders on the same day? Both rows show the same running total (including both). Write `ROWS ...` explicitly when you want row-by-row behaviour.\nWithout ORDER BY, the default frame is the whole partition." }
      ],
      example: {
        sql: "WITH sales AS (\n  SELECT DATE '2024-01-01' AS day, 10 AS amount UNION ALL\n  SELECT DATE '2024-01-02', 20 UNION ALL\n  SELECT DATE '2024-01-02', 5 UNION ALL\n  SELECT DATE '2024-01-03', 30\n)\nSELECT\n  day, amount,\n  SUM(amount) OVER (ORDER BY day) AS default_frame,\n  SUM(amount) OVER (ORDER BY day, amount DESC\n    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS rows_running,\n  AVG(amount) OVER (ORDER BY day, amount DESC\n    ROWS BETWEEN 1 PRECEDING AND CURRENT ROW) AS moving_avg_2\nFROM sales\nORDER BY day, amount DESC",
        explain: "1) Jan 2 has two rows (20 and 5) — a tie on day.\n2) default_frame (no frame written → RANGE ... CURRENT ROW): both Jan 2 rows include each other: 10+20+5 = 35 on both.\n3) rows_running uses ROWS, so it grows row by row: 10, 30, 35, 65. (amount DESC was added to ORDER BY so the order is repeatable.)\n4) moving_avg_2 averages the current row and 1 row before: 10, (10+20)/2 = 15, (20+5)/2 = 12.5, (5+30)/2 = 17.5.",
        result: { cols: ["day", "amount", "default_frame", "rows_running", "moving_avg_2"], rows: [["2024-01-01", 10, 10, 10, 10.0], ["2024-01-02", 20, 35, 30, 15.0], ["2024-01-02", 5, 35, 35, 12.5], ["2024-01-03", 30, 65, 65, 17.5]] }
      },
      bigquery: "Frame syntax in GoogleSQL: {ROWS | RANGE} BETWEEN start AND end, where start/end are UNBOUNDED PRECEDING, n PRECEDING, CURRENT ROW, n FOLLOWING, UNBOUNDED FOLLOWING. Default with ORDER BY: RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW; without ORDER BY: the whole partition. RANGE with a numeric offset needs exactly one numeric ORDER BY expression (dates won't work directly — convert with UNIX_DATE, or UNIX_SECONDS for timestamps). Frames are allowed with aggregate functions and FIRST_VALUE/LAST_VALUE/NTH_VALUE, but not with ROW_NUMBER/RANK/LAG/LEAD.",
      mistakes: [
        "Relying on the default frame for a running total when ORDER BY has ties — tied rows jump together. Fix: write ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW and add a tie-breaker.",
        "Calling ROWS BETWEEN 6 PRECEDING AND CURRENT ROW a '7-day average' when days are missing — it's 7 rows, not 7 days. Fix: fill missing days with a calendar, or use RANGE on UNIX_DATE(day).",
        "Writing RANGE BETWEEN 6 PRECEDING ... with ORDER BY a DATE column → error. Fix: ORDER BY UNIX_DATE(day).",
        "Forgetting PARTITION BY sku in a per-SKU moving average, so it mixes SKUs. Fix: PARTITION BY the entity."
      ],
      remember: [
        "Frame = which rows around the current row to include.",
        "Running total: ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW.",
        "7-row moving avg: ROWS BETWEEN 6 PRECEDING AND CURRENT ROW.",
        "Default with ORDER BY = RANGE ... CURRENT ROW → ties are lumped together.",
        "ROWS counts rows; RANGE uses the ORDER BY value."
      ],
      quiz: [
        { type: "mcq", q: "What is the default frame when OVER has ORDER BY but no frame clause?", options: ["ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING", "RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW", "ROWS BETWEEN 1 PRECEDING AND CURRENT ROW", "Only the current row"], answer: 1, why: "With ORDER BY, the default is RANGE from the start to the current row — which includes tied rows (peers). Without ORDER BY it's the whole partition." },
        { type: "predict", q: "What is run for the second row (day 2, qty 4)?", code: "SELECT day, qty,\n  SUM(qty) OVER (ORDER BY day) AS run\nFROM t", table: { name: "t", cols: ["day", "qty"], rows: [[1, 3], [2, 4], [2, 6], [3, 1]] }, options: ["7", "13", "3", "14"], answer: 1, why: "No frame written → RANGE default. Both day-2 rows are peers, so both include 3 + 4 + 6 = 13. With ROWS you'd get 7 for that row." },
        { type: "fill", q: "Complete for a 3-row moving average (current + 2 before).", code: "AVG(units) OVER (\n  ORDER BY day\n  ROWS BETWEEN 2 ___ AND CURRENT ROW\n)", answer: "PRECEDING", why: "'2 PRECEDING' means two rows before the current one. Together with CURRENT ROW that's 3 rows." },
        { type: "bug", q: "What is wrong?", code: "SELECT day,\n  SUM(sales) OVER (\n    ORDER BY day\n    RANGE BETWEEN 6 PRECEDING AND CURRENT ROW\n  ) AS last_7d\nFROM daily_sales  -- day is a DATE column", options: ["SUM can't have a frame", "RANGE with a numeric offset needs a numeric ORDER BY; DATE fails — use UNIX_DATE(day)", "PRECEDING must be FOLLOWING", "RANGE is not supported in BigQuery"], answer: 1, why: "BigQuery's RANGE with an offset requires one numeric ORDER BY expression. UNIX_DATE(day) turns the date into a day number, so 6 PRECEDING means 6 days back." },
        { type: "tf", q: "ROWS BETWEEN 6 PRECEDING AND CURRENT ROW always covers exactly the last 7 calendar days.", answer: false, why: "It covers 7 rows. If some days have no row (no sales), the window stretches further back in time. Use a complete calendar or RANGE on UNIX_DATE." },
        { type: "order", q: "Put the parts of a frame-based window call in the correct order.", items: ["SUM(sales)", "OVER (", "PARTITION BY store", "ORDER BY day", "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW", ")"], why: "Function, OVER, then PARTITION BY, ORDER BY, and the frame last, all inside the brackets." },
        { type: "mcq", q: "Which function can NOT take a ROWS/RANGE frame?", options: ["SUM", "AVG", "LAST_VALUE", "ROW_NUMBER"], answer: 3, why: "Numbering functions like ROW_NUMBER (and LAG/LEAD) don't accept frames. Aggregates and FIRST_VALUE/LAST_VALUE do." }
      ],
      cards: [
        { f: "Running total frame?", b: "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW" },
        { f: "Default frame with ORDER BY?", b: "RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW" },
        { f: "Default frame without ORDER BY?", b: "The whole partition." },
        { f: "ROWS vs RANGE in one line?", b: "ROWS counts physical rows; RANGE uses ORDER BY values and includes ties." },
        { f: "RANGE over dates in BigQuery?", b: "ORDER BY UNIX_DATE(day) RANGE BETWEEN n PRECEDING AND CURRENT ROW." },
        { f: "7-row moving average frame?", b: "ROWS BETWEEN 6 PRECEDING AND CURRENT ROW" }
      ],
      mission: {
        title: "Mission: Running revenue & 7-day trend",
        steps: [
          "Run the starter query (check bytes). It builds daily revenue for Q1 2023.",
          "Add a running total with ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW.",
          "Add a 7-row moving average, and a 7-calendar-day sum using RANGE on UNIX_DATE(day). Do they ever differ?"
        ],
        sql: "WITH daily AS (\n  SELECT DATE(created_at) AS day, ROUND(SUM(sale_price), 2) AS revenue\n  FROM `bigquery-public-data.thelook_ecommerce.order_items`\n  WHERE status = 'Complete'\n    AND DATE(created_at) BETWEEN '2023-01-01' AND '2023-03-31'\n  GROUP BY day\n)\nSELECT day, revenue\nFROM daily\nORDER BY day",
        hint: "SUM(revenue) OVER (ORDER BY UNIX_DATE(day) RANGE BETWEEN 6 PRECEDING AND CURRENT ROW) — it differs from the ROWS version only if some days are missing."
      }
    },
    {
      id: "m08l05",
      title: "QUALIFY, dedup, NTILE & gaps-and-islands",
      minutes: 12,
      hook: "Duplicate rows from repeated data loads are a daily headache for data engineers. QUALIFY + ROW_NUMBER removes them in one line — a BigQuery superpower that interviewers love to see.",
      sections: [
        { h: "QUALIFY = WHERE for window functions", p: "WHERE filters rows before windows are computed. `QUALIFY` filters **after**, so it can use window results directly. No extra CTE needed.\nIt comes after WHERE / GROUP BY / HAVING in the query.", code: "SELECT category, name, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE retail_price > 0\nQUALIFY ROW_NUMBER() OVER (PARTITION BY category ORDER BY retail_price DESC) <= 3" },
        { h: "The dedup pattern: keep the latest row per key", p: "Problem: a stock table got loaded twice, or each SKU has many updates and you want only the latest.\nRecipe: number rows per key, newest first, keep number 1. Memorise this — you will use it constantly.", code: "SELECT *\nFROM stock_snapshots\nWHERE sku IS NOT NULL\nQUALIFY ROW_NUMBER() OVER (\n  PARTITION BY sku\n  ORDER BY updated_at DESC\n) = 1" },
        { h: "NTILE and PERCENT_RANK", p: "`NTILE(4) OVER (ORDER BY revenue DESC)` splits rows into 4 roughly equal buckets (quartiles): 1 = top 25%. Great for ABC analysis of SKUs.\n`PERCENT_RANK()` gives a value from 0 to 1: (rank − 1) / (rows − 1). 0 = first, 1 = last.\n`CUME_DIST()` = share of rows at or before this row." },
        { h: "Gaps-and-islands (intro)", p: "Question: \"Find each streak of consecutive days a SKU was out of stock.\" Each streak is an **island**; missing days are **gaps**.\nTrick: for consecutive days, `day − ROW_NUMBER()` stays **constant** within a streak. Group by that constant to get each island's start and end.", code: "WITH oos AS (\n  SELECT sku, day,\n    ROW_NUMBER() OVER (PARTITION BY sku ORDER BY day) AS rn\n  FROM out_of_stock_days\n)\nSELECT sku, MIN(day) AS start_day, MAX(day) AS end_day, COUNT(*) AS days\nFROM oos\nGROUP BY sku, DATE_SUB(day, INTERVAL rn DAY)" }
      ],
      example: {
        sql: "WITH stock_snapshots AS (\n  SELECT 'SKU-1' AS sku, 40 AS qty, TIMESTAMP '2024-05-01 09:00:00' AS updated_at UNION ALL\n  SELECT 'SKU-1', 35, TIMESTAMP '2024-05-01 18:00:00' UNION ALL\n  SELECT 'SKU-2', 12, TIMESTAMP '2024-05-01 10:00:00' UNION ALL\n  SELECT 'SKU-2', 12, TIMESTAMP '2024-05-01 10:00:00' UNION ALL\n  SELECT 'SKU-3', 0, TIMESTAMP '2024-05-01 08:00:00'\n)\nSELECT sku, qty, updated_at\nFROM stock_snapshots\nWHERE TRUE\nQUALIFY ROW_NUMBER() OVER (PARTITION BY sku ORDER BY updated_at DESC) = 1\nORDER BY sku",
        explain: "1) SKU-1 has two snapshots; SKU-2 was loaded twice (exact duplicate); SKU-3 has one row.\n2) ROW_NUMBER restarts per SKU and gives 1 to the newest updated_at.\n3) QUALIFY ... = 1 keeps one row per SKU: SKU-1's 18:00 snapshot (35), one copy of SKU-2, and SKU-3.\n4) WHERE TRUE does nothing — it's just a harmless habit some teams use alongside QUALIFY. Timestamps display in UTC.",
        result: { cols: ["sku", "qty", "updated_at"], rows: [["SKU-1", 35, "2024-05-01 18:00:00 UTC"], ["SKU-2", 12, "2024-05-01 10:00:00 UTC"], ["SKU-3", 0, "2024-05-01 08:00:00 UTC"]] }
      },
      bigquery: "QUALIFY is supported in BigQuery (and Snowflake/Databricks) but not in many other databases like MySQL or SQL Server, where you'd use a CTE instead. Clause order: SELECT ... FROM ... WHERE ... GROUP BY ... HAVING ... QUALIFY ... ORDER BY ... LIMIT. QUALIFY can use a window function directly or a window column alias from SELECT. For dedup, ROW_NUMBER guarantees exactly one row per key; RANK would keep all tied rows. If two rows tie on updated_at, the kept row is arbitrary — add a tie-breaker. NTILE, PERCENT_RANK and CUME_DIST are numbering functions (ORDER BY required, no frame).",
      mistakes: [
        "Using RANK() = 1 for dedup — exact duplicates both get rank 1 and both survive. Fix: use ROW_NUMBER() = 1.",
        "Ordering ASC when you want the latest row (keeps the oldest). Fix: ORDER BY updated_at DESC.",
        "Writing the window filter in WHERE. Fix: move it to QUALIFY (after WHERE/GROUP BY/HAVING).",
        "In gaps-and-islands, using ROW_NUMBER without PARTITION BY sku, which mixes SKUs' streaks. Fix: PARTITION BY the entity, and make sure there is one row per entity per day (dedupe first)."
      ],
      remember: [
        "QUALIFY filters on window function results (after WHERE/GROUP BY/HAVING).",
        "Dedup: QUALIFY ROW_NUMBER() OVER (PARTITION BY key ORDER BY ts DESC) = 1.",
        "NTILE(n) = n equal buckets; PERCENT_RANK = (rank−1)/(rows−1).",
        "Gaps-and-islands: date − ROW_NUMBER is constant inside a streak."
      ],
      quiz: [
        { type: "fill", q: "Complete to keep only the latest order per user.", code: "SELECT user_id, order_id, created_at\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE user_id IS NOT NULL\n___ ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) = 1", answer: "QUALIFY", why: "QUALIFY filters on window results. WHERE can't, because it runs before window functions." },
        { type: "mcq", q: "Why is ROW_NUMBER preferred over RANK for removing exact duplicates?", options: ["RANK is slower", "Duplicates tie, so RANK gives both rank 1 and both are kept", "RANK needs PARTITION BY", "ROW_NUMBER sorts the output"], answer: 1, why: "Exact duplicates have identical ORDER BY values, so RANK = 1 for both. ROW_NUMBER is always unique, so exactly one row per key survives." },
        { type: "order", q: "Put these clauses in the order they must appear in a BigQuery query.", items: ["SELECT", "FROM", "WHERE", "GROUP BY", "HAVING", "QUALIFY", "ORDER BY"], why: "QUALIFY comes after HAVING and before ORDER BY — matching its place in logical processing: after windows are computed." },
        { type: "predict", q: "What does NTILE(2) OVER (ORDER BY sales DESC) give for these 4 SKUs (sales 90, 70, 50, 10)?", code: "SELECT sku, sales,\n  NTILE(2) OVER (ORDER BY sales DESC) AS bucket\nFROM t", table: { name: "t", cols: ["sku", "sales"], rows: [["A", 90], ["B", 70], ["C", 50], ["D", 10]] }, options: ["1, 1, 2, 2", "1, 2, 1, 2", "2, 2, 1, 1", "1, 2, 3, 4"], answer: 0, why: "NTILE(2) splits the ordered rows into 2 equal buckets: the top two sellers get bucket 1, the bottom two bucket 2." },
        { type: "tf", q: "In gaps-and-islands, DATE_SUB(day, INTERVAL ROW_NUMBER DAY) gives the same value for every day in an unbroken streak.", answer: true, why: "Each next day adds +1 to both day and the row number, so their difference stays fixed. When a gap appears, day jumps more than the row number and a new constant (new island) starts." },
        { type: "bug", q: "Goal: latest stock snapshot per SKU. What is wrong?", code: "SELECT sku, qty, updated_at\nFROM stock_snapshots\nWHERE TRUE\nQUALIFY ROW_NUMBER() OVER (PARTITION BY sku ORDER BY updated_at) = 1", options: ["QUALIFY can't use ROW_NUMBER", "ORDER BY updated_at is ascending, so it keeps the OLDEST snapshot", "WHERE TRUE is a syntax error", "PARTITION BY should be on qty"], answer: 1, why: "ASC is the default, so row 1 is the oldest. Use ORDER BY updated_at DESC for the latest." },
        { type: "mcq", q: "PERCENT_RANK() for the first row of 5 rows (no ties) is…", options: ["0.2", "1", "0", "0.25"], answer: 2, why: "PERCENT_RANK = (rank − 1) / (rows − 1) = (1 − 1) / 4 = 0. The last row gets 1." }
      ],
      cards: [
        { f: "What does QUALIFY filter on?", b: "Results of window functions (after WHERE/GROUP BY/HAVING)." },
        { f: "Dedup pattern (latest per key)?", b: "QUALIFY ROW_NUMBER() OVER (PARTITION BY key ORDER BY ts DESC) = 1" },
        { f: "NTILE(4) does what?", b: "Splits ordered rows into 4 roughly equal buckets (quartiles)." },
        { f: "PERCENT_RANK formula?", b: "(rank − 1) / (rows in partition − 1)" },
        { f: "Gaps-and-islands key trick?", b: "date − ROW_NUMBER() is constant within a streak; group by it." },
        { f: "Why not RANK for dedup?", b: "Exact duplicates tie and all get rank 1." }
      ],
      mission: {
        title: "Mission: Each customer's latest order",
        steps: [
          "Run the starter query (check bytes). It keeps only each user's most recent order using QUALIFY.",
          "Verify: COUNT(*) of the result should equal COUNT(DISTINCT user_id) in orders.",
          "Change it to keep each user's FIRST order instead.",
          "Bonus: in a new query, use NTILE(4) OVER (ORDER BY total_spend DESC) on per-user spend to find your top 25% customers."
        ],
        sql: "SELECT user_id, order_id, status, created_at\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE user_id IS NOT NULL\nQUALIFY ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC, order_id DESC) = 1\nORDER BY created_at DESC\nLIMIT 100",
        hint: "For the first order, change created_at DESC to created_at ASC (and order_id ASC as the tie-breaker)."
      }
    }
  ]
});

window.CURRICULUM.push({
  id: "m09", order: 9, title: "Nested Data: STRUCT, ARRAY, UNNEST & JSON", emoji: "🪆", color: "#06D6A0",
  tagline: "Boxes inside boxes — the BigQuery skill that makes GA4 and event data finally make sense.",
  lessons: [
    {
      id: "m09l01",
      title: "STRUCT: a mini-row inside a column",
      minutes: 8,
      hook: "GA4 and many modern data sources store fields like geo.country and device.category as STRUCTs. If you can't read dot notation, you can't query them — and BigQuery-heavy interviews expect it.",
      sections: [
        { h: "What is a STRUCT?", p: "A **STRUCT** is a group of named fields packed into **one column** — like a small labelled box.\nAnalogy: a shipping label on a carton. One label, but it holds several fields: city, pincode, region.\nIn BigQuery the type looks like `STRUCT<city STRING, region STRING>`." },
        { h: "Read fields with dot notation", p: "Use `column.field` to read a field. For nested boxes, keep adding dots: `a.b.c`.\nIn GA4 data, `geo` is a STRUCT, so you write `geo.country`, `device.category`.", code: "SELECT geo.country, device.category, event_name\nFROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_20210101`\nLIMIT 10" },
        { h: "Create a STRUCT", p: "Use `STRUCT(value AS name, ...)`. You can also give exact types: `STRUCT<sku STRING, qty INT64>('A1', 5)`.\nUse `struct_col.*` to spread all fields into separate columns.", code: "SELECT\n  STRUCT('SKU-1' AS sku, 12 AS qty) AS item,\n  STRUCT<city STRING, region STRING>('Pune', 'West') AS store" },
        { h: "Why does BigQuery use STRUCTs?", p: "They keep related fields together and avoid extra tables and JOINs. BigQuery is a **columnar** store: reading `geo.country` reads only that one field, not the whole STRUCT — so it's cheap. Selecting `geo` (the whole box) reads all its fields." }
      ],
      example: {
        sql: "WITH orders AS (\n  SELECT 1 AS order_id,\n    STRUCT('Pune' AS city, 'West' AS region) AS store,\n    STRUCT('SKU-9' AS sku, 3 AS qty) AS item\n  UNION ALL\n  SELECT 2,\n    STRUCT('Delhi' AS city, 'North' AS region),\n    STRUCT('SKU-4' AS sku, 1 AS qty)\n)\nSELECT\n  order_id,\n  store.city,\n  store.region,\n  item.sku,\n  item.qty\nFROM orders\nORDER BY order_id",
        explain: "1) Each order has two STRUCT columns: store (city, region) and item (sku, qty).\n2) In the second UNION ALL branch the field names are copied from the first branch, so names in the first branch are what count.\n3) store.city reads just the city field; the output column is named city.\n4) The result is a normal flat table — dot notation 'opens the box'.",
        result: { cols: ["order_id", "city", "region", "sku", "qty"], rows: [[1, "Pune", "West", "SKU-9", 3], [2, "Delhi", "North", "SKU-4", 1]] }
      },
      bigquery: "In the BigQuery schema a STRUCT appears as type RECORD with mode NULLABLE (a repeated one is an ARRAY of STRUCTs: RECORD / REPEATED). Dot notation works to any depth. Billing is per column read: selecting geo.country scans only that leaf field. Other databases (MySQL, SQL Server) don't have a STRUCT type, so this is very BigQuery-flavoured. In the console, STRUCT results are shown with field names like store.city in the results header.",
      mistakes: [
        "Treating a STRUCT like a table and trying to JOIN it. Fix: just use dot notation — a STRUCT is a single value in the row.",
        "Writing geo['country'] or geo->country. Fix: BigQuery uses geo.country.",
        "SELECT geo when you only need country — you pay for all fields. Fix: select geo.country.",
        "Confusing a STRUCT with an ARRAY of STRUCTs (like event_params). Fix: dot notation works directly on a STRUCT; an ARRAY must be UNNESTed first (later lessons)."
      ],
      remember: [
        "STRUCT = named fields packed in one column (a labelled box).",
        "Read with dots: geo.country, a.b.c.",
        "Create with STRUCT(value AS name, ...).",
        "In schemas a STRUCT shows as RECORD."
      ],
      quiz: [
        { type: "mcq", q: "In GA4 data, how do you read the country from the geo STRUCT?", options: ["geo['country']", "geo.country", "UNNEST(geo).country", "geo->country"], answer: 1, why: "STRUCT fields are read with dot notation. UNNEST is for arrays, and the other syntaxes are from other languages/databases." },
        { type: "tf", q: "A STRUCT is shown as type RECORD in the BigQuery table schema.", answer: true, why: "RECORD is the schema name for STRUCT. With mode REPEATED it's an ARRAY of STRUCTs." },
        { type: "fill", q: "Complete to create a struct column called item.", code: "SELECT ___('SKU-1' AS sku, 5 AS qty) AS item", answer: "STRUCT", why: "STRUCT(value AS field_name, ...) builds a struct with named fields." },
        { type: "predict", q: "What does this return?", code: "SELECT s.qty * 2 AS double_qty\nFROM (SELECT STRUCT('A' AS sku, 7 AS qty) AS s)", options: ["14", "7", "An error: you must UNNEST s", "NULL"], answer: 0, why: "s is a single STRUCT value. s.qty = 7, so 7 × 2 = 14. No UNNEST needed — that's only for arrays." },
        { type: "bug", q: "What is wrong?", code: "SELECT device.category, COUNT(*) AS events\nFROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_20210101`\nCROSS JOIN UNNEST(device) AS d\nGROUP BY 1", options: ["COUNT(*) is not allowed with STRUCTs", "device is a STRUCT, not an ARRAY, so UNNEST(device) fails; just use device.category", "GROUP BY 1 is not allowed", "The table name needs a wildcard"], answer: 1, why: "UNNEST takes an ARRAY. device is a single STRUCT per row, so read it directly with device.category and drop the CROSS JOIN." },
        { type: "mcq", q: "Why is SELECT geo.country cheaper than SELECT geo?", options: ["It isn't — they cost the same", "BigQuery bills per column read, and a nested field is stored as its own column", "Dot notation uses the cache", "geo.country is pre-aggregated"], answer: 1, why: "BigQuery is columnar: each leaf field of a STRUCT is stored separately. Reading one field scans fewer bytes than reading the whole STRUCT." }
      ],
      cards: [
        { f: "What is a STRUCT?", b: "A group of named fields stored together in one column." },
        { f: "How to read a STRUCT field?", b: "Dot notation: col.field (e.g. geo.country)." },
        { f: "Function to build a STRUCT?", b: "STRUCT(value AS name, ...)" },
        { f: "Schema name for STRUCT?", b: "RECORD" },
        { f: "Spread all fields of a STRUCT into columns?", b: "SELECT s.*" },
        { f: "Do you UNNEST a plain STRUCT?", b: "No — UNNEST is only for ARRAYs." }
      ],
      mission: {
        title: "Mission: Explore GA4 STRUCTs",
        steps: [
          "Open the ga4_obfuscated_sample_ecommerce dataset in the Explorer and look at the schema of events_20210101: find geo and device (type RECORD).",
          "Run the starter query (check bytes — one daily table is small).",
          "Add geo.city to the SELECT and GROUP BY to see which cities send the most events."
        ],
        sql: "SELECT geo.country, device.category, COUNT(*) AS events\nFROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_20210101`\nGROUP BY geo.country, device.category\nORDER BY events DESC\nLIMIT 20",
        hint: "Click the table, open the Schema tab, and expand the geo RECORD to see its fields."
      }
    },
    {
      id: "m09l02",
      title: "ARRAY: lists inside a row",
      minutes: 9,
      hook: "One order, many items. One product, many tags. BigQuery can store the whole list in a single cell — an ARRAY. Knowing how to build and index arrays is the gateway to UNNEST and GA4.",
      sections: [
        { h: "What is an ARRAY?", p: "An **ARRAY** is an ordered list of values of the **same type**, stored in one cell. Like a shopping basket: one basket (row), many items inside.\nCreate one with square brackets: `['Tee', 'Jeans']`, or typed: `ARRAY<INT64>[1, 2, 3]`.", code: "SELECT\n  ['Tee', 'Jeans', 'Socks'] AS basket,\n  ARRAY<INT64>[] AS empty_list" },
        { h: "How long is it? ARRAY_LENGTH", p: "`ARRAY_LENGTH(arr)` counts elements. An empty array gives 0; a NULL array gives NULL." },
        { h: "Pick one element: OFFSET vs ORDINAL", p: "• `arr[OFFSET(0)]` → first element (**0-based**, like counting from zero).\n• `arr[ORDINAL(1)]` → first element (**1-based**, human counting).\n• Out of range → **error**. Use `SAFE_OFFSET` / `SAFE_ORDINAL` to get NULL instead.", code: "SELECT\n  basket[OFFSET(0)]      AS first_0based,\n  basket[ORDINAL(1)]     AS first_1based,\n  basket[SAFE_OFFSET(9)] AS missing_is_null\nFROM (SELECT ['Tee', 'Jeans', 'Socks'] AS basket)" },
        { h: "GENERATE_ARRAY & friends", p: "`GENERATE_ARRAY(start, end, step)` makes a number series (end included): `GENERATE_ARRAY(1, 10, 3)` → [1, 4, 7, 10].\n`GENERATE_DATE_ARRAY('2024-01-01', '2024-01-07', INTERVAL 1 DAY)` makes a calendar — perfect for filling missing days in sales reports.\nUseful extras: `'Tee' IN UNNEST(basket)` (membership test), `ARRAY_TO_STRING(basket, ', ')`, `ARRAY_CONCAT(a, b)`." },
        { h: "Array rules", p: "• All elements must have the same type.\n• No array directly inside an array (`ARRAY<ARRAY<...>>` is not allowed) — wrap the inner one in a STRUCT.\n• An array in the **final result** can't contain NULL elements (error), though it can inside the query." }
      ],
      example: {
        sql: "WITH baskets AS (\n  SELECT 1 AS order_id, ['Tee', 'Jeans', 'Socks'] AS items UNION ALL\n  SELECT 2, ['Cap'] UNION ALL\n  SELECT 3, ARRAY<STRING>[]\n)\nSELECT\n  order_id,\n  ARRAY_LENGTH(items) AS n_items,\n  items[SAFE_OFFSET(0)] AS first_item,\n  items[SAFE_ORDINAL(2)] AS second_item,\n  'Cap' IN UNNEST(items) AS has_cap\nFROM baskets\nORDER BY order_id",
        explain: "1) Three baskets: 3 items, 1 item, and an empty basket.\n2) ARRAY_LENGTH counts: 3, 1, 0.\n3) SAFE_OFFSET(0) = first element (0-based); for the empty basket it gives NULL instead of an error.\n4) SAFE_ORDINAL(2) = second element (1-based): Jeans, then NULL, NULL.\n5) 'Cap' IN UNNEST(items) checks if the list contains 'Cap'.",
        result: { cols: ["order_id", "n_items", "first_item", "second_item", "has_cap"], rows: [[1, 3, "Tee", "Jeans", false], [2, 1, "Cap", null, true], [3, 0, null, null, false]] }
      },
      bigquery: "In the schema, an ARRAY column has mode REPEATED. BigQuery does not allow ARRAY<ARRAY<T>> — use ARRAY<STRUCT<inner ARRAY<T>>> instead. A query result can't contain an array with a NULL element (error), and a NULL array is returned as an empty array []. OFFSET/ORDINAL out of range raises an error; SAFE_OFFSET/SAFE_ORDINAL return NULL. GENERATE_ARRAY includes the end value. Many other databases (MySQL, SQL Server) have no ARRAY type at all, so this is BigQuery-specific knowledge.",
      mistakes: [
        "Using OFFSET(1) for the first element. Fix: OFFSET is 0-based → OFFSET(0); or use ORDINAL(1).",
        "Using OFFSET on a possibly short/empty array and crashing the query. Fix: SAFE_OFFSET / SAFE_ORDINAL return NULL.",
        "Mixing types: [1, 'two']. Fix: all elements must share a type — CAST them.",
        "Using ARRAY_AGG or [x, y] with NULLs and getting an error in the final result. Fix: filter NULLs (e.g. ARRAY_AGG(x IGNORE NULLS))."
      ],
      remember: [
        "ARRAY = ordered list of same-type values in one cell; schema mode REPEATED.",
        "OFFSET is 0-based, ORDINAL is 1-based; SAFE_ versions return NULL.",
        "ARRAY_LENGTH([]) = 0.",
        "GENERATE_ARRAY / GENERATE_DATE_ARRAY build series (end included).",
        "No arrays of arrays; no NULL elements in final results."
      ],
      quiz: [
        { type: "predict", q: "What does this return?", code: "SELECT ['a', 'b', 'c'][OFFSET(1)] AS x", options: ["a", "b", "c", "An error"], answer: 1, why: "OFFSET is 0-based: OFFSET(0) = 'a', OFFSET(1) = 'b'. ORDINAL(1) would be 'a'." },
        { type: "mcq", q: "Which returns NULL instead of an error when the index is out of range?", options: ["arr[OFFSET(5)]", "arr[ORDINAL(5)]", "arr[SAFE_OFFSET(5)]", "ARRAY_LENGTH(arr, 5)"], answer: 2, why: "SAFE_OFFSET (and SAFE_ORDINAL) return NULL for missing positions. Plain OFFSET/ORDINAL raise an error." },
        { type: "fill", q: "Complete to get the number of tags on each product.", code: "SELECT sku, ___(tags) AS n_tags\nFROM product_tags", answer: "ARRAY_LENGTH", why: "ARRAY_LENGTH returns how many elements an array has (0 for empty, NULL for a NULL array)." },
        { type: "tf", q: "BigQuery allows a column of type ARRAY<ARRAY<INT64>>.", answer: false, why: "Arrays of arrays are not allowed. Wrap the inner array in a STRUCT: ARRAY<STRUCT<vals ARRAY<INT64>>>." },
        { type: "predict", q: "What does GENERATE_ARRAY(2, 10, 4) return?", code: "SELECT GENERATE_ARRAY(2, 10, 4) AS s", options: ["[2, 6]", "[2, 6, 10]", "[2, 4, 6, 8, 10]", "[4, 8]"], answer: 1, why: "Start at 2, step 4: 2, 6, 10. The end value is included when it lands exactly on a step." },
        { type: "bug", q: "What is wrong?", code: "SELECT order_id, items[OFFSET(0)] AS first_item\nFROM baskets   -- some baskets have an empty items array", options: ["OFFSET must be 1-based", "Empty arrays make OFFSET(0) raise an out-of-range error; use SAFE_OFFSET(0)", "Arrays can't be selected", "items must be UNNESTed first"], answer: 1, why: "An empty array has no position 0, so OFFSET(0) errors. SAFE_OFFSET(0) returns NULL for those rows." },
        { type: "order", q: "arr = ['x','y','z']. Put these expressions in order of what they return: 'x' first, then 'y', then 'z'.", items: ["arr[OFFSET(0)]", "arr[ORDINAL(2)]", "arr[SAFE_OFFSET(2)]"], why: "OFFSET(0) = 1st ('x'), ORDINAL(2) = 2nd ('y'), SAFE_OFFSET(2) = 3rd ('z'). OFFSET counts from 0, ORDINAL from 1." }
      ],
      cards: [
        { f: "arr[OFFSET(0)] returns…?", b: "The first element (0-based)." },
        { f: "arr[ORDINAL(1)] returns…?", b: "The first element (1-based)." },
        { f: "OFFSET out of range → ?", b: "Error. SAFE_OFFSET → NULL." },
        { f: "ARRAY_LENGTH of an empty array?", b: "0" },
        { f: "Schema mode for an ARRAY column?", b: "REPEATED" },
        { f: "Make a list of dates?", b: "GENERATE_DATE_ARRAY(start, end, INTERVAL 1 DAY)" }
      ],
      mission: {
        title: "Mission: Arrays in GA4 items",
        steps: [
          "Run the starter query (check bytes). items is an ARRAY of STRUCTs in GA4 events.",
          "Look at n_items: most events have 0 items, but purchase / add_to_cart events have some.",
          "Add items[SAFE_OFFSET(0)].item_name AS first_item to see the first product in each event."
        ],
        sql: "SELECT event_name, ARRAY_LENGTH(items) AS n_items\nFROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_20210101`\nWHERE ARRAY_LENGTH(items) > 0\nLIMIT 20",
        hint: "SAFE_OFFSET returns a STRUCT, so you can add .item_name right after the brackets."
      }
    },
    {
      id: "m09l03",
      title: "UNNEST: flatten arrays into rows",
      minutes: 11,
      hook: "Arrays are compact, but to count, filter or join their items you must 'unpack the basket'. UNNEST is the single most important nested-data skill in BigQuery interviews and GA4 work.",
      sections: [
        { h: "UNNEST = unpack the basket", p: "`UNNEST(array)` turns an array into a small table: **one row per element**.\nAnalogy: you tip out a shopping basket onto the counter — now each item is its own row you can count or filter.", code: "SELECT item\nFROM UNNEST(['Tee', 'Jeans', 'Socks']) AS item" },
        { h: "Joining a row with its own array", p: "To keep the parent row's columns, join each row with **its own** array. Two ways that mean the same thing:\n• `FROM t CROSS JOIN UNNEST(t.items) AS item`\n• `FROM t, UNNEST(t.items) AS item` (comma = CROSS JOIN)\nThe parent row is repeated once per element. ⚠️ Rows with an **empty or NULL** array **disappear**!", code: "SELECT b.order_id, item\nFROM baskets AS b, UNNEST(b.items) AS item" },
        { h: "LEFT JOIN UNNEST keeps empty baskets", p: "Want to keep orders with no items (to count them as 0)? Use `LEFT JOIN UNNEST(...)`. Those rows appear once with item = NULL. No ON clause is needed.", code: "SELECT b.order_id, item\nFROM baskets AS b\nLEFT JOIN UNNEST(b.items) AS item" },
        { h: "WITH OFFSET = remember the position", p: "Add `WITH OFFSET AS pos` to get each element's 0-based position. Useful for 'first item in the basket' or keeping the original order.", code: "SELECT b.order_id, item, pos\nFROM baskets AS b, UNNEST(b.items) AS item WITH OFFSET AS pos" },
        { h: "Arrays of STRUCTs", p: "If the array holds STRUCTs (like GA4 items), the unnested alias is a STRUCT: read fields with dots, e.g. `it.item_name`.\n⚠️ Fan-out: after UNNEST, order-level values (like order total) repeat on every item row. Don't SUM them after unnesting — you'd double count." }
      ],
      example: {
        sql: "WITH baskets AS (\n  SELECT 1 AS order_id, ['Tee', 'Jeans', 'Socks'] AS items UNION ALL\n  SELECT 2, ['Cap'] UNION ALL\n  SELECT 3, ARRAY<STRING>[]\n)\nSELECT b.order_id, item, pos\nFROM baskets AS b\nLEFT JOIN UNNEST(b.items) AS item WITH OFFSET AS pos\nORDER BY b.order_id, pos",
        explain: "1) Same 3 baskets as last lesson: 3 items, 1 item, empty.\n2) LEFT JOIN UNNEST(b.items) creates one row per item, joined to its own order.\n3) WITH OFFSET AS pos numbers items from 0.\n4) Order 3 has an empty array — LEFT JOIN keeps it with item and pos = NULL.\n5) With a comma / CROSS JOIN instead, you'd get only 4 rows and order 3 would vanish.",
        result: { cols: ["order_id", "item", "pos"], rows: [[1, "Tee", 0], [1, "Jeans", 1], [1, "Socks", 2], [2, "Cap", 0], [3, null, null]] }
      },
      bigquery: "The comma before UNNEST is a correlated CROSS JOIN: each row is joined only with its own array, not with every array. LEFT JOIN UNNEST(...) needs no ON clause. WITH OFFSET gives a 0-based position. When you UNNEST an array of STRUCTs without an alias, its fields become columns directly (e.g. key, value) — that's what makes the GA4 pattern in the next lesson work. UNNEST is free in the sense that you're billed for the array column's bytes read, not for the rows created.",
      mistakes: [
        "Using CROSS JOIN / comma UNNEST and losing rows with empty arrays (e.g. sessions with no items). Fix: LEFT JOIN UNNEST(...).",
        "Summing an order-level value after unnesting items (double counting). Fix: aggregate at order level before unnesting, or use DISTINCT keys / a separate CTE.",
        "Writing FROM t, UNNEST(items) and then selecting items instead of the alias. Fix: give UNNEST an alias (AS item) and select item.",
        "Expecting the unnested rows to stay in array order. Fix: use WITH OFFSET and ORDER BY the offset."
      ],
      remember: [
        "UNNEST(array) → one row per element.",
        "FROM t, UNNEST(t.arr) AS x = correlated CROSS JOIN.",
        "CROSS JOIN UNNEST drops empty/NULL arrays; LEFT JOIN UNNEST keeps them.",
        "WITH OFFSET AS pos gives the 0-based position.",
        "Unnesting repeats parent values — beware double counting."
      ],
      quiz: [
        { type: "predict", q: "How many rows does this return?", code: "SELECT b.id, x\nFROM baskets AS b, UNNEST(b.items) AS x", table: { name: "baskets", cols: ["id", "items"], rows: [[1, "['a','b']"], [2, "[]"], [3, "['c']"]] }, options: ["3", "4", "2", "5"], answer: 0, why: "Basket 1 → 2 rows, basket 2 (empty) → 0 rows (dropped by the comma/CROSS JOIN), basket 3 → 1 row. Total 3. LEFT JOIN UNNEST would give 4." },
        { type: "mcq", q: "You want to count items per session but keep sessions with zero items. Which join?", options: ["CROSS JOIN UNNEST(items)", "Comma join , UNNEST(items)", "LEFT JOIN UNNEST(items)", "INNER JOIN UNNEST(items) ON TRUE"], answer: 2, why: "LEFT JOIN UNNEST keeps parent rows even when the array is empty (element = NULL). The other three drop them." },
        { type: "fill", q: "Complete to also get each element's position.", code: "SELECT order_id, item, pos\nFROM baskets, UNNEST(items) AS item WITH ___ AS pos", answer: "OFFSET", why: "WITH OFFSET adds a 0-based position column for each element." },
        { type: "tf", q: "In FROM t, UNNEST(t.items), each row of t is combined with the items of every other row too.", answer: false, why: "It's correlated: each row is joined only with its own array. That's why it's safe and doesn't explode into a full cross product." },
        { type: "bug", q: "Goal: total revenue of orders. What is wrong?", code: "SELECT SUM(o.order_total) AS revenue\nFROM orders AS o, UNNEST(o.line_items) AS li", options: ["SUM is not allowed after UNNEST", "order_total repeats on every line-item row, so revenue is multiplied by the item count", "UNNEST needs WITH OFFSET", "o.order_total must be a STRUCT"], answer: 1, why: "Unnesting fans out each order to one row per line item, copying order_total each time. Sum order_total without the UNNEST, or sum line-item prices instead." },
        { type: "order", q: "Put these in order to list every GA4 item name with its event.", items: ["FROM the GA4 events table AS e", "CROSS JOIN UNNEST(e.items) AS it", "WHERE _TABLE_SUFFIX filter to limit days", "SELECT e.event_name, it.item_name"], why: "Mentally: pick the table, unpack its array with UNNEST, filter, then choose columns (the alias it is a STRUCT, so use it.item_name). In the written query SELECT comes first, but this is how you build it." },
        { type: "mcq", q: "items is ARRAY<STRUCT<item_id STRING, item_name STRING>>. After UNNEST(items) AS it, how do you read the name?", options: ["it[item_name]", "item_name(it)", "it.item_name", "items.item_name"], answer: 2, why: "Each unnested element is a STRUCT, so use dot notation on the alias. items.item_name fails because items is an array." }
      ],
      cards: [
        { f: "What does UNNEST(array) do?", b: "Turns an array into rows: one row per element." },
        { f: "Comma before UNNEST means…?", b: "A correlated CROSS JOIN (each row with its own array)." },
        { f: "Which join keeps rows with empty arrays?", b: "LEFT JOIN UNNEST(...)" },
        { f: "How to get element positions?", b: "UNNEST(arr) AS x WITH OFFSET AS pos (0-based)." },
        { f: "Main risk after UNNEST?", b: "Fan-out: parent values repeat → double counting." },
        { f: "Does LEFT JOIN UNNEST need an ON clause?", b: "No." }
      ],
      mission: {
        title: "Mission: Top products in GA4 purchases",
        steps: [
          "Run the starter query (check bytes — it scans one week). It unpacks items in purchase events and counts them by item_name.",
          "Change the comma join to LEFT JOIN UNNEST and count events instead — notice nothing is lost for purchases, but try event_name = 'page_view' to see NULL items appear.",
          "Add WITH OFFSET AS pos and keep only pos = 0 to see the first item in each purchase."
        ],
        sql: "SELECT it.item_name, COUNT(*) AS times_purchased\nFROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_*` AS e,\n  UNNEST(e.items) AS it\nWHERE _TABLE_SUFFIX BETWEEN '20210101' AND '20210107'\n  AND e.event_name = 'purchase'\nGROUP BY it.item_name\nORDER BY times_purchased DESC\nLIMIT 20",
        hint: "For WITH OFFSET: UNNEST(e.items) AS it WITH OFFSET AS pos, then AND pos = 0 in WHERE."
      }
    },
    {
      id: "m09l04",
      title: "Real GA4 data: event_params & wildcard tables",
      minutes: 12,
      hook: "Every company using Google Analytics 4 exports to BigQuery, and every analyst there must pull 'page_location' out of event_params. Learn this one pattern and you can answer most GA4 questions.",
      sections: [
        { h: "How GA4 stores events", p: "One row = one event (page_view, add_to_cart, purchase…). Extra details live in `event_params`: an **ARRAY of STRUCTs**, each with a `key` and a `value`.\n`value` is itself a STRUCT with `string_value`, `int_value`, `float_value`, `double_value` — only the one matching the data type is filled.\nAnalogy: a product's spec sheet as a list of (label, value) pairs, instead of one column per label." },
        { h: "The magic pattern: a scalar subquery over UNNEST", p: "To turn one param into a normal column, run a tiny subquery on **this row's** array: unpack it, keep the key you want, return its value.\nInside, the struct fields `key` and `value` are available directly.", code: "SELECT\n  event_name,\n  (SELECT value.string_value\n   FROM UNNEST(event_params)\n   WHERE key = 'page_location') AS page_location\nFROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_20210101`" },
        { h: "Pick the right value field", p: "Text params like page_location, page_title → `value.string_value`.\nNumber params like ga_session_id, engagement_time_msec → `value.int_value`.\nIf you pick the wrong one, you just get NULL — not an error. So check a few rows first!" },
        { h: "Wildcard tables and _TABLE_SUFFIX", p: "GA4 exports one table per day: events_20210101, events_20210102… (**date-sharded**). Query many days with a wildcard: `events_*`.\nThe pseudo-column `_TABLE_SUFFIX` holds the part matched by `*` (e.g. '20210101'). Filter on it to read only the days you need — this limits the bytes scanned.", code: "SELECT COUNT(*) AS events\nFROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_*`\nWHERE _TABLE_SUFFIX BETWEEN '20210101' AND '20210107'" },
        { h: "Why not just UNNEST with a comma?", p: "`FROM events, UNNEST(event_params) AS ep WHERE ep.key = 'page_location'` also works, but it changes the grain to one row per param and drops events without that param. The scalar subquery keeps **one row per event** and lets you pull several params side by side." }
      ],
      example: {
        sql: "WITH events AS (\n  SELECT 'page_view' AS event_name, [\n    STRUCT('page_location' AS key, STRUCT('https://shop.example/home' AS string_value, CAST(NULL AS INT64) AS int_value) AS value),\n    STRUCT('ga_session_id' AS key, STRUCT(CAST(NULL AS STRING) AS string_value, 111 AS int_value) AS value)\n  ] AS event_params\n  UNION ALL\n  SELECT 'page_view', [\n    STRUCT('page_location' AS key, STRUCT('https://shop.example/jeans' AS string_value, CAST(NULL AS INT64) AS int_value) AS value),\n    STRUCT('ga_session_id' AS key, STRUCT(CAST(NULL AS STRING) AS string_value, 111 AS int_value) AS value)\n  ]\n  UNION ALL\n  SELECT 'scroll', [\n    STRUCT('ga_session_id' AS key, STRUCT(CAST(NULL AS STRING) AS string_value, 222 AS int_value) AS value)\n  ]\n)\nSELECT\n  event_name,\n  (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'page_location') AS page_location,\n  (SELECT value.int_value FROM UNNEST(event_params) WHERE key = 'ga_session_id') AS ga_session_id\nFROM events",
        explain: "1) The WITH block builds 3 fake GA4-style events with an event_params array (key + value STRUCT).\n2) For each event, the first scalar subquery unpacks that event's own params, keeps key = 'page_location' and returns value.string_value.\n3) The second subquery does the same for ga_session_id, but reads value.int_value because it's a number.\n4) The scroll event has no page_location param, so that subquery finds no row → NULL. We still keep 1 row per event.",
        result: { cols: ["event_name", "page_location", "ga_session_id"], rows: [["page_view", "https://shop.example/home", 111], ["page_view", "https://shop.example/jeans", 111], ["scroll", null, 222]] }
      },
      bigquery: "Wildcard tables: put the whole name in backticks and the * at the end of a common prefix (events_*). _TABLE_SUFFIX is a STRING; filtering it with constants (e.g. BETWEEN '20210101' AND '20210107') lets BigQuery skip whole daily tables, which lowers cost. The obfuscated GA4 sample covers roughly Nov 2020 to Jan 2021. Google recommends date-partitioned tables over date-sharded ones for your own data; GA4 export uses shards for historical reasons. If a key could appear twice in one event's params, the scalar subquery would error — that doesn't happen for standard GA4 params.",
      mistakes: [
        "Reading value.string_value for a numeric param like ga_session_id → always NULL. Fix: use value.int_value (check with a quick query which field is filled).",
        "Querying events_* with no _TABLE_SUFFIX filter and scanning every day. Fix: always filter _TABLE_SUFFIX.",
        "Writing the wildcard without backticks or with the * in the middle. Fix: `project.dataset.events_*` in backticks.",
        "Using FROM events, UNNEST(event_params) to get one param and accidentally dropping events or multiplying rows. Fix: use the scalar subquery pattern for one-row-per-event results."
      ],
      remember: [
        "event_params = ARRAY<STRUCT<key, value STRUCT<string_value, int_value, float_value, double_value>>>.",
        "Pattern: (SELECT value.string_value FROM UNNEST(event_params) WHERE key = '...').",
        "Text → string_value; whole numbers → int_value.",
        "events_* + WHERE _TABLE_SUFFIX BETWEEN 'YYYYMMDD' AND 'YYYYMMDD'.",
        "Scalar subquery keeps one row per event."
      ],
      quiz: [
        { type: "fill", q: "Complete the classic GA4 pattern to get page_location.", code: "SELECT\n  (SELECT value.string_value\n   FROM ___(event_params)\n   WHERE key = 'page_location') AS page_location\nFROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_20210101`", answer: "UNNEST", why: "event_params is an array, so the subquery must UNNEST it to filter by key." },
        { type: "mcq", q: "ga_session_id is a whole number. Which field holds it?", options: ["value.string_value", "value.int_value", "value.double_value", "key"], answer: 1, why: "Whole numbers are stored in int_value. Reading string_value would just return NULL (no error), a sneaky bug." },
        { type: "tf", q: "_TABLE_SUFFIX in events_* is the part of the table name matched by *, e.g. '20210105'.", answer: true, why: "It's a STRING pseudo-column. Filtering on it with constants lets BigQuery read only the matching daily tables." },
        { type: "bug", q: "What is wrong (cost-wise)?", code: "SELECT event_name, COUNT(*) AS n\nFROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_*`\nGROUP BY event_name", options: ["COUNT(*) can't be used on wildcard tables", "No _TABLE_SUFFIX filter, so every daily table is scanned", "Wildcards need double quotes", "event_name is inside event_params"], answer: 1, why: "Without a _TABLE_SUFFIX filter, all shards are read. Add WHERE _TABLE_SUFFIX BETWEEN '20210101' AND '20210107' to scan only one week." },
        { type: "predict", q: "An event has event_params = [('page_title', 'Home'), ('ga_session_id', 42)]. What does the subquery return?", code: "SELECT (SELECT value.string_value\n        FROM UNNEST(event_params)\n        WHERE key = 'page_location') AS page_location", options: ["'Home'", "An error: no matching key", "NULL", "42"], answer: 2, why: "No element has key = 'page_location', so the scalar subquery returns zero rows → NULL. The row itself is kept." },
        { type: "order", q: "Put these in order to count page_views per page for one week of GA4 data.", items: ["FROM events_* (in backticks)", "WHERE _TABLE_SUFFIX BETWEEN '20210101' AND '20210107' AND event_name = 'page_view'", "Extract page_location with the UNNEST scalar subquery", "GROUP BY page_location and COUNT(*)"], why: "Limit the shards first, keep only page_view events, pull the param into a column, then aggregate." },
        { type: "mcq", q: "Why prefer the scalar subquery over FROM events, UNNEST(event_params) AS ep WHERE ep.key = 'page_location'?", options: ["It scans fewer bytes always", "It keeps exactly one row per event and can pull several params side by side", "The comma version is invalid SQL", "It sorts the output"], answer: 1, why: "The comma/CROSS JOIN version changes the grain to param rows and drops events missing that key. The scalar subquery keeps the event grain. Both are valid SQL." }
      ],
      cards: [
        { f: "Type of event_params?", b: "ARRAY of STRUCT<key STRING, value STRUCT<string_value, int_value, float_value, double_value>>." },
        { f: "GA4 pattern to extract a string param?", b: "(SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'x')" },
        { f: "What is _TABLE_SUFFIX?", b: "Pseudo-column with the part of the table name matched by * in a wildcard table." },
        { f: "Why filter _TABLE_SUFFIX?", b: "To scan only the needed daily tables (lower cost)." },
        { f: "Wrong value field (e.g. string_value for a number) gives…?", b: "NULL, not an error." },
        { f: "Date-sharded vs partitioned — which does Google recommend for your own tables?", b: "Partitioned tables." }
      ],
      mission: {
        title: "Mission: Top landing pages in GA4",
        steps: [
          "Run the starter query (check bytes; one week of the sample is small). It counts page_view events per page_location.",
          "Add a column with ga_session_id (value.int_value) and count distinct sessions per page: COUNT(DISTINCT CONCAT(user_pseudo_id, CAST(session_id AS STRING))).",
          "Widen _TABLE_SUFFIX to the whole of December 2020 and compare the bytes estimate."
        ],
        sql: "SELECT\n  (SELECT value.string_value FROM UNNEST(event_params) WHERE key = 'page_location') AS page_location,\n  COUNT(*) AS page_views\nFROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_*`\nWHERE _TABLE_SUFFIX BETWEEN '20210101' AND '20210107'\n  AND event_name = 'page_view'\nGROUP BY page_location\nORDER BY page_views DESC\nLIMIT 20",
        hint: "Put the extraction in a CTE first (one row per event with page_location and session_id), then aggregate in the outer query."
      }
    },
    {
      id: "m09l05",
      title: "ARRAY_AGG to re-nest, and JSON basics",
      minutes: 11,
      hook: "UNNEST unpacks; ARRAY_AGG packs back up — e.g. 'list every SKU in each order in one row'. And modern APIs send JSON, so knowing JSON_VALUE and the JSON type is a daily data-engineering skill.",
      sections: [
        { h: "ARRAY_AGG: rows → array", p: "`ARRAY_AGG(x)` is an aggregate like SUM, but instead of adding it **collects values into an array**, one per group.\nAnalogy: putting items back into the basket after counting them.\nOptions inside: `ORDER BY` (order of elements), `LIMIT n` (keep only n), `DISTINCT`, `IGNORE NULLS`.", code: "SELECT order_id,\n  ARRAY_AGG(sku ORDER BY sku) AS skus\nFROM order_lines\nGROUP BY order_id" },
        { h: "Re-nest whole rows with STRUCT", p: "Combine with STRUCT to pack several columns: `ARRAY_AGG(STRUCT(sku, qty))`. This builds BigQuery-style nested tables (one row per order, lines inside).\nTrick: `ARRAY_AGG(x ORDER BY ts DESC LIMIT 1)[OFFSET(0)]` = the latest value per group.", code: "SELECT order_id,\n  ARRAY_AGG(STRUCT(sku, qty) ORDER BY qty DESC) AS lines\nFROM order_lines\nGROUP BY order_id" },
        { h: "JSON in a STRING column", p: "JSON = text like `{\"supplier\":{\"name\":\"Acme\"},\"tags\":[\"sale\"]}`. Use a **JSONPath** starting with `$`:\n• `JSON_VALUE(col, '$.supplier.name')` → a **scalar** as STRING ('Acme').\n• `JSON_QUERY(col, '$.tags')` → an **object/array** as JSON text ('[\"sale\"]').\nJSON_VALUE on an object/array returns NULL. Cast numbers yourself: `CAST(JSON_VALUE(col, '$.qty') AS INT64)`." },
        { h: "The JSON data type", p: "BigQuery also has a native **JSON** type. `PARSE_JSON('...')` turns text into JSON. Then you can use dot notation (`j.supplier.name`) — the result is still JSON, so convert it with `STRING(...)`, `INT64(...)` etc., or use `JSON_VALUE(j, '$.supplier.name')`.\nOlder code may use JSON_EXTRACT / JSON_EXTRACT_SCALAR — they are the legacy equivalents of JSON_QUERY / JSON_VALUE.", code: "SELECT\n  STRING(j.supplier.name) AS supplier,\n  INT64(j.min_qty) AS min_qty\nFROM (SELECT PARSE_JSON('{\"supplier\":{\"name\":\"Acme\"},\"min_qty\":12}') AS j)" }
      ],
      example: {
        sql: "WITH order_lines AS (\n  SELECT 1 AS order_id, 'Tee' AS sku, 2 AS qty UNION ALL\n  SELECT 1, 'Cap', 1 UNION ALL\n  SELECT 2, 'Jeans', 1\n),\nsupplier AS (\n  SELECT '{\"supplier\":{\"name\":\"Acme\",\"city\":\"Pune\"},\"tags\":[\"summer\",\"sale\"],\"min_qty\":12}' AS attrs\n)\nSELECT\n  o.order_id,\n  ARRAY_TO_STRING(ARRAY_AGG(o.sku ORDER BY o.sku), ', ') AS skus,\n  SUM(o.qty) AS units,\n  ANY_VALUE(JSON_VALUE(s.attrs, '$.supplier.name')) AS supplier,\n  ANY_VALUE(CAST(JSON_VALUE(s.attrs, '$.min_qty') AS INT64)) AS min_qty,\n  ANY_VALUE(JSON_QUERY(s.attrs, '$.tags')) AS tags_json\nFROM order_lines AS o\nCROSS JOIN supplier AS s\nGROUP BY o.order_id\nORDER BY o.order_id",
        explain: "1) order_lines: order 1 has Tee and Cap, order 2 has Jeans. supplier holds one JSON string.\n2) ARRAY_AGG(o.sku ORDER BY o.sku) packs SKUs per order into an array (sorted); ARRAY_TO_STRING shows it as text: 'Cap, Tee'.\n3) JSON_VALUE(..., '$.supplier.name') pulls the scalar 'Acme'.\n4) JSON_VALUE gives a STRING, so CAST makes min_qty a real INT64 (12).\n5) JSON_QUERY(..., '$.tags') returns the array as JSON text. ANY_VALUE is used because the supplier columns aren't grouped (they're the same for every row).",
        result: { cols: ["order_id", "skus", "units", "supplier", "min_qty", "tags_json"], rows: [[1, "Cap, Tee", 3, "Acme", 12, "[\"summer\",\"sale\"]"], [2, "Jeans", 1, "Acme", 12, "[\"summer\",\"sale\"]"]] }
      },
      bigquery: "ARRAY_AGG raises an error if a NULL would end up in an array in the final result — use ARRAY_AGG(x IGNORE NULLS). ORDER BY and LIMIT can go inside ARRAY_AGG. An ARRAY(SELECT ...) subquery is another way to build arrays per row. JSON functions accept both STRING and the native JSON type. JSON_VALUE returns STRING (or NULL for objects/arrays/missing paths); JSON_QUERY returns JSON text (or JSON if the input is JSON). For keys with special characters, quote them in the path: '$.\"my-key\"'. The JSON type stores data in a parsed, columnar-friendly form, so querying a field can be cheaper than parsing a big STRING.",
      mistakes: [
        "Using JSON_VALUE on an object or array and getting NULL. Fix: use JSON_QUERY for objects/arrays.",
        "Comparing JSON_VALUE(...) to a number without CAST (JSON_VALUE returns STRING). Fix: CAST(JSON_VALUE(col, '$.qty') AS INT64).",
        "ARRAY_AGG over a column with NULLs → 'Array cannot have a null element' error. Fix: ARRAY_AGG(x IGNORE NULLS).",
        "Forgetting ORDER BY inside ARRAY_AGG and assuming the array order is stable. Fix: ARRAY_AGG(x ORDER BY ...)."
      ],
      remember: [
        "ARRAY_AGG = rows → array per group (opposite of UNNEST).",
        "ARRAY_AGG(STRUCT(...) ORDER BY ... LIMIT n) re-nests rows.",
        "JSON_VALUE → scalar as STRING; JSON_QUERY → object/array as JSON.",
        "PARSE_JSON makes a JSON value; convert fields with STRING(), INT64() etc.",
        "Use IGNORE NULLS with ARRAY_AGG when NULLs are possible."
      ],
      quiz: [
        { type: "mcq", q: "Which function returns the JSON array at '$.tags' (e.g. [\"summer\",\"sale\"])?", options: ["JSON_VALUE", "JSON_QUERY", "PARSE_JSON", "ARRAY_AGG"], answer: 1, why: "JSON_QUERY returns objects/arrays as JSON. JSON_VALUE only returns scalars and gives NULL for an array." },
        { type: "predict", q: "What does this return?", code: "SELECT JSON_VALUE('{\"stock\":{\"qty\":5}}', '$.stock') AS v", options: ["'{\"qty\":5}'", "5", "NULL", "An error"], answer: 2, why: "$.stock is an object, not a scalar. JSON_VALUE returns NULL for objects and arrays. Use JSON_QUERY for '{\"qty\":5}' or '$.stock.qty' for '5'." },
        { type: "fill", q: "Complete to collect each order's SKUs into one array.", code: "SELECT order_id, ___(sku ORDER BY sku) AS skus\nFROM order_lines\nGROUP BY order_id", answer: "ARRAY_AGG", why: "ARRAY_AGG is the aggregate that gathers values into an array per group." },
        { type: "tf", q: "JSON_VALUE('{\"qty\":12}', '$.qty') returns an INT64.", answer: false, why: "JSON_VALUE always returns a STRING ('12'). CAST it to INT64 for maths, or use the JSON type with INT64(...)." },
        { type: "bug", q: "What is wrong?", code: "SELECT user_id,\n  ARRAY_AGG(returned_at) AS return_times\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nGROUP BY user_id", options: ["ARRAY_AGG needs DISTINCT", "returned_at is NULL for most orders, and arrays in the result can't contain NULL — use IGNORE NULLS", "TIMESTAMP can't go in an array", "GROUP BY must include returned_at"], answer: 1, why: "Most orders were never returned, so returned_at is NULL. BigQuery errors on NULL array elements in the result. ARRAY_AGG(returned_at IGNORE NULLS) fixes it." },
        { type: "order", q: "Put these in order to get each SKU's latest stock count using ARRAY_AGG.", items: ["FROM stock_snapshots", "GROUP BY sku", "ARRAY_AGG(qty ORDER BY updated_at DESC LIMIT 1)", "[OFFSET(0)] to take the single element"], why: "Group per SKU, collect qty newest-first keeping just 1, then pick that element. (Written order: SELECT sku, ARRAY_AGG(...)[OFFSET(0)] FROM ... GROUP BY sku.)" },
        { type: "mcq", q: "j is a JSON value {\"min_qty\": 12}. How do you get 12 as an INT64?", options: ["j.min_qty", "INT64(j.min_qty)", "JSON_QUERY(j, '$.min_qty')", "STRING(j.min_qty)"], answer: 1, why: "j.min_qty is still JSON. INT64(...) converts a JSON number to INT64. JSON_QUERY returns JSON, and STRING() fails because the value is a JSON number, not a JSON string." }
      ],
      cards: [
        { f: "ARRAY_AGG is the opposite of…?", b: "UNNEST." },
        { f: "Avoid NULL-element errors in ARRAY_AGG?", b: "ARRAY_AGG(x IGNORE NULLS)" },
        { f: "JSON_VALUE returns…?", b: "A scalar as STRING (NULL for objects/arrays)." },
        { f: "JSON_QUERY returns…?", b: "An object or array as JSON." },
        { f: "Turn a JSON string into the JSON type?", b: "PARSE_JSON('...')" },
        { f: "Latest value per group with ARRAY_AGG?", b: "ARRAY_AGG(x ORDER BY ts DESC LIMIT 1)[OFFSET(0)]" }
      ],
      mission: {
        title: "Mission: Re-nest orders and play with JSON",
        steps: [
          "Run the starter query (check bytes). It packs each order's product ids into an array with ARRAY_AGG.",
          "Change it to ARRAY_AGG(STRUCT(product_id, sale_price) ORDER BY sale_price DESC) and expand the results in the console.",
          "In a new query, run SELECT JSON_VALUE(TO_JSON_STRING(STRUCT('SKU-1' AS sku, 5 AS qty)), '$.sku') — then try JSON_QUERY on the same string with '$'."
        ],
        sql: "SELECT\n  order_id,\n  ARRAY_AGG(product_id ORDER BY product_id) AS product_ids,\n  COUNT(*) AS n_items\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nWHERE status = 'Complete'\nGROUP BY order_id\nORDER BY n_items DESC\nLIMIT 20",
        hint: "TO_JSON_STRING turns any value (like a STRUCT) into JSON text, so you can practise JSON functions without a JSON table."
      }
    }
  ]
});
