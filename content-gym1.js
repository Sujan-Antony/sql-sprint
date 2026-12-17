window.GYM = window.GYM || [];
window.GYM.push(
{
  "id": "g001",
  "title": "Big completed orders in January",
  "level": "Easy",
  "tags": [
    "select",
    "filter",
    "dates"
  ],
  "prompt": "The finance team wants to review large January orders. From the orders table, return completed orders placed in January 2026 with an amount of 100 or more. Output order_id, customer_id and amount. Sort by amount from highest to lowest, then by order_id.",
  "tables": [
    {
      "name": "orders",
      "cols": [
        "order_id",
        "customer_id",
        "order_date",
        "status",
        "amount"
      ],
      "rows": [
        [
          1,
          101,
          "2026-01-03",
          "completed",
          250.0
        ],
        [
          2,
          102,
          "2026-01-05",
          "cancelled",
          400.0
        ],
        [
          3,
          103,
          "2026-01-09",
          "completed",
          90.0
        ],
        [
          4,
          101,
          "2026-01-15",
          "completed",
          100.0
        ],
        [
          5,
          104,
          "2026-01-28",
          "completed",
          520.0
        ],
        [
          6,
          105,
          "2026-02-01",
          "completed",
          310.0
        ],
        [
          7,
          102,
          "2026-01-31",
          "completed",
          180.0
        ],
        [
          8,
          103,
          "2026-01-20",
          "returned",
          150.0
        ]
      ]
    }
  ],
  "hints": [
    "You need three conditions in WHERE: status, date range and amount.",
    "Use order_date BETWEEN DATE '2026-01-01' AND DATE '2026-01-31' and amount >= 100, then ORDER BY amount DESC, order_id."
  ],
  "solution": "SELECT order_id, customer_id, amount\nFROM orders\nWHERE status = 'completed'\n  AND order_date BETWEEN DATE '2026-01-01' AND DATE '2026-01-31'\n  AND amount >= 100\nORDER BY amount DESC, order_id;",
  "explain": "WHERE keeps only rows that pass all three filters: status must be 'completed', the date must fall inside January (BETWEEN is inclusive on both ends, so Jan 31 is kept), and amount must be at least 100. Order 4 has exactly 100, so >= keeps it while > would drop it. Orders 2 (cancelled), 8 (returned), 3 (amount 90) and 6 (February) are removed. Finally ORDER BY sorts by amount descending with order_id as a tie-breaker.",
  "output": {
    "cols": [
      "order_id",
      "customer_id",
      "amount"
    ],
    "rows": [
      [
        5,
        104,
        520.0
      ],
      [
        1,
        101,
        250.0
      ],
      [
        7,
        102,
        180.0
      ],
      [
        4,
        101,
        100.0
      ]
    ]
  },
  "traps": [
    "Using amount > 100 drops the order with exactly 100 — read 'or more' carefully.",
    "If order_date were a TIMESTAMP, BETWEEN '2026-01-01' AND '2026-01-31' would miss everything after midnight on Jan 31; use order_date < '2026-02-01' instead."
  ],
  "followup": "How would you make this work for 'last month' every time it runs? — Use DATE_TRUNC(DATE_SUB(CURRENT_DATE(), INTERVAL 1 MONTH), MONTH) as the start and DATE_TRUNC(CURRENT_DATE(), MONTH) as an exclusive end."
},
{
  "id": "g002",
  "title": "Unique customers per day",
  "level": "Easy",
  "tags": [
    "aggregate",
    "dates"
  ],
  "prompt": "The store manager wants to know how many different customers shopped each day, not just how many orders came in. For each order_date, output order_date, unique_customers (distinct customers) and total_orders. Sort by order_date.",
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
          201,
          "2026-03-01"
        ],
        [
          2,
          202,
          "2026-03-01"
        ],
        [
          3,
          201,
          "2026-03-01"
        ],
        [
          4,
          203,
          "2026-03-02"
        ],
        [
          5,
          203,
          "2026-03-02"
        ],
        [
          6,
          201,
          "2026-03-03"
        ],
        [
          7,
          204,
          "2026-03-03"
        ],
        [
          8,
          205,
          "2026-03-03"
        ]
      ]
    }
  ],
  "hints": [
    "Group by the date column.",
    "COUNT(DISTINCT customer_id) counts each customer once per group; COUNT(*) counts all orders."
  ],
  "solution": "SELECT\n  order_date,\n  COUNT(DISTINCT customer_id) AS unique_customers,\n  COUNT(*) AS total_orders\nFROM orders\nGROUP BY order_date\nORDER BY order_date;",
  "explain": "GROUP BY order_date makes one group per day. Inside each group, COUNT(DISTINCT customer_id) counts each customer only once, so customer 201 who ordered twice on Mar 1 is counted once (2 unique customers, 3 orders). COUNT(*) counts every row, which is the number of orders.",
  "output": {
    "cols": [
      "order_date",
      "unique_customers",
      "total_orders"
    ],
    "rows": [
      [
        "2026-03-01",
        2,
        3
      ],
      [
        "2026-03-02",
        1,
        2
      ],
      [
        "2026-03-03",
        3,
        3
      ]
    ]
  },
  "traps": [
    "COUNT(customer_id) counts orders, not customers — repeat buyers get double counted.",
    "Summing daily unique customers across days does NOT give unique customers for the week; a customer who shops on two days is counted twice."
  ],
  "followup": "How many unique customers were there across all three days? — Run COUNT(DISTINCT customer_id) over the whole range without grouping by day (answer here: 5)."
},
{
  "id": "g003",
  "title": "Total sales per category",
  "level": "Easy",
  "tags": [
    "join",
    "aggregate"
  ],
  "prompt": "Category managers want a sales leaderboard. Join order_items to products and compute total sales per category as SUM(qty * unit_price). Output category and total_sales, sorted by total_sales from highest to lowest.",
  "tables": [
    {
      "name": "products",
      "cols": [
        "product_id",
        "product_name",
        "category"
      ],
      "rows": [
        [
          1,
          "Rice 5kg",
          "Grocery"
        ],
        [
          2,
          "Atta 10kg",
          "Grocery"
        ],
        [
          3,
          "Electric Kettle",
          "Kitchen"
        ],
        [
          4,
          "Non-stick Pan",
          "Kitchen"
        ],
        [
          5,
          "Shampoo",
          "Personal Care"
        ]
      ]
    },
    {
      "name": "order_items",
      "cols": [
        "order_id",
        "product_id",
        "qty",
        "unit_price"
      ],
      "rows": [
        [
          1001,
          1,
          2,
          450.0
        ],
        [
          1001,
          3,
          1,
          1200.0
        ],
        [
          1002,
          2,
          1,
          520.0
        ],
        [
          1003,
          5,
          3,
          180.0
        ],
        [
          1004,
          4,
          1,
          899.0
        ],
        [
          1005,
          1,
          1,
          450.0
        ],
        [
          1006,
          5,
          2,
          180.0
        ]
      ]
    }
  ],
  "hints": [
    "Category lives in products, money lives in order_items — you need a JOIN on product_id.",
    "Multiply qty * unit_price inside SUM, GROUP BY category, ORDER BY total_sales DESC."
  ],
  "solution": "SELECT\n  p.category,\n  ROUND(SUM(oi.qty * oi.unit_price), 2) AS total_sales\nFROM order_items AS oi\nJOIN products AS p\n  ON oi.product_id = p.product_id\nGROUP BY p.category\nORDER BY total_sales DESC;",
  "explain": "First join each order line to its product to get the category. Then compute line value qty * unit_price and SUM it per category. Kitchen = 1200 + 899 = 2099, Grocery = 900 + 520 + 450 = 1870, Personal Care = 540 + 360 = 900. Sorting by the alias total_sales descending gives the leaderboard.",
  "output": {
    "cols": [
      "category",
      "total_sales"
    ],
    "rows": [
      [
        "Kitchen",
        2099.0
      ],
      [
        "Grocery",
        1870.0
      ],
      [
        "Personal Care",
        900.0
      ]
    ]
  },
  "traps": [
    "SUM(unit_price) ignores quantity — 2 bags of rice must count as 900, not 450.",
    "Grouping by product_name instead of category gives a product leaderboard, not a category one."
  ],
  "followup": "How would you also show categories with zero sales? — Start FROM products LEFT JOIN order_items and wrap the sum in IFNULL(..., 0)."
},
{
  "id": "g004",
  "title": "Average order value from order lines",
  "level": "Easy",
  "tags": [
    "aggregate",
    "metrics"
  ],
  "prompt": "The table order_lines has one row per line item, so one order can have many rows. Calculate the business metric Average Order Value (AOV) = total revenue / number of distinct orders. Output total_revenue, num_orders and avg_order_value (rounded to 2 decimals) as a single row.",
  "tables": [
    {
      "name": "order_lines",
      "cols": [
        "order_id",
        "line_no",
        "line_amount"
      ],
      "rows": [
        [
          1,
          1,
          200.0
        ],
        [
          1,
          2,
          100.0
        ],
        [
          1,
          3,
          50.0
        ],
        [
          2,
          1,
          500.0
        ],
        [
          3,
          1,
          120.0
        ],
        [
          3,
          2,
          80.0
        ],
        [
          4,
          1,
          300.0
        ]
      ]
    }
  ],
  "hints": [
    "AVG(line_amount) averages lines, not orders.",
    "Divide SUM(line_amount) by COUNT(DISTINCT order_id)."
  ],
  "solution": "SELECT\n  SUM(line_amount) AS total_revenue,\n  COUNT(DISTINCT order_id) AS num_orders,\n  ROUND(SAFE_DIVIDE(SUM(line_amount), COUNT(DISTINCT order_id)), 2) AS avg_order_value\nFROM order_lines;",
  "explain": "Total revenue is the sum of all lines (1350). There are 4 distinct orders, so AOV = 1350 / 4 = 337.5. SAFE_DIVIDE protects against an empty table (returns NULL instead of an error).",
  "output": {
    "cols": [
      "total_revenue",
      "num_orders",
      "avg_order_value"
    ],
    "rows": [
      [
        1350.0,
        4,
        337.5
      ]
    ]
  },
  "traps": [
    "AVG(line_amount) = 1350 / 7 = 192.86 — that is average LINE value, not order value.",
    "COUNT(order_id) without DISTINCT counts lines (7), not orders (4)."
  ],
  "followup": "How would you compute AOV per month? — Add DATE_TRUNC(order_date, MONTH) to SELECT and GROUP BY, keeping SUM / COUNT(DISTINCT order_id)."
},
{
  "id": "g005",
  "title": "Customers who never ordered",
  "level": "Easy",
  "tags": [
    "join",
    "anti-join",
    "nulls"
  ],
  "prompt": "Marketing wants to send a welcome coupon to registered customers who have never placed an order. Output customer_id and name of customers with no rows in orders. Sort by customer_id.",
  "tables": [
    {
      "name": "customers",
      "cols": [
        "customer_id",
        "name",
        "city"
      ],
      "rows": [
        [
          1,
          "Asha",
          "Pune"
        ],
        [
          2,
          "Ravi",
          "Delhi"
        ],
        [
          3,
          "Meena",
          "Chennai"
        ],
        [
          4,
          "Kabir",
          "Mumbai"
        ],
        [
          5,
          "Neha",
          "Pune"
        ]
      ]
    },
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
          10,
          1,
          "2026-02-01",
          300.0
        ],
        [
          11,
          3,
          "2026-02-03",
          150.0
        ],
        [
          12,
          1,
          "2026-02-07",
          220.0
        ],
        [
          13,
          5,
          "2026-02-09",
          90.0
        ]
      ]
    }
  ],
  "hints": [
    "Keep all customers with a LEFT JOIN to orders.",
    "After the LEFT JOIN, customers without orders have NULL in o.order_id — filter on that."
  ],
  "solution": "SELECT c.customer_id, c.name\nFROM customers AS c\nLEFT JOIN orders AS o\n  ON c.customer_id = o.customer_id\nWHERE o.order_id IS NULL\nORDER BY c.customer_id;",
  "explain": "A LEFT JOIN keeps every customer. When a customer has no matching order, all columns from orders come back as NULL. Filtering WHERE o.order_id IS NULL keeps exactly those unmatched customers: Ravi (2) and Kabir (4). NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.customer_id) is an equally good answer.",
  "output": {
    "cols": [
      "customer_id",
      "name"
    ],
    "rows": [
      [
        2,
        "Ravi"
      ],
      [
        4,
        "Kabir"
      ]
    ]
  },
  "traps": [
    "An INNER JOIN removes the very customers you want.",
    "Putting the IS NULL check inside the ON clause instead of WHERE returns all customers."
  ],
  "followup": "Why not use NOT IN (SELECT customer_id FROM orders)? — If orders.customer_id ever contains a NULL, NOT IN returns no rows; NOT EXISTS / LEFT JOIN are NULL-safe."
},
{
  "id": "g006",
  "title": "Duplicate SKUs in the product master",
  "level": "Easy",
  "tags": [
    "aggregate",
    "dedup"
  ],
  "prompt": "A data quality check found that some SKU codes appear more than once in the product master. Output each sku that appears more than once and how many times it appears (copies). Sort by copies from highest to lowest, then by sku.",
  "tables": [
    {
      "name": "products",
      "cols": [
        "product_id",
        "sku",
        "product_name"
      ],
      "rows": [
        [
          1,
          "SKU-100",
          "Tea 250g"
        ],
        [
          2,
          "SKU-101",
          "Coffee 200g"
        ],
        [
          3,
          "SKU-100",
          "Tea 250g (old)"
        ],
        [
          4,
          "SKU-102",
          "Sugar 1kg"
        ],
        [
          5,
          "SKU-101",
          "Coffee 200g"
        ],
        [
          6,
          "SKU-103",
          "Salt 1kg"
        ],
        [
          7,
          "SKU-100",
          "Tea 250g"
        ]
      ]
    }
  ],
  "hints": [
    "Group by sku and count rows.",
    "Filter groups with HAVING COUNT(*) > 1 (WHERE cannot filter on an aggregate)."
  ],
  "solution": "SELECT sku, COUNT(*) AS copies\nFROM products\nGROUP BY sku\nHAVING COUNT(*) > 1\nORDER BY copies DESC, sku;",
  "explain": "GROUP BY sku creates one group per code and COUNT(*) counts rows in each group. HAVING runs after grouping, so it can keep only groups with more than one row: SKU-100 (3 copies) and SKU-101 (2 copies).",
  "output": {
    "cols": [
      "sku",
      "copies"
    ],
    "rows": [
      [
        "SKU-100",
        3
      ],
      [
        "SKU-101",
        2
      ]
    ]
  },
  "traps": [
    "Writing WHERE COUNT(*) > 1 is an error — aggregates are filtered with HAVING.",
    "COUNT(DISTINCT product_id) per sku works too, but GROUP BY product_id, sku would hide duplicates because each product_id is unique."
  ],
  "followup": "How would you delete the duplicates and keep the lowest product_id? — Keep rows where ROW_NUMBER() OVER (PARTITION BY sku ORDER BY product_id) = 1 (e.g. CREATE OR REPLACE TABLE ... AS SELECT ... QUALIFY rn = 1)."
},
{
  "id": "g007",
  "title": "Second highest price",
  "level": "Easy",
  "tags": [
    "subquery",
    "aggregate"
  ],
  "prompt": "Find the second highest DISTINCT price in the products table. Two products can share the top price, and they still count as one price level. Output a single column second_highest_price (it should be NULL if there is no second price).",
  "tables": [
    {
      "name": "products",
      "cols": [
        "product_id",
        "product_name",
        "price"
      ],
      "rows": [
        [
          1,
          "Mixer Grinder",
          3500.0
        ],
        [
          2,
          "Toaster",
          1800.0
        ],
        [
          3,
          "Microwave",
          7200.0
        ],
        [
          4,
          "Air Fryer",
          7200.0
        ],
        [
          5,
          "Steam Iron",
          1200.0
        ],
        [
          6,
          "Blender",
          3500.0
        ]
      ]
    }
  ],
  "hints": [
    "First find the maximum price.",
    "Then take MAX(price) among prices strictly less than that maximum."
  ],
  "solution": "SELECT MAX(price) AS second_highest_price\nFROM products\nWHERE price < (SELECT MAX(price) FROM products);",
  "explain": "The subquery returns the top price (7200). The outer query looks only at prices below 7200 and takes the maximum, which is 3500. Because MAX over zero rows returns NULL, the query naturally returns NULL when every product has the same price. A DENSE_RANK() = 2 approach also works, but it returns no row (not NULL) when there is no second price.",
  "output": {
    "cols": [
      "second_highest_price"
    ],
    "rows": [
      [
        3500.0
      ]
    ]
  },
  "traps": [
    "ORDER BY price DESC LIMIT 1 OFFSET 1 returns 7200 here, because two products share the top price.",
    "ROW_NUMBER() = 2 has the same tie problem; use DENSE_RANK if you go the window route."
  ],
  "followup": "How would you get the Nth highest price? — Use DENSE_RANK() OVER (ORDER BY price DESC) AS rnk and filter rnk = N (QUALIFY in BigQuery)."
},
{
  "id": "g008",
  "title": "First and last purchase per customer",
  "level": "Easy",
  "tags": [
    "aggregate",
    "dates"
  ],
  "prompt": "The CRM team wants each customer's lifecycle dates. For every customer in orders, output customer_id, first_order_date, last_order_date and num_orders. Sort by customer_id.",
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
          11,
          "2026-01-04",
          120.0
        ],
        [
          2,
          12,
          "2026-01-06",
          80.0
        ],
        [
          3,
          11,
          "2026-02-14",
          200.0
        ],
        [
          4,
          13,
          "2026-02-20",
          60.0
        ],
        [
          5,
          11,
          "2026-01-19",
          50.0
        ],
        [
          6,
          12,
          "2026-03-02",
          95.0
        ],
        [
          7,
          13,
          "2026-02-20",
          40.0
        ],
        [
          8,
          11,
          "2026-03-11",
          310.0
        ]
      ]
    }
  ],
  "hints": [
    "MIN and MAX work on dates.",
    "GROUP BY customer_id and use MIN(order_date), MAX(order_date), COUNT(*)."
  ],
  "solution": "SELECT\n  customer_id,\n  MIN(order_date) AS first_order_date,\n  MAX(order_date) AS last_order_date,\n  COUNT(*) AS num_orders\nFROM orders\nGROUP BY customer_id\nORDER BY customer_id;",
  "explain": "Grouping by customer gives one row per customer. MIN(order_date) is the earliest purchase and MAX(order_date) the latest. Note rows are not stored in date order (order 5 is earlier than order 3), so you cannot rely on the first or last order_id. Customer 13 placed two orders on the same day, so first and last dates are equal.",
  "output": {
    "cols": [
      "customer_id",
      "first_order_date",
      "last_order_date",
      "num_orders"
    ],
    "rows": [
      [
        11,
        "2026-01-04",
        "2026-03-11",
        4
      ],
      [
        12,
        "2026-01-06",
        "2026-03-02",
        2
      ],
      [
        13,
        "2026-02-20",
        "2026-02-20",
        2
      ]
    ]
  },
  "traps": [
    "Using MIN(order_id)/MAX(order_id) as a proxy for dates — IDs are not guaranteed to follow dates.",
    "If order_date were stored as a STRING like '3/11/2026', MIN/MAX would compare text, not dates — cast/parse first."
  ],
  "followup": "How would you also return the amount of the first order? — Use ARRAY_AGG(amount ORDER BY order_date LIMIT 1)[OFFSET(0)] or a ROW_NUMBER() = 1 filter per customer."
},
{
  "id": "g009",
  "title": "Clean messy SKU codes",
  "level": "Easy",
  "tags": [
    "strings",
    "aggregate"
  ],
  "prompt": "SKU codes were typed by hand in different stores, so the same SKU appears as ' ab-101', 'AB_101' or 'ab 101 '. The clean format is: trim outer spaces, replace '_' and inner spaces with '-', and make it upper case. Output clean_sku and row_count (rows mapping to it). Sort by clean_sku.",
  "tables": [
    {
      "name": "raw_products",
      "cols": [
        "id",
        "raw_sku"
      ],
      "rows": [
        [
          1,
          " ab-101"
        ],
        [
          2,
          "AB_101"
        ],
        [
          3,
          "ab 101 "
        ],
        [
          4,
          "cd-202"
        ],
        [
          5,
          " CD_202 "
        ],
        [
          6,
          "ef-303"
        ]
      ]
    }
  ],
  "hints": [
    "Apply TRIM first so outer spaces do not turn into dashes.",
    "UPPER(REPLACE(REPLACE(TRIM(raw_sku), '_', '-'), ' ', '-')) then GROUP BY that expression."
  ],
  "solution": "SELECT\n  UPPER(REPLACE(REPLACE(TRIM(raw_sku), '_', '-'), ' ', '-')) AS clean_sku,\n  COUNT(*) AS row_count\nFROM raw_products\nGROUP BY clean_sku\nORDER BY clean_sku;",
  "explain": "Order of operations matters. TRIM removes leading/trailing spaces, so 'ab 101 ' becomes 'ab 101'. Then '_' and the remaining inner space become '-', and UPPER makes the case consistent. All three variants become 'AB-101'. BigQuery lets you GROUP BY the SELECT alias clean_sku.",
  "output": {
    "cols": [
      "clean_sku",
      "row_count"
    ],
    "rows": [
      [
        "AB-101",
        3
      ],
      [
        "CD-202",
        2
      ],
      [
        "EF-303",
        1
      ]
    ]
  },
  "traps": [
    "Replacing spaces before TRIM turns ' ab-101' into '-ab-101'.",
    "Forgetting UPPER leaves 'ab-101' and 'AB-101' as two different groups."
  ],
  "followup": "What if codes had random punctuation like 'AB.101' or 'AB--101'? — Use REGEXP_REPLACE(UPPER(TRIM(raw_sku)), r'[^A-Z0-9]+', '-') to collapse any non-alphanumeric run into one dash."
},
{
  "id": "g010",
  "title": "The NOT IN NULL trap",
  "level": "Easy",
  "tags": [
    "subquery",
    "nulls",
    "anti-join"
  ],
  "prompt": "Risk keeps a blocked_customers list. You need all customers who are NOT blocked. A junior analyst wrote WHERE customer_id NOT IN (SELECT customer_id FROM blocked_customers) and got zero rows. Write a correct, NULL-safe query that outputs customer_id and name of non-blocked customers, sorted by customer_id.",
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
          "Asha"
        ],
        [
          2,
          "Ravi"
        ],
        [
          3,
          "Meena"
        ],
        [
          4,
          "Kabir"
        ],
        [
          5,
          "Neha"
        ]
      ]
    },
    {
      "name": "blocked_customers",
      "cols": [
        "customer_id",
        "reason"
      ],
      "rows": [
        [
          2,
          "fraud"
        ],
        [
          null,
          "bad import"
        ],
        [
          4,
          "chargeback"
        ]
      ]
    }
  ],
  "hints": [
    "Look at the blocked list — one customer_id is NULL. What is 1 <> NULL?",
    "Use NOT EXISTS with a correlated subquery; it ignores the NULL row safely."
  ],
  "solution": "SELECT c.customer_id, c.name\nFROM customers AS c\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM blocked_customers AS b\n  WHERE b.customer_id = c.customer_id\n)\nORDER BY c.customer_id;",
  "explain": "x NOT IN (2, NULL, 4) means x <> 2 AND x <> NULL AND x <> 4. Any comparison with NULL is UNKNOWN, so the whole condition is never TRUE and every row is filtered out. NOT EXISTS only asks 'is there a matching row?'. The NULL row never matches anyone, so customers 1, 3 and 5 are returned correctly.",
  "output": {
    "cols": [
      "customer_id",
      "name"
    ],
    "rows": [
      [
        1,
        "Asha"
      ],
      [
        3,
        "Meena"
      ],
      [
        5,
        "Neha"
      ]
    ]
  },
  "traps": [
    "NOT IN with a subquery that can return NULL silently returns zero rows.",
    "Fixing it with NOT IN (SELECT customer_id FROM blocked_customers WHERE customer_id IS NOT NULL) works, but you must remember it every time — NOT EXISTS is safer by default."
  ],
  "followup": "Does IN (positive match) have the same problem? — No. x IN (2, NULL, 4) is TRUE when x = 2 or 4; NULLs only hurt the negated form."
},
{
  "id": "g011",
  "title": "Top 3 products per category",
  "level": "Medium",
  "tags": [
    "window",
    "ranking",
    "bigquery"
  ],
  "prompt": "For each category, return the top 3 products by revenue. If two products have the same revenue, the lower product_id wins. Output category, product_name, revenue and rank_in_category. Sort by category, then rank_in_category.",
  "tables": [
    {
      "name": "products",
      "cols": [
        "product_id",
        "category",
        "product_name",
        "revenue"
      ],
      "rows": [
        [
          1,
          "Electronics",
          "Earbuds",
          52000.0
        ],
        [
          2,
          "Electronics",
          "Charger",
          18000.0
        ],
        [
          3,
          "Electronics",
          "Power Bank",
          41000.0
        ],
        [
          4,
          "Electronics",
          "Smart Watch",
          41000.0
        ],
        [
          5,
          "Electronics",
          "USB Cable",
          9000.0
        ],
        [
          6,
          "Home",
          "Table Lamp",
          15000.0
        ],
        [
          7,
          "Home",
          "Cushion",
          6000.0
        ],
        [
          8,
          "Home",
          "Rug",
          22000.0
        ],
        [
          9,
          "Home",
          "Vase",
          4000.0
        ],
        [
          10,
          "Toys",
          "Puzzle",
          7000.0
        ],
        [
          11,
          "Toys",
          "Car Set",
          12000.0
        ]
      ]
    }
  ],
  "hints": [
    "Number products inside each category with a window function: PARTITION BY category ORDER BY revenue DESC.",
    "Use ROW_NUMBER() with product_id as tie-breaker, and filter with QUALIFY rank_in_category <= 3."
  ],
  "solution": "SELECT\n  category,\n  product_name,\n  revenue,\n  ROW_NUMBER() OVER (\n    PARTITION BY category\n    ORDER BY revenue DESC, product_id\n  ) AS rank_in_category\nFROM products\nQUALIFY rank_in_category <= 3\nORDER BY category, rank_in_category;",
  "explain": "ROW_NUMBER restarts at 1 for each category (PARTITION BY) and counts down by revenue. Power Bank and Smart Watch tie at 41000; adding product_id to ORDER BY makes the result deterministic. QUALIFY filters on the window result directly — without it you would need a subquery because WHERE runs before window functions. Toys has only 2 products, so it returns 2 rows.",
  "output": {
    "cols": [
      "category",
      "product_name",
      "revenue",
      "rank_in_category"
    ],
    "rows": [
      [
        "Electronics",
        "Earbuds",
        52000.0,
        1
      ],
      [
        "Electronics",
        "Power Bank",
        41000.0,
        2
      ],
      [
        "Electronics",
        "Smart Watch",
        41000.0,
        3
      ],
      [
        "Home",
        "Rug",
        22000.0,
        1
      ],
      [
        "Home",
        "Table Lamp",
        15000.0,
        2
      ],
      [
        "Home",
        "Cushion",
        6000.0,
        3
      ],
      [
        "Toys",
        "Car Set",
        12000.0,
        1
      ],
      [
        "Toys",
        "Puzzle",
        7000.0,
        2
      ]
    ]
  },
  "traps": [
    "Filtering WHERE ROW_NUMBER() ... <= 3 is not allowed — window functions are computed after WHERE.",
    "Using RANK() could return more than 3 rows per category when there are ties; ROW_NUMBER guarantees at most 3.",
    "Ordering without a tie-breaker gives a random winner between tied products."
  ],
  "followup": "What if the business wants ALL products tied at 3rd place included? — Use RANK() (or DENSE_RANK()) instead of ROW_NUMBER() and keep rank <= 3."
},
{
  "id": "g012",
  "title": "Latest status per order",
  "level": "Medium",
  "tags": [
    "window",
    "dedup",
    "bigquery"
  ],
  "prompt": "order_status_log stores every status change of an order (updated_at is a DATETIME). Customer support wants the current (latest) status of each order. Output order_id, latest_status and updated_at, one row per order, sorted by order_id.",
  "tables": [
    {
      "name": "order_status_log",
      "cols": [
        "order_id",
        "status",
        "updated_at"
      ],
      "rows": [
        [
          5001,
          "placed",
          "2026-04-01 09:00:00"
        ],
        [
          5001,
          "packed",
          "2026-04-01 15:30:00"
        ],
        [
          5001,
          "shipped",
          "2026-04-02 08:10:00"
        ],
        [
          5002,
          "placed",
          "2026-04-01 10:00:00"
        ],
        [
          5002,
          "cancelled",
          "2026-04-01 11:45:00"
        ],
        [
          5003,
          "placed",
          "2026-04-02 12:00:00"
        ],
        [
          5003,
          "packed",
          "2026-04-03 09:00:00"
        ],
        [
          5003,
          "shipped",
          "2026-04-04 18:20:00"
        ],
        [
          5003,
          "delivered",
          "2026-04-06 13:05:00"
        ],
        [
          5004,
          "placed",
          "2026-04-05 20:00:00"
        ]
      ]
    }
  ],
  "hints": [
    "Rank the rows of each order from newest to oldest.",
    "ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY updated_at DESC) = 1 inside QUALIFY."
  ],
  "solution": "SELECT\n  order_id,\n  status AS latest_status,\n  updated_at\nFROM order_status_log\nQUALIFY ROW_NUMBER() OVER (\n  PARTITION BY order_id\n  ORDER BY updated_at DESC\n) = 1\nORDER BY order_id;",
  "explain": "ROW_NUMBER numbers each order's events from newest (1) to oldest. Keeping rn = 1 gives exactly one row per order — its latest event — with all columns intact. This 'dedupe to latest record' pattern is the standard way to read current state from a change log (like SCD type 2 tables).",
  "output": {
    "cols": [
      "order_id",
      "latest_status",
      "updated_at"
    ],
    "rows": [
      [
        5001,
        "shipped",
        "2026-04-02 08:10:00"
      ],
      [
        5002,
        "cancelled",
        "2026-04-01 11:45:00"
      ],
      [
        5003,
        "delivered",
        "2026-04-06 13:05:00"
      ],
      [
        5004,
        "placed",
        "2026-04-05 20:00:00"
      ]
    ]
  },
  "traps": [
    "SELECT order_id, MAX(updated_at), MAX(status) GROUP BY order_id mixes rows: MAX(status) is alphabetical ('shipped' > 'placed'), not the latest one.",
    "If two events share the same updated_at, ROW_NUMBER picks one randomly — add a tie-breaker like an event_id."
  ],
  "followup": "Can you do it without a window function? — Yes: ARRAY_AGG(STRUCT(status, updated_at) ORDER BY updated_at DESC LIMIT 1)[OFFSET(0)] grouped by order_id, or a join to MAX(updated_at) per order."
},
{
  "id": "g013",
  "title": "Running total of daily sales",
  "level": "Medium",
  "tags": [
    "window",
    "running-total",
    "aggregate"
  ],
  "prompt": "The sales table has many rows per day. Finance wants a cumulative revenue chart. First total sales per day, then compute a running total across days. Output sale_date, daily_sales and running_total, sorted by sale_date.",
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
          "2026-05-01",
          100.0
        ],
        [
          2,
          "2026-05-01",
          50.0
        ],
        [
          3,
          "2026-05-02",
          200.0
        ],
        [
          4,
          "2026-05-04",
          75.0
        ],
        [
          5,
          "2026-05-04",
          25.0
        ],
        [
          6,
          "2026-05-05",
          300.0
        ],
        [
          7,
          "2026-05-06",
          60.0
        ]
      ]
    }
  ],
  "hints": [
    "Aggregate to one row per day first (CTE with GROUP BY sale_date).",
    "Then SUM(daily_sales) OVER (ORDER BY sale_date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)."
  ],
  "solution": "WITH daily AS (\n  SELECT sale_date, SUM(amount) AS daily_sales\n  FROM sales\n  GROUP BY sale_date\n)\nSELECT\n  sale_date,\n  daily_sales,\n  SUM(daily_sales) OVER (\n    ORDER BY sale_date\n    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW\n  ) AS running_total\nFROM daily\nORDER BY sale_date;",
  "explain": "The CTE collapses the 7 sales into 5 days. The window SUM then adds every day from the start up to the current row: 150, 350, 450, 750, 810. May 3 has no sales, so it simply does not appear (use a date spine if the chart needs it).",
  "output": {
    "cols": [
      "sale_date",
      "daily_sales",
      "running_total"
    ],
    "rows": [
      [
        "2026-05-01",
        150.0,
        150.0
      ],
      [
        "2026-05-02",
        200.0,
        350.0
      ],
      [
        "2026-05-04",
        100.0,
        450.0
      ],
      [
        "2026-05-05",
        300.0,
        750.0
      ],
      [
        "2026-05-06",
        60.0,
        810.0
      ]
    ]
  },
  "traps": [
    "Running the window on raw rows gives several rows per day with different 'running totals' for the same date.",
    "With the default RANGE frame on raw rows, rows sharing a date get the same total — confusing if you expected row-by-row values."
  ],
  "followup": "How would you restart the running total every month? — Add PARTITION BY DATE_TRUNC(sale_date, MONTH) to the OVER clause."
},
{
  "id": "g014",
  "title": "7-day moving average of units sold",
  "level": "Medium",
  "tags": [
    "window",
    "metrics",
    "dates"
  ],
  "prompt": "Demand planners smooth daily noise with a 7-day moving average. daily_units has exactly one row per day with no gaps. Output sale_date, units and ma_7d = average of the current day and the 6 previous days (fewer days at the start), rounded to 2 decimals. Sort by sale_date.",
  "tables": [
    {
      "name": "daily_units",
      "cols": [
        "sale_date",
        "units"
      ],
      "rows": [
        [
          "2026-06-01",
          10
        ],
        [
          "2026-06-02",
          12
        ],
        [
          "2026-06-03",
          8
        ],
        [
          "2026-06-04",
          15
        ],
        [
          "2026-06-05",
          20
        ],
        [
          "2026-06-06",
          18
        ],
        [
          "2026-06-07",
          9
        ],
        [
          "2026-06-08",
          14
        ],
        [
          "2026-06-09",
          11
        ],
        [
          "2026-06-10",
          16
        ]
      ]
    }
  ],
  "hints": [
    "A window frame can look back a fixed number of rows.",
    "AVG(units) OVER (ORDER BY sale_date ROWS BETWEEN 6 PRECEDING AND CURRENT ROW)."
  ],
  "solution": "SELECT\n  sale_date,\n  units,\n  ROUND(AVG(units) OVER (\n    ORDER BY sale_date\n    ROWS BETWEEN 6 PRECEDING AND CURRENT ROW\n  ), 2) AS ma_7d\nFROM daily_units\nORDER BY sale_date;",
  "explain": "The frame 'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW' covers at most 7 rows. On Jun 1 only one row exists, so ma_7d = 10; on Jun 3 it averages 3 rows (10). From Jun 7 onwards it is a true 7-day average, e.g. Jun 7 = (10+12+8+15+20+18+9)/7 = 13.14. AVG works on INT64 and returns FLOAT64.",
  "output": {
    "cols": [
      "sale_date",
      "units",
      "ma_7d"
    ],
    "rows": [
      [
        "2026-06-01",
        10,
        10.0
      ],
      [
        "2026-06-02",
        12,
        11.0
      ],
      [
        "2026-06-03",
        8,
        10.0
      ],
      [
        "2026-06-04",
        15,
        11.25
      ],
      [
        "2026-06-05",
        20,
        13.0
      ],
      [
        "2026-06-06",
        18,
        13.83
      ],
      [
        "2026-06-07",
        9,
        13.14
      ],
      [
        "2026-06-08",
        14,
        13.71
      ],
      [
        "2026-06-09",
        11,
        13.57
      ],
      [
        "2026-06-10",
        16,
        14.71
      ]
    ]
  },
  "traps": [
    "ROWS counts rows, not days — if a day is missing, the window silently stretches over 8+ calendar days. With gaps use RANGE BETWEEN 6 PRECEDING AND CURRENT ROW over UNIX_DATE(sale_date), or build a date spine first.",
    "'7 PRECEDING' gives an 8-day window — the current row is included already."
  ],
  "followup": "How would you show NULL until a full 7 days of history exists? — Wrap it: IF(COUNT(*) OVER (same frame) = 7, AVG(...) OVER (same frame), NULL)."
},
{
  "id": "g015",
  "title": "Percent of total sales by category",
  "level": "Medium",
  "tags": [
    "window",
    "aggregate",
    "metrics"
  ],
  "prompt": "Leadership asks: what share of total sales does each category bring? Output category, category_sales and pct_of_total (percentage, rounded to 2 decimals). Sort by pct_of_total from highest to lowest.",
  "tables": [
    {
      "name": "sales",
      "cols": [
        "sale_id",
        "category",
        "amount"
      ],
      "rows": [
        [
          1,
          "Grocery",
          400.0
        ],
        [
          2,
          "Electronics",
          1200.0
        ],
        [
          3,
          "Apparel",
          300.0
        ],
        [
          4,
          "Grocery",
          350.0
        ],
        [
          5,
          "Home",
          500.0
        ],
        [
          6,
          "Apparel",
          250.0
        ]
      ]
    }
  ],
  "hints": [
    "You need the per-category sum AND the grand total in the same row.",
    "SUM(SUM(amount)) OVER () gives the grand total after GROUP BY."
  ],
  "solution": "SELECT\n  category,\n  SUM(amount) AS category_sales,\n  ROUND(100 * SUM(amount) / SUM(SUM(amount)) OVER (), 2) AS pct_of_total\nFROM sales\nGROUP BY category\nORDER BY pct_of_total DESC;",
  "explain": "GROUP BY gives one row per category with SUM(amount). Window functions run after GROUP BY, so SUM(SUM(amount)) OVER () adds up the category totals across all rows = 3000. Dividing gives the share: Electronics 40%, Grocery 25%, Apparel 18.33%, Home 16.67%.",
  "output": {
    "cols": [
      "category",
      "category_sales",
      "pct_of_total"
    ],
    "rows": [
      [
        "Electronics",
        1200.0,
        40.0
      ],
      [
        "Grocery",
        750.0,
        25.0
      ],
      [
        "Apparel",
        550.0,
        18.33
      ],
      [
        "Home",
        500.0,
        16.67
      ]
    ]
  },
  "traps": [
    "SUM(amount) OVER () without the inner SUM fails after GROUP BY because amount is not grouped.",
    "In engines with integer division (not BigQuery's '/', which returns FLOAT64) 100 * int / int truncates — multiply by 100.0 or cast."
  ],
  "followup": "How would you show percent of total within each region? — Use SUM(SUM(amount)) OVER (PARTITION BY region)."
},
{
  "id": "g016",
  "title": "Ordered in January but not February",
  "level": "Medium",
  "tags": [
    "set-ops",
    "dates",
    "cohort"
  ],
  "prompt": "Retention team wants customers who bought in January 2026 but did not come back in February 2026 (possible churn). Output customer_id only, one row per customer, sorted by customer_id.",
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
          1,
          "2026-02-10"
        ],
        [
          3,
          2,
          "2026-01-12"
        ],
        [
          4,
          3,
          "2026-02-03"
        ],
        [
          5,
          4,
          "2026-01-08"
        ],
        [
          6,
          4,
          "2026-01-25"
        ],
        [
          7,
          5,
          "2026-01-30"
        ],
        [
          8,
          5,
          "2026-03-02"
        ],
        [
          9,
          2,
          "2025-12-20"
        ]
      ]
    }
  ],
  "hints": [
    "Build two lists of customers: January buyers and February buyers.",
    "Subtract them with EXCEPT DISTINCT (or use NOT EXISTS)."
  ],
  "solution": "SELECT customer_id\nFROM orders\nWHERE order_date BETWEEN DATE '2026-01-01' AND DATE '2026-01-31'\nEXCEPT DISTINCT\nSELECT customer_id\nFROM orders\nWHERE order_date BETWEEN DATE '2026-02-01' AND DATE '2026-02-28'\nORDER BY customer_id;",
  "explain": "The first SELECT lists January buyers {1, 2, 4, 5}; the second lists February buyers {1, 3}. EXCEPT DISTINCT returns rows in the first set that are not in the second, removing duplicates (customer 4 ordered twice): 2, 4, 5. Customer 3 is excluded because they did not buy in January; customer 5's March order does not matter.",
  "output": {
    "cols": [
      "customer_id"
    ],
    "rows": [
      [
        2
      ],
      [
        4
      ],
      [
        5
      ]
    ]
  },
  "traps": [
    "WHERE month = 1 AND month <> 2 on the same row is always true for January rows — you must compare across rows.",
    "In BigQuery you must write EXCEPT DISTINCT; plain EXCEPT is a syntax error."
  ],
  "followup": "How would you compute the Jan→Feb retention rate? — COUNT of Jan buyers who also bought in Feb (INTERSECT DISTINCT or a join) divided by COUNT of Jan buyers: here 1/4 = 25%."
},
{
  "id": "g017",
  "title": "Return rate per category",
  "level": "Medium",
  "tags": [
    "aggregate",
    "metrics",
    "bigquery"
  ],
  "prompt": "Quality team tracks return rate = units_returned / units_sold per category, as a percentage rounded to 2 decimals. Some categories (like new pre-order lines) have zero units sold, and the query must not fail with a divide-by-zero. Output category, units_sold, units_returned and return_rate_pct, sorted by category.",
  "tables": [
    {
      "name": "order_lines",
      "cols": [
        "line_id",
        "category",
        "units_sold",
        "units_returned"
      ],
      "rows": [
        [
          1,
          "Apparel",
          10,
          2
        ],
        [
          2,
          "Apparel",
          15,
          3
        ],
        [
          3,
          "Electronics",
          8,
          1
        ],
        [
          4,
          "Electronics",
          12,
          0
        ],
        [
          5,
          "Footwear",
          6,
          3
        ],
        [
          6,
          "Garden",
          0,
          0
        ],
        [
          7,
          "Garden",
          0,
          0
        ]
      ]
    }
  ],
  "hints": [
    "Sum both columns per category first, then divide the sums.",
    "SAFE_DIVIDE(x, 0) returns NULL instead of raising an error."
  ],
  "solution": "SELECT\n  category,\n  SUM(units_sold) AS units_sold,\n  SUM(units_returned) AS units_returned,\n  ROUND(100 * SAFE_DIVIDE(SUM(units_returned), SUM(units_sold)), 2) AS return_rate_pct\nFROM order_lines\nGROUP BY category\nORDER BY category;",
  "explain": "A rate must be a ratio of sums, not an average of line-level ratios: Apparel = 5 / 25 = 20%. SAFE_DIVIDE returns NULL when the denominator is 0, so Garden shows NULL instead of crashing the whole query. NULL is the honest answer: the rate is unknown, not 0%.",
  "output": {
    "cols": [
      "category",
      "units_sold",
      "units_returned",
      "return_rate_pct"
    ],
    "rows": [
      [
        "Apparel",
        25,
        5,
        20.0
      ],
      [
        "Electronics",
        20,
        1,
        5.0
      ],
      [
        "Footwear",
        6,
        3,
        50.0
      ],
      [
        "Garden",
        0,
        0,
        null
      ]
    ]
  },
  "traps": [
    "AVG(units_returned / units_sold) gives each line equal weight and crashes on 0 denominators.",
    "Plain '/' raises 'division by zero' in BigQuery and fails the entire report.",
    "Replacing NULL with 0 hides that no data exists — 0% return rate would look great but is wrong."
  ],
  "followup": "How would you exclude tiny categories from a 'worst return rate' ranking? — Add HAVING SUM(units_sold) >= some minimum (e.g. 20) before ranking."
},
{
  "id": "g018",
  "title": "Days between consecutive orders",
  "level": "Medium",
  "tags": [
    "window",
    "dates"
  ],
  "prompt": "To understand repurchase cycles, compute for every order how many days passed since the same customer's previous order. Output customer_id, order_date and days_since_prev_order (NULL for a customer's first order). Sort by customer_id, order_date.",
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
          "2026-01-10"
        ],
        [
          3,
          1,
          "2026-01-12"
        ],
        [
          4,
          3,
          "2026-01-03"
        ],
        [
          5,
          3,
          "2026-01-04"
        ],
        [
          6,
          1,
          "2026-02-01"
        ],
        [
          7,
          3,
          "2026-01-20"
        ]
      ]
    }
  ],
  "hints": [
    "LAG(order_date) gives the previous row's date in a window.",
    "PARTITION BY customer_id ORDER BY order_date, then DATE_DIFF(order_date, prev_date, DAY)."
  ],
  "solution": "SELECT\n  customer_id,\n  order_date,\n  DATE_DIFF(\n    order_date,\n    LAG(order_date) OVER (PARTITION BY customer_id ORDER BY order_date),\n    DAY\n  ) AS days_since_prev_order\nFROM orders\nORDER BY customer_id, order_date;",
  "explain": "LAG looks one row back inside each customer's partition, ordered by date. For the first order there is no previous row, so LAG returns NULL and DATE_DIFF returns NULL. Customer 1: Jan 5 → Jan 12 = 7 days, Jan 12 → Feb 1 = 20 days.",
  "output": {
    "cols": [
      "customer_id",
      "order_date",
      "days_since_prev_order"
    ],
    "rows": [
      [
        1,
        "2026-01-05",
        null
      ],
      [
        1,
        "2026-01-12",
        7
      ],
      [
        1,
        "2026-02-01",
        20
      ],
      [
        2,
        "2026-01-10",
        null
      ],
      [
        3,
        "2026-01-03",
        null
      ],
      [
        3,
        "2026-01-04",
        1
      ],
      [
        3,
        "2026-01-20",
        16
      ]
    ]
  },
  "traps": [
    "Forgetting PARTITION BY customer_id compares one customer's order to another customer's.",
    "DATE_DIFF argument order is (later, earlier, part); swapping gives negative numbers."
  ],
  "followup": "How would you get each customer's average repurchase gap? — Wrap this in a CTE and AVG(days_since_prev_order) GROUP BY customer_id (NULLs are ignored automatically)."
},
{
  "id": "g019",
  "title": "Stockout days per SKU",
  "level": "Medium",
  "tags": [
    "aggregate",
    "metrics",
    "bigquery"
  ],
  "prompt": "inventory_daily has one closing stock snapshot per SKU per day. A stockout day is a day where on_hand = 0. Output sku, stockout_days and days_tracked for every SKU (including SKUs with zero stockouts). Sort by stockout_days descending, then sku.",
  "tables": [
    {
      "name": "inventory_daily",
      "cols": [
        "snapshot_date",
        "sku",
        "on_hand"
      ],
      "rows": [
        [
          "2026-07-01",
          "A100",
          5
        ],
        [
          "2026-07-02",
          "A100",
          0
        ],
        [
          "2026-07-03",
          "A100",
          0
        ],
        [
          "2026-07-04",
          "A100",
          3
        ],
        [
          "2026-07-01",
          "B200",
          0
        ],
        [
          "2026-07-02",
          "B200",
          4
        ],
        [
          "2026-07-03",
          "B200",
          0
        ],
        [
          "2026-07-04",
          "B200",
          0
        ],
        [
          "2026-07-01",
          "C300",
          7
        ],
        [
          "2026-07-02",
          "C300",
          6
        ],
        [
          "2026-07-03",
          "C300",
          5
        ],
        [
          "2026-07-04",
          "C300",
          4
        ]
      ]
    }
  ],
  "hints": [
    "Do not filter with WHERE on_hand = 0 — SKUs with no stockouts would vanish.",
    "COUNTIF(on_hand = 0) counts matching rows inside each group."
  ],
  "solution": "SELECT\n  sku,\n  COUNTIF(on_hand = 0) AS stockout_days,\n  COUNT(*) AS days_tracked\nFROM inventory_daily\nGROUP BY sku\nORDER BY stockout_days DESC, sku;",
  "explain": "Grouping by SKU keeps every SKU. COUNTIF counts only the days where the condition is true, so C300 correctly shows 0 stockout days instead of disappearing. B200 is out of stock on 3 of 4 days, A100 on 2.",
  "output": {
    "cols": [
      "sku",
      "stockout_days",
      "days_tracked"
    ],
    "rows": [
      [
        "B200",
        3,
        4
      ],
      [
        "A100",
        2,
        4
      ],
      [
        "C300",
        0,
        4
      ]
    ]
  },
  "traps": [
    "WHERE on_hand = 0 + COUNT(*) drops C300 entirely, so it looks 'untracked' instead of 'healthy'.",
    "If on_hand can be NULL (missing snapshot), COUNTIF ignores it — decide explicitly whether missing data counts as a stockout."
  ],
  "followup": "How would you get the stockout rate %? — ROUND(100 * SAFE_DIVIDE(COUNTIF(on_hand = 0), COUNT(*)), 1); B200 = 75%."
},
{
  "id": "g020",
  "title": "Employees and their managers",
  "level": "Medium",
  "tags": [
    "self-join",
    "join",
    "case",
    "nulls"
  ],
  "prompt": "The employees table stores manager_id, which points to another employee in the same table. Output employee_name, manager_name (NULL for the top boss) and earns_more_than_manager ('Yes'/'No', NULL when there is no manager). Sort by emp_id.",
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
          "Priya",
          null,
          300000
        ],
        [
          2,
          "Arjun",
          1,
          180000
        ],
        [
          3,
          "Sana",
          1,
          190000
        ],
        [
          4,
          "Vikram",
          2,
          185000
        ],
        [
          5,
          "Lata",
          2,
          120000
        ],
        [
          6,
          "Dev",
          3,
          95000
        ]
      ]
    }
  ],
  "hints": [
    "Join the table to itself with two aliases: e for employee, m for manager.",
    "Use LEFT JOIN on e.manager_id = m.emp_id so Priya (no manager) is kept, then a CASE for the flag."
  ],
  "solution": "SELECT\n  e.name AS employee_name,\n  m.name AS manager_name,\n  CASE\n    WHEN m.emp_id IS NULL THEN NULL\n    WHEN e.salary > m.salary THEN 'Yes'\n    ELSE 'No'\n  END AS earns_more_than_manager\nFROM employees AS e\nLEFT JOIN employees AS m\n  ON e.manager_id = m.emp_id\nORDER BY e.emp_id;",
  "explain": "A self-join treats the same table as two roles. Each employee row e looks up the row m whose emp_id equals e.manager_id. LEFT JOIN keeps Priya even though she has no manager. Vikram (185000) earns more than his manager Arjun (180000), so he gets 'Yes'.",
  "output": {
    "cols": [
      "employee_name",
      "manager_name",
      "earns_more_than_manager"
    ],
    "rows": [
      [
        "Priya",
        null,
        null
      ],
      [
        "Arjun",
        "Priya",
        "No"
      ],
      [
        "Sana",
        "Priya",
        "No"
      ],
      [
        "Vikram",
        "Arjun",
        "Yes"
      ],
      [
        "Lata",
        "Arjun",
        "No"
      ],
      [
        "Dev",
        "Sana",
        "No"
      ]
    ]
  },
  "traps": [
    "INNER JOIN silently drops the CEO.",
    "Joining ON e.emp_id = m.manager_id reverses the roles and returns each manager's reports instead."
  ],
  "followup": "How would you get the full chain up to the CEO for every employee? — Use a recursive CTE (WITH RECURSIVE) that repeatedly joins to the manager until manager_id IS NULL."
},
{
  "id": "g021",
  "title": "Pivot monthly sales per store",
  "level": "Medium",
  "tags": [
    "pivot",
    "case",
    "aggregate"
  ],
  "prompt": "Store operations wants a Q1 2026 report with one row per store and one column per month. Output store_id, jan_sales, feb_sales, mar_sales (0 when a store had no sales that month). Ignore sales outside Q1 2026. Sort by store_id.",
  "tables": [
    {
      "name": "sales",
      "cols": [
        "store_id",
        "sale_date",
        "amount"
      ],
      "rows": [
        [
          "S1",
          "2026-01-04",
          100.0
        ],
        [
          "S1",
          "2026-01-20",
          50.0
        ],
        [
          "S1",
          "2026-02-11",
          200.0
        ],
        [
          "S1",
          "2026-03-15",
          120.0
        ],
        [
          "S2",
          "2026-01-09",
          300.0
        ],
        [
          "S2",
          "2026-03-02",
          80.0
        ],
        [
          "S2",
          "2026-03-28",
          20.0
        ],
        [
          "S3",
          "2026-02-17",
          400.0
        ],
        [
          "S1",
          "2026-04-02",
          999.0
        ]
      ]
    }
  ],
  "hints": [
    "Group by store and put an IF/CASE inside SUM to pick the month.",
    "SUM(IF(EXTRACT(MONTH FROM sale_date) = 1, amount, 0)) AS jan_sales, and filter Q1 in WHERE."
  ],
  "solution": "SELECT\n  store_id,\n  SUM(IF(EXTRACT(MONTH FROM sale_date) = 1, amount, 0)) AS jan_sales,\n  SUM(IF(EXTRACT(MONTH FROM sale_date) = 2, amount, 0)) AS feb_sales,\n  SUM(IF(EXTRACT(MONTH FROM sale_date) = 3, amount, 0)) AS mar_sales\nFROM sales\nWHERE sale_date BETWEEN DATE '2026-01-01' AND DATE '2026-03-31'\nGROUP BY store_id\nORDER BY store_id;",
  "explain": "Conditional aggregation: for every row, each month column adds the amount only if the row belongs to that month, otherwise 0. Grouping by store turns many rows into one wide row. The WHERE clause removes S1's April sale. Using 0 in the ELSE branch gives 0 instead of NULL for empty months (S2 Feb, S3 Jan/Mar).",
  "output": {
    "cols": [
      "store_id",
      "jan_sales",
      "feb_sales",
      "mar_sales"
    ],
    "rows": [
      [
        "S1",
        150.0,
        200.0,
        120.0
      ],
      [
        "S2",
        300.0,
        0,
        100.0
      ],
      [
        "S3",
        0,
        400.0,
        0
      ]
    ]
  },
  "traps": [
    "Forgetting the year filter: EXTRACT(MONTH) = 1 would also add January 2025 sales into jan_sales.",
    "Using IF(..., amount, NULL) gives NULL for empty months — fine for SQL, but dashboards may show blanks instead of 0."
  ],
  "followup": "Can BigQuery do this with less typing? — Yes, the PIVOT operator: SELECT * FROM (SELECT store_id, FORMAT_DATE('%b', sale_date) AS m, amount FROM sales) PIVOT (SUM(amount) FOR m IN ('Jan', 'Feb', 'Mar')); missing months come back NULL."
},
{
  "id": "g022",
  "title": "Orders above the customer's own average",
  "level": "Medium",
  "tags": [
    "window",
    "subquery",
    "bigquery"
  ],
  "prompt": "Find 'big basket' orders: orders whose amount is greater than that same customer's average order amount. Output order_id, customer_id, amount and customer_avg (rounded to 2 decimals). Sort by customer_id, order_id.",
  "tables": [
    {
      "name": "orders",
      "cols": [
        "order_id",
        "customer_id",
        "amount"
      ],
      "rows": [
        [
          1,
          1,
          100.0
        ],
        [
          2,
          1,
          300.0
        ],
        [
          3,
          1,
          200.0
        ],
        [
          4,
          2,
          500.0
        ],
        [
          5,
          2,
          500.0
        ],
        [
          6,
          3,
          50.0
        ],
        [
          7,
          3,
          70.0
        ],
        [
          8,
          3,
          90.0
        ],
        [
          9,
          3,
          190.0
        ]
      ]
    }
  ],
  "hints": [
    "Each row needs its customer's average next to it — a window AVG with PARTITION BY customer_id does that.",
    "AVG(amount) OVER (PARTITION BY customer_id) and keep rows with amount > that value using QUALIFY."
  ],
  "solution": "SELECT\n  order_id,\n  customer_id,\n  amount,\n  ROUND(AVG(amount) OVER (PARTITION BY customer_id), 2) AS customer_avg\nFROM orders\nQUALIFY amount > AVG(amount) OVER (PARTITION BY customer_id)\nORDER BY customer_id, order_id;",
  "explain": "AVG(...) OVER (PARTITION BY customer_id) attaches each customer's average to every one of their rows without collapsing them. QUALIFY then keeps rows above that average: customer 1 avg 200 → order 2 (300); customer 3 avg 100 → order 9 (190). Customer 2 has two equal orders, so nobody is strictly above average. The comparison uses the unrounded average. A correlated subquery WHERE amount > (SELECT AVG(amount) FROM orders o2 WHERE o2.customer_id = o.customer_id) gives the same answer.",
  "output": {
    "cols": [
      "order_id",
      "customer_id",
      "amount",
      "customer_avg"
    ],
    "rows": [
      [
        2,
        1,
        300.0,
        200.0
      ],
      [
        9,
        3,
        190.0,
        100.0
      ]
    ]
  },
  "traps": [
    "Comparing with the overall average of all orders instead of the customer's own average.",
    "Using >= would return both of customer 2's orders, which are not 'above' average."
  ],
  "followup": "Which is faster on big data, the window or the correlated subquery? — In BigQuery the window version scans the table once; correlated subqueries are rewritten to joins but are usually no better, so prefer the window."
},
{
  "id": "g023",
  "title": "Month-over-month revenue growth",
  "level": "Hard",
  "tags": [
    "window",
    "growth",
    "dates",
    "cte"
  ],
  "prompt": "Build the classic MoM growth report. Aggregate orders to monthly revenue, then compare each month to the previous month. Output month (first day of the month), revenue, prev_month_revenue and mom_growth_pct = (revenue - prev) / prev * 100 rounded to 2 decimals (NULL for the first month). Sort by month.",
  "tables": [
    {
      "name": "orders",
      "cols": [
        "order_id",
        "order_date",
        "amount"
      ],
      "rows": [
        [
          1,
          "2026-01-05",
          1000.0
        ],
        [
          2,
          "2026-01-21",
          500.0
        ],
        [
          3,
          "2026-02-03",
          1100.0
        ],
        [
          4,
          "2026-02-18",
          700.0
        ],
        [
          5,
          "2026-03-09",
          1200.0
        ],
        [
          6,
          "2026-03-27",
          300.0
        ],
        [
          7,
          "2026-04-14",
          2400.0
        ]
      ]
    }
  ],
  "hints": [
    "DATE_TRUNC(order_date, MONTH) turns every date into the first day of its month — group by it.",
    "LAG(revenue) OVER (ORDER BY month) gives last month; use SAFE_DIVIDE for the growth ratio."
  ],
  "solution": "WITH monthly AS (\n  SELECT\n    DATE_TRUNC(order_date, MONTH) AS month,\n    SUM(amount) AS revenue\n  FROM orders\n  GROUP BY month\n),\nwith_prev AS (\n  SELECT\n    month,\n    revenue,\n    LAG(revenue) OVER (ORDER BY month) AS prev_month_revenue\n  FROM monthly\n)\nSELECT\n  month,\n  revenue,\n  prev_month_revenue,\n  ROUND(100 * SAFE_DIVIDE(revenue - prev_month_revenue, prev_month_revenue), 2) AS mom_growth_pct\nFROM with_prev\nORDER BY month;",
  "explain": "Step 1 (monthly): collapse orders to one row per month — Jan 1500, Feb 1800, Mar 1500, Apr 2400. Step 2: LAG brings the previous month's revenue onto the current row. Step 3: growth = (current - previous) / previous: Feb +20%, Mar -16.67%, Apr +60%. SAFE_DIVIDE returns NULL for January (no previous) and avoids errors if a month had 0 revenue.",
  "output": {
    "cols": [
      "month",
      "revenue",
      "prev_month_revenue",
      "mom_growth_pct"
    ],
    "rows": [
      [
        "2026-01-01",
        1500.0,
        null,
        null
      ],
      [
        "2026-02-01",
        1800.0,
        1500.0,
        20.0
      ],
      [
        "2026-03-01",
        1500.0,
        1800.0,
        -16.67
      ],
      [
        "2026-04-01",
        2400.0,
        1500.0,
        60.0
      ]
    ]
  },
  "traps": [
    "Applying LAG on raw orders compares an order with the previous order, not a month with the previous month.",
    "If a month has no orders at all, LAG silently compares with two months ago — build a month spine (GENERATE_DATE_ARRAY with INTERVAL 1 MONTH) when gaps are possible.",
    "Dividing by revenue instead of prev_month_revenue gives a different (wrong) percentage."
  ],
  "followup": "How would you compute this per store? — Add store_id to the monthly GROUP BY and use LAG(revenue) OVER (PARTITION BY store_id ORDER BY month)."
},
{
  "id": "g024",
  "title": "Weeks of supply per SKU",
  "level": "Hard",
  "tags": [
    "join",
    "metrics",
    "aggregate",
    "nulls"
  ],
  "prompt": "Weeks of supply (WOS) = current on_hand / average weekly units sold over the last 4 weeks (weeks starting 2026-11-23, 11-30, 12-07, 12-14). A week with no row in weekly_sales means 0 units, so always divide the 4-week total by 4. Output sku, on_hand, avg_weekly_units (2 decimals) and weeks_of_supply (1 decimal, NULL if no sales). Sort by sku.",
  "tables": [
    {
      "name": "inventory",
      "cols": [
        "sku",
        "on_hand"
      ],
      "rows": [
        [
          "A100",
          120
        ],
        [
          "B200",
          30
        ],
        [
          "C300",
          50
        ]
      ]
    },
    {
      "name": "weekly_sales",
      "cols": [
        "sku",
        "week_start",
        "units"
      ],
      "rows": [
        [
          "A100",
          "2026-11-16",
          100
        ],
        [
          "A100",
          "2026-11-23",
          20
        ],
        [
          "A100",
          "2026-11-30",
          30
        ],
        [
          "A100",
          "2026-12-07",
          25
        ],
        [
          "A100",
          "2026-12-14",
          25
        ],
        [
          "B200",
          "2026-11-30",
          20
        ],
        [
          "B200",
          "2026-12-14",
          20
        ],
        [
          "C300",
          "2026-11-16",
          10
        ]
      ]
    }
  ],
  "hints": [
    "Filter weekly_sales to the 4-week window and SUM per SKU, then LEFT JOIN from inventory so every SKU stays.",
    "avg = IFNULL(units_4w, 0) / 4 (not AVG(units)), and WOS = SAFE_DIVIDE(on_hand, avg)."
  ],
  "solution": "WITH last4 AS (\n  SELECT sku, SUM(units) AS units_4w\n  FROM weekly_sales\n  WHERE week_start BETWEEN DATE '2026-11-23' AND DATE '2026-12-14'\n  GROUP BY sku\n)\nSELECT\n  i.sku,\n  i.on_hand,\n  ROUND(IFNULL(l.units_4w, 0) / 4, 2) AS avg_weekly_units,\n  ROUND(SAFE_DIVIDE(i.on_hand, IFNULL(l.units_4w, 0) / 4), 1) AS weeks_of_supply\nFROM inventory AS i\nLEFT JOIN last4 AS l\n  ON i.sku = l.sku\nORDER BY i.sku;",
  "explain": "A100 sold 100 units in the window → 25/week → 120 / 25 = 4.8 weeks. B200 sold only in 2 of the 4 weeks: 40 / 4 = 10/week → 3.0 weeks. C300 sold nothing in the window (its only sale is older), so avg = 0 and SAFE_DIVIDE returns NULL — 'infinite' cover, flagged for review. The LEFT JOIN keeps C300 in the report; IFNULL turns its missing sum into 0. In BigQuery, '/' always returns FLOAT64, so no integer-division issue.",
  "output": {
    "cols": [
      "sku",
      "on_hand",
      "avg_weekly_units",
      "weeks_of_supply"
    ],
    "rows": [
      [
        "A100",
        120,
        25.0,
        4.8
      ],
      [
        "B200",
        30,
        10.0,
        3.0
      ],
      [
        "C300",
        50,
        0.0,
        null
      ]
    ]
  },
  "traps": [
    "AVG(units) only averages weeks that have rows: B200 would show 20/week and 1.5 weeks — half the true cover, triggering a needless reorder.",
    "Forgetting the date filter pulls in the old 100-unit week for A100.",
    "An INNER JOIN drops C300, hiding dead stock."
  ],
  "followup": "How would you flag SKUs to reorder? — Add CASE WHEN weeks_of_supply < lead_time_weeks + safety_weeks THEN 'REORDER' END, treating NULL WOS (no sales) as a separate 'dead stock' bucket."
},
{
  "id": "g025",
  "title": "Median order value per store",
  "level": "Hard",
  "tags": [
    "window",
    "metrics",
    "bigquery"
  ],
  "prompt": "One huge order can distort the average, so the analytics lead wants the median order value per store next to the mean. Use the standard median (average of the two middle values when the count is even). Output store_id, median_order_value and avg_order_value (2 decimals). Sort by store_id.",
  "tables": [
    {
      "name": "orders",
      "cols": [
        "order_id",
        "store_id",
        "amount"
      ],
      "rows": [
        [
          1,
          "S1",
          100.0
        ],
        [
          2,
          "S1",
          300.0
        ],
        [
          3,
          "S1",
          200.0
        ],
        [
          4,
          "S1",
          1000.0
        ],
        [
          5,
          "S2",
          80.0
        ],
        [
          6,
          "S2",
          120.0
        ],
        [
          7,
          "S2",
          400.0
        ]
      ]
    }
  ],
  "hints": [
    "In BigQuery, PERCENTILE_CONT(amount, 0.5) is an analytic (window) function — it needs OVER().",
    "Because it returns a value on every row, add SELECT DISTINCT to get one row per store."
  ],
  "solution": "SELECT DISTINCT\n  store_id,\n  PERCENTILE_CONT(amount, 0.5) OVER (PARTITION BY store_id) AS median_order_value,\n  ROUND(AVG(amount) OVER (PARTITION BY store_id), 2) AS avg_order_value\nFROM orders\nORDER BY store_id;",
  "explain": "Sort each store's orders by amount. S1 has 4 orders (100, 200, 300, 1000): the median is the average of the 2nd and 3rd = 250, while the mean is 400 because of the 1000 order. S2 has 3 orders (80, 120, 400): the median is the middle value 120, mean 200. PERCENTILE_CONT interpolates exactly this way. Portable SQL alternative: number rows with ROW_NUMBER and COUNT per store, then average rows at positions (cnt+1)/2 and (cnt+2)/2 using integer division.",
  "output": {
    "cols": [
      "store_id",
      "median_order_value",
      "avg_order_value"
    ],
    "rows": [
      [
        "S1",
        250.0,
        400.0
      ],
      [
        "S2",
        120.0,
        200.0
      ]
    ]
  },
  "traps": [
    "Writing PERCENTILE_CONT(amount, 0.5) with GROUP BY fails in BigQuery — it is analytic only, not an aggregate.",
    "APPROX_QUANTILES(amount, 2)[OFFSET(1)] returns an existing value (approximate, no interpolation), so it may differ from 250 for even counts.",
    "PERCENTILE_DISC returns an actual data value (200 for S1), not the interpolated median."
  ],
  "followup": "How would you get the overall median for a huge table quickly? — APPROX_QUANTILES(amount, 100)[OFFSET(50)] as an aggregate; it is fast and accurate enough for dashboards."
},
{
  "id": "g026",
  "title": "Consecutive sales-day streaks",
  "level": "Hard",
  "tags": [
    "gaps-islands",
    "window",
    "dates"
  ],
  "prompt": "sale_days has one row per store per day the store made at least one sale. Find every streak of consecutive days per store. Output store_id, streak_start, streak_end and streak_days. Sort by store_id, streak_start.",
  "tables": [
    {
      "name": "sale_days",
      "cols": [
        "store_id",
        "sale_date"
      ],
      "rows": [
        [
          "S1",
          "2026-07-01"
        ],
        [
          "S1",
          "2026-07-02"
        ],
        [
          "S1",
          "2026-07-03"
        ],
        [
          "S1",
          "2026-07-05"
        ],
        [
          "S1",
          "2026-07-06"
        ],
        [
          "S1",
          "2026-07-09"
        ],
        [
          "S2",
          "2026-07-10"
        ],
        [
          "S2",
          "2026-07-11"
        ],
        [
          "S2",
          "2026-07-12"
        ],
        [
          "S2",
          "2026-07-13"
        ]
      ]
    }
  ],
  "hints": [
    "Number the days per store with ROW_NUMBER. In a streak, date and row number both go up by 1 each step.",
    "So sale_date minus row_number (in days) is constant within a streak — use DATE_SUB(sale_date, INTERVAL rn DAY) as a group key."
  ],
  "solution": "WITH numbered AS (\n  SELECT\n    store_id,\n    sale_date,\n    DATE_SUB(\n      sale_date,\n      INTERVAL ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY sale_date) DAY\n    ) AS grp\n  FROM sale_days\n)\nSELECT\n  store_id,\n  MIN(sale_date) AS streak_start,\n  MAX(sale_date) AS streak_end,\n  COUNT(*) AS streak_days\nFROM numbered\nGROUP BY store_id, grp\nORDER BY store_id, streak_start;",
  "explain": "This is the 'gaps and islands' trick. For S1: Jul 1,2,3 get row numbers 1,2,3, and date - rn = Jun 30 for all three (one island). Jul 5,6 get 4,5 → Jul 1 (second island). Jul 9 gets 6 → Jul 3 (third island). Grouping by that constant key and taking MIN/MAX/COUNT gives each streak. S2 is one 4-day streak.",
  "output": {
    "cols": [
      "store_id",
      "streak_start",
      "streak_end",
      "streak_days"
    ],
    "rows": [
      [
        "S1",
        "2026-07-01",
        "2026-07-03",
        3
      ],
      [
        "S1",
        "2026-07-05",
        "2026-07-06",
        2
      ],
      [
        "S1",
        "2026-07-09",
        "2026-07-09",
        1
      ],
      [
        "S2",
        "2026-07-10",
        "2026-07-13",
        4
      ]
    ]
  },
  "traps": [
    "If the same day appears twice, ROW_NUMBER breaks the pattern — deduplicate first (SELECT DISTINCT) or use DENSE_RANK.",
    "Comparing only with LAG tells you where streaks break but not their lengths without a second running-sum step."
  ],
  "followup": "How would you return only each store's longest streak? — Wrap the result and use QUALIFY ROW_NUMBER() OVER (PARTITION BY store_id ORDER BY streak_days DESC, streak_start) = 1."
},
{
  "id": "g027",
  "title": "View → cart → purchase funnel",
  "level": "Hard",
  "tags": [
    "funnel",
    "aggregate",
    "metrics",
    "cte"
  ],
  "prompt": "Product team wants a strict funnel: viewers = users who viewed; carters = viewers who also added to cart; buyers = carters who also purchased. Users who skip a step (e.g. 'buy now' without cart) do not count at later steps. Output viewers, carters, buyers, view_to_cart_pct, cart_to_purchase_pct and view_to_purchase_pct (1 decimal).",
  "tables": [
    {
      "name": "events",
      "cols": [
        "user_id",
        "event_type",
        "event_date"
      ],
      "rows": [
        [
          "u1",
          "view",
          "2026-08-01"
        ],
        [
          "u1",
          "cart",
          "2026-08-01"
        ],
        [
          "u1",
          "purchase",
          "2026-08-02"
        ],
        [
          "u2",
          "view",
          "2026-08-01"
        ],
        [
          "u2",
          "cart",
          "2026-08-03"
        ],
        [
          "u3",
          "view",
          "2026-08-02"
        ],
        [
          "u4",
          "view",
          "2026-08-02"
        ],
        [
          "u4",
          "purchase",
          "2026-08-02"
        ],
        [
          "u5",
          "view",
          "2026-08-03"
        ],
        [
          "u5",
          "cart",
          "2026-08-03"
        ],
        [
          "u5",
          "purchase",
          "2026-08-04"
        ],
        [
          "u6",
          "cart",
          "2026-08-04"
        ]
      ]
    }
  ],
  "hints": [
    "First build one row per user with TRUE/FALSE flags for each step (LOGICAL_OR or COUNTIF > 0).",
    "Then count users with COUNTIF(viewed), COUNTIF(viewed AND carted), COUNTIF(viewed AND carted AND purchased) and divide with SAFE_DIVIDE."
  ],
  "solution": "WITH user_steps AS (\n  SELECT\n    user_id,\n    LOGICAL_OR(event_type = 'view') AS viewed,\n    LOGICAL_OR(event_type = 'cart') AS carted,\n    LOGICAL_OR(event_type = 'purchase') AS purchased\n  FROM events\n  GROUP BY user_id\n),\nfunnel AS (\n  SELECT\n    COUNTIF(viewed) AS viewers,\n    COUNTIF(viewed AND carted) AS carters,\n    COUNTIF(viewed AND carted AND purchased) AS buyers\n  FROM user_steps\n)\nSELECT\n  viewers,\n  carters,\n  buyers,\n  ROUND(100 * SAFE_DIVIDE(carters, viewers), 1) AS view_to_cart_pct,\n  ROUND(100 * SAFE_DIVIDE(buyers, carters), 1) AS cart_to_purchase_pct,\n  ROUND(100 * SAFE_DIVIDE(buyers, viewers), 1) AS view_to_purchase_pct\nFROM funnel;",
  "explain": "Step 1 collapses events to one row per user with a flag per step, so repeated events do not inflate counts. Step 2 applies the strict funnel: u1..u5 viewed (5); u1, u2, u5 viewed and carted (3); u1 and u5 did all three (2). u4 bought without cart, and u6 carted without viewing, so they stop early. Rates: 3/5 = 60.0%, 2/3 = 66.7%, 2/5 = 40.0%.",
  "output": {
    "cols": [
      "viewers",
      "carters",
      "buyers",
      "view_to_cart_pct",
      "cart_to_purchase_pct",
      "view_to_purchase_pct"
    ],
    "rows": [
      [
        5,
        3,
        2,
        60.0,
        66.7,
        40.0
      ]
    ]
  },
  "traps": [
    "COUNT(DISTINCT IF(event_type = 'purchase', user_id, NULL)) gives 3 buyers, including u4 who skipped the cart — not a strict funnel.",
    "Counting events instead of users inflates steps when users repeat an action.",
    "This version ignores event order; if 'cart before purchase' timing matters, compare MIN(event_time) per step."
  ],
  "followup": "How would you enforce time order (cart must happen after view)? — Compute MIN(IF(event_type='view', event_ts, NULL)) etc. per user and require cart_ts >= view_ts and purchase_ts >= cart_ts."
},
{
  "id": "g028",
  "title": "Year-over-year same-month comparison",
  "level": "Hard",
  "tags": [
    "self-join",
    "growth",
    "dates"
  ],
  "prompt": "monthly_revenue has one row per month, but some months are missing (no data loaded). For each month of 2026, compare revenue with the SAME month of 2025. Output month, revenue, revenue_last_year (NULL if missing) and yoy_pct (2 decimals, NULL if no last-year value). Sort by month.",
  "tables": [
    {
      "name": "monthly_revenue",
      "cols": [
        "month",
        "revenue"
      ],
      "rows": [
        [
          "2025-01-01",
          1000.0
        ],
        [
          "2025-03-01",
          1500.0
        ],
        [
          "2025-04-01",
          800.0
        ],
        [
          "2026-01-01",
          1200.0
        ],
        [
          "2026-02-01",
          900.0
        ],
        [
          "2026-03-01",
          1350.0
        ],
        [
          "2026-04-01",
          1000.0
        ]
      ]
    }
  ],
  "hints": [
    "Do not count rows backwards — months are missing, so LAG(revenue, 12) points to the wrong month.",
    "LEFT JOIN the table to itself ON ly.month = DATE_SUB(cur.month, INTERVAL 1 YEAR)."
  ],
  "solution": "SELECT\n  cur.month,\n  cur.revenue,\n  ly.revenue AS revenue_last_year,\n  ROUND(100 * SAFE_DIVIDE(cur.revenue - ly.revenue, ly.revenue), 2) AS yoy_pct\nFROM monthly_revenue AS cur\nLEFT JOIN monthly_revenue AS ly\n  ON ly.month = DATE_SUB(cur.month, INTERVAL 1 YEAR)\nWHERE cur.month BETWEEN DATE '2026-01-01' AND DATE '2026-12-01'\nORDER BY cur.month;",
  "explain": "Joining on the actual date (month minus 1 year) matches by calendar, not by row position, so missing months are handled correctly: Feb 2026 finds no Feb 2025 row and gets NULL. Jan: (1200-1000)/1000 = +20%; Mar: -10%; Apr: +25%. LEFT JOIN keeps 2026 months even with no match, and SAFE_DIVIDE returns NULL when last year is NULL or 0.",
  "output": {
    "cols": [
      "month",
      "revenue",
      "revenue_last_year",
      "yoy_pct"
    ],
    "rows": [
      [
        "2026-01-01",
        1200.0,
        1000.0,
        20.0
      ],
      [
        "2026-02-01",
        900.0,
        null,
        null
      ],
      [
        "2026-03-01",
        1350.0,
        1500.0,
        -10.0
      ],
      [
        "2026-04-01",
        1000.0,
        800.0,
        25.0
      ]
    ]
  },
  "traps": [
    "LAG(revenue, 12) OVER (ORDER BY month) assumes all 12 previous rows exist — here it returns NULL for every row or compares wrong months.",
    "An INNER JOIN drops February 2026 from the report entirely."
  ],
  "followup": "How could you do it with a window function safely? — LAG(revenue) OVER (PARTITION BY EXTRACT(MONTH FROM month) ORDER BY month), but you must still check the previous row is exactly one year earlier."
},
{
  "id": "g029",
  "title": "Customers whose spend grew every month",
  "level": "Hard",
  "tags": [
    "window",
    "growth",
    "cte",
    "cohort"
  ],
  "prompt": "Find 'rising star' customers: they bought in every month from January to March 2026, and their total monthly spend was strictly higher than the previous month each time. Customers can have several orders per month. Output customer_id, months_active and total_spend. Sort by customer_id.",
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
          1,
          "2026-01-10",
          100.0
        ],
        [
          2,
          1,
          "2026-02-12",
          150.0
        ],
        [
          3,
          1,
          "2026-03-03",
          90.0
        ],
        [
          4,
          1,
          "2026-03-25",
          120.0
        ],
        [
          5,
          2,
          "2026-01-05",
          200.0
        ],
        [
          6,
          2,
          "2026-02-07",
          200.0
        ],
        [
          7,
          2,
          "2026-03-09",
          300.0
        ],
        [
          8,
          3,
          "2026-01-15",
          50.0
        ],
        [
          9,
          3,
          "2026-03-18",
          80.0
        ],
        [
          10,
          5,
          "2026-01-20",
          10.0
        ],
        [
          11,
          5,
          "2026-02-21",
          20.0
        ],
        [
          12,
          5,
          "2026-03-22",
          30.0
        ]
      ]
    }
  ],
  "hints": [
    "First sum spend per customer per month, then use LAG to bring the previous month's spend alongside.",
    "Group by customer and keep those with COUNT(*) = 3 months AND COUNTIF(spend <= prev_spend) = 0."
  ],
  "solution": "WITH monthly AS (\n  SELECT\n    customer_id,\n    DATE_TRUNC(order_date, MONTH) AS month,\n    SUM(amount) AS spend\n  FROM orders\n  WHERE order_date BETWEEN DATE '2026-01-01' AND DATE '2026-03-31'\n  GROUP BY customer_id, month\n),\nwith_prev AS (\n  SELECT\n    *,\n    LAG(spend) OVER (PARTITION BY customer_id ORDER BY month) AS prev_spend\n  FROM monthly\n)\nSELECT\n  customer_id,\n  COUNT(*) AS months_active,\n  SUM(spend) AS total_spend\nFROM with_prev\nGROUP BY customer_id\nHAVING COUNT(*) = 3\n   AND COUNTIF(spend <= prev_spend) = 0\nORDER BY customer_id;",
  "explain": "Customer 1 spends 100 → 150 → 210 (two March orders summed) — qualifies. Customer 2 stays flat Jan→Feb (200 = 200), so 'strictly higher' fails. Customer 3 skipped February: LAG would compare March with January and look fine, which is why we also require 3 active months. Customer 5 grows 10 → 20 → 30. COUNTIF ignores the NULL prev_spend on each customer's first month.",
  "output": {
    "cols": [
      "customer_id",
      "months_active",
      "total_spend"
    ],
    "rows": [
      [
        1,
        3,
        460.0
      ],
      [
        5,
        3,
        60.0
      ]
    ]
  },
  "traps": [
    "Comparing individual orders instead of monthly totals: customer 1's 90 order in March looks like a drop.",
    "Skipping the months_active check lets customer 3 (missing February) pass.",
    "Using < instead of <= in the 'bad month' check lets flat months count as growth."
  ],
  "followup": "How would you make the month window dynamic (last 6 months)? — Filter order_date >= DATE_SUB(DATE_TRUNC(CURRENT_DATE(), MONTH), INTERVAL 6 MONTH) and require COUNT(*) = 6."
},
{
  "id": "g030",
  "title": "Fill zero-sale days with a date spine",
  "level": "Hard",
  "tags": [
    "dates",
    "arrays",
    "join",
    "bigquery"
  ],
  "prompt": "A daily sales chart must show every day from 2026-03-01 to 2026-03-07, even days with no sales. Output sale_date, total_sales (0 when no sales) and num_orders (0 when no sales), one row per day. Sort by sale_date.",
  "tables": [
    {
      "name": "daily_sales",
      "cols": [
        "sale_id",
        "sale_date",
        "amount"
      ],
      "rows": [
        [
          1,
          "2026-03-01",
          100.0
        ],
        [
          2,
          "2026-03-01",
          50.0
        ],
        [
          3,
          "2026-03-03",
          200.0
        ],
        [
          4,
          "2026-03-06",
          80.0
        ],
        [
          5,
          "2026-03-06",
          20.0
        ],
        [
          6,
          "2026-03-08",
          500.0
        ]
      ]
    }
  ],
  "hints": [
    "Generate the full list of dates first, then LEFT JOIN the sales onto it.",
    "FROM UNNEST(GENERATE_DATE_ARRAY(DATE '2026-03-01', DATE '2026-03-07')) AS d LEFT JOIN daily_sales s ON s.sale_date = d, then IFNULL(SUM(...), 0) and COUNT(s.sale_id)."
  ],
  "solution": "SELECT\n  d AS sale_date,\n  IFNULL(SUM(s.amount), 0) AS total_sales,\n  COUNT(s.sale_id) AS num_orders\nFROM UNNEST(GENERATE_DATE_ARRAY(DATE '2026-03-01', DATE '2026-03-07')) AS d\nLEFT JOIN daily_sales AS s\n  ON s.sale_date = d\nGROUP BY d\nORDER BY sale_date;",
  "explain": "GENERATE_DATE_ARRAY builds an array of 7 dates and UNNEST turns it into 7 rows — the 'spine'. LEFT JOIN attaches sales where they exist; days without sales get NULLs. IFNULL(SUM(amount), 0) turns those into 0, and COUNT(s.sale_id) counts only matched rows, so empty days show 0 orders. The Mar 8 sale is outside the spine and ignored. (Other databases build the same spine with a recursive CTE.)",
  "output": {
    "cols": [
      "sale_date",
      "total_sales",
      "num_orders"
    ],
    "rows": [
      [
        "2026-03-01",
        150.0,
        2
      ],
      [
        "2026-03-02",
        0,
        0
      ],
      [
        "2026-03-03",
        200.0,
        1
      ],
      [
        "2026-03-04",
        0,
        0
      ],
      [
        "2026-03-05",
        0,
        0
      ],
      [
        "2026-03-06",
        100.0,
        2
      ],
      [
        "2026-03-07",
        0,
        0
      ]
    ]
  },
  "traps": [
    "COUNT(*) returns 1 for empty days, because the spine row itself is counted — count a column from the sales table instead.",
    "Starting FROM daily_sales LEFT JOIN spine keeps only days that have sales — the spine must be on the left.",
    "Filtering s.amount > 0 in WHERE turns the LEFT JOIN back into an INNER JOIN; put such filters in ON."
  ],
  "followup": "How would you build the spine per store? — CROSS JOIN the date array with the list of stores, then LEFT JOIN sales ON both store_id and date."
}
);
