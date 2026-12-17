// Interview Gym — set 2 (g031–g060). Outputs verified with sqlite3 (see /app/workspace/gymcheck/gym2_build.py).
window.GYM = window.GYM || [];
window.GYM.push(
{
  "id": "g031",
  "title": "Employees who earn more than their manager",
  "level": "Easy",
  "tags": [
    "self-join",
    "join"
  ],
  "prompt": "The retail HR team keeps all staff in one `employees` table. `manager_id` points to another row in the same table (NULL for the head of stores). Find every employee whose salary is strictly greater than their own manager's salary. Output `employee`, `employee_salary`, `manager`, `manager_salary`, sorted by `employee` ascending.",
  "tables": [
    {
      "name": "employees",
      "cols": [
        "emp_id",
        "name",
        "manager_id",
        "salary"
      ],
      "rows": [
        [
          1,
          "Asha",
          null,
          90000
        ],
        [
          2,
          "Ravi",
          1,
          70000
        ],
        [
          3,
          "Meena",
          1,
          95000
        ],
        [
          4,
          "Kiran",
          2,
          72000
        ],
        [
          5,
          "Divya",
          2,
          70000
        ],
        [
          6,
          "Arjun",
          3,
          60000
        ],
        [
          7,
          "Pooja",
          3,
          96000
        ],
        [
          8,
          "Nikhil",
          4,
          50000
        ]
      ]
    }
  ],
  "hints": [
    "You need two copies of the same table: one for the employee, one for the manager.",
    "JOIN employees e with employees m ON e.manager_id = m.emp_id, then filter e.salary > m.salary."
  ],
  "solution": "SELECT\n  e.name   AS employee,\n  e.salary AS employee_salary,\n  m.name   AS manager,\n  m.salary AS manager_salary\nFROM employees AS e\nJOIN employees AS m\n  ON e.manager_id = m.emp_id\nWHERE e.salary > m.salary\nORDER BY employee;",
  "explain": "1) Alias the table twice: `e` = employee row, `m` = manager row. 2) Join on `e.manager_id = m.emp_id` so each employee sits next to their manager. 3) Keep rows where the employee earns strictly more. Asha has no manager, so the INNER JOIN drops her automatically. Divya earns exactly the same as Ravi (70000), so `>` excludes her. A common wrong approach is joining `e.emp_id = m.manager_id`, which flips the roles and compares managers with their reports.",
  "output": {
    "cols": [
      "employee",
      "employee_salary",
      "manager",
      "manager_salary"
    ],
    "rows": [
      [
        "Kiran",
        72000,
        "Ravi",
        70000
      ],
      [
        "Meena",
        95000,
        "Asha",
        90000
      ],
      [
        "Pooja",
        96000,
        "Meena",
        95000
      ]
    ]
  },
  "traps": [
    "Joining in the wrong direction (e.emp_id = m.manager_id) compares a manager with their reports.",
    "Using >= includes Divya, who only ties her manager."
  ],
  "followup": "How would you also list employees who earn more than their manager's manager? — Add a third alias: JOIN employees g ON m.manager_id = g.emp_id and compare e.salary > g.salary."
},
{
  "id": "g032",
  "title": "Data quality check: count missing values per column",
  "level": "Easy",
  "tags": [
    "nulls",
    "aggregate",
    "bigquery"
  ],
  "prompt": "Before loading `customers` into the loyalty dashboard, you must report data quality. Count total rows and, for each of `email`, `phone` and `city`, how many values are missing. Treat both NULL and empty/blank strings (only spaces) as missing. Output one row: `total_rows`, `missing_email`, `missing_phone`, `missing_city`.",
  "tables": [
    {
      "name": "customers",
      "cols": [
        "customer_id",
        "email",
        "phone",
        "city"
      ],
      "rows": [
        [
          1,
          "a@shop.in",
          "9876500001",
          "Pune"
        ],
        [
          2,
          null,
          "9876500002",
          "Mumbai"
        ],
        [
          3,
          "",
          "9876500003",
          null
        ],
        [
          4,
          "d@shop.in",
          null,
          "Delhi"
        ],
        [
          5,
          "   ",
          null,
          "Pune"
        ],
        [
          6,
          "f@shop.in",
          "9876500006",
          ""
        ],
        [
          7,
          null,
          null,
          "Chennai"
        ],
        [
          8,
          "h@shop.in",
          "9876500008",
          "Delhi"
        ]
      ]
    }
  ],
  "hints": [
    "One pass over the table is enough: one counter per column.",
    "Use COUNTIF(col IS NULL OR TRIM(col) = '') for each column."
  ],
  "solution": "SELECT\n  COUNT(*) AS total_rows,\n  COUNTIF(email IS NULL OR TRIM(email) = '') AS missing_email,\n  COUNTIF(phone IS NULL OR TRIM(phone) = '') AS missing_phone,\n  COUNTIF(city  IS NULL OR TRIM(city)  = '') AS missing_city\nFROM customers;",
  "explain": "COUNTIF counts rows where the condition is TRUE, so each column gets its own counter in one scan. `TRIM(col) = ''` catches empty and space-only strings, which are not NULL but are still useless. Writing `col = ''` alone misses NULLs (NULL = '' is NULL, not TRUE), and `COUNT(*) - COUNT(col)` only counts NULLs, missing the blank strings.",
  "output": {
    "cols": [
      "total_rows",
      "missing_email",
      "missing_phone",
      "missing_city"
    ],
    "rows": [
      [
        8,
        4,
        3,
        2
      ]
    ]
  },
  "traps": [
    "COUNT(*) - COUNT(email) counts only NULLs and ignores '' and '   '.",
    "WHERE email IS NULL in the outer query filters rows for all columns, breaking the other counts."
  ],
  "followup": "How would you get the missing percentage per column? — ROUND(100 * COUNTIF(...) / COUNT(*), 1), or SAFE_DIVIDE if the table might be empty."
},
{
  "id": "g033",
  "title": "Late deliveries vs promised date",
  "level": "Easy",
  "tags": [
    "dates",
    "case",
    "nulls"
  ],
  "prompt": "The `shipments` table has the promised delivery date and the actual delivery date (NULL if not delivered yet). For every order output `order_id`, `status` and `days_late`. Status is 'Not delivered' when `delivered_date` is NULL, 'Late' when delivered after the promised date, else 'On time'. `days_late` is the number of days after the promise for late orders, 0 for on-time orders and NULL for not delivered. Sort by `order_id`.",
  "tables": [
    {
      "name": "shipments",
      "cols": [
        "order_id",
        "promised_date",
        "delivered_date"
      ],
      "rows": [
        [
          101,
          "2026-03-01",
          "2026-03-01"
        ],
        [
          102,
          "2026-03-02",
          "2026-03-05"
        ],
        [
          103,
          "2026-03-03",
          "2026-03-02"
        ],
        [
          104,
          "2026-03-04",
          null
        ],
        [
          105,
          "2026-03-05",
          "2026-03-12"
        ],
        [
          106,
          "2026-03-06",
          "2026-03-07"
        ],
        [
          107,
          "2026-03-07",
          null
        ]
      ]
    }
  ],
  "hints": [
    "Check the NULL case first in your CASE expression.",
    "DATE_DIFF(delivered_date, promised_date, DAY) > 0 means late."
  ],
  "solution": "SELECT\n  order_id,\n  CASE\n    WHEN delivered_date IS NULL THEN 'Not delivered'\n    WHEN delivered_date > promised_date THEN 'Late'\n    ELSE 'On time'\n  END AS status,\n  CASE\n    WHEN delivered_date IS NULL THEN NULL\n    ELSE GREATEST(DATE_DIFF(delivered_date, promised_date, DAY), 0)\n  END AS days_late\nFROM shipments\nORDER BY order_id;",
  "explain": "CASE evaluates branches top to bottom and returns the first TRUE one. A comparison with NULL (`delivered_date > promised_date`) is never TRUE, so without an explicit `IS NULL` branch undelivered orders fall through to ELSE and are wrongly labelled 'On time'. Putting the NULL check first makes this intent obvious. DATE_DIFF gives the day gap; GREATEST(..., 0) turns early deliveries (negative gap) into 0.",
  "output": {
    "cols": [
      "order_id",
      "status",
      "days_late"
    ],
    "rows": [
      [
        101,
        "On time",
        0
      ],
      [
        102,
        "Late",
        3
      ],
      [
        103,
        "On time",
        0
      ],
      [
        104,
        "Not delivered",
        null
      ],
      [
        105,
        "Late",
        7
      ],
      [
        106,
        "Late",
        1
      ],
      [
        107,
        "Not delivered",
        null
      ]
    ]
  },
  "traps": [
    "Forgetting the NULL branch: undelivered orders fall into ELSE and show as 'On time'.",
    "Reporting negative days_late for early deliveries."
  ],
  "followup": "How would you compute the on-time delivery rate? — COUNTIF(status = 'On time') / COUNTIF(status != 'Not delivered'), using SAFE_DIVIDE."
},
{
  "id": "g034",
  "title": "Replenishment list: reorder below reorder point",
  "level": "Easy",
  "tags": [
    "filter",
    "nulls",
    "case"
  ],
  "prompt": "Each store-SKU has `on_hand` stock, a `reorder_point` and a `max_stock`. A row needs replenishment when stock is strictly below the reorder point. If `on_hand` is NULL (count missing) treat it as 0 so it is not silently skipped. Output `store_id`, `sku`, `on_hand` (after the NULL fix) and `order_qty` = `max_stock` − on_hand. Sort by `order_qty` descending, then `sku` ascending.",
  "tables": [
    {
      "name": "inventory",
      "cols": [
        "store_id",
        "sku",
        "on_hand",
        "reorder_point",
        "max_stock"
      ],
      "rows": [
        [
          "S1",
          "RICE-5KG",
          12,
          20,
          60
        ],
        [
          "S1",
          "OIL-1L",
          25,
          20,
          50
        ],
        [
          "S1",
          "SOAP",
          null,
          30,
          80
        ],
        [
          "S2",
          "RICE-5KG",
          20,
          20,
          60
        ],
        [
          "S2",
          "OIL-1L",
          5,
          20,
          50
        ],
        [
          "S2",
          "TEA-250G",
          0,
          10,
          40
        ],
        [
          "S3",
          "SOAP",
          40,
          30,
          80
        ],
        [
          "S3",
          "TEA-250G",
          8,
          10,
          40
        ]
      ]
    }
  ],
  "hints": [
    "Replace NULL with 0 using COALESCE before comparing.",
    "WHERE COALESCE(on_hand, 0) < reorder_point; order_qty = max_stock - COALESCE(on_hand, 0)."
  ],
  "solution": "SELECT\n  store_id,\n  sku,\n  COALESCE(on_hand, 0) AS on_hand,\n  max_stock - COALESCE(on_hand, 0) AS order_qty\nFROM inventory\nWHERE COALESCE(on_hand, 0) < reorder_point\nORDER BY order_qty DESC, sku;",
  "explain": "`NULL < 30` is NULL, not TRUE, so without COALESCE the SOAP row in S1 would vanish from the reorder list — exactly the item nobody counted. COALESCE(on_hand, 0) makes the comparison work and also gives a real order quantity. S2 RICE-5KG is exactly at the reorder point (20 = 20), so strict `<` does not reorder it. Order quantity tops the shelf up to `max_stock`.",
  "output": {
    "cols": [
      "store_id",
      "sku",
      "on_hand",
      "order_qty"
    ],
    "rows": [
      [
        "S1",
        "SOAP",
        0,
        80
      ],
      [
        "S1",
        "RICE-5KG",
        12,
        48
      ],
      [
        "S2",
        "OIL-1L",
        5,
        45
      ],
      [
        "S2",
        "TEA-250G",
        0,
        40
      ],
      [
        "S3",
        "TEA-250G",
        8,
        32
      ]
    ]
  },
  "traps": [
    "Without COALESCE, NULL stock rows silently drop out of the WHERE filter.",
    "Using <= reorders items sitting exactly at the reorder point when the rule says strictly below."
  ],
  "followup": "How would you round order_qty up to full case packs of 12? — CAST(CEIL((max_stock - COALESCE(on_hand,0)) / 12) * 12 AS INT64)."
},
{
  "id": "g035",
  "title": "Sales by day of week",
  "level": "Easy",
  "tags": [
    "dates",
    "aggregate",
    "bigquery"
  ],
  "prompt": "The store manager wants to know which weekdays are busiest. Using `sales`, output `dow_num` (BigQuery DAYOFWEEK: 1 = Sunday … 7 = Saturday), `day_name` (short name like 'Mon'), `orders` (count of sales) and `revenue` (sum of amount). Only show days that have sales. Sort by `dow_num`.",
  "tables": [
    {
      "name": "sales",
      "cols": [
        "sale_id",
        "sale_date",
        "amount"
      ],
      "rows": [
        [
          1,
          "2026-02-01",
          500.0
        ],
        [
          2,
          "2026-02-02",
          300.0
        ],
        [
          3,
          "2026-02-02",
          200.0
        ],
        [
          4,
          "2026-02-04",
          150.0
        ],
        [
          5,
          "2026-02-07",
          900.0
        ],
        [
          6,
          "2026-02-08",
          650.0
        ],
        [
          7,
          "2026-02-09",
          120.0
        ],
        [
          8,
          "2026-02-14",
          700.0
        ],
        [
          9,
          "2026-02-14",
          300.0
        ],
        [
          10,
          "2026-02-11",
          80.0
        ]
      ]
    }
  ],
  "hints": [
    "EXTRACT(DAYOFWEEK FROM date) returns 1 for Sunday in BigQuery.",
    "FORMAT_DATE('%a', sale_date) gives 'Sun', 'Mon', … Group by both."
  ],
  "solution": "SELECT\n  EXTRACT(DAYOFWEEK FROM sale_date) AS dow_num,\n  FORMAT_DATE('%a', sale_date)      AS day_name,\n  COUNT(*)    AS orders,\n  SUM(amount) AS revenue\nFROM sales\nGROUP BY dow_num, day_name\nORDER BY dow_num;",
  "explain": "EXTRACT(DAYOFWEEK ...) gives a number that sorts in calendar order (Sunday first), while FORMAT_DATE('%a', ...) gives a readable label. Grouping by the number and sorting by it avoids alphabetical order (Fri, Mon, Sat…). Note BigQuery starts the week on Sunday = 1; other databases (e.g. ISO) use Monday = 1, a common interview gotcha.",
  "output": {
    "cols": [
      "dow_num",
      "day_name",
      "orders",
      "revenue"
    ],
    "rows": [
      [
        1,
        "Sun",
        2,
        1150.0
      ],
      [
        2,
        "Mon",
        3,
        620.0
      ],
      [
        4,
        "Wed",
        2,
        230.0
      ],
      [
        7,
        "Sat",
        3,
        1900.0
      ]
    ]
  },
  "traps": [
    "Sorting by day_name gives alphabetical order (Fri, Mon, Sat, Sun…), not weekday order.",
    "Assuming Monday = 1; in BigQuery DAYOFWEEK Sunday = 1."
  ],
  "followup": "How would you compare average revenue per weekday when some weekdays occur more often in the period? — Divide revenue by COUNT(DISTINCT sale_date) for that weekday, not by row count."
},
{
  "id": "g036",
  "title": "Hourly order peak",
  "level": "Easy",
  "tags": [
    "dates",
    "aggregate"
  ],
  "prompt": "Plan staff shifts for an online grocery. From `orders` (with a `order_ts` timestamp), count orders and revenue per hour of the day. Output `order_hour` (0–23), `orders`, `revenue`, sorted by `orders` descending, then `order_hour` ascending.",
  "tables": [
    {
      "name": "orders",
      "cols": [
        "order_id",
        "order_ts",
        "amount"
      ],
      "rows": [
        [
          1,
          "2026-04-01 09:15:00",
          250.0
        ],
        [
          2,
          "2026-04-01 09:55:00",
          120.0
        ],
        [
          3,
          "2026-04-01 13:05:00",
          400.0
        ],
        [
          4,
          "2026-04-01 18:30:00",
          310.0
        ],
        [
          5,
          "2026-04-02 18:05:00",
          90.0
        ],
        [
          6,
          "2026-04-02 18:59:00",
          150.0
        ],
        [
          7,
          "2026-04-02 09:40:00",
          60.0
        ],
        [
          8,
          "2026-04-02 21:10:00",
          500.0
        ],
        [
          9,
          "2026-04-03 13:45:00",
          220.0
        ],
        [
          10,
          "2026-04-03 18:20:00",
          75.0
        ]
      ]
    }
  ],
  "hints": [
    "EXTRACT(HOUR FROM order_ts) returns 0–23.",
    "GROUP BY the extracted hour, then ORDER BY COUNT(*) DESC, order_hour."
  ],
  "solution": "SELECT\n  EXTRACT(HOUR FROM order_ts) AS order_hour,\n  COUNT(*)    AS orders,\n  SUM(amount) AS revenue\nFROM orders\nGROUP BY order_hour\nORDER BY orders DESC, order_hour;",
  "explain": "EXTRACT(HOUR ...) buckets every timestamp into its clock hour across all days, so 18:05 on two different days both count for hour 18. Grouping by the full timestamp or by TIMESTAMP_TRUNC(order_ts, HOUR) would split the same hour across days. The tie-breaker on order_hour makes the order deterministic. In real BigQuery, also think about time zone: EXTRACT(HOUR FROM order_ts AT TIME ZONE 'Asia/Kolkata') gives local hours.",
  "output": {
    "cols": [
      "order_hour",
      "orders",
      "revenue"
    ],
    "rows": [
      [
        18,
        4,
        625.0
      ],
      [
        9,
        3,
        430.0
      ],
      [
        13,
        2,
        620.0
      ],
      [
        21,
        1,
        500.0
      ]
    ]
  },
  "traps": [
    "Using TIMESTAMP_TRUNC(order_ts, HOUR) groups by date+hour, not hour of day.",
    "Ignoring time zone: TIMESTAMP columns are UTC, so peak hours shift by 5:30 for India."
  ],
  "followup": "How would you find only the peak hour(s), keeping ties? — Add QUALIFY RANK() OVER (ORDER BY COUNT(*) DESC) = 1."
},
{
  "id": "g037",
  "title": "Inventory ageing buckets",
  "level": "Medium",
  "tags": [
    "case",
    "dates",
    "aggregate"
  ],
  "prompt": "Finance wants stock ageing as of 2026-06-30. Each lot in `stock_lots` has a `received_date` and `qty`. Age in days = days between `received_date` and 2026-06-30. Bucket ages into '0-30', '31-60', '61-90' and '90+' (meaning 91 or more). Output `age_bucket`, `lots` and `total_qty`, sorted from the youngest bucket to the oldest.",
  "tables": [
    {
      "name": "stock_lots",
      "cols": [
        "lot_id",
        "sku",
        "received_date",
        "qty"
      ],
      "rows": [
        [
          1,
          "RICE-5KG",
          "2026-06-20",
          40
        ],
        [
          2,
          "OIL-1L",
          "2026-05-31",
          25
        ],
        [
          3,
          "SOAP",
          "2026-05-30",
          60
        ],
        [
          4,
          "TEA-250G",
          "2026-05-01",
          15
        ],
        [
          5,
          "RICE-5KG",
          "2026-04-30",
          30
        ],
        [
          6,
          "OIL-1L",
          "2026-04-01",
          10
        ],
        [
          7,
          "SOAP",
          "2026-03-31",
          50
        ],
        [
          8,
          "TEA-250G",
          "2026-01-15",
          5
        ]
      ]
    }
  ],
  "hints": [
    "Compute age_days with DATE_DIFF(DATE '2026-06-30', received_date, DAY) in a CTE.",
    "Use CASE with <= 30, <= 60, <= 90, ELSE '90+'; add a numeric sort key so buckets sort in age order."
  ],
  "solution": "WITH aged AS (\n  SELECT\n    qty,\n    DATE_DIFF(DATE '2026-06-30', received_date, DAY) AS age_days\n  FROM stock_lots\n),\nbucketed AS (\n  SELECT\n    qty,\n    CASE\n      WHEN age_days <= 30 THEN '0-30'\n      WHEN age_days <= 60 THEN '31-60'\n      WHEN age_days <= 90 THEN '61-90'\n      ELSE '90+'\n    END AS age_bucket,\n    CASE\n      WHEN age_days <= 30 THEN 1\n      WHEN age_days <= 60 THEN 2\n      WHEN age_days <= 90 THEN 3\n      ELSE 4\n    END AS bucket_order\n  FROM aged\n)\nSELECT age_bucket, COUNT(*) AS lots, SUM(qty) AS total_qty\nFROM bucketed\nGROUP BY age_bucket, bucket_order\nORDER BY bucket_order;",
  "explain": "Compute the age once in a CTE so the CASE stays readable. Because CASE stops at the first TRUE branch, checking `<= 30`, then `<= 60`, then `<= 90` gives clean non-overlapping buckets without writing BETWEEN ranges. The samples sit on the edges: 30 days (lot 2) is '0-30', 31 days (lot 3) is '31-60', 90 days (lot 6) is '61-90', 91 days (lot 7) is '90+'. Keep a numeric bucket_order for sorting: text labels only sort correctly here by luck, and a label like '120+' would sort before '31-60'.",
  "output": {
    "cols": [
      "age_bucket",
      "lots",
      "total_qty"
    ],
    "rows": [
      [
        "0-30",
        2,
        65
      ],
      [
        "31-60",
        2,
        75
      ],
      [
        "61-90",
        2,
        40
      ],
      [
        "90+",
        2,
        55
      ]
    ]
  },
  "traps": [
    "Overlapping ranges (BETWEEN 0 AND 30, then BETWEEN 30 AND 60) put day 30 in two buckets — double-counted with separate COUNTIFs, or silently decided by branch order in CASE.",
    "Writing DATE_DIFF(received_date, '2026-06-30', DAY) gives negative ages, so everything lands in '0-30'."
  ],
  "followup": "How would you show the value at risk instead of quantity? — Join to a product cost table and SUM(qty * unit_cost) per bucket."
},
{
  "id": "g038",
  "title": "Customers who bought Milk but never Bread",
  "level": "Medium",
  "tags": [
    "anti-join",
    "aggregate",
    "bigquery"
  ],
  "prompt": "Marketing wants to cross-sell bread. From `order_lines`, find customers who bought 'Milk' at least once but never bought 'Bread' in any order. Output `customer_id` only, sorted ascending.",
  "tables": [
    {
      "name": "order_lines",
      "cols": [
        "order_id",
        "customer_id",
        "product"
      ],
      "rows": [
        [
          1,
          10,
          "Milk"
        ],
        [
          1,
          10,
          "Bread"
        ],
        [
          2,
          11,
          "Milk"
        ],
        [
          3,
          11,
          "Eggs"
        ],
        [
          4,
          12,
          "Bread"
        ],
        [
          5,
          13,
          "Milk"
        ],
        [
          6,
          13,
          "Milk"
        ],
        [
          7,
          14,
          "Milk"
        ],
        [
          8,
          14,
          "Bread"
        ],
        [
          9,
          15,
          "Eggs"
        ],
        [
          10,
          16,
          "Milk"
        ]
      ]
    }
  ],
  "hints": [
    "The condition is about all of a customer's rows, so group by customer.",
    "HAVING COUNTIF(product = 'Milk') > 0 AND COUNTIF(product = 'Bread') = 0."
  ],
  "solution": "SELECT customer_id\nFROM order_lines\nGROUP BY customer_id\nHAVING COUNTIF(product = 'Milk') > 0\n   AND COUNTIF(product = 'Bread') = 0\nORDER BY customer_id;",
  "explain": "'Never bought Bread' is a property of the customer's whole history, not of a single row. Grouping by customer and counting Milk and Bread rows lets HAVING check both conditions at once. The tempting `WHERE product = 'Milk' AND product <> 'Bread'` works row by row, so customer 10 (who bought both) would still appear because their Milk row is not Bread. An equivalent approach is `WHERE product='Milk' AND customer_id NOT IN (SELECT customer_id ... WHERE product='Bread')` — fine here, but NOT IN breaks if the subquery returns a NULL customer_id.",
  "output": {
    "cols": [
      "customer_id"
    ],
    "rows": [
      [
        11
      ],
      [
        13
      ],
      [
        16
      ]
    ]
  },
  "traps": [
    "Row-level WHERE product = 'Milk' AND product != 'Bread' still returns customers who bought both.",
    "NOT IN with a subquery that can contain NULL returns no rows at all — prefer NOT EXISTS or the HAVING pattern."
  ],
  "followup": "How would you require that Milk was bought in at least 2 different orders? — HAVING COUNT(DISTINCT IF(product='Milk', order_id, NULL)) >= 2 AND COUNTIF(product='Bread') = 0."
},
{
  "id": "g039",
  "title": "Each customer's 3rd order",
  "level": "Medium",
  "tags": [
    "window",
    "ranking",
    "bigquery"
  ],
  "prompt": "Loyalty gives a coupon on the 3rd order. From `orders`, return each customer's 3rd order by `order_date`; if two orders share a date, the smaller `order_id` comes first. Customers with fewer than 3 orders should not appear. Output `customer_id`, `order_id`, `order_date`, `amount`, sorted by `customer_id`.",
  "tables": [
    {
      "name": "orders",
      "cols": [
        "order_id",
        "customer_id",
        "order_date",
        "amount"
      ],
      "rows": [
        [
          1,
          10,
          "2026-01-05",
          300.0
        ],
        [
          2,
          10,
          "2026-01-09",
          150.0
        ],
        [
          3,
          11,
          "2026-01-10",
          80.0
        ],
        [
          4,
          10,
          "2026-01-20",
          220.0
        ],
        [
          5,
          11,
          "2026-02-01",
          95.0
        ],
        [
          6,
          12,
          "2026-02-03",
          400.0
        ],
        [
          7,
          10,
          "2026-02-11",
          60.0
        ],
        [
          8,
          12,
          "2026-02-03",
          130.0
        ],
        [
          9,
          12,
          "2026-02-03",
          75.0
        ],
        [
          10,
          12,
          "2026-03-01",
          500.0
        ]
      ]
    }
  ],
  "hints": [
    "Number each customer's orders with ROW_NUMBER() over a partition.",
    "ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY order_date, order_id) and keep = 3 with QUALIFY."
  ],
  "solution": "SELECT customer_id, order_id, order_date, amount\nFROM orders\nWHERE TRUE\nQUALIFY ROW_NUMBER() OVER (\n  PARTITION BY customer_id\n  ORDER BY order_date, order_id\n) = 3\nORDER BY customer_id;",
  "explain": "ROW_NUMBER gives 1, 2, 3 … per customer in date order, and QUALIFY filters on the window result without a subquery. Customer 12 placed three orders on 2026-02-03; adding `order_id` as a tie-breaker makes the 3rd order deterministic (order 9). Using RANK or DENSE_RANK here would give all three same-day orders rank 1, so no row would have rank 3 for that customer. Customer 11 has only 2 orders, so they simply have no row numbered 3. (`WHERE TRUE` is a common BigQuery idiom because QUALIFY needs a WHERE, GROUP BY or HAVING in some contexts.)",
  "output": {
    "cols": [
      "customer_id",
      "order_id",
      "order_date",
      "amount"
    ],
    "rows": [
      [
        10,
        4,
        "2026-01-20",
        220.0
      ],
      [
        12,
        9,
        "2026-02-03",
        75.0
      ]
    ]
  },
  "traps": [
    "Using RANK/DENSE_RANK: same-day orders tie, so the '3rd order' may not exist or be duplicated.",
    "No tie-breaker in ORDER BY makes ROW_NUMBER non-deterministic between runs."
  ],
  "followup": "How would you get the number of days between the 1st and 3rd order? — Use MIN(order_date) per customer and DATE_DIFF with the 3rd order date, or NTH_VALUE(order_date, 3) over the same window."
},
{
  "id": "g040",
  "title": "Top 2 sales ranks per region with ties",
  "level": "Medium",
  "tags": [
    "window",
    "ranking"
  ],
  "prompt": "Rank stores by `sales` within each `region` (highest first). Stores with equal sales share a rank and the next rank is not skipped. Return all stores with rank 1 or 2. Output `region`, `store_id`, `sales`, `sales_rank`, sorted by `region`, `sales_rank`, `store_id`.",
  "tables": [
    {
      "name": "store_sales",
      "cols": [
        "store_id",
        "region",
        "sales"
      ],
      "rows": [
        [
          "N1",
          "North",
          500
        ],
        [
          "N2",
          "North",
          700
        ],
        [
          "N3",
          "North",
          700
        ],
        [
          "N4",
          "North",
          450
        ],
        [
          "S1",
          "South",
          300
        ],
        [
          "S2",
          "South",
          900
        ],
        [
          "S3",
          "South",
          650
        ],
        [
          "S4",
          "South",
          650
        ],
        [
          "W1",
          "West",
          400
        ]
      ]
    }
  ],
  "hints": [
    "'Ties share a rank and no gaps' is DENSE_RANK.",
    "DENSE_RANK() OVER (PARTITION BY region ORDER BY sales DESC), then QUALIFY sales_rank <= 2."
  ],
  "solution": "SELECT\n  region,\n  store_id,\n  sales,\n  DENSE_RANK() OVER (PARTITION BY region ORDER BY sales DESC) AS sales_rank\nFROM store_sales\nWHERE TRUE\nQUALIFY sales_rank <= 2\nORDER BY region, sales_rank, store_id;",
  "explain": "DENSE_RANK gives tied rows the same rank and continues with the next integer (1, 1, 2). In North, N2 and N3 tie at 700 (rank 1) and N1 is rank 2, so three stores come back. With RANK, N1 would be rank 3 and disappear; with ROW_NUMBER, one of the tied stores would be arbitrarily cut. QUALIFY can reference the alias `sales_rank` from the SELECT list.",
  "output": {
    "cols": [
      "region",
      "store_id",
      "sales",
      "sales_rank"
    ],
    "rows": [
      [
        "North",
        "N2",
        700,
        1
      ],
      [
        "North",
        "N3",
        700,
        1
      ],
      [
        "North",
        "N1",
        500,
        2
      ],
      [
        "South",
        "S2",
        900,
        1
      ],
      [
        "South",
        "S3",
        650,
        2
      ],
      [
        "South",
        "S4",
        650,
        2
      ],
      [
        "West",
        "W1",
        400,
        1
      ]
    ]
  },
  "traps": [
    "ROW_NUMBER arbitrarily drops one of two tied stores.",
    "RANK skips numbers after ties (1,1,3), so the second-best sales value is lost."
  ],
  "followup": "When would you prefer RANK over DENSE_RANK? — When the question is about position (e.g. 'top 2 stores' meaning at most ~2 rows), since RANK respects how many rows are ahead."
},
{
  "id": "g041",
  "title": "Churned customers (no order in last 30 days)",
  "level": "Medium",
  "tags": [
    "dates",
    "join",
    "aggregate"
  ],
  "prompt": "As of 2026-03-31, a customer is churned if they have ordered before but their last order was more than 30 days ago (so a last order exactly 30 days ago still counts as active). Customers who never ordered are not churned (they are prospects). Using `customers` and `orders`, output `customer_id`, `name`, `last_order_date`, `days_since_last_order`, sorted by `days_since_last_order` descending, then `customer_id`.",
  "tables": [
    {
      "name": "customers",
      "cols": [
        "customer_id",
        "name"
      ],
      "rows": [
        [
          1,
          "Anil"
        ],
        [
          2,
          "Bela"
        ],
        [
          3,
          "Chetan"
        ],
        [
          4,
          "Deepa"
        ],
        [
          5,
          "Esha"
        ],
        [
          6,
          "Farhan"
        ]
      ]
    },
    {
      "name": "orders",
      "cols": [
        "order_id",
        "customer_id",
        "order_date"
      ],
      "rows": [
        [
          100,
          1,
          "2026-01-10"
        ],
        [
          101,
          1,
          "2026-03-20"
        ],
        [
          102,
          2,
          "2026-02-15"
        ],
        [
          103,
          3,
          "2026-03-01"
        ],
        [
          104,
          4,
          "2025-12-25"
        ],
        [
          105,
          4,
          "2026-01-30"
        ],
        [
          106,
          6,
          "2026-02-28"
        ],
        [
          107,
          2,
          "2026-01-05"
        ]
      ]
    }
  ],
  "hints": [
    "First get each customer's MAX(order_date).",
    "Join to customers, compute DATE_DIFF(DATE '2026-03-31', last_order_date, DAY) and keep > 30."
  ],
  "solution": "WITH last_orders AS (\n  SELECT customer_id, MAX(order_date) AS last_order_date\n  FROM orders\n  GROUP BY customer_id\n)\nSELECT\n  c.customer_id,\n  c.name,\n  l.last_order_date,\n  DATE_DIFF(DATE '2026-03-31', l.last_order_date, DAY) AS days_since_last_order\nFROM customers AS c\nJOIN last_orders AS l USING (customer_id)\nWHERE DATE_DIFF(DATE '2026-03-31', l.last_order_date, DAY) > 30\nORDER BY days_since_last_order DESC, customer_id;",
  "explain": "Churn depends on the latest order only, so aggregate MAX(order_date) first. An INNER JOIN keeps only customers who have ordered, which excludes Esha (never ordered) as the rule asks. Chetan's last order was 2026-03-01, exactly 30 days before 2026-03-31, so `> 30` keeps him active. A common mistake is `WHERE order_date < '2026-03-01'` on the raw orders: Anil has an old January order and would be flagged even though he ordered on 03-20.",
  "output": {
    "cols": [
      "customer_id",
      "name",
      "last_order_date",
      "days_since_last_order"
    ],
    "rows": [
      [
        4,
        "Deepa",
        "2026-01-30",
        60
      ],
      [
        2,
        "Bela",
        "2026-02-15",
        44
      ],
      [
        6,
        "Farhan",
        "2026-02-28",
        31
      ]
    ]
  },
  "traps": [
    "Filtering raw order rows by an old date flags customers who also have recent orders.",
    "Using CURRENT_DATE() makes the answer change every day; interviews usually fix an 'as of' date."
  ],
  "followup": "How would you compute the monthly churn rate? — For each month-end, divide customers churned at that date by customers active at the previous month-end, using a date spine."
},
{
  "id": "g042",
  "title": "Detect price increases with LAG",
  "level": "Medium",
  "tags": [
    "window",
    "growth"
  ],
  "prompt": "`price_history` stores every price change per SKU. Find each change where the new price is higher than the previous price for the same SKU. Output `sku`, `change_date`, `old_price`, `new_price` and `pct_increase` (rounded to 1 decimal), sorted by `sku`, then `change_date`.",
  "tables": [
    {
      "name": "price_history",
      "cols": [
        "sku",
        "change_date",
        "price"
      ],
      "rows": [
        [
          "OIL-1L",
          "2026-01-01",
          150.0
        ],
        [
          "OIL-1L",
          "2026-02-01",
          165.0
        ],
        [
          "OIL-1L",
          "2026-03-01",
          160.0
        ],
        [
          "OIL-1L",
          "2026-04-01",
          176.0
        ],
        [
          "RICE-5KG",
          "2026-01-01",
          400.0
        ],
        [
          "RICE-5KG",
          "2026-03-15",
          400.0
        ],
        [
          "RICE-5KG",
          "2026-05-01",
          450.0
        ],
        [
          "TEA-250G",
          "2026-02-01",
          120.0
        ]
      ]
    }
  ],
  "hints": [
    "LAG(price) over each SKU's timeline gives the previous price on the same row.",
    "Compute LAG in a CTE, then filter price > old_price (the first row has NULL old_price and drops out)."
  ],
  "solution": "WITH changes AS (\n  SELECT\n    sku,\n    change_date,\n    LAG(price) OVER (PARTITION BY sku ORDER BY change_date) AS old_price,\n    price AS new_price\n  FROM price_history\n)\nSELECT\n  sku,\n  change_date,\n  old_price,\n  new_price,\n  ROUND(100 * (new_price - old_price) / old_price, 1) AS pct_increase\nFROM changes\nWHERE new_price > old_price\nORDER BY sku, change_date;",
  "explain": "LAG looks one row back within the same SKU (PARTITION BY sku) in date order. Window functions cannot be used in WHERE, so compute LAG in a CTE first and filter outside. The first price per SKU has old_price NULL, and `new_price > NULL` is not TRUE, so it is naturally excluded. RICE-5KG on 03-15 kept the same price, so it is not an increase. Forgetting PARTITION BY would compare RICE's first price with OIL's last price.",
  "output": {
    "cols": [
      "sku",
      "change_date",
      "old_price",
      "new_price",
      "pct_increase"
    ],
    "rows": [
      [
        "OIL-1L",
        "2026-02-01",
        150.0,
        165.0,
        10.0
      ],
      [
        "OIL-1L",
        "2026-04-01",
        160.0,
        176.0,
        10.0
      ],
      [
        "RICE-5KG",
        "2026-05-01",
        400.0,
        450.0,
        12.5
      ]
    ]
  },
  "traps": [
    "Missing PARTITION BY sku compares prices across different SKUs.",
    "Trying WHERE price > LAG(price) OVER (...) — window functions are not allowed in WHERE."
  ],
  "followup": "How would you find the largest single increase per SKU? — Same CTE, then QUALIFY ROW_NUMBER() OVER (PARTITION BY sku ORDER BY new_price - old_price DESC) = 1."
},
{
  "id": "g043",
  "title": "Deduplicate events keeping the first occurrence",
  "level": "Medium",
  "tags": [
    "dedup",
    "window",
    "bigquery"
  ],
  "prompt": "The app tracker sometimes sends the same event twice. In `events`, treat rows with the same `user_id` and `event_type` as duplicates and keep only the earliest one by `event_ts` (if timestamps tie, keep the smaller `event_id`). Output `event_id`, `user_id`, `event_type`, `event_ts` of the kept rows, sorted by `event_id`.",
  "tables": [
    {
      "name": "events",
      "cols": [
        "event_id",
        "user_id",
        "event_type",
        "event_ts"
      ],
      "rows": [
        [
          1,
          "u1",
          "signup",
          "2026-05-01 10:00:00"
        ],
        [
          2,
          "u1",
          "signup",
          "2026-05-01 10:00:05"
        ],
        [
          3,
          "u1",
          "purchase",
          "2026-05-02 12:00:00"
        ],
        [
          4,
          "u2",
          "signup",
          "2026-05-01 11:00:00"
        ],
        [
          5,
          "u2",
          "signup",
          "2026-05-01 11:00:00"
        ],
        [
          6,
          "u2",
          "purchase",
          "2026-05-03 09:00:00"
        ],
        [
          7,
          "u1",
          "purchase",
          "2026-05-01 18:00:00"
        ],
        [
          8,
          "u3",
          "signup",
          "2026-05-04 08:00:00"
        ]
      ]
    }
  ],
  "hints": [
    "Number rows inside each (user_id, event_type) group.",
    "QUALIFY ROW_NUMBER() OVER (PARTITION BY user_id, event_type ORDER BY event_ts, event_id) = 1."
  ],
  "solution": "SELECT event_id, user_id, event_type, event_ts\nFROM events\nWHERE TRUE\nQUALIFY ROW_NUMBER() OVER (\n  PARTITION BY user_id, event_type\n  ORDER BY event_ts, event_id\n) = 1\nORDER BY event_id;",
  "explain": "PARTITION BY defines what counts as a duplicate; ORDER BY decides which copy wins. ROW_NUMBER guarantees exactly one row per group. Note u1's purchase with event_id 7 happened earlier (05-01) than event_id 3 (05-02), so ordering by event_id alone would keep the wrong row. SELECT DISTINCT does not help because event_id and event_ts differ between duplicates. Events 4 and 5 tie on timestamp, so event_id breaks the tie.",
  "output": {
    "cols": [
      "event_id",
      "user_id",
      "event_type",
      "event_ts"
    ],
    "rows": [
      [
        1,
        "u1",
        "signup",
        "2026-05-01 10:00:00"
      ],
      [
        4,
        "u2",
        "signup",
        "2026-05-01 11:00:00"
      ],
      [
        6,
        "u2",
        "purchase",
        "2026-05-03 09:00:00"
      ],
      [
        7,
        "u1",
        "purchase",
        "2026-05-01 18:00:00"
      ],
      [
        8,
        "u3",
        "signup",
        "2026-05-04 08:00:00"
      ]
    ]
  },
  "traps": [
    "SELECT DISTINCT keeps both copies because event_id/event_ts differ.",
    "Ordering by event_id instead of event_ts keeps a later event when IDs are not time-ordered."
  ],
  "followup": "How would you delete the duplicates in place in BigQuery? — CREATE OR REPLACE TABLE events AS the same QUALIFY query (or MERGE), since DELETE with window functions is not allowed directly."
},
{
  "id": "g044",
  "title": "Top category per city",
  "level": "Medium",
  "tags": [
    "window",
    "ranking",
    "aggregate"
  ],
  "prompt": "For each `city`, find the category with the highest total revenue from `sales`. If two categories tie for top revenue in a city, return both. Output `city`, `category`, `revenue`, sorted by `city`, then `category`.",
  "tables": [
    {
      "name": "sales",
      "cols": [
        "sale_id",
        "city",
        "category",
        "amount"
      ],
      "rows": [
        [
          1,
          "Pune",
          "Grocery",
          500.0
        ],
        [
          2,
          "Pune",
          "Personal Care",
          300.0
        ],
        [
          3,
          "Pune",
          "Grocery",
          200.0
        ],
        [
          4,
          "Pune",
          "Personal Care",
          450.0
        ],
        [
          5,
          "Delhi",
          "Snacks",
          250.0
        ],
        [
          6,
          "Delhi",
          "Grocery",
          600.0
        ],
        [
          7,
          "Delhi",
          "Snacks",
          100.0
        ],
        [
          8,
          "Mumbai",
          "Snacks",
          300.0
        ],
        [
          9,
          "Mumbai",
          "Beverages",
          300.0
        ],
        [
          10,
          "Mumbai",
          "Grocery",
          120.0
        ]
      ]
    }
  ],
  "hints": [
    "Aggregate first: revenue per (city, category).",
    "Then RANK() OVER (PARTITION BY city ORDER BY revenue DESC) and keep rank 1."
  ],
  "solution": "SELECT\n  city,\n  category,\n  SUM(amount) AS revenue\nFROM sales\nGROUP BY city, category\nQUALIFY RANK() OVER (PARTITION BY city ORDER BY SUM(amount) DESC) = 1\nORDER BY city, category;",
  "explain": "Window functions run after GROUP BY, so you can rank the aggregated revenue in the same query and filter with QUALIFY. RANK keeps ties: Mumbai's Snacks and Beverages both have 300, so both come back. Pune: Grocery 700 vs Personal Care 750, so Personal Care wins even though Grocery had the biggest single sale. Using MAX(amount) instead of SUM(amount) would pick categories by their largest single sale — a common mistake.",
  "output": {
    "cols": [
      "city",
      "category",
      "revenue"
    ],
    "rows": [
      [
        "Delhi",
        "Grocery",
        600.0
      ],
      [
        "Mumbai",
        "Beverages",
        300.0
      ],
      [
        "Mumbai",
        "Snacks",
        300.0
      ],
      [
        "Pune",
        "Personal Care",
        750.0
      ]
    ]
  },
  "traps": [
    "Ranking individual sale rows (MAX(amount)) instead of total revenue per category.",
    "ROW_NUMBER silently drops one of the tied top categories."
  ],
  "followup": "How would you show the top category's share of the city's revenue? — Add SUM(SUM(amount)) OVER (PARTITION BY city) as city_total and divide."
},
{
  "id": "g045",
  "title": "Price difference from category average",
  "level": "Medium",
  "tags": [
    "window",
    "aggregate"
  ],
  "prompt": "Category managers want to spot over- and under-priced items. For each product in `products`, show its price next to the average price of its category, and the difference (price − category average). Output `sku`, `category`, `price`, `category_avg` and `diff_from_avg`, both rounded to 2 decimals, sorted by `category`, then `diff_from_avg` descending.",
  "tables": [
    {
      "name": "products",
      "cols": [
        "sku",
        "category",
        "price"
      ],
      "rows": [
        [
          "BIS-A",
          "Snacks",
          30.0
        ],
        [
          "BIS-B",
          "Snacks",
          45.0
        ],
        [
          "CHIPS",
          "Snacks",
          20.0
        ],
        [
          "SOAP-A",
          "Personal Care",
          55.0
        ],
        [
          "SOAP-B",
          "Personal Care",
          40.0
        ],
        [
          "SHAMPOO",
          "Personal Care",
          180.0
        ],
        [
          "RICE-5KG",
          "Grocery",
          420.0
        ],
        [
          "ATTA-5KG",
          "Grocery",
          260.0
        ]
      ]
    }
  ],
  "hints": [
    "You want the group average without collapsing rows — that is a window aggregate.",
    "AVG(price) OVER (PARTITION BY category)."
  ],
  "solution": "SELECT\n  sku,\n  category,\n  price,\n  ROUND(AVG(price) OVER (PARTITION BY category), 2) AS category_avg,\n  ROUND(price - AVG(price) OVER (PARTITION BY category), 2) AS diff_from_avg\nFROM products\nORDER BY category, diff_from_avg DESC;",
  "explain": "`AVG(price) OVER (PARTITION BY category)` computes the category average and repeats it on every row, so each product keeps its own row. With GROUP BY category you lose the product rows; joining back to a grouped subquery works too but is longer. Round only the final values — rounding the average first and then subtracting can create small differences.",
  "output": {
    "cols": [
      "sku",
      "category",
      "price",
      "category_avg",
      "diff_from_avg"
    ],
    "rows": [
      [
        "RICE-5KG",
        "Grocery",
        420.0,
        340.0,
        80.0
      ],
      [
        "ATTA-5KG",
        "Grocery",
        260.0,
        340.0,
        -80.0
      ],
      [
        "SHAMPOO",
        "Personal Care",
        180.0,
        91.67,
        88.33
      ],
      [
        "SOAP-A",
        "Personal Care",
        55.0,
        91.67,
        -36.67
      ],
      [
        "SOAP-B",
        "Personal Care",
        40.0,
        91.67,
        -51.67
      ],
      [
        "BIS-B",
        "Snacks",
        45.0,
        31.67,
        13.33
      ],
      [
        "BIS-A",
        "Snacks",
        30.0,
        31.67,
        -1.67
      ],
      [
        "CHIPS",
        "Snacks",
        20.0,
        31.67,
        -11.67
      ]
    ]
  },
  "traps": [
    "GROUP BY category collapses rows, so you cannot show individual SKUs.",
    "Adding ORDER BY inside the OVER clause turns it into a running average, not the category average."
  ],
  "followup": "How would you flag items priced more than 50% above their category average? — Wrap in a CTE and filter price > 1.5 * category_avg (use the unrounded average)."
},
{
  "id": "g046",
  "title": "Find missing invoice numbers",
  "level": "Medium",
  "tags": [
    "gaps-islands",
    "window"
  ],
  "prompt": "Auditors say invoice numbers must be continuous. From `invoices`, find each gap in the `invoice_no` sequence. Output `gap_start`, `gap_end` (the first and last missing numbers) and `missing_count`, sorted by `gap_start`.",
  "tables": [
    {
      "name": "invoices",
      "cols": [
        "invoice_no",
        "invoice_date",
        "amount"
      ],
      "rows": [
        [
          1001,
          "2026-04-01",
          500.0
        ],
        [
          1002,
          "2026-04-01",
          250.0
        ],
        [
          1005,
          "2026-04-02",
          120.0
        ],
        [
          1006,
          "2026-04-02",
          80.0
        ],
        [
          1007,
          "2026-04-03",
          640.0
        ],
        [
          1009,
          "2026-04-03",
          300.0
        ],
        [
          1010,
          "2026-04-04",
          210.0
        ],
        [
          1014,
          "2026-04-05",
          90.0
        ]
      ]
    }
  ],
  "hints": [
    "Compare each invoice number with the next one using LEAD.",
    "If next_no - invoice_no > 1, the gap is invoice_no + 1 to next_no - 1."
  ],
  "solution": "WITH seq AS (\n  SELECT\n    invoice_no,\n    LEAD(invoice_no) OVER (ORDER BY invoice_no) AS next_no\n  FROM invoices\n)\nSELECT\n  invoice_no + 1 AS gap_start,\n  next_no - 1    AS gap_end,\n  next_no - invoice_no - 1 AS missing_count\nFROM seq\nWHERE next_no - invoice_no > 1\nORDER BY gap_start;",
  "explain": "LEAD puts the next existing invoice number on each row. When the difference is more than 1, the numbers in between are missing. This reports ranges, which scales even when millions of numbers are missing. The last invoice has next_no NULL, so the filter drops it. Alternative: generate all numbers with GENERATE_ARRAY(MIN, MAX) and UNNEST, then anti-join — fine for small ranges but lists every number individually.",
  "output": {
    "cols": [
      "gap_start",
      "gap_end",
      "missing_count"
    ],
    "rows": [
      [
        1003,
        1004,
        2
      ],
      [
        1008,
        1008,
        1
      ],
      [
        1011,
        1013,
        3
      ]
    ]
  },
  "traps": [
    "Using ROW_NUMBER differences finds islands, but reporting each missing number needs a generated sequence, not the existing rows.",
    "Forgetting that numbers before the first invoice (e.g. 1000) are not detectable without a known start."
  ],
  "followup": "How would you list every missing number individually? — CROSS JOIN UNNEST(GENERATE_ARRAY(gap_start, gap_end)) AS missing_no."
},
{
  "id": "g047",
  "title": "Unpivot store columns into rows",
  "level": "Medium",
  "tags": [
    "pivot",
    "bigquery",
    "nulls"
  ],
  "prompt": "A legacy report `weekly_sales` has one column per store (`store_a`, `store_b`, `store_c`). Convert it to a long format with one row per week and store. Use store labels 'A', 'B', 'C' and skip NULL values (store closed that week). Output `week_start`, `store`, `sales`, sorted by `week_start`, then `store`.",
  "tables": [
    {
      "name": "weekly_sales",
      "cols": [
        "week_start",
        "store_a",
        "store_b",
        "store_c"
      ],
      "rows": [
        [
          "2026-03-02",
          1200,
          900,
          null
        ],
        [
          "2026-03-09",
          1100,
          950,
          400
        ],
        [
          "2026-03-16",
          null,
          1000,
          450
        ],
        [
          "2026-03-23",
          1300,
          0,
          500
        ]
      ]
    }
  ],
  "hints": [
    "BigQuery has an UNPIVOT operator for exactly this.",
    "UNPIVOT(sales FOR store IN (store_a AS 'A', store_b AS 'B', store_c AS 'C')) — NULLs are excluded by default."
  ],
  "solution": "SELECT week_start, store, sales\nFROM weekly_sales\nUNPIVOT (\n  sales FOR store IN (store_a AS 'A', store_b AS 'B', store_c AS 'C')\n)\nORDER BY week_start, store;",
  "explain": "UNPIVOT turns the listed columns into two columns: the value (`sales`) and a label (`store`). By default it uses EXCLUDE NULLS, so the closed weeks disappear, while a real 0 (store B on 03-23) is kept. Without UNPIVOT, the classic answer is one SELECT per column glued with UNION ALL plus WHERE sales IS NOT NULL. Using UNION (without ALL) would wrongly remove identical rows.",
  "output": {
    "cols": [
      "week_start",
      "store",
      "sales"
    ],
    "rows": [
      [
        "2026-03-02",
        "A",
        1200
      ],
      [
        "2026-03-02",
        "B",
        900
      ],
      [
        "2026-03-09",
        "A",
        1100
      ],
      [
        "2026-03-09",
        "B",
        950
      ],
      [
        "2026-03-09",
        "C",
        400
      ],
      [
        "2026-03-16",
        "B",
        1000
      ],
      [
        "2026-03-16",
        "C",
        450
      ],
      [
        "2026-03-23",
        "A",
        1300
      ],
      [
        "2026-03-23",
        "B",
        0
      ],
      [
        "2026-03-23",
        "C",
        500
      ]
    ]
  },
  "traps": [
    "UNION instead of UNION ALL can drop genuinely repeated rows and is slower.",
    "Treating 0 like NULL: a store with zero sales was open and should stay."
  ],
  "followup": "How would you keep the NULL rows? — Use UNPIVOT INCLUDE NULLS (...)."
},
{
  "id": "g048",
  "title": "Count products per tag with UNNEST",
  "level": "Medium",
  "tags": [
    "arrays",
    "bigquery",
    "aggregate"
  ],
  "prompt": "In BigQuery, `products.tags` is an ARRAY<STRING>. Count how many products carry each tag. A product never repeats a tag, and products with an empty array have no tags. Output `tag` and `products`, sorted by `products` descending, then `tag` ascending.",
  "tables": [
    {
      "name": "products",
      "cols": [
        "product_id",
        "name",
        "tags"
      ],
      "rows": [
        [
          1,
          "Basmati Rice 5kg",
          [
            "grocery",
            "bestseller",
            "organic"
          ]
        ],
        [
          2,
          "Green Tea",
          [
            "beverage",
            "organic"
          ]
        ],
        [
          3,
          "Hand Soap",
          [
            "personal-care",
            "sale"
          ]
        ],
        [
          4,
          "Masala Chips",
          [
            "snacks",
            "sale",
            "bestseller"
          ]
        ],
        [
          5,
          "Gift Card",
          []
        ],
        [
          6,
          "Cold Coffee",
          [
            "beverage",
            "sale"
          ]
        ]
      ]
    }
  ],
  "hints": [
    "UNNEST turns an array into rows you can join to its parent row.",
    "FROM products, UNNEST(tags) AS tag — then GROUP BY tag."
  ],
  "solution": "SELECT\n  tag,\n  COUNT(*) AS products\nFROM products,\n  UNNEST(tags) AS tag\nGROUP BY tag\nORDER BY products DESC, tag;",
  "explain": "`FROM products, UNNEST(tags) AS tag` is a correlated CROSS JOIN: each product row is repeated once per element in its own array, giving one (product, tag) row per tag. Then a normal GROUP BY counts. The Gift Card has an empty array, so it produces no rows — correct here. If you also needed products without tags (e.g. to count untagged items), use LEFT JOIN UNNEST(tags) AS tag, which keeps them with tag = NULL.",
  "output": {
    "cols": [
      "tag",
      "products"
    ],
    "rows": [
      [
        "sale",
        3
      ],
      [
        "bestseller",
        2
      ],
      [
        "beverage",
        2
      ],
      [
        "organic",
        2
      ],
      [
        "grocery",
        1
      ],
      [
        "personal-care",
        1
      ],
      [
        "snacks",
        1
      ]
    ]
  },
  "traps": [
    "CROSS JOIN UNNEST drops rows with empty/NULL arrays — use LEFT JOIN UNNEST when you need them.",
    "Trying GROUP BY tags (the array) — arrays cannot be grouped in BigQuery."
  ],
  "followup": "How would you find products tagged both 'sale' and 'bestseller'? — WHERE 'sale' IN UNNEST(tags) AND 'bestseller' IN UNNEST(tags)."
},
{
  "id": "g049",
  "title": "List each customer's products in purchase order with ARRAY_AGG",
  "level": "Medium",
  "tags": [
    "arrays",
    "aggregate",
    "bigquery"
  ],
  "prompt": "For a recommendation model, build one row per customer with the list of products they bought, in purchase order (by `order_date`, then `order_id`). Output `customer_id`, `products` (an ARRAY<STRING>) and `orders` (number of orders), sorted by `customer_id`.",
  "tables": [
    {
      "name": "orders",
      "cols": [
        "order_id",
        "customer_id",
        "order_date",
        "product"
      ],
      "rows": [
        [
          1,
          10,
          "2026-01-03",
          "Milk"
        ],
        [
          2,
          11,
          "2026-01-04",
          "Tea"
        ],
        [
          3,
          10,
          "2026-01-02",
          "Bread"
        ],
        [
          4,
          10,
          "2026-01-05",
          "Milk"
        ],
        [
          5,
          12,
          "2026-01-05",
          "Rice"
        ],
        [
          6,
          11,
          "2026-01-04",
          "Sugar"
        ],
        [
          7,
          11,
          "2026-01-01",
          "Biscuits"
        ],
        [
          8,
          12,
          "2026-01-09",
          "Oil"
        ]
      ]
    }
  ],
  "hints": [
    "ARRAY_AGG collects values of a group into an array.",
    "ARRAY_AGG(product ORDER BY order_date, order_id) with GROUP BY customer_id."
  ],
  "solution": "SELECT\n  customer_id,\n  ARRAY_AGG(product ORDER BY order_date, order_id) AS products,\n  COUNT(*) AS orders\nFROM orders\nGROUP BY customer_id\nORDER BY customer_id;",
  "explain": "ARRAY_AGG is an aggregate like SUM, but it returns all values of the group as an array. Without ORDER BY inside ARRAY_AGG, the element order is not guaranteed — sorting the outer query does not order array elements. Customer 10's Bread (01-02) comes before Milk even though its order_id is larger. Customer 11 has two orders on 01-04, so order_id breaks the tie. Note ARRAY_AGG fails if a value is NULL unless you add IGNORE NULLS.",
  "output": {
    "cols": [
      "customer_id",
      "products",
      "orders"
    ],
    "rows": [
      [
        10,
        [
          "Bread",
          "Milk",
          "Milk"
        ],
        3
      ],
      [
        11,
        [
          "Biscuits",
          "Tea",
          "Sugar"
        ],
        3
      ],
      [
        12,
        [
          "Rice",
          "Oil"
        ],
        2
      ]
    ]
  },
  "traps": [
    "Expecting the outer ORDER BY to sort the array elements — it does not.",
    "ARRAY_AGG errors on NULL elements; use ARRAY_AGG(product IGNORE NULLS ORDER BY ...)."
  ],
  "followup": "How would you keep only each customer's last 3 products? — ARRAY_AGG(product ORDER BY order_date DESC, order_id DESC LIMIT 3)."
},
{
  "id": "g050",
  "title": "Highest return rate with a minimum volume",
  "level": "Medium",
  "tags": [
    "aggregate",
    "metrics",
    "bigquery"
  ],
  "prompt": "Quality team wants SKUs with the worst return rates, but only for SKUs with at least 10 units sold (small samples are noisy). From `order_lines`, compute per SKU `units_sold` (sum of qty), `units_returned` (sum of returned_qty) and `return_rate_pct` = 100 × returned / sold, rounded to 1 decimal. Output qualifying SKUs sorted by `return_rate_pct` descending, then `sku`.",
  "tables": [
    {
      "name": "order_lines",
      "cols": [
        "line_id",
        "sku",
        "qty",
        "returned_qty"
      ],
      "rows": [
        [
          1,
          "SHOE-9",
          4,
          1
        ],
        [
          2,
          "SHOE-9",
          6,
          2
        ],
        [
          3,
          "KURTA-M",
          8,
          1
        ],
        [
          4,
          "KURTA-M",
          7,
          0
        ],
        [
          5,
          "WATCH",
          2,
          2
        ],
        [
          6,
          "SHOE-9",
          2,
          0
        ],
        [
          7,
          "BAG",
          10,
          1
        ],
        [
          8,
          "BAG",
          5,
          1
        ],
        [
          9,
          "KURTA-M",
          5,
          3
        ],
        [
          10,
          "WATCH",
          1,
          0
        ]
      ]
    }
  ],
  "hints": [
    "Filter on an aggregate → HAVING, not WHERE.",
    "HAVING SUM(qty) >= 10; rate = SAFE_DIVIDE(SUM(returned_qty), SUM(qty))."
  ],
  "solution": "SELECT\n  sku,\n  SUM(qty)          AS units_sold,\n  SUM(returned_qty) AS units_returned,\n  ROUND(100 * SAFE_DIVIDE(SUM(returned_qty), SUM(qty)), 1) AS return_rate_pct\nFROM order_lines\nGROUP BY sku\nHAVING SUM(qty) >= 10\nORDER BY return_rate_pct DESC, sku;",
  "explain": "The rate must be ratio of sums (total returned / total sold), not the average of per-line rates — AVG(returned_qty/qty) gives a 2-unit line the same weight as a 10-unit line. HAVING filters after grouping, so the threshold applies to total units per SKU. WATCH has a 67% return rate but only 3 units sold, so it is excluded. SAFE_DIVIDE protects against SKUs with 0 units.",
  "output": {
    "cols": [
      "sku",
      "units_sold",
      "units_returned",
      "return_rate_pct"
    ],
    "rows": [
      [
        "SHOE-9",
        12,
        3,
        25.0
      ],
      [
        "KURTA-M",
        20,
        4,
        20.0
      ],
      [
        "BAG",
        15,
        2,
        13.3
      ]
    ]
  },
  "traps": [
    "Averaging per-line return rates instead of dividing total returns by total sales.",
    "Putting SUM(qty) >= 10 in WHERE — aggregates are not allowed there."
  ],
  "followup": "How would you rank SKUs fairly without a hard threshold? — Use a smoothed rate, e.g. (returned + prior_returns) / (sold + prior_units), so small SKUs shrink toward the overall average."
},
{
  "id": "g051",
  "title": "Monthly cohort retention table",
  "level": "Hard",
  "tags": [
    "cohort",
    "dates",
    "cte"
  ],
  "prompt": "Group customers into cohorts by the month of their first order. For each cohort and each month offset (0 = the first month, 1 = next month, …), count how many cohort customers ordered in that month and the retention % of the cohort size (rounded to 1 decimal). Output `cohort_month`, `month_number`, `active_customers`, `retention_pct`, sorted by `cohort_month`, `month_number`. Only show combinations that have activity.",
  "tables": [
    {
      "name": "orders",
      "cols": [
        "order_id",
        "customer_id",
        "order_date"
      ],
      "rows": [
        [
          1,
          1,
          "2026-01-05"
        ],
        [
          2,
          2,
          "2026-01-12"
        ],
        [
          3,
          3,
          "2026-01-20"
        ],
        [
          4,
          1,
          "2026-02-03"
        ],
        [
          5,
          1,
          "2026-02-20"
        ],
        [
          6,
          2,
          "2026-03-08"
        ],
        [
          7,
          4,
          "2026-02-14"
        ],
        [
          8,
          5,
          "2026-02-27"
        ],
        [
          9,
          4,
          "2026-03-02"
        ],
        [
          10,
          3,
          "2026-03-30"
        ],
        [
          11,
          1,
          "2026-03-15"
        ],
        [
          12,
          5,
          "2026-04-01"
        ]
      ]
    }
  ],
  "hints": [
    "Build three CTEs: each customer's cohort month, each customer's active months (DISTINCT), and cohort sizes.",
    "month_number = DATE_DIFF(order_month, cohort_month, MONTH); count DISTINCT customers per (cohort, month_number)."
  ],
  "solution": "WITH firsts AS (\n  SELECT customer_id, DATE_TRUNC(MIN(order_date), MONTH) AS cohort_month\n  FROM orders\n  GROUP BY customer_id\n),\nactivity AS (\n  SELECT DISTINCT customer_id, DATE_TRUNC(order_date, MONTH) AS order_month\n  FROM orders\n),\nsizes AS (\n  SELECT cohort_month, COUNT(*) AS cohort_size\n  FROM firsts\n  GROUP BY cohort_month\n)\nSELECT\n  f.cohort_month,\n  DATE_DIFF(a.order_month, f.cohort_month, MONTH) AS month_number,\n  COUNT(*) AS active_customers,\n  ROUND(100 * COUNT(*) / s.cohort_size, 1) AS retention_pct\nFROM activity AS a\nJOIN firsts AS f USING (customer_id)\nJOIN sizes  AS s USING (cohort_month)\nGROUP BY f.cohort_month, month_number, s.cohort_size\nORDER BY f.cohort_month, month_number;",
  "explain": "1) `firsts`: each customer's cohort = month of their first order. 2) `activity`: DISTINCT (customer, month) so a customer ordering twice in February counts once. 3) `sizes`: customers per cohort, the denominator. Join activity to the cohort and compute the month offset with DATE_DIFF(..., MONTH), which counts calendar month boundaries (Jan 20 → Feb 3 is 1 month). Month 0 is always 100%. Common mistakes: counting orders instead of distinct customers, and dividing by the active count of the current month instead of the original cohort size. In BigQuery `/` always returns FLOAT64, so integer division is not an issue.",
  "output": {
    "cols": [
      "cohort_month",
      "month_number",
      "active_customers",
      "retention_pct"
    ],
    "rows": [
      [
        "2026-01-01",
        0,
        3,
        100.0
      ],
      [
        "2026-01-01",
        1,
        1,
        33.3
      ],
      [
        "2026-01-01",
        2,
        3,
        100.0
      ],
      [
        "2026-02-01",
        0,
        2,
        100.0
      ],
      [
        "2026-02-01",
        1,
        1,
        50.0
      ],
      [
        "2026-02-01",
        2,
        1,
        50.0
      ]
    ]
  },
  "traps": [
    "Counting orders instead of distinct customers inflates retention (customer 1 ordered twice in Feb).",
    "Using DATE_DIFF(order_date, first_order_date, DAY)/30 instead of calendar-month difference."
  ],
  "followup": "How would you show it as a wide grid (M0, M1, M2 columns)? — Wrap the result and pivot with MAX(IF(month_number = 1, retention_pct, NULL)) AS m1, etc., or use PIVOT."
},
{
  "id": "g052",
  "title": "Sessionize clickstream with a 30-minute gap",
  "level": "Hard",
  "tags": [
    "window",
    "gaps-islands",
    "running-total"
  ],
  "prompt": "A new session starts for a user when more than 30 minutes have passed since their previous event (exactly 30 minutes is still the same session). Using `page_events`, number each user's sessions 1, 2, … in time order. Output `user_id`, `session_no`, `session_start`, `session_end` and `events`, sorted by `user_id`, `session_no`.",
  "tables": [
    {
      "name": "page_events",
      "cols": [
        "user_id",
        "event_ts",
        "page"
      ],
      "rows": [
        [
          "u1",
          "2026-06-01 10:00:00",
          "home"
        ],
        [
          "u1",
          "2026-06-01 10:10:00",
          "rice"
        ],
        [
          "u1",
          "2026-06-01 10:40:00",
          "cart"
        ],
        [
          "u1",
          "2026-06-01 11:15:00",
          "home"
        ],
        [
          "u1",
          "2026-06-01 11:20:00",
          "oil"
        ],
        [
          "u2",
          "2026-06-01 09:00:00",
          "home"
        ],
        [
          "u2",
          "2026-06-01 09:31:00",
          "tea"
        ],
        [
          "u2",
          "2026-06-01 09:45:00",
          "cart"
        ],
        [
          "u2",
          "2026-06-01 13:00:00",
          "home"
        ],
        [
          "u1",
          "2026-06-02 10:00:00",
          "home"
        ]
      ]
    }
  ],
  "hints": [
    "Use LAG to get the previous event time and flag a new session when the gap > 30 minutes (or there is no previous event).",
    "A running SUM of the flag over the user's timeline gives the session number; then group by it."
  ],
  "solution": "WITH flagged AS (\n  SELECT\n    user_id,\n    event_ts,\n    CASE\n      WHEN LAG(event_ts) OVER (PARTITION BY user_id ORDER BY event_ts) IS NULL THEN 1\n      WHEN TIMESTAMP_DIFF(event_ts,\n             LAG(event_ts) OVER (PARTITION BY user_id ORDER BY event_ts), SECOND) > 30 * 60 THEN 1\n      ELSE 0\n    END AS new_session\n  FROM page_events\n),\nnumbered AS (\n  SELECT\n    user_id,\n    event_ts,\n    SUM(new_session) OVER (\n      PARTITION BY user_id ORDER BY event_ts\n      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n    ) AS session_no\n  FROM flagged\n)\nSELECT\n  user_id,\n  session_no,\n  MIN(event_ts) AS session_start,\n  MAX(event_ts) AS session_end,\n  COUNT(*) AS events\nFROM numbered\nGROUP BY user_id, session_no\nORDER BY user_id, session_no;",
  "explain": "Step 1: LAG brings the previous event time of the same user; the first event or a gap above 30 minutes (1800 seconds) gets flag 1. The gap is measured in SECOND because TIMESTAMP_DIFF truncates to whole units: a 30 min 40 s gap is 30 in MINUTE and would wrongly stay in the same session. Step 2: a running SUM of the flags turns them into session numbers (1,1,1,2,2,…) — the classic 'flag then cumulative sum' trick. Step 3: GROUP BY session to get start, end and size. u1's 10:10 → 10:40 gap is exactly 30 minutes, so it stays in session 1; 10:40 → 11:15 (35 min) starts session 2; the next day is session 3. u2's 09:00 → 09:31 is 31 minutes, so a new session. Using a fixed clock bucket (e.g. TIMESTAMP_TRUNC to 30 minutes) is wrong because sessions do not align to clock boundaries.",
  "output": {
    "cols": [
      "user_id",
      "session_no",
      "session_start",
      "session_end",
      "events"
    ],
    "rows": [
      [
        "u1",
        1,
        "2026-06-01 10:00:00",
        "2026-06-01 10:40:00",
        3
      ],
      [
        "u1",
        2,
        "2026-06-01 11:15:00",
        "2026-06-01 11:20:00",
        2
      ],
      [
        "u1",
        3,
        "2026-06-02 10:00:00",
        "2026-06-02 10:00:00",
        1
      ],
      [
        "u2",
        1,
        "2026-06-01 09:00:00",
        "2026-06-01 09:00:00",
        1
      ],
      [
        "u2",
        2,
        "2026-06-01 09:31:00",
        "2026-06-01 09:45:00",
        2
      ],
      [
        "u2",
        3,
        "2026-06-01 13:00:00",
        "2026-06-01 13:00:00",
        1
      ]
    ]
  },
  "traps": [
    "Bucketing by fixed 30-minute clock windows instead of measuring the gap between consecutive events.",
    "Using >= 30 instead of > 30 (boundary rule) or forgetting to restart counting per user (PARTITION BY).",
    "TIMESTAMP_DIFF(..., MINUTE) > 30 misses gaps like 30 min 40 s because the difference is truncated to 30; compare seconds (> 1800) instead."
  ],
  "followup": "How would you compute average session duration per user? — Wrap the result: AVG(TIMESTAMP_DIFF(session_end, session_start, MINUTE)) GROUP BY user_id."
},
{
  "id": "g053",
  "title": "Market basket: products bought together",
  "level": "Hard",
  "tags": [
    "self-join",
    "aggregate",
    "metrics"
  ],
  "prompt": "Find pairs of different products that appear in the same order. Count each pair once (product_a alphabetically before product_b) and count each order at most once per pair, even if a product appears on two lines in that order. Return pairs seen in at least 2 orders. Output `product_a`, `product_b`, `orders_together`, sorted by `orders_together` descending, then `product_a`, `product_b`.",
  "tables": [
    {
      "name": "order_items",
      "cols": [
        "order_id",
        "product"
      ],
      "rows": [
        [
          1,
          "Bread"
        ],
        [
          1,
          "Milk"
        ],
        [
          1,
          "Eggs"
        ],
        [
          2,
          "Bread"
        ],
        [
          2,
          "Milk"
        ],
        [
          2,
          "Milk"
        ],
        [
          3,
          "Milk"
        ],
        [
          3,
          "Eggs"
        ],
        [
          4,
          "Bread"
        ],
        [
          4,
          "Butter"
        ],
        [
          4,
          "Milk"
        ],
        [
          5,
          "Eggs"
        ],
        [
          5,
          "Butter"
        ],
        [
          5,
          "Bread"
        ]
      ]
    }
  ],
  "hints": [
    "Join order_items to itself on order_id to make all pairs inside an order.",
    "Use a.product < b.product to avoid (A,A) and duplicate (B,A) pairs; COUNT(DISTINCT order_id) handles duplicate lines."
  ],
  "solution": "SELECT\n  a.product AS product_a,\n  b.product AS product_b,\n  COUNT(DISTINCT a.order_id) AS orders_together\nFROM order_items AS a\nJOIN order_items AS b\n  ON a.order_id = b.order_id\n AND a.product < b.product\nGROUP BY product_a, product_b\nHAVING COUNT(DISTINCT a.order_id) >= 2\nORDER BY orders_together DESC, product_a, product_b;",
  "explain": "A self-join on order_id produces every combination of two lines in the same order. `a.product < b.product` removes self-pairs (Milk, Milk) and keeps only one direction of each pair ((Bread, Milk) but not (Milk, Bread)). Order 2 has Milk twice, which creates two (Bread, Milk) rows for that order — COUNT(DISTINCT order_id) counts it once. Using `!=` instead of `<` double-counts every pair; COUNT(*) instead of COUNT(DISTINCT) inflates pairs with duplicate lines.",
  "output": {
    "cols": [
      "product_a",
      "product_b",
      "orders_together"
    ],
    "rows": [
      [
        "Bread",
        "Milk",
        3
      ],
      [
        "Bread",
        "Butter",
        2
      ],
      [
        "Bread",
        "Eggs",
        2
      ],
      [
        "Eggs",
        "Milk",
        2
      ]
    ]
  },
  "traps": [
    "Joining on a.product != b.product counts each pair twice (A,B) and (B,A).",
    "COUNT(*) over-counts when the same product is on two lines of one order."
  ],
  "followup": "How would you compute lift for each pair? — lift = P(A and B) / (P(A) × P(B)), using order counts per product and total orders from separate CTEs."
},
{
  "id": "g054",
  "title": "ABC classification of SKUs",
  "level": "Hard",
  "tags": [
    "window",
    "running-total",
    "case"
  ],
  "prompt": "Classify SKUs by their share of total revenue from `sales_lines`. Sort SKUs by revenue (highest first, ties by `sku`), compute the cumulative % of total revenue including the current SKU. Class 'A' if cumulative % ≤ 80, 'B' if ≤ 95, else 'C'. Output `sku`, `revenue`, `cum_pct` (rounded to 1 decimal) and `abc_class`, sorted by `revenue` descending, then `sku`.",
  "tables": [
    {
      "name": "sales_lines",
      "cols": [
        "line_id",
        "sku",
        "amount"
      ],
      "rows": [
        [
          1,
          "RICE-5KG",
          3000.0
        ],
        [
          2,
          "OIL-1L",
          1500.0
        ],
        [
          3,
          "RICE-5KG",
          2000.0
        ],
        [
          4,
          "ATTA-5KG",
          1200.0
        ],
        [
          5,
          "SOAP",
          500.0
        ],
        [
          6,
          "TEA-250G",
          500.0
        ],
        [
          7,
          "OIL-1L",
          800.0
        ],
        [
          8,
          "CHIPS",
          300.0
        ],
        [
          9,
          "BISCUIT",
          200.0
        ]
      ]
    }
  ],
  "hints": [
    "Aggregate revenue per SKU first, then use a running SUM window divided by the grand total.",
    "Use ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW and a tie-breaker so tied SKUs get different cumulative values."
  ],
  "solution": "WITH sku_rev AS (\n  SELECT sku, SUM(amount) AS revenue\n  FROM sales_lines\n  GROUP BY sku\n),\ncum AS (\n  SELECT\n    sku,\n    revenue,\n    100 * SUM(revenue) OVER (\n      ORDER BY revenue DESC, sku\n      ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n    ) / SUM(revenue) OVER () AS cum_pct\n  FROM sku_rev\n)\nSELECT\n  sku,\n  revenue,\n  ROUND(cum_pct, 1) AS cum_pct,\n  CASE\n    WHEN cum_pct <= 80 THEN 'A'\n    WHEN cum_pct <= 95 THEN 'B'\n    ELSE 'C'\n  END AS abc_class\nFROM cum\nORDER BY revenue DESC, sku;",
  "explain": "First collapse lines to one revenue per SKU. `SUM(revenue) OVER ()` is the grand total on every row; the running SUM in revenue order gives the cumulative amount. Total = 10,000. RICE 5,000 → 50% (A); OIL 2,300 → 73% (A); ATTA 1,200 → 85% (B); SOAP and TEA tie at 500. With the default RANGE frame they would both get 95% (both B); with ROWS + sku tie-breaker SOAP gets 90% (B) and TEA 95% (B) — here both are B, but in general tied SKUs must not jump together. Classify on the unrounded percentage so rounding never moves a SKU across a boundary.",
  "output": {
    "cols": [
      "sku",
      "revenue",
      "cum_pct",
      "abc_class"
    ],
    "rows": [
      [
        "RICE-5KG",
        5000.0,
        50.0,
        "A"
      ],
      [
        "OIL-1L",
        2300.0,
        73.0,
        "A"
      ],
      [
        "ATTA-5KG",
        1200.0,
        85.0,
        "B"
      ],
      [
        "SOAP",
        500.0,
        90.0,
        "B"
      ],
      [
        "TEA-250G",
        500.0,
        95.0,
        "B"
      ],
      [
        "CHIPS",
        300.0,
        98.0,
        "C"
      ],
      [
        "BISCUIT",
        200.0,
        100.0,
        "C"
      ]
    ]
  },
  "traps": [
    "Default frame with ORDER BY is RANGE, so tied revenues get the same cumulative value.",
    "Running the window on raw lines instead of per-SKU revenue."
  ],
  "followup": "How would you do it per category? — Add PARTITION BY category to both window functions."
},
{
  "id": "g055",
  "title": "Point-in-time price join (SCD Type 2)",
  "level": "Hard",
  "tags": [
    "join",
    "dates",
    "nulls"
  ],
  "prompt": "`price_scd` keeps price history as SCD Type 2: a price is valid from `valid_from` (inclusive) to `valid_to` (exclusive); the current row has `valid_to` NULL. For each order in `orders`, find the unit price that was valid on the `order_date`. Output `order_id`, `sku`, `order_date`, `unit_price` and `line_amount` (qty × unit_price), sorted by `order_id`.",
  "tables": [
    {
      "name": "price_scd",
      "cols": [
        "sku",
        "price",
        "valid_from",
        "valid_to"
      ],
      "rows": [
        [
          "RICE-5KG",
          400.0,
          "2026-01-01",
          "2026-03-01"
        ],
        [
          "RICE-5KG",
          430.0,
          "2026-03-01",
          "2026-05-01"
        ],
        [
          "RICE-5KG",
          450.0,
          "2026-05-01",
          null
        ],
        [
          "OIL-1L",
          150.0,
          "2026-01-01",
          "2026-02-15"
        ],
        [
          "OIL-1L",
          165.0,
          "2026-02-15",
          null
        ]
      ]
    },
    {
      "name": "orders",
      "cols": [
        "order_id",
        "sku",
        "order_date",
        "qty"
      ],
      "rows": [
        [
          1,
          "RICE-5KG",
          "2026-02-28",
          2
        ],
        [
          2,
          "RICE-5KG",
          "2026-03-01",
          1
        ],
        [
          3,
          "OIL-1L",
          "2026-02-14",
          3
        ],
        [
          4,
          "OIL-1L",
          "2026-02-15",
          3
        ],
        [
          5,
          "RICE-5KG",
          "2026-06-10",
          1
        ],
        [
          6,
          "OIL-1L",
          "2026-04-01",
          2
        ]
      ]
    }
  ],
  "hints": [
    "Join on sku plus a date-range condition, not on sku alone.",
    "order_date >= valid_from AND (valid_to IS NULL OR order_date < valid_to)."
  ],
  "solution": "SELECT\n  o.order_id,\n  o.sku,\n  o.order_date,\n  p.price AS unit_price,\n  o.qty * p.price AS line_amount\nFROM orders AS o\nJOIN price_scd AS p\n  ON  o.sku = p.sku\n  AND o.order_date >= p.valid_from\n  AND (p.valid_to IS NULL OR o.order_date < p.valid_to)\nORDER BY o.order_id;",
  "explain": "Joining on sku alone multiplies each order by every historical price. The range condition picks exactly one version: valid_from is inclusive and valid_to exclusive, so on a change day (order 2 on 03-01, order 4 on 02-15) the new price applies and the order matches only one row. If you used BETWEEN valid_from AND valid_to, boundary orders would match two versions and be double-counted. The current version has valid_to NULL, so `order_date < NULL` would never be TRUE — handle it with `IS NULL OR` (or COALESCE(valid_to, DATE '9999-12-31')).",
  "output": {
    "cols": [
      "order_id",
      "sku",
      "order_date",
      "unit_price",
      "line_amount"
    ],
    "rows": [
      [
        1,
        "RICE-5KG",
        "2026-02-28",
        400.0,
        800.0
      ],
      [
        2,
        "RICE-5KG",
        "2026-03-01",
        430.0,
        430.0
      ],
      [
        3,
        "OIL-1L",
        "2026-02-14",
        150.0,
        450.0
      ],
      [
        4,
        "OIL-1L",
        "2026-02-15",
        165.0,
        495.0
      ],
      [
        5,
        "RICE-5KG",
        "2026-06-10",
        450.0,
        450.0
      ],
      [
        6,
        "OIL-1L",
        "2026-04-01",
        165.0,
        330.0
      ]
    ]
  },
  "traps": [
    "BETWEEN valid_from AND valid_to matches two versions on the change date (duplicate rows).",
    "Forgetting the NULL valid_to of the current row, which drops every recent order."
  ],
  "followup": "How would you check the SCD table itself for overlapping versions? — Self-join or LEAD(valid_from) per sku and flag rows where valid_to != next valid_from."
},
{
  "id": "g056",
  "title": "Overlapping promotions on the same SKU",
  "level": "Hard",
  "tags": [
    "self-join",
    "dates"
  ],
  "prompt": "Two promotions on the same SKU must not run at the same time. In `promotions` (dates inclusive), find every pair of promotions for the same `sku` whose date ranges overlap by at least one day. List each pair once with the smaller id as `promo_a`. Output `sku`, `promo_a`, `promo_b`, `overlap_days`, sorted by `sku`, `promo_a`, `promo_b`.",
  "tables": [
    {
      "name": "promotions",
      "cols": [
        "promo_id",
        "sku",
        "start_date",
        "end_date"
      ],
      "rows": [
        [
          1,
          "RICE-5KG",
          "2026-03-01",
          "2026-03-10"
        ],
        [
          2,
          "RICE-5KG",
          "2026-03-08",
          "2026-03-15"
        ],
        [
          3,
          "RICE-5KG",
          "2026-03-16",
          "2026-03-20"
        ],
        [
          4,
          "RICE-5KG",
          "2026-03-05",
          "2026-03-25"
        ],
        [
          5,
          "OIL-1L",
          "2026-04-01",
          "2026-04-05"
        ],
        [
          6,
          "OIL-1L",
          "2026-04-05",
          "2026-04-09"
        ],
        [
          7,
          "TEA-250G",
          "2026-04-01",
          "2026-04-30"
        ]
      ]
    }
  ],
  "hints": [
    "Two ranges overlap when a.start <= b.end AND b.start <= a.end.",
    "Overlap length = DATE_DIFF(LEAST(a.end, b.end), GREATEST(a.start, b.start), DAY) + 1."
  ],
  "solution": "SELECT\n  a.sku,\n  a.promo_id AS promo_a,\n  b.promo_id AS promo_b,\n  DATE_DIFF(LEAST(a.end_date, b.end_date),\n            GREATEST(a.start_date, b.start_date), DAY) + 1 AS overlap_days\nFROM promotions AS a\nJOIN promotions AS b\n  ON  a.sku = b.sku\n  AND a.promo_id < b.promo_id\n  AND a.start_date <= b.end_date\n  AND b.start_date <= a.end_date\nORDER BY a.sku, promo_a, promo_b;",
  "explain": "The overlap test `a.start <= b.end AND b.start <= a.end` covers every case — partial overlap, one inside the other (promo 2 inside promo 4), and sharing just one day (promos 5 and 6 both include 04-05). Checking only 'b starts inside a' misses the case where a starts inside b. `a.promo_id < b.promo_id` removes self-matches and mirrored duplicates. Since end dates are inclusive, add 1 to the day difference. Promos 2 and 3 touch (03-15 then 03-16) but do not overlap.",
  "output": {
    "cols": [
      "sku",
      "promo_a",
      "promo_b",
      "overlap_days"
    ],
    "rows": [
      [
        "OIL-1L",
        5,
        6,
        1
      ],
      [
        "RICE-5KG",
        1,
        2,
        3
      ],
      [
        "RICE-5KG",
        1,
        4,
        6
      ],
      [
        "RICE-5KG",
        2,
        4,
        8
      ],
      [
        "RICE-5KG",
        3,
        4,
        5
      ]
    ]
  },
  "traps": [
    "Testing only b.start BETWEEN a.start AND a.end misses pairs where a starts inside b.",
    "Using < instead of <= ignores promotions sharing a single inclusive day."
  ],
  "followup": "How would you merge overlapping promotions into continuous periods? — Gaps-and-islands: flag a new island when start_date > running MAX(end_date) of previous rows, then cumulative SUM and GROUP BY."
},
{
  "id": "g057",
  "title": "Cumulative distinct customers by month",
  "level": "Hard",
  "tags": [
    "running-total",
    "cohort",
    "window"
  ],
  "prompt": "Management wants a monthly table of `month`, `active_customers` (distinct customers who ordered that month), `new_customers` (customers whose first-ever order was that month) and `cumulative_customers` (distinct customers acquired up to and including that month). Use `orders`; show every month that has orders, sorted by `month`.",
  "tables": [
    {
      "name": "orders",
      "cols": [
        "order_id",
        "customer_id",
        "order_date"
      ],
      "rows": [
        [
          1,
          1,
          "2026-01-04"
        ],
        [
          2,
          2,
          "2026-01-15"
        ],
        [
          3,
          1,
          "2026-01-28"
        ],
        [
          4,
          3,
          "2026-02-02"
        ],
        [
          5,
          1,
          "2026-02-11"
        ],
        [
          6,
          2,
          "2026-03-05"
        ],
        [
          7,
          3,
          "2026-03-19"
        ],
        [
          8,
          4,
          "2026-04-07"
        ],
        [
          9,
          5,
          "2026-04-21"
        ],
        [
          10,
          1,
          "2026-04-30"
        ]
      ]
    }
  ],
  "hints": [
    "COUNT(DISTINCT ...) OVER (ORDER BY ...) is not allowed in BigQuery. Instead count each customer once in their first month.",
    "Cumulative distinct = running SUM of new_customers; LEFT JOIN new customers onto all active months so months with 0 new still show."
  ],
  "solution": "WITH firsts AS (\n  SELECT customer_id, DATE_TRUNC(MIN(order_date), MONTH) AS first_month\n  FROM orders\n  GROUP BY customer_id\n),\nmonthly AS (\n  SELECT DATE_TRUNC(order_date, MONTH) AS month,\n         COUNT(DISTINCT customer_id) AS active_customers\n  FROM orders\n  GROUP BY month\n),\nnew_by_month AS (\n  SELECT first_month AS month, COUNT(*) AS new_customers\n  FROM firsts\n  GROUP BY month\n)\nSELECT\n  m.month,\n  m.active_customers,\n  COALESCE(n.new_customers, 0) AS new_customers,\n  SUM(COALESCE(n.new_customers, 0)) OVER (ORDER BY m.month) AS cumulative_customers\nFROM monthly AS m\nLEFT JOIN new_by_month AS n USING (month)\nORDER BY m.month;",
  "explain": "A running distinct count cannot be done by summing monthly active customers — customer 1 orders in Jan, Feb and Apr and would be counted three times. Trick: a customer is 'new' only in their first month, so the running SUM of new customers equals the cumulative distinct count. BigQuery does not support COUNT(DISTINCT) as an analytic function with ORDER BY. The LEFT JOIN keeps March, which has active customers but zero new ones; COALESCE shows its new_customers as 0 instead of NULL (SUM ignores NULLs, so the running total would still be 3 either way).",
  "output": {
    "cols": [
      "month",
      "active_customers",
      "new_customers",
      "cumulative_customers"
    ],
    "rows": [
      [
        "2026-01-01",
        2,
        2,
        2
      ],
      [
        "2026-02-01",
        2,
        1,
        3
      ],
      [
        "2026-03-01",
        2,
        0,
        3
      ],
      [
        "2026-04-01",
        3,
        2,
        5
      ]
    ]
  },
  "traps": [
    "Running SUM of active_customers double-counts repeat customers.",
    "COUNT(DISTINCT customer_id) OVER (ORDER BY month) is not supported in BigQuery."
  ],
  "followup": "How would you include months with no orders at all? — Generate a month spine with GENERATE_DATE_ARRAY(..., INTERVAL 1 MONTH) and LEFT JOIN everything onto it."
},
{
  "id": "g058",
  "title": "Percent change from first to last month per store",
  "level": "Hard",
  "tags": [
    "window",
    "growth",
    "nulls"
  ],
  "prompt": "Each store opened at a different time, so its first and last reporting months differ. From `monthly_sales`, output per store `store_id`, `first_month`, `first_revenue`, `last_month`, `last_revenue` and `pct_change` = 100 × (last − first) / first rounded to 1 decimal (NULL if first revenue is 0). Sort by `store_id`.",
  "tables": [
    {
      "name": "monthly_sales",
      "cols": [
        "store_id",
        "month",
        "revenue"
      ],
      "rows": [
        [
          "S1",
          "2026-01-01",
          1000.0
        ],
        [
          "S1",
          "2026-02-01",
          1200.0
        ],
        [
          "S1",
          "2026-03-01",
          900.0
        ],
        [
          "S1",
          "2026-04-01",
          1500.0
        ],
        [
          "S2",
          "2026-02-01",
          800.0
        ],
        [
          "S2",
          "2026-03-01",
          600.0
        ],
        [
          "S2",
          "2026-04-01",
          640.0
        ],
        [
          "S3",
          "2026-03-01",
          0.0
        ],
        [
          "S3",
          "2026-04-01",
          300.0
        ]
      ]
    }
  ],
  "hints": [
    "FIRST_VALUE and LAST_VALUE over each store's months give the endpoints.",
    "LAST_VALUE needs ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING; use SAFE_DIVIDE for the zero case."
  ],
  "solution": "WITH ends AS (\n  SELECT DISTINCT\n    store_id,\n    FIRST_VALUE(month)   OVER w AS first_month,\n    FIRST_VALUE(revenue) OVER w AS first_revenue,\n    LAST_VALUE(month)    OVER w AS last_month,\n    LAST_VALUE(revenue)  OVER w AS last_revenue\n  FROM monthly_sales\n  WINDOW w AS (\n    PARTITION BY store_id ORDER BY month\n    ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING\n  )\n)\nSELECT\n  store_id,\n  first_month,\n  first_revenue,\n  last_month,\n  last_revenue,\n  ROUND(100 * SAFE_DIVIDE(last_revenue - first_revenue, first_revenue), 1) AS pct_change\nFROM ends\nORDER BY store_id;",
  "explain": "FIRST_VALUE/LAST_VALUE pick endpoints per store without assuming a global first month (S2 starts in Feb, S3 in Mar). The trap: with ORDER BY, the default frame ends at the CURRENT ROW, so LAST_VALUE just returns the current row's value. The explicit full frame fixes that. DISTINCT collapses the identical per-row results to one row per store. SAFE_DIVIDE returns NULL instead of an error for S3, whose first month revenue is 0.",
  "output": {
    "cols": [
      "store_id",
      "first_month",
      "first_revenue",
      "last_month",
      "last_revenue",
      "pct_change"
    ],
    "rows": [
      [
        "S1",
        "2026-01-01",
        1000.0,
        "2026-04-01",
        1500.0,
        50.0
      ],
      [
        "S2",
        "2026-02-01",
        800.0,
        "2026-04-01",
        640.0,
        -20.0
      ],
      [
        "S3",
        "2026-03-01",
        0.0,
        "2026-04-01",
        300.0,
        null
      ]
    ]
  },
  "traps": [
    "LAST_VALUE with the default frame returns the current row, not the last month.",
    "Plain division by a 0 first revenue raises a division-by-zero error in BigQuery."
  ],
  "followup": "How would you compute compound monthly growth rate instead? — POW(last/first, 1/(months_between)) - 1, with months_between = DATE_DIFF(last_month, first_month, MONTH)."
},
{
  "id": "g059",
  "title": "Fill forward the last known stock value",
  "level": "Hard",
  "tags": [
    "window",
    "nulls",
    "bigquery"
  ],
  "prompt": "Store stock counts in `daily_stock` are sometimes missing (NULL). For reporting, replace each missing value with the most recent non-NULL `on_hand` for the same SKU (earlier dates only). If there is no earlier value, leave it NULL. Output `sku`, `stock_date`, `on_hand` and `filled_on_hand`, sorted by `sku`, then `stock_date`.",
  "tables": [
    {
      "name": "daily_stock",
      "cols": [
        "sku",
        "stock_date",
        "on_hand"
      ],
      "rows": [
        [
          "OIL-1L",
          "2026-05-01",
          null
        ],
        [
          "OIL-1L",
          "2026-05-02",
          40
        ],
        [
          "OIL-1L",
          "2026-05-03",
          null
        ],
        [
          "OIL-1L",
          "2026-05-04",
          null
        ],
        [
          "OIL-1L",
          "2026-05-05",
          35
        ],
        [
          "RICE-5KG",
          "2026-05-01",
          120
        ],
        [
          "RICE-5KG",
          "2026-05-02",
          null
        ],
        [
          "RICE-5KG",
          "2026-05-03",
          0
        ],
        [
          "RICE-5KG",
          "2026-05-04",
          null
        ]
      ]
    }
  ],
  "hints": [
    "LAST_VALUE can skip NULLs with IGNORE NULLS.",
    "LAST_VALUE(on_hand IGNORE NULLS) OVER (PARTITION BY sku ORDER BY stock_date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)."
  ],
  "solution": "SELECT\n  sku,\n  stock_date,\n  on_hand,\n  LAST_VALUE(on_hand IGNORE NULLS) OVER (\n    PARTITION BY sku\n    ORDER BY stock_date\n    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n  ) AS filled_on_hand\nFROM daily_stock\nORDER BY sku, stock_date;",
  "explain": "`LAST_VALUE(x IGNORE NULLS)` over a frame ending at the current row returns the latest non-NULL value seen so far — exactly 'carry the last known value forward'. PARTITION BY sku stops OIL from inheriting RICE's stock. RICE on 05-04 gets 0, not 120: 0 is a real value, not missing. OIL on 05-01 stays NULL because nothing came before. Without IGNORE NULLS, LAST_VALUE just returns the current NULL. In databases without IGNORE NULLS, use the grouping trick: COUNT(on_hand) running total creates a group id per non-NULL value, then MAX(on_hand) within that group.",
  "output": {
    "cols": [
      "sku",
      "stock_date",
      "on_hand",
      "filled_on_hand"
    ],
    "rows": [
      [
        "OIL-1L",
        "2026-05-01",
        null,
        null
      ],
      [
        "OIL-1L",
        "2026-05-02",
        40,
        40
      ],
      [
        "OIL-1L",
        "2026-05-03",
        null,
        40
      ],
      [
        "OIL-1L",
        "2026-05-04",
        null,
        40
      ],
      [
        "OIL-1L",
        "2026-05-05",
        35,
        35
      ],
      [
        "RICE-5KG",
        "2026-05-01",
        120,
        120
      ],
      [
        "RICE-5KG",
        "2026-05-02",
        null,
        120
      ],
      [
        "RICE-5KG",
        "2026-05-03",
        0,
        0
      ],
      [
        "RICE-5KG",
        "2026-05-04",
        null,
        0
      ]
    ]
  },
  "traps": [
    "COALESCE(on_hand, LAG(on_hand)) only fills one missing day; two NULLs in a row stay NULL.",
    "Treating 0 as missing (e.g. NULLIF or IF(on_hand > 0 ...)) overwrites a real stockout."
  ],
  "followup": "How would you also flag rows that were filled? — Add on_hand IS NULL AND filled_on_hand IS NOT NULL AS was_filled."
},
{
  "id": "g060",
  "title": "3-day rolling sales: ROWS vs RANGE trap",
  "level": "Hard",
  "tags": [
    "window",
    "running-total",
    "dates"
  ],
  "prompt": "`daily_sales` has no rows on days with zero sales. Compute a 3-calendar-day rolling revenue (the current day and the 2 previous calendar days). To show the trap, output both `rows_3` (sum of the current and previous 2 rows) and `days_3` (correct 3-calendar-day sum). Output `sale_date`, `revenue`, `rows_3`, `days_3`, sorted by `sale_date`.",
  "tables": [
    {
      "name": "daily_sales",
      "cols": [
        "sale_date",
        "revenue"
      ],
      "rows": [
        [
          "2026-07-01",
          100
        ],
        [
          "2026-07-02",
          200
        ],
        [
          "2026-07-03",
          150
        ],
        [
          "2026-07-06",
          300
        ],
        [
          "2026-07-07",
          50
        ],
        [
          "2026-07-09",
          400
        ],
        [
          "2026-07-10",
          250
        ]
      ]
    }
  ],
  "hints": [
    "ROWS counts rows, so missing days make it look further back than 3 days.",
    "RANGE works on the ORDER BY value; order by UNIX_DATE(sale_date) and use RANGE BETWEEN 2 PRECEDING AND CURRENT ROW."
  ],
  "solution": "SELECT\n  sale_date,\n  revenue,\n  SUM(revenue) OVER (\n    ORDER BY sale_date\n    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW\n  ) AS rows_3,\n  SUM(revenue) OVER (\n    ORDER BY UNIX_DATE(sale_date)\n    RANGE BETWEEN 2 PRECEDING AND CURRENT ROW\n  ) AS days_3\nFROM daily_sales\nORDER BY sale_date;",
  "explain": "A ROWS frame counts physical rows. On 07-06 the two previous rows are 07-02 and 07-03, so rows_3 adds sales from 3–4 days ago. A RANGE frame uses the value of the ORDER BY expression: UNIX_DATE turns a date into a day number, and 'RANGE 2 PRECEDING' means 'days within 2 of today', so 07-06 only includes 07-04..07-06 = 300. BigQuery requires a numeric ORDER BY for RANGE with an offset, hence UNIX_DATE. The other fix is to build a date spine and fill missing days with 0, then ROWS works.",
  "output": {
    "cols": [
      "sale_date",
      "revenue",
      "rows_3",
      "days_3"
    ],
    "rows": [
      [
        "2026-07-01",
        100,
        100,
        100
      ],
      [
        "2026-07-02",
        200,
        300,
        300
      ],
      [
        "2026-07-03",
        150,
        450,
        450
      ],
      [
        "2026-07-06",
        300,
        650,
        300
      ],
      [
        "2026-07-07",
        50,
        500,
        350
      ],
      [
        "2026-07-09",
        400,
        750,
        450
      ],
      [
        "2026-07-10",
        250,
        700,
        650
      ]
    ]
  },
  "traps": [
    "ROWS BETWEEN 2 PRECEDING on data with missing days silently looks back too far.",
    "RANGE with ORDER BY sale_date (a DATE) and a numeric offset errors in BigQuery — order by UNIX_DATE(sale_date)."
  ],
  "followup": "How would you compute a 3-day rolling average that counts zero-sales days? — Divide days_3 by 3 (calendar days), not by the number of rows in the frame."
}
);
