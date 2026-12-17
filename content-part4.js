window.CURRICULUM = window.CURRICULUM || [];

// m10 - How BigQuery Works: Cost & Speed
window.CURRICULUM.push({
  "id": "m10",
  "order": 10,
  "title": "How BigQuery Works: Cost & Speed",
  "emoji": "⚡",
  "color": "#FFBE0B",
  "tagline": "Learn how BigQuery reads data, and your queries get faster and cheaper.",
  "lessons": [
    {
      "id": "m10l01",
      "title": "Architecture in Plain Words",
      "minutes": 10,
      "hook": "In BigQuery, a bad query does not just run slowly. It can also cost real money. If you know how BigQuery stores and reads data, you can tell the cost of a query before you run it. Interviewers love asking about this.",
      "sections": [
        {
          "h": "Storage and compute are separate",
          "p": "Picture a huge **warehouse** (storage) and a team of **pickers** (compute). In BigQuery they are separate services, joined by a very fast network. Your tables sit in Google's storage system. When you run a query, BigQuery borrows workers just for that query.\nBecause they are separate, storage can grow without buying more compute, and compute can grow without buying more storage."
        },
        {
          "h": "Columnar storage (Capacitor)",
          "p": "Excel stores data row by row. BigQuery stores each **column separately**, in a format called **Capacitor**. If your query uses only `order_id` and `status`, BigQuery reads only those two columns from disk. It skips the rest.\nThis is the most important idea for cost: **you pay for the columns you touch, not the rows you show**."
        },
        {
          "h": "Why SELECT * is expensive",
          "p": "`SELECT *` touches **every column**, so BigQuery reads every column. Adding `LIMIT 10` does **not** fix this on a normal table. BigQuery still scans all the columns and then shows you 10 rows.\nTo just look at the data, use the table **Preview** tab in the console. It is free. Or select only the columns you need.",
          "code": "-- Expensive: reads every column\nSELECT * FROM `bigquery-public-data.thelook_ecommerce.order_items` LIMIT 10;\n\n-- Cheaper: reads only 2 columns\nSELECT order_id, sale_price\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nLIMIT 10;"
        },
        {
          "h": "Slots = workers",
          "p": "A **slot** is one unit of compute, like one picker in the warehouse. BigQuery splits your query into small pieces and gives them to many slots that work in parallel. More slots usually means a faster query."
        },
        {
          "h": "How you pay: on-demand vs capacity",
          "p": "**On-demand pricing**: you pay for the **bytes processed** by each query. The first **1 TiB per month is free**, and the free Sandbox also gives you 1 TiB of queries per month.\n**Capacity pricing (editions)**: you reserve a set number of slots and pay for that compute over time, no matter how many bytes you scan. Big companies with steady, heavy workloads often choose this.\nStorage is billed separately from queries, in both models."
        },
        {
          "h": "The query cache",
          "p": "If you run the **exact same query** again and the tables have not changed, BigQuery can return the **cached result**. Cached results are free and usually last about 24 hours. The cache is skipped if the query uses non-deterministic functions such as `CURRENT_TIMESTAMP()`, or if the query text changes."
        }
      ],
      "example": {
        "sql": "SELECT status, COUNT(*) AS orders\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nGROUP BY status\nORDER BY orders DESC;",
        "explain": "Only one column is used: `status`. So BigQuery reads only the `status` column from storage, not order_id, user_id, the dates and so on. Before you run it, the console shows 'This query will process X'. That number is the size of the status column only. If you run it a second time without changes, it is usually a cache hit and processes 0 bytes.",
        "result": {
          "cols": [
            "status",
            "orders"
          ],
          "rows": [
            [
              "Shipped",
              37500
            ],
            [
              "Complete",
              31200
            ],
            [
              "Processing",
              25000
            ],
            [
              "Cancelled",
              18700
            ],
            [
              "Returned",
              12400
            ]
          ]
        }
      },
      "bigquery": "BigQuery is serverless. There are no indexes to build and no servers to size. On-demand cost depends on **bytes processed**, which depends on **which columns** and **which partitions** you read, not on how many rows you return. LIMIT does not lower the bytes scanned on a normal table. (Clustered tables are a special case, covered later.) Each table a query reads has a small minimum charge of 10 MB.",
      "mistakes": [
        "Using `SELECT * ... LIMIT 10` to 'peek' at a table. LIMIT does not reduce bytes scanned. Use the free Preview tab, or select only the columns you need.",
        "Thinking a WHERE filter on a normal (unpartitioned) column reduces cost. It reduces the rows returned, but BigQuery still reads the whole column. Partitioning and clustering are what reduce the bytes.",
        "Running a big query again and again while you only change the formatting. Any change to the query text means the cache is not used. Save the result to a table if you need it many times."
      ],
      "remember": [
        "Storage and compute are separate. You pay for each separately.",
        "Columnar: you pay for the columns you touch, not the rows you show.",
        "LIMIT does not reduce bytes scanned on normal tables.",
        "Slot = one worker. Many slots work in parallel.",
        "Same query + unchanged tables = free cached result (about 24h)."
      ],
      "quiz": [
        {
          "type": "mcq",
          "q": "Why is `SELECT *` expensive in BigQuery?",
          "options": [
            "It locks the table for other users",
            "It always returns duplicate rows",
            "It reads every column, and on-demand cost depends on bytes read",
            "It turns off the query cache"
          ],
          "answer": 2,
          "why": "BigQuery stores data by column. `SELECT *` reads every column, so it processes the most bytes. It does not lock tables, and it does not turn off the cache."
        },
        {
          "type": "tf",
          "q": "Adding `LIMIT 100` to a query on a normal (unclustered) table reduces the bytes processed.",
          "answer": false,
          "why": "BigQuery still scans the columns it needs and only then cuts the output to 100 rows. LIMIT controls what you see, not what is read."
        },
        {
          "type": "fill",
          "q": "Fill in the name of BigQuery's columnar storage format.",
          "code": "BigQuery stores table data in a columnar format called ___.",
          "answer": "Capacitor",
          "accept": [
            "capacitor"
          ],
          "why": "Capacitor is BigQuery's columnar storage format. Each column is stored and compressed separately, so a query reads only the columns it uses."
        },
        {
          "type": "mcq",
          "q": "In BigQuery, what is a 'slot'?",
          "options": [
            "A unit of compute (a virtual worker) that runs part of a query",
            "A storage block of 1 GB",
            "A saved query in the console",
            "A partition of a table"
          ],
          "answer": 0,
          "why": "A slot is a unit of compute, like one worker. A query is split into pieces that many slots run in parallel. Storage is a different thing."
        },
        {
          "type": "predict",
          "q": "Two queries run on the same `orders` table. Which processes FEWER bytes?",
          "code": "-- Query A\nSELECT * FROM `bigquery-public-data.thelook_ecommerce.orders` LIMIT 5;\n\n-- Query B\nSELECT status, COUNT(*)\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nGROUP BY status;",
          "options": [
            "Query A, because it has LIMIT 5",
            "They process the same bytes",
            "Query B, because it reads only the status column",
            "We cannot know before running"
          ],
          "answer": 2,
          "why": "Query B reads one column. Query A reads all columns, and LIMIT does not reduce the scan. Also, the console shows the estimate before you run, so you can know in advance."
        },
        {
          "type": "mcq",
          "q": "A company runs heavy queries all day, every day, and wants a predictable monthly bill. Which pricing model fits best?",
          "options": [
            "On-demand (pay per byte processed)",
            "Sandbox",
            "Query cache pricing",
            "Capacity pricing (reserve slots with editions)"
          ],
          "answer": 3,
          "why": "With capacity pricing you pay for reserved slots over time, so heavy, steady use gives a predictable bill. On-demand is better for small or irregular use."
        },
        {
          "type": "tf",
          "q": "A query that uses `CURRENT_TIMESTAMP()` can be answered from the query cache.",
          "answer": false,
          "why": "Non-deterministic functions like CURRENT_TIMESTAMP() can give a different answer each time, so BigQuery does not use cached results for them."
        },
        {
          "type": "order",
          "q": "Put these in order: what happens when you run an on-demand query?",
          "items": [
            "You write the query and the console estimates the bytes",
            "BigQuery checks if a cached result can be reused",
            "Slots read only the needed columns from storage",
            "Slots compute the result in parallel",
            "You are billed for the bytes processed"
          ],
          "why": "Estimate first, then a cache check (a cache hit costs nothing). If there is no hit, slots read the needed columns, compute in parallel, and the bytes processed are billed."
        }
      ],
      "cards": [
        {
          "f": "What does 'separation of storage and compute' mean?",
          "b": "Data storage and query workers are separate services that scale and bill separately."
        },
        {
          "f": "BigQuery's columnar storage format is called?",
          "b": "Capacitor."
        },
        {
          "f": "What is a slot?",
          "b": "One unit of compute (a virtual worker) that runs part of a query."
        },
        {
          "f": "What does on-demand pricing charge for?",
          "b": "Bytes processed by your queries."
        },
        {
          "f": "Free query allowance per month (on-demand free tier / Sandbox)?",
          "b": "1 TiB of query processing."
        },
        {
          "f": "Does LIMIT reduce bytes scanned on a normal table?",
          "b": "No. It only limits rows shown."
        },
        {
          "f": "How long do cached query results usually last?",
          "b": "About 24 hours, and they cost nothing."
        }
      ],
      "mission": {
        "title": "Mission: Become a byte detective",
        "steps": [
          "Open the BigQuery console (the Sandbox is fine).",
          "Paste the first query below but do NOT run it. Note the 'This query will process X' estimate at the top right.",
          "Now change it to `SELECT *` and note the new estimate. Then add `LIMIT 10` and check that the estimate does not change.",
          "Run the 2-column version twice. In the second run, open Job information and check whether it was a cache hit."
        ],
        "sql": "SELECT order_id, sale_price\nFROM `bigquery-public-data.thelook_ecommerce.order_items`;",
        "hint": "The estimate is shown before you click Run. Compare 2 columns vs all columns. You should see LIMIT make no difference to the estimate."
      }
    },
    {
      "id": "m10l02",
      "title": "Partitioning: Read Only the Days You Need",
      "minutes": 10,
      "hook": "Your sales table has 5 years of data, but your report needs only last week. With partitioning, BigQuery reads one week instead of five years. That can mean 100x less cost.",
      "sections": [
        {
          "h": "The analogy: one drawer per day",
          "p": "Think of a filing cabinet with **one drawer per day**. If your boss asks for 1 to 7 March, you open only those 7 drawers. That is **partitioning**. A partitioned table is split into pieces (partitions), usually by date."
        },
        {
          "h": "Three ways to partition",
          "p": "1. **Time-unit column**: on a `DATE`, `TIMESTAMP` or `DATETIME` column, by day, month or year (hourly too, but only for TIMESTAMP/DATETIME).\n2. **Ingestion time**: by the time the row was loaded into BigQuery. You filter it using the pseudo-columns `_PARTITIONTIME` or `_PARTITIONDATE`.\n3. **Integer range**: on an `INT64` column, for example store_id in buckets of 10, using `RANGE_BUCKET`.",
          "code": "-- Partition by day on a TIMESTAMP column\nCREATE TABLE mydataset.orders_p\nPARTITION BY DATE(created_at)\nAS SELECT order_id, user_id, status, created_at\nFROM `bigquery-public-data.thelook_ecommerce.orders`;\n\n-- Integer range: user_id 0..100000 in buckets of 1000\nCREATE TABLE mydataset.users_p\nPARTITION BY RANGE_BUCKET(id, GENERATE_ARRAY(0, 100000, 1000))\nAS SELECT id, state, country\nFROM `bigquery-public-data.thelook_ecommerce.users`;"
        },
        {
          "h": "Partition pruning",
          "p": "**Pruning** means BigQuery skips the partitions your filter does not need. To get pruning, filter **directly on the partition column** with constant values, for example `WHERE DATE(created_at) BETWEEN '2024-03-01' AND '2024-03-07'`. If you hide the column inside a complex expression or a subquery, BigQuery may not be able to prune and will scan everything."
        },
        {
          "h": "require_partition_filter",
          "p": "You can force everyone to use a partition filter. With `require_partition_filter = TRUE`, any query on the table **without** a filter on the partition column fails with an error. This is a seatbelt against accidental full scans.",
          "code": "ALTER TABLE mydataset.orders_p\nSET OPTIONS (require_partition_filter = TRUE);"
        },
        {
          "h": "Limits and good habits",
          "p": "A table can have at most **10,000 partitions**. Daily partitions over many decades can hit that limit. If so, use monthly or yearly partitions. Do not partition tiny tables: very small partitions add overhead without saving much."
        }
      ],
      "example": {
        "sql": "SELECT DATE(created_at) AS order_date, COUNT(*) AS orders\nFROM mydataset.orders_p\nWHERE DATE(created_at) BETWEEN '2024-03-01' AND '2024-03-07'\nGROUP BY order_date\nORDER BY order_date;",
        "explain": "`orders_p` is partitioned by `DATE(created_at)`. The WHERE clause filters on exactly that expression with constant dates. BigQuery opens only 7 daily partitions. The estimate before running is much smaller than a full-table scan.",
        "result": {
          "cols": [
            "order_date",
            "orders"
          ],
          "rows": [
            [
              "2024-03-01",
              112
            ],
            [
              "2024-03-02",
              98
            ],
            [
              "2024-03-03",
              105
            ],
            [
              "2024-03-04",
              121
            ],
            [
              "2024-03-05",
              117
            ],
            [
              "2024-03-06",
              109
            ],
            [
              "2024-03-07",
              126
            ]
          ]
        }
      },
      "bigquery": "BigQuery supports time-unit column, ingestion-time and integer-range partitioning, with at most one partition column per table. Ingestion-time tables expose `_PARTITIONTIME` (TIMESTAMP) and `_PARTITIONDATE` (DATE). You can set `partition_expiration_days` to drop old partitions automatically. In the free Sandbox, partitions expire after 60 days. Old date partitions in a table you create may disappear quickly, so practise with recent dates. Older date-sharded tables (events_YYYYMMDD with `_TABLE_SUFFIX`) are the old way. Partitioned tables are the recommended way now.",
      "mistakes": [
        "Partitioning on a date but filtering on another column, like `WHERE status = 'Complete'`. No pruning happens. Always add a filter on the partition column.",
        "Wrapping the partition column in a function that BigQuery cannot use for pruning, or comparing it to a subquery result. Prefer simple constant filters such as `BETWEEN '2024-03-01' AND '2024-03-07'`.",
        "Partitioning a tiny table (a few MB) by day. It gives no real saving and adds many small partitions. Partition big tables, and use clustering for the rest."
      ],
      "remember": [
        "Partition = one drawer per day (or month/hour/year/int range).",
        "Pruning works only when you filter on the partition column.",
        "require_partition_filter = TRUE blocks full-table scans.",
        "Ingestion-time partitions use _PARTITIONTIME / _PARTITIONDATE.",
        "Max 10,000 partitions per table."
      ],
      "quiz": [
        {
          "type": "mcq",
          "q": "Which of these is NOT a partitioning type in BigQuery?",
          "options": [
            "Time-unit column (DATE/TIMESTAMP/DATETIME)",
            "Ingestion time",
            "Integer range",
            "STRING column hash"
          ],
          "answer": 3,
          "why": "BigQuery partitions by time-unit column, ingestion time, or integer range. There is no STRING partitioning. For STRING columns, use clustering instead."
        },
        {
          "type": "fill",
          "q": "Make queries fail unless they filter on the partition column.",
          "code": "ALTER TABLE mydataset.orders_p\nSET OPTIONS (___ = TRUE);",
          "answer": "require_partition_filter",
          "why": "require_partition_filter = TRUE makes BigQuery reject queries that do not filter on the partition column. It stops accidental full scans."
        },
        {
          "type": "predict",
          "q": "`orders_p` is partitioned by DATE(created_at). Which query gets partition pruning?",
          "code": "-- A\nSELECT COUNT(*) FROM mydataset.orders_p WHERE status = 'Complete';\n-- B\nSELECT COUNT(*) FROM mydataset.orders_p\nWHERE DATE(created_at) = '2024-03-05';\n-- C\nSELECT COUNT(*) FROM mydataset.orders_p WHERE user_id = 42;",
          "options": [
            "A only",
            "A and B",
            "All three",
            "B only"
          ],
          "answer": 3,
          "why": "Only B filters on the partition column with a constant. A and C filter other columns, so BigQuery must check every partition."
        },
        {
          "type": "tf",
          "q": "Ingestion-time partitioned tables let you filter on the pseudo-column `_PARTITIONDATE`.",
          "answer": true,
          "why": "Ingestion-time partitioned tables expose _PARTITIONTIME (TIMESTAMP) and _PARTITIONDATE (DATE). Filtering on them prunes partitions."
        },
        {
          "type": "bug",
          "q": "This table should be partitioned by integer store_id in buckets of 10. What is wrong?",
          "code": "CREATE TABLE mydataset.stock_p\nPARTITION BY store_id\nAS SELECT * FROM mydataset.stock;",
          "options": [
            "Integer partitioning needs RANGE_BUCKET(store_id, GENERATE_ARRAY(start, end, step))",
            "Nothing is wrong",
            "You must use CLUSTER BY instead of PARTITION BY for integers",
            "PARTITION BY must come after AS SELECT"
          ],
          "answer": 0,
          "why": "Integer-range partitioning is written as PARTITION BY RANGE_BUCKET(col, GENERATE_ARRAY(start, end, interval)). A bare INT64 column is not allowed. PARTITION BY goes before AS SELECT."
        },
        {
          "type": "mcq",
          "q": "Your table has daily data going back 40 years and you hit the partition limit. Best fix?",
          "options": [
            "Partition by MONTH (or YEAR) instead of DAY",
            "Delete the table",
            "Use SELECT * less often",
            "Turn on the query cache"
          ],
          "answer": 0,
          "why": "A table can have up to 10,000 partitions. 40 years of days is about 14,600, which is too many. Monthly partitions (about 480) fit easily."
        },
        {
          "type": "order",
          "q": "Put these steps in order to save cost on a big date-based table.",
          "items": [
            "Find the date column most queries filter on",
            "Create the table with PARTITION BY on that column",
            "Set require_partition_filter = TRUE",
            "Write queries with a constant filter on the partition column",
            "Check the smaller bytes estimate before running"
          ],
          "why": "Pick the right column first, build the partitions, add the seatbelt, write queries that prune, then confirm with the estimate."
        }
      ],
      "cards": [
        {
          "f": "What is partition pruning?",
          "b": "Skipping partitions that the query's filter does not need, so fewer bytes are read."
        },
        {
          "f": "3 partition types in BigQuery?",
          "b": "Time-unit column, ingestion time, integer range."
        },
        {
          "f": "Pseudo-columns for ingestion-time partitions?",
          "b": "_PARTITIONTIME and _PARTITIONDATE."
        },
        {
          "f": "Syntax for integer-range partitioning?",
          "b": "PARTITION BY RANGE_BUCKET(col, GENERATE_ARRAY(start, end, step))"
        },
        {
          "f": "Option that forces a partition filter?",
          "b": "require_partition_filter = TRUE"
        },
        {
          "f": "Max partitions per table?",
          "b": "10,000."
        }
      ],
      "mission": {
        "title": "Mission: Build your own partitioned orders table",
        "steps": [
          "In your project, create a dataset called `sql_sprint` (Explorer > three dots > Create dataset).",
          "Run the starter query. It copies the last 30 days of orders into a table partitioned by day.",
          "Write `SELECT COUNT(*) FROM sql_sprint.orders_p WHERE DATE(created_at) = DATE_SUB(CURRENT_DATE(), INTERVAL 1 DAY);` and look at the estimate. Then remove the WHERE and compare.",
          "Run `ALTER TABLE sql_sprint.orders_p SET OPTIONS (require_partition_filter = TRUE);` then try the query without WHERE. Read the error."
        ],
        "sql": "CREATE OR REPLACE TABLE sql_sprint.orders_p\nPARTITION BY DATE(created_at)\nAS\nSELECT order_id, user_id, status, created_at, num_of_item\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE created_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY);",
        "hint": "In the Sandbox, partitions expire after 60 days, so use recent data only. On a small table the estimate may hit the 10 MB minimum. Open the table's Details tab to see the partitioning info."
      }
    },
    {
      "id": "m10l03",
      "title": "Clustering: Sorting the Shelves",
      "minutes": 9,
      "hook": "Partitioning splits data by date. Clustering sorts the data inside each partition, by SKU, store or category. If you filter on those columns, BigQuery skips the blocks it does not need.",
      "sections": [
        {
          "h": "The analogy: shelves sorted by SKU",
          "p": "Inside each day's drawer, the papers are **sorted by SKU**. To find SKU 'A123', you jump straight to the A section. **Clustering** sorts the table's storage blocks by up to **4 columns**. BigQuery keeps notes about the value range in each block, so it can skip blocks that cannot match your filter. This is called **block pruning**."
        },
        {
          "h": "Syntax",
          "p": "Add `CLUSTER BY` after `PARTITION BY` (or alone). **Order matters**: the data is sorted by the first column, then the second, and so on. Put the column you filter on most first.",
          "code": "CREATE TABLE mydataset.order_items_pc\nPARTITION BY DATE(created_at)\nCLUSTER BY status, product_id\nAS SELECT id, order_id, product_id, status, sale_price, created_at\nFROM `bigquery-public-data.thelook_ecommerce.order_items`;"
        },
        {
          "h": "Clustering vs partitioning",
          "p": "**Partition** when you filter by date (or an integer range) and need **exact cost control**: the estimate is accurate and you can set require_partition_filter.\n**Cluster** when you filter or aggregate on columns with **many different values**, like SKU, user_id or store, or when you need filters on several columns.\n**Both together** is very common: partition by day, cluster by SKU and store."
        },
        {
          "h": "Things to know",
          "p": "The bytes estimate for a clustered table is an **upper bound**. The real bytes billed can be lower, because block pruning happens while the query runs. BigQuery **re-clusters automatically** in the background for free as new data arrives. Clustering columns must be top-level, non-repeated columns."
        }
      ],
      "example": {
        "sql": "SELECT product_id, SUM(sale_price) AS revenue\nFROM mydataset.order_items_pc\nWHERE DATE(created_at) BETWEEN '2024-03-01' AND '2024-03-31'\n  AND status = 'Returned'\nGROUP BY product_id\nORDER BY revenue DESC\nLIMIT 5;",
        "explain": "The date filter prunes partitions: only the 31 March days are opened. The `status = 'Returned'` filter matches the first clustering column, so inside those days BigQuery skips blocks that hold no 'Returned' rows. The final bytes billed can be lower than the estimate.",
        "result": {
          "cols": [
            "product_id",
            "revenue"
          ],
          "rows": [
            [
              14235,
              1890.5
            ],
            [
              20110,
              1544
            ],
            [
              8801,
              1320.75
            ],
            [
              19002,
              1188
            ],
            [
              3307,
              999.99
            ]
          ]
        }
      },
      "bigquery": "Up to 4 clustering columns per table. Clustering works on partitioned and non-partitioned tables. BigQuery does automatic re-clustering at no extra cost. Because block pruning happens at run time, the dry-run estimate for a clustered table is an upper bound. On clustered tables, the real bytes billed can be lower than the estimate. You can change the clustering spec of an existing table, but this applies to new data only. Old data is not rewritten right away.",
      "mistakes": [
        "Putting a rarely used column first in CLUSTER BY. Order matters. Put the most-filtered column first.",
        "Expecting clustering to give an exact cost before the query runs. The estimate is an upper bound. If you need a guaranteed cost limit and a forced filter, use partitioning.",
        "Clustering by more than 4 columns. BigQuery allows a maximum of 4."
      ],
      "remember": [
        "Cluster = sort storage blocks by up to 4 columns.",
        "Order of CLUSTER BY columns matters: most-filtered first.",
        "Block pruning skips blocks that cannot match the filter.",
        "Partition by date + cluster by SKU/store is a classic combo.",
        "Clustered table estimate = upper bound. Actual billed can be lower."
      ],
      "quiz": [
        {
          "type": "mcq",
          "q": "What is the maximum number of clustering columns on a BigQuery table?",
          "options": [
            "1",
            "2",
            "4",
            "10"
          ],
          "answer": 2,
          "why": "BigQuery allows up to 4 clustering columns. Partitioning allows only 1 column."
        },
        {
          "type": "tf",
          "q": "The order of columns in CLUSTER BY does not matter.",
          "answer": false,
          "why": "Data is sorted by the first column, then the second, and so on. Filters on the first column(s) get the most block pruning."
        },
        {
          "type": "fill",
          "q": "Complete the DDL to sort blocks by store and SKU.",
          "code": "CREATE TABLE mydataset.stock\nPARTITION BY snapshot_date\n___ BY store_id, sku\nAS SELECT * FROM mydataset.stock_raw;",
          "answer": "CLUSTER",
          "why": "CLUSTER BY lists up to 4 columns that BigQuery uses to sort storage blocks. It comes after PARTITION BY."
        },
        {
          "type": "mcq",
          "q": "You filter mostly on `user_id`, which has millions of distinct values. What is best?",
          "options": [
            "Partition by user_id with RANGE_BUCKET in buckets of 1",
            "Cluster by user_id",
            "Create an index on user_id",
            "Use SELECT DISTINCT"
          ],
          "answer": 1,
          "why": "Columns with many distinct values suit clustering. Partitioning by user_id would quickly pass the 10,000-partition limit. BigQuery has no traditional indexes for this purpose."
        },
        {
          "type": "predict",
          "q": "A table is clustered by `sku`. The console estimate says 2 GB. You run `WHERE sku = 'A123'`. What do you see in the bill?",
          "code": "SELECT SUM(qty)\nFROM mydataset.stock_clustered\nWHERE sku = 'A123';",
          "options": [
            "Exactly 2 GB, always",
            "0 bytes because of clustering",
            "Up to 2 GB; often less, because block pruning happens at run time",
            "More than 2 GB"
          ],
          "answer": 2,
          "why": "For clustered tables the estimate is an upper bound. Block pruning at run time can make the real bytes billed smaller. It will not be zero, because the matching blocks must still be read."
        },
        {
          "type": "mcq",
          "q": "Which statement about re-clustering is true?",
          "options": [
            "You must run a manual job every night",
            "Re-clustering deletes old partitions",
            "BigQuery re-clusters automatically in the background at no extra cost",
            "Clustering works only on partitioned tables"
          ],
          "answer": 2,
          "why": "BigQuery handles automatic re-clustering for free. Clustering works with or without partitioning."
        },
        {
          "type": "order",
          "q": "Order the CREATE TABLE clauses correctly.",
          "items": [
            "CREATE TABLE mydataset.t",
            "PARTITION BY DATE(created_at)",
            "CLUSTER BY sku",
            "AS SELECT ..."
          ],
          "why": "GoogleSQL DDL order: CREATE TABLE name, then PARTITION BY, then CLUSTER BY, (then OPTIONS), then AS query."
        }
      ],
      "cards": [
        {
          "f": "What is clustering?",
          "b": "Sorting a table's storage blocks by up to 4 columns so filters can skip blocks."
        },
        {
          "f": "Max clustering columns?",
          "b": "4."
        },
        {
          "f": "What is block pruning?",
          "b": "Skipping storage blocks whose value range cannot match the filter."
        },
        {
          "f": "Is the estimate exact for clustered tables?",
          "b": "No, it's an upper bound. Actual billed can be lower."
        },
        {
          "f": "Who re-clusters data as new rows arrive?",
          "b": "BigQuery, automatically and free."
        },
        {
          "f": "When to cluster rather than partition?",
          "b": "Filters on many-valued columns (SKU, user, store) or on several columns."
        }
      ],
      "mission": {
        "title": "Mission: Partition + cluster an order-items table",
        "steps": [
          "Use your `sql_sprint` dataset from the last lesson.",
          "Run the starter query to build a table partitioned by day and clustered by status and product_id (last 30 days only).",
          "Query it with `WHERE status = 'Returned'` and a 7-day date filter. After it runs, open Job information and compare 'Bytes processed' with the estimate."
        ],
        "sql": "CREATE OR REPLACE TABLE sql_sprint.order_items_pc\nPARTITION BY DATE(created_at)\nCLUSTER BY status, product_id\nAS\nSELECT id, order_id, product_id, status, sale_price, created_at\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nWHERE created_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY);",
        "hint": "On small tables the gain may be tiny, and the 10 MB minimum per table can hide it. The point is to learn the syntax and where to look for the numbers."
      }
    },
    {
      "id": "m10l04",
      "title": "Query Plans, Job Stats & a Cost Checklist",
      "minutes": 11,
      "hook": "Senior engineers do not guess why a query is slow or costly. They check the numbers. Learn where BigQuery shows them, and you can answer 'how would you optimise this query?' in any interview.",
      "sections": [
        {
          "h": "Dry run: know the cost before you pay",
          "p": "A **dry run** checks your query and returns the bytes it **would** process, without running it. It is free. The console's 'This query will process X' message comes from a dry run. On the command line it looks like this:",
          "code": "bq query --use_legacy_sql=false --dry_run \\\n'SELECT status FROM `bigquery-public-data.thelook_ecommerce.orders`'"
        },
        {
          "h": "Execution details (the query plan)",
          "p": "After a query runs, open the **Execution details** tab. You see the query as **stages** (read, join, aggregate, write). For each stage there are timings and row counts.\nLook for: a stage with **far more rows out than in** (a join exploding into many rows), **wait time** much higher than compute time (not enough slots), and big **shuffle** sizes (much data moving between workers)."
        },
        {
          "h": "INFORMATION_SCHEMA.JOBS: your query history as a table",
          "p": "BigQuery logs every job in views you can query with SQL. `JOBS_BY_USER` shows your own jobs. `JOBS` (also called `JOBS_BY_PROJECT`) shows all jobs in the project, but needs more permissions. Put the region in front, for example `region-us`.\nUseful columns: `total_bytes_processed`, `total_bytes_billed`, `total_slot_ms` (total slot time in milliseconds), `cache_hit`, `query`, `creation_time`, `user_email`.",
          "code": "SELECT job_id, creation_time, total_bytes_billed, total_slot_ms, cache_hit\nFROM `region-us`.INFORMATION_SCHEMA.JOBS_BY_USER\nWHERE creation_time >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 1 DAY)\n  AND job_type = 'QUERY'\nORDER BY total_bytes_billed DESC\nLIMIT 10;"
        },
        {
          "h": "Bytes vs slots",
          "p": "**Bytes processed** decides cost on on-demand pricing. **Slot milliseconds** tell you how much compute work the query did. This decides cost on capacity pricing and is a good guide to speed. A query can scan few bytes but use many slots, for example a heavy self-join."
        },
        {
          "h": "The cost-saving checklist",
          "p": "1. Select only the columns you need. No `SELECT *`.\n2. Filter on the **partition column** with constants.\n3. Filter on the **cluster columns** where possible.\n4. Check the estimate before running.\n5. Use Preview, not `SELECT * LIMIT`, to peek.\n6. Filter and aggregate **before** joins, to keep joined tables small.\n7. Save repeated heavy results into a table or materialized view.\n8. Use `_TABLE_SUFFIX` filters on wildcard tables.\n9. For on-demand projects, set a **maximum bytes billed** limit on queries as a safety net."
        }
      ],
      "example": {
        "sql": "SELECT\n  DATE(creation_time) AS day,\n  COUNT(*) AS queries,\n  ROUND(SUM(total_bytes_billed) / POW(1024, 3), 2) AS gib_billed,\n  COUNTIF(cache_hit) AS cache_hits\nFROM `region-us`.INFORMATION_SCHEMA.JOBS_BY_USER\nWHERE creation_time >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)\n  AND job_type = 'QUERY'\nGROUP BY day\nORDER BY day;",
        "explain": "This reads your own job history for the last 7 days in the US multi-region. For each day it counts your queries, adds up the bytes billed (divided by 1024^3 to get GiB) and counts the cache hits. It is a mini cost dashboard for yourself.",
        "result": {
          "cols": [
            "day",
            "queries",
            "gib_billed",
            "cache_hits"
          ],
          "rows": [
            [
              "2026-12-10",
              14,
              3.42,
              2
            ],
            [
              "2026-12-11",
              9,
              1.07,
              4
            ],
            [
              "2026-12-12",
              21,
              6.88,
              3
            ]
          ]
        }
      },
      "bigquery": "INFORMATION_SCHEMA job views are regional. You must add a region qualifier such as `region-us` or `region-eu`, matching where your jobs ran. Public datasets like thelook run in the US. JOBS views keep about 180 days of history. A dry run is free and returns the estimated bytes. With on-demand pricing, the 'maximum bytes billed' setting makes a query fail (with no charge) if it would bill more than the limit.",
      "mistakes": [
        "Querying `INFORMATION_SCHEMA.JOBS` without a region qualifier. Write `region-us`.INFORMATION_SCHEMA.JOBS_BY_USER, using the region where your jobs ran.",
        "Looking only at bytes. A query that scans 1 GB can still be very slow if a join explodes rows. Check total_slot_ms and the execution details too.",
        "Joining two huge tables first and filtering afterwards. Filter and aggregate in CTEs first, then join the smaller results."
      ],
      "remember": [
        "Dry run = free bytes estimate, nothing executed.",
        "Execution details show stages: look for row explosions and long waits.",
        "`region-us`.INFORMATION_SCHEMA.JOBS_BY_USER = your query history in SQL.",
        "Bytes = on-demand cost. Slot-ms = compute work.",
        "Checklist: columns, partition filter, cluster filter, estimate, filter before join."
      ],
      "quiz": [
        {
          "type": "mcq",
          "q": "What does a dry run do?",
          "options": [
            "Runs the query on a 1% sample",
            "Runs the query but does not save results",
            "Clears the query cache",
            "Validates the query and returns estimated bytes without running it"
          ],
          "answer": 3,
          "why": "A dry run only validates and estimates. Nothing is executed and it is free. It does not sample data."
        },
        {
          "type": "fill",
          "q": "Complete the region qualifier to see your own jobs in the US multi-region.",
          "code": "SELECT job_id, total_bytes_billed\nFROM `___`.INFORMATION_SCHEMA.JOBS_BY_USER;",
          "answer": "region-us",
          "why": "Job views are regional. You must prefix them with a region such as region-us or region-eu."
        },
        {
          "type": "tf",
          "q": "`total_slot_ms` in INFORMATION_SCHEMA.JOBS tells you how many bytes were billed.",
          "answer": false,
          "why": "total_slot_ms is the total compute (slot) time in milliseconds. Bytes billed is in total_bytes_billed."
        },
        {
          "type": "bug",
          "q": "This query is meant to cheaply find returned order items from March 2024 with product info. Which change saves the most?",
          "code": "SELECT *\nFROM `bigquery-public-data.thelook_ecommerce.order_items` oi\nJOIN `bigquery-public-data.thelook_ecommerce.products` p\n  ON oi.product_id = p.id\nWHERE oi.status = 'Returned'\n  AND DATE(oi.created_at) BETWEEN '2024-03-01' AND '2024-03-31';",
          "options": [
            "Replace SELECT * with only the needed columns",
            "Add LIMIT 100",
            "Change JOIN to LEFT JOIN",
            "Add ORDER BY oi.id"
          ],
          "answer": 0,
          "why": "These public tables are not partitioned by date, so the date filter does not cut bytes. Selecting only the needed columns does. LIMIT and ORDER BY do not reduce the scan."
        },
        {
          "type": "mcq",
          "q": "In Execution details, one join stage outputs 50x more rows than it reads. What is the most likely cause?",
          "options": [
            "The cache is off",
            "A join key is duplicated on both sides, so rows multiply",
            "Too few columns selected",
            "The table is clustered"
          ],
          "answer": 1,
          "why": "When a key repeats on both sides, every match pairs with every other match and rows multiply. De-duplicate or aggregate before the join."
        },
        {
          "type": "order",
          "q": "Order this cost-review routine.",
          "items": [
            "Write the query with only needed columns",
            "Add partition and cluster filters",
            "Check the dry-run estimate",
            "Run it",
            "Review bytes and slot-ms in Job information or INFORMATION_SCHEMA.JOBS"
          ],
          "why": "Design cheap, add pruning filters, estimate, run, then review the real numbers to learn for next time."
        },
        {
          "type": "mcq",
          "q": "Which INFORMATION_SCHEMA view shows only YOUR jobs, with the fewest permissions needed?",
          "options": [
            "JOBS_BY_USER",
            "JOBS_BY_ORGANIZATION",
            "TABLES",
            "COLUMNS"
          ],
          "answer": 0,
          "why": "JOBS_BY_USER shows jobs you submitted. JOBS / JOBS_BY_PROJECT and JOBS_BY_ORGANIZATION show everyone's jobs and need wider permissions. TABLES and COLUMNS describe metadata, not jobs."
        }
      ],
      "cards": [
        {
          "f": "What is a dry run?",
          "b": "A free check that validates a query and returns estimated bytes without running it."
        },
        {
          "f": "View for your own query history?",
          "b": "`region-xx`.INFORMATION_SCHEMA.JOBS_BY_USER"
        },
        {
          "f": "Column for compute used by a job?",
          "b": "total_slot_ms"
        },
        {
          "f": "Column for bytes you pay for?",
          "b": "total_bytes_billed"
        },
        {
          "f": "Red flag in execution details?",
          "b": "A stage outputs far more rows than it reads (join explosion)."
        },
        {
          "f": "Safety net to cap the cost of one on-demand query?",
          "b": "Maximum bytes billed: the query fails without charge if it would go over."
        }
      ],
      "mission": {
        "title": "Mission: Build your personal cost report",
        "steps": [
          "Run a few queries on thelook (some with SELECT *, some with 2 columns).",
          "Run the starter query to list your 10 most expensive recent queries.",
          "Click the most expensive one in Personal history, open Execution details, and write down the slowest stage.",
          "Rewrite that query using the checklist and compare total_bytes_billed."
        ],
        "sql": "SELECT creation_time, total_bytes_billed, total_slot_ms, cache_hit,\n       SUBSTR(query, 1, 80) AS query_start\nFROM `region-us`.INFORMATION_SCHEMA.JOBS_BY_USER\nWHERE creation_time >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)\n  AND job_type = 'QUERY'\nORDER BY total_bytes_billed DESC\nLIMIT 10;",
        "hint": "If you see no rows, your jobs may have run in another region. Public datasets run in the US, so region-us is usually right. Cache hits show 0 bytes billed."
      }
    },
    {
      "id": "m10l05",
      "title": "Views vs Materialized Views vs Tables",
      "minutes": 9,
      "hook": "Your team runs the same 'daily sales by category' logic 50 times a day. Should it be a view, a materialized view or a table? This choice affects freshness, speed and cost, and it is a classic design question.",
      "sections": [
        {
          "h": "Table = a printed report",
          "p": "A **table** stores the actual rows. It is fast to read, but it is a **snapshot**: it only changes when you reload or update it. Good for final, cleaned data, and for results that are expensive to compute and used often.",
          "code": "CREATE OR REPLACE TABLE mydataset.daily_sales AS\nSELECT DATE(created_at) AS day, SUM(sale_price) AS revenue\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nGROUP BY day;"
        },
        {
          "h": "View = a saved recipe",
          "p": "A **view** stores only the **query**, not the data. Every time someone selects from the view, BigQuery runs the query underneath. It is always fresh, but you **pay for the underlying scan each time**. Views are great for hiding complex logic, renaming columns, or sharing only some columns.",
          "code": "CREATE OR REPLACE VIEW mydataset.v_complete_orders AS\nSELECT order_id, user_id, created_at\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE status = 'Complete';"
        },
        {
          "h": "Materialized view = a recipe with leftovers kept warm",
          "p": "A **materialized view** (MV) stores the query **and** a precomputed result. BigQuery refreshes it automatically and incrementally when the base table changes. Queries read the stored result plus only the new changes, so they are fast and cheap.\nBigQuery can even **rewrite** your query to use an MV automatically when the MV can answer it.\nTrade-off: MVs support only a limited set of SQL, mainly aggregations, filters and some joins.",
          "code": "CREATE MATERIALIZED VIEW mydataset.mv_daily_sales AS\nSELECT DATE(created_at) AS day, product_id, SUM(sale_price) AS revenue\nFROM mydataset.order_items_copy\nGROUP BY day, product_id;"
        },
        {
          "h": "Which one when?",
          "p": "- **View**: simple reuse, security (show only some columns), logic that must always be fresh, cheap base queries.\n- **Materialized view**: the same aggregation is queried many times on a large table that grows by appends.\n- **Table**: complex transformations (window functions, many joins) that MVs cannot handle, final data-mart outputs, or snapshots you control in a pipeline."
        }
      ],
      "example": {
        "sql": "-- Analysts query the view; BigQuery runs the stored SQL each time\nSELECT DATE(created_at) AS day, COUNT(*) AS complete_orders\nFROM mydataset.v_complete_orders\nWHERE created_at >= TIMESTAMP('2024-03-01')\nGROUP BY day\nORDER BY day\nLIMIT 3;",
        "explain": "The view `v_complete_orders` holds just the SQL. When you query it, BigQuery merges your query with the view's query. Then it reads only the columns that are really needed (created_at and status) from the base table. You are billed for that scan every time. A table would have been scanned once when built.",
        "result": {
          "cols": [
            "day",
            "complete_orders"
          ],
          "rows": [
            [
              "2024-03-01",
              31
            ],
            [
              "2024-03-02",
              27
            ],
            [
              "2024-03-03",
              35
            ]
          ]
        }
      },
      "bigquery": "Logical views cost the underlying scan on every query. Materialized views in BigQuery refresh automatically (incrementally where possible) and support smart tuning: the optimiser can rewrite queries on the base table to use the MV. Normal (incremental) MVs have SQL limits. For example, they do not support window functions or most non-deterministic functions. (A special non-incremental MV option, allow_non_incremental_definition with max_staleness, allows more SQL but is fully recomputed on refresh.) For full flexibility, build a table in a scheduled pipeline. Authorised views let you share query results without giving access to the base tables.",
      "mistakes": [
        "Thinking a view saves money because it is 'pre-made'. A normal view re-runs its query and bills the scan every time.",
        "Trying to put window functions (like ROW_NUMBER) into a normal (incremental) materialized view. They are not supported there. Use a table built by a pipeline instead.",
        "Building a snapshot table and forgetting to refresh it, so dashboards show stale data. Schedule the refresh, or use a view or MV if freshness matters."
      ],
      "remember": [
        "Table = stored rows (snapshot).",
        "View = stored SQL. Runs and bills every time.",
        "Materialized view = stored SQL + precomputed result, auto-refreshed.",
        "Normal (incremental) MVs have limited SQL (no window functions).",
        "Heavy, repeated aggregations -> MV. Complex logic -> table. Simple reuse/security -> view."
      ],
      "quiz": [
        {
          "type": "mcq",
          "q": "What does a normal (logical) view store?",
          "options": [
            "A copy of the data",
            "A compressed cache of the last result",
            "Only the SQL query",
            "An index on the base table"
          ],
          "answer": 2,
          "why": "A logical view stores only its query. The data is read from the base tables each time you query the view."
        },
        {
          "type": "tf",
          "q": "Querying a normal view is free because the view already exists.",
          "answer": false,
          "why": "Each query on a view runs the underlying SQL, and you are billed for the bytes it reads from the base tables."
        },
        {
          "type": "fill",
          "q": "Create a precomputed, auto-refreshed aggregation.",
          "code": "CREATE ___ VIEW mydataset.mv_sales AS\nSELECT product_id, SUM(sale_price) AS revenue\nFROM mydataset.order_items_copy\nGROUP BY product_id;",
          "answer": "MATERIALIZED",
          "why": "CREATE MATERIALIZED VIEW stores a precomputed result that BigQuery refreshes automatically."
        },
        {
          "type": "mcq",
          "q": "You need ROW_NUMBER() to deduplicate a 2 TB table for daily dashboards. Best choice?",
          "options": [
            "Logical view",
            "Materialized view",
            "A table rebuilt by a scheduled pipeline",
            "A temp function"
          ],
          "answer": 2,
          "why": "Normal (incremental) MVs do not support window functions. A view would re-scan 2 TB on every dashboard refresh. A pipeline-built table computes it once per run."
        },
        {
          "type": "bug",
          "q": "Why does this materialized view fail to create?",
          "code": "CREATE MATERIALIZED VIEW mydataset.mv_rank AS\nSELECT product_id, sale_price,\n  ROW_NUMBER() OVER (PARTITION BY product_id ORDER BY sale_price DESC) AS rn\nFROM mydataset.order_items_copy;",
          "options": [
            "MVs must start with CREATE OR REPLACE",
            "The column alias rn is reserved",
            "MVs cannot read from tables in the same dataset",
            "Window functions such as ROW_NUMBER are not supported in materialized views"
          ],
          "answer": 3,
          "why": "Normal (incremental) BigQuery materialized views support a limited SQL set. Analytic (window) functions are not allowed. The other options are not real rules."
        },
        {
          "type": "order",
          "q": "Order from 'always freshest, pays each read' to 'snapshot, computed once per load'.",
          "items": [
            "Logical view",
            "Materialized view",
            "Table"
          ],
          "why": "A view re-runs every time (always fresh). An MV is auto-refreshed and reads stored results plus changes. A table is a snapshot until you reload it."
        },
        {
          "type": "mcq",
          "q": "Which feature lets BigQuery answer a query on the base table using a matching MV automatically?",
          "options": [
            "Smart tuning (automatic query rewrite)",
            "Query cache",
            "Partition pruning",
            "Dry run"
          ],
          "answer": 0,
          "why": "With smart tuning, the optimiser can rewrite a base-table query to read from a suitable materialized view. The cache only reuses identical queries."
        }
      ],
      "cards": [
        {
          "f": "View stores what?",
          "b": "Only its SQL query."
        },
        {
          "f": "Does querying a view bill the base scan?",
          "b": "Yes, every time."
        },
        {
          "f": "What is a materialized view?",
          "b": "A precomputed, auto-refreshed stored result of a query."
        },
        {
          "f": "Can normal (incremental) MVs use window functions?",
          "b": "No."
        },
        {
          "f": "Best object for complex transforms with window functions used daily?",
          "b": "A table built by a scheduled pipeline."
        },
        {
          "f": "What is an authorised view used for?",
          "b": "Sharing query results without granting access to the base tables."
        }
      ],
      "mission": {
        "title": "Mission: View vs table, side by side",
        "steps": [
          "Create the view below in your `sql_sprint` dataset.",
          "Query the view with `SELECT COUNT(*) FROM sql_sprint.v_returns;` and note the bytes processed.",
          "Now build a table: `CREATE OR REPLACE TABLE sql_sprint.t_returns AS SELECT * FROM sql_sprint.v_returns;` and run the same COUNT on the table. Compare the bytes.",
          "Write one sentence: when would you choose each?"
        ],
        "sql": "CREATE OR REPLACE VIEW sql_sprint.v_returns AS\nSELECT order_id, product_id, sale_price, returned_at\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nWHERE status = 'Returned';",
        "hint": "The view scans the public table every time. The table only stores the returned rows. COUNT(*) on a table can even process 0 bytes, because BigQuery uses table metadata for it."
      }
    }
  ]
});

// m11 - Creating & Changing Data
window.CURRICULUM.push({
  "id": "m11",
  "order": 11,
  "title": "Creating & Changing Data",
  "emoji": "🛠️",
  "color": "#8338EC",
  "tagline": "Stop only reading data. Start building and maintaining tables like a data engineer.",
  "lessons": [
    {
      "id": "m11l01",
      "title": "DDL: Creating and Dropping Tables",
      "minutes": 10,
      "hook": "Analysts read tables. Data engineers create them. DDL (Data Definition Language) is how you build the shelves before any stock arrives. It shows up in every pipeline and many interviews.",
      "sections": [
        {
          "h": "CREATE TABLE with a schema",
          "p": "A **schema** is the list of columns and their types, like the headers of an Excel sheet where each column has a fixed type. In BigQuery you write `dataset.table` (or `project.dataset.table`).",
          "code": "CREATE TABLE sql_sprint.stock (\n  sku STRING NOT NULL OPTIONS(description = 'Product SKU'),\n  store_id INT64,\n  qty_on_hand INT64,\n  snapshot_date DATE\n);"
        },
        {
          "h": "CREATE TABLE AS SELECT (CTAS)",
          "p": "**CTAS** creates a table and fills it from a query in one step. The column types come from the query. This is the workhorse of BigQuery pipelines, and it works in the free Sandbox.",
          "code": "CREATE TABLE sql_sprint.returned_items AS\nSELECT id, order_id, product_id, sale_price, returned_at\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nWHERE status = 'Returned';"
        },
        {
          "h": "OR REPLACE vs IF NOT EXISTS",
          "p": "`CREATE TABLE` fails if the table already exists.\n- `CREATE OR REPLACE TABLE` drops the old table and builds a new one (handy for rebuilds).\n- `CREATE TABLE IF NOT EXISTS` does nothing if the table is already there (handy for setup scripts).\nYou cannot use both in the same statement."
        },
        {
          "h": "OPTIONS, PARTITION BY and CLUSTER BY",
          "p": "Table settings go in `OPTIONS(...)`, such as `description`, `expiration_timestamp`, `partition_expiration_days` and `require_partition_filter`. Clause order: name and columns, `PARTITION BY`, `CLUSTER BY`, `OPTIONS`, then `AS SELECT`.",
          "code": "CREATE OR REPLACE TABLE sql_sprint.daily_item_sales\nPARTITION BY sale_date\nCLUSTER BY product_id\nOPTIONS (\n  description = 'Item revenue per day',\n  expiration_timestamp = TIMESTAMP_ADD(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)\n)\nAS\nSELECT DATE(created_at) AS sale_date, product_id, SUM(sale_price) AS revenue\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nWHERE created_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)\nGROUP BY sale_date, product_id;"
        },
        {
          "h": "Temp tables and DROP",
          "p": "In a **multi-statement query** (a script), `CREATE TEMP TABLE` makes a scratch table that disappears when the script ends. No dataset is needed.\n`DROP TABLE` deletes a table. `DROP TABLE IF EXISTS` does not error when the table is missing. Other DDL you will meet: `CREATE SCHEMA` (a dataset), `ALTER TABLE ... ADD COLUMN`, `CREATE VIEW`.",
          "code": "CREATE TEMP TABLE top_products AS\nSELECT product_id, COUNT(*) AS n\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nGROUP BY product_id\nORDER BY n DESC\nLIMIT 10;\n\nSELECT * FROM top_products;\n\nDROP TABLE IF EXISTS sql_sprint.returned_items;"
        }
      ],
      "example": {
        "sql": "CREATE OR REPLACE TABLE sql_sprint.category_stock\nCLUSTER BY category\nOPTIONS (description = 'Unsold inventory items per category')\nAS\nSELECT product_category AS category, COUNT(*) AS units_in_stock\nFROM `bigquery-public-data.thelook_ecommerce.inventory_items`\nWHERE sold_at IS NULL\nGROUP BY category;",
        "explain": "CREATE OR REPLACE rebuilds the table every time it runs, so it is safe to re-run. CLUSTER BY sorts it by category. OPTIONS adds a description that people see in the console. The SELECT counts inventory items not yet sold (sold_at IS NULL) per category. The new table's columns get their types from the query: category STRING, units_in_stock INT64.",
        "result": {
          "cols": [
            "category",
            "units_in_stock"
          ],
          "rows": [
            [
              "Intimates",
              4310
            ],
            [
              "Jeans",
              4102
            ],
            [
              "Tops & Tees",
              3876
            ]
          ]
        }
      },
      "bigquery": "In BigQuery, a dataset is the container for tables (other databases call it a schema). `CREATE SCHEMA` creates a dataset. NOT NULL is supported. Primary and foreign keys can be declared with NOT ENFORCED, but BigQuery does not enforce them. Temp tables live only inside a multi-statement query or session. In the Sandbox, tables expire after 60 days by default. CTAS and CREATE VIEW work in the Sandbox. DML does not.",
      "mistakes": [
        "Writing `CREATE OR REPLACE TABLE IF NOT EXISTS`. These two options cannot be combined. Pick one.",
        "Putting OPTIONS before PARTITION BY. The order is PARTITION BY, then CLUSTER BY, then OPTIONS, then AS SELECT.",
        "Using `CREATE OR REPLACE` on an important table by accident. It wipes the old data. Use `IF NOT EXISTS` in setup scripts."
      ],
      "remember": [
        "CTAS = create + fill a table from a query in one step.",
        "OR REPLACE rebuilds. IF NOT EXISTS skips if it already exists.",
        "Order: PARTITION BY -> CLUSTER BY -> OPTIONS -> AS SELECT.",
        "TEMP tables live only inside the script or session.",
        "Dataset = BigQuery's name for a schema."
      ],
      "quiz": [
        {
          "type": "mcq",
          "q": "What does CTAS stand for?",
          "options": [
            "Create Table As Select",
            "Copy Table And Sort",
            "Create Temporary Analytic Store",
            "Cluster Table After Scan"
          ],
          "answer": 0,
          "why": "CREATE TABLE ... AS SELECT builds a table from a query's result in one statement."
        },
        {
          "type": "tf",
          "q": "`CREATE TABLE IF NOT EXISTS` replaces the table if it already exists.",
          "answer": false,
          "why": "IF NOT EXISTS does nothing when the table exists. CREATE OR REPLACE is the one that replaces."
        },
        {
          "type": "fill",
          "q": "Rebuild the table every run without an 'already exists' error.",
          "code": "CREATE ___ REPLACE TABLE sql_sprint.daily_sales AS\nSELECT DATE(created_at) AS day, SUM(sale_price) AS revenue\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nGROUP BY day;",
          "answer": "OR",
          "why": "CREATE OR REPLACE TABLE drops and re-creates the table, so the statement can be re-run safely."
        },
        {
          "type": "bug",
          "q": "Why does this DDL fail?",
          "code": "CREATE TABLE sql_sprint.sales\nOPTIONS (description = 'Sales')\nPARTITION BY sale_date\nAS SELECT DATE(created_at) AS sale_date, sale_price\nFROM `bigquery-public-data.thelook_ecommerce.order_items`;",
          "options": [
            "OPTIONS must come after PARTITION BY",
            "sale_price cannot be used in CTAS",
            "PARTITION BY needs DATE() around sale_date",
            "CTAS cannot partition"
          ],
          "answer": 0,
          "why": "The clause order is PARTITION BY, CLUSTER BY, then OPTIONS. sale_date is already a DATE, so no DATE() is needed. CTAS can be partitioned."
        },
        {
          "type": "order",
          "q": "Put the CREATE TABLE clauses in the correct order.",
          "items": [
            "CREATE OR REPLACE TABLE sql_sprint.t",
            "PARTITION BY sale_date",
            "CLUSTER BY product_id",
            "OPTIONS (description = 'x')",
            "AS SELECT ..."
          ],
          "why": "GoogleSQL requires: name, PARTITION BY, CLUSTER BY, OPTIONS, AS query."
        },
        {
          "type": "mcq",
          "q": "Where can you use `CREATE TEMP TABLE`?",
          "options": [
            "Anywhere, and it lasts 7 days",
            "Inside a multi-statement query (script) or session",
            "Only in a view",
            "Only with billing enabled"
          ],
          "answer": 1,
          "why": "Temp tables exist only inside a multi-statement query or session and are removed when it ends."
        },
        {
          "type": "tf",
          "q": "BigQuery enforces PRIMARY KEY constraints and rejects duplicate keys.",
          "answer": false,
          "why": "BigQuery lets you declare primary and foreign keys only as NOT ENFORCED. They help the optimiser but do not stop duplicates. You must de-duplicate yourself."
        }
      ],
      "cards": [
        {
          "f": "CTAS?",
          "b": "CREATE TABLE ... AS SELECT: create and fill a table from a query."
        },
        {
          "f": "OR REPLACE vs IF NOT EXISTS?",
          "b": "OR REPLACE rebuilds. IF NOT EXISTS skips if the table exists."
        },
        {
          "f": "DDL clause order?",
          "b": "PARTITION BY -> CLUSTER BY -> OPTIONS -> AS SELECT"
        },
        {
          "f": "Option to auto-delete a table at a time?",
          "b": "expiration_timestamp"
        },
        {
          "f": "Lifetime of a TEMP table?",
          "b": "Until the script or session ends."
        },
        {
          "f": "Are primary keys enforced in BigQuery?",
          "b": "No, they are only NOT ENFORCED hints."
        }
      ],
      "mission": {
        "title": "Mission: Build your first warehouse table",
        "steps": [
          "Make sure your dataset `sql_sprint` exists.",
          "Run the starter CTAS to create an inventory-by-category table with a description.",
          "Open the table in Explorer and check the Schema and Details tabs (types, description, expiration).",
          "Re-run it once with `CREATE TABLE` (no OR REPLACE) to see the 'already exists' error, then once with `IF NOT EXISTS`."
        ],
        "sql": "CREATE OR REPLACE TABLE sql_sprint.category_stock\nOPTIONS (description = 'Unsold inventory per category')\nAS\nSELECT product_category AS category,\n       product_distribution_center_id AS dc_id,\n       COUNT(*) AS units_in_stock\nFROM `bigquery-public-data.thelook_ecommerce.inventory_items`\nWHERE sold_at IS NULL\nGROUP BY category, dc_id;",
        "hint": "In the Sandbox the table will expire after 60 days. That is normal. IF NOT EXISTS should finish with no error and no change."
      }
    },
    {
      "id": "m11l02",
      "title": "DML: INSERT, UPDATE, DELETE",
      "minutes": 9,
      "hook": "Stock arrives, prices change, wrong rows must go. DML (Data Manipulation Language) changes the rows inside tables. BigQuery has a few rules that surprise people from other databases.",
      "sections": [
        {
          "h": "INSERT: add rows",
          "p": "Add rows with `VALUES`, or insert the result of a query. Listing the columns is safer: if someone adds a column later, your insert still works.",
          "code": "INSERT INTO sql_sprint.stock (sku, store_id, qty_on_hand, snapshot_date)\nVALUES ('SKU-001', 10, 25, '2024-03-01'),\n       ('SKU-002', 10, 0,  '2024-03-01');\n\nINSERT INTO sql_sprint.stock (sku, store_id, qty_on_hand, snapshot_date)\nSELECT sku, store_id, qty, CURRENT_DATE()\nFROM sql_sprint.stock_feed;"
        },
        {
          "h": "UPDATE: change rows (WHERE is required!)",
          "p": "In BigQuery, **UPDATE must have a WHERE clause**. This protects you from changing every row by accident. If you really mean all rows, write `WHERE TRUE`. You can also update from another table with `FROM`.",
          "code": "UPDATE sql_sprint.stock\nSET qty_on_hand = qty_on_hand - 3\nWHERE sku = 'SKU-001' AND store_id = 10;\n\n-- Update using another table\nUPDATE sql_sprint.stock s\nSET qty_on_hand = f.qty\nFROM sql_sprint.stock_feed f\nWHERE s.sku = f.sku AND s.store_id = f.store_id;"
        },
        {
          "h": "DELETE: remove rows (WHERE required too)",
          "p": "`DELETE` also needs a WHERE clause in BigQuery. To empty a whole table, use `TRUNCATE TABLE`.",
          "code": "DELETE FROM sql_sprint.stock\nWHERE snapshot_date < '2024-01-01';\n\nTRUNCATE TABLE sql_sprint.stock;"
        },
        {
          "h": "BigQuery is not a shop till",
          "p": "BigQuery is built for **analytics**: big scans and batch changes. It is not built for thousands of tiny one-row updates per second, like a shop's checkout system (an OLTP database). Group changes into batches, such as one INSERT ... SELECT per load. Each DML statement can rewrite large parts of a table, and the bytes it processes are billed."
        },
        {
          "h": "Sandbox warning",
          "p": "**DML is blocked in the free Sandbox.** You can practise with `CREATE OR REPLACE TABLE ... AS SELECT`, or just read along. DML works once billing is enabled, and the free tier still applies."
        }
      ],
      "example": {
        "sql": "-- Sandbox-friendly version of 'set negative stock to 0':\nCREATE OR REPLACE TABLE sql_sprint.stock_clean AS\nSELECT sku, store_id,\n       GREATEST(qty_on_hand, 0) AS qty_on_hand,\n       snapshot_date\nFROM sql_sprint.stock;\n\n-- With billing enabled you could write:\n-- UPDATE sql_sprint.stock SET qty_on_hand = 0 WHERE qty_on_hand < 0;",
        "explain": "Both versions fix negative stock counts. The UPDATE changes the rows in place, which needs billing. The CTAS version rebuilds the table with GREATEST(qty_on_hand, 0), which turns any negative into 0. This 'rebuild instead of update' pattern is common in BigQuery pipelines anyway.",
        "result": {
          "cols": [
            "sku",
            "store_id",
            "qty_on_hand",
            "snapshot_date"
          ],
          "rows": [
            [
              "SKU-001",
              10,
              22,
              "2024-03-01"
            ],
            [
              "SKU-002",
              10,
              0,
              "2024-03-01"
            ]
          ]
        }
      },
      "bigquery": "UPDATE and DELETE require a WHERE clause (`WHERE TRUE` to affect all rows). `TRUNCATE TABLE` empties a table. DML is billed by the bytes it processes. BigQuery may run many DML statements on the same table one after another rather than at the same time, so batch your changes. A row being written by the streaming buffer cannot be changed by UPDATE/DELETE/MERGE straight away. DML is not available in the Sandbox.",
      "mistakes": [
        "Writing `UPDATE t SET price = 0;` with no WHERE. BigQuery rejects it. Add the right filter, or `WHERE TRUE` if you really mean every row.",
        "Running one INSERT per row in a loop from Python. It is slow and wasteful. Load a file or use one INSERT ... SELECT for the whole batch.",
        "Using `INSERT INTO t VALUES (...)` without listing columns. If the table's columns change, the insert breaks or fills the wrong columns."
      ],
      "remember": [
        "INSERT adds, UPDATE changes, DELETE removes.",
        "UPDATE and DELETE need WHERE in BigQuery (WHERE TRUE = all rows).",
        "TRUNCATE TABLE empties a table.",
        "Batch your DML. BigQuery is for analytics, not tiny transactions.",
        "Sandbox blocks DML: practise with CREATE OR REPLACE TABLE AS SELECT."
      ],
      "quiz": [
        {
          "type": "tf",
          "q": "In BigQuery, `UPDATE sql_sprint.stock SET qty_on_hand = 0;` (no WHERE) runs and updates every row.",
          "answer": false,
          "why": "BigQuery requires a WHERE clause on UPDATE. To update every row on purpose, write WHERE TRUE."
        },
        {
          "type": "fill",
          "q": "Update every row on purpose.",
          "code": "UPDATE sql_sprint.stock\nSET qty_on_hand = 0\nWHERE ___;",
          "answer": "TRUE",
          "why": "WHERE TRUE matches all rows and meets BigQuery's rule that UPDATE must have a WHERE clause."
        },
        {
          "type": "mcq",
          "q": "Which statement empties a table but keeps its schema?",
          "options": [
            "DROP TABLE t",
            "DELETE t",
            "TRUNCATE TABLE t",
            "CREATE TABLE IF NOT EXISTS t"
          ],
          "answer": 2,
          "why": "TRUNCATE TABLE removes all rows and keeps the table. DROP removes the table itself. DELETE needs a WHERE clause."
        },
        {
          "type": "bug",
          "q": "Why does this fail in the free Sandbox?",
          "code": "INSERT INTO sql_sprint.stock (sku, store_id, qty_on_hand, snapshot_date)\nVALUES ('SKU-009', 3, 12, '2024-03-02');",
          "options": [
            "The date must be DATE '2024-03-02'",
            "Column names cannot be listed",
            "DML (INSERT/UPDATE/DELETE/MERGE) is not supported in the Sandbox",
            "VALUES needs a SELECT"
          ],
          "answer": 2,
          "why": "The SQL is valid. The string '2024-03-02' is cast to DATE automatically. The Sandbox simply blocks DML. Use CTAS, or enable billing."
        },
        {
          "type": "mcq",
          "q": "What is the best way to add 2 million new order rows from a staging table?",
          "options": [
            "2 million single-row INSERTs",
            "UPDATE target SET ... WHERE TRUE",
            "DROP and retype the data",
            "One INSERT INTO target SELECT ... FROM staging"
          ],
          "answer": 3,
          "why": "BigQuery handles one big set-based statement well. Many tiny inserts are slow and waste work."
        },
        {
          "type": "predict",
          "q": "Table `stock` has 3 rows (qty 5, 0, -2). After this runs (billing enabled), how many rows have qty_on_hand = 0?",
          "code": "UPDATE sql_sprint.stock\nSET qty_on_hand = 0\nWHERE qty_on_hand < 0;",
          "table": {
            "name": "stock",
            "cols": [
              "sku",
              "qty_on_hand"
            ],
            "rows": [
              [
                "A",
                5
              ],
              [
                "B",
                0
              ],
              [
                "C",
                -2
              ]
            ]
          },
          "options": [
            "0",
            "1",
            "2",
            "3"
          ],
          "answer": 2,
          "why": "Only row C matches qty < 0 and becomes 0. Row B was already 0. So B and C now have 0, which makes 2 rows."
        },
        {
          "type": "order",
          "q": "Order these from 'removes least' to 'removes most'.",
          "items": [
            "DELETE ... WHERE sku = 'A'",
            "TRUNCATE TABLE stock",
            "DROP TABLE stock"
          ],
          "why": "DELETE with a filter removes some rows. TRUNCATE removes all rows but keeps the table. DROP removes the table and its schema."
        }
      ],
      "cards": [
        {
          "f": "What does BigQuery require in UPDATE and DELETE?",
          "b": "A WHERE clause."
        },
        {
          "f": "How to UPDATE all rows on purpose?",
          "b": "WHERE TRUE"
        },
        {
          "f": "Empty a table but keep it?",
          "b": "TRUNCATE TABLE t"
        },
        {
          "f": "Is DML allowed in the Sandbox?",
          "b": "No. Use CTAS or enable billing."
        },
        {
          "f": "Update using values from another table?",
          "b": "UPDATE t SET ... FROM other o WHERE t.key = o.key"
        },
        {
          "f": "Why batch DML in BigQuery?",
          "b": "It's built for analytics. Each statement can rewrite a lot of data."
        }
      ],
      "mission": {
        "title": "Mission: 'Update' without DML",
        "steps": [
          "DML is blocked in the free sandbox. Practise with CREATE OR REPLACE TABLE ... AS SELECT, or read along. DML works once billing is enabled (free tier still applies).",
          "Run the starter query: it builds a product price table.",
          "Pretend the business asks to 'raise Jeans retail_price by 10%'. Write a CREATE OR REPLACE TABLE ... AS SELECT that uses CASE WHEN category = 'Jeans' THEN retail_price * 1.1 ELSE retail_price END.",
          "Next to it, write (but don't run) the UPDATE you would use with billing enabled."
        ],
        "sql": "CREATE OR REPLACE TABLE sql_sprint.prices AS\nSELECT id AS product_id, category, brand, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`;",
        "hint": "The UPDATE would be: UPDATE sql_sprint.prices SET retail_price = retail_price * 1.1 WHERE category = 'Jeans'; In the CTAS version, keep every column and change only retail_price."
      }
    },
    {
      "id": "m11l03",
      "title": "MERGE: The Upsert Superpower",
      "minutes": 12,
      "hook": "Every night a new stock file arrives. Some SKUs are new, some changed, some disappeared. MERGE handles all three cases in one statement. It is the most important statement in data engineering, and interviewers ask about it a lot.",
      "sections": [
        {
          "h": "The analogy: updating your stock register",
          "p": "You have a **stock register** (the target table) and today's **delivery note** (the source). For each line on the note:\n- SKU already in the register? **Update** the quantity.\n- New SKU? **Insert** it.\n- (Optional) SKU in the register but not on the full stock list? **Delete** it or mark it.\nDoing 'update or insert' in one go is called an **upsert**."
        },
        {
          "h": "MERGE syntax",
          "p": "`MERGE target USING source ON match_condition`, then one or more `WHEN` clauses.",
          "code": "MERGE sql_sprint.stock T\nUSING sql_sprint.stock_feed S\nON T.sku = S.sku AND T.store_id = S.store_id\nWHEN MATCHED THEN\n  UPDATE SET qty_on_hand = S.qty, snapshot_date = S.feed_date\nWHEN NOT MATCHED THEN\n  INSERT (sku, store_id, qty_on_hand, snapshot_date)\n  VALUES (S.sku, S.store_id, S.qty, S.feed_date);"
        },
        {
          "h": "All the WHEN options",
          "p": "- `WHEN MATCHED [AND condition] THEN UPDATE SET ...` or `THEN DELETE`\n- `WHEN NOT MATCHED [BY TARGET] [AND condition] THEN INSERT ...`: the row is in the source but not in the target.\n- `WHEN NOT MATCHED BY SOURCE [AND condition] THEN UPDATE ...` or `DELETE`: the row is in the target but missing from the source. Use this only when the source is a **full** snapshot.\nAdding `AND T.qty_on_hand != S.qty` to MATCHED skips rows that did not change, so less is rewritten."
        },
        {
          "h": "Incremental loads and SCD Type 1",
          "p": "**Incremental load** = process only new or changed rows (for example, yesterday's feed), not the whole history every night.\n**SCD Type 1** (Slowly Changing Dimension) = when something changes, **overwrite** the old value. You keep no history. That is exactly MERGE with WHEN MATCHED THEN UPDATE.\n(SCD Type 2 keeps history with valid_from/valid_to rows. It is more advanced and also often built with MERGE.)"
        },
        {
          "h": "The one-match rule",
          "p": "Each target row may match **at most one** source row. If the feed has the same SKU twice and that SKU matches a target row that gets updated or deleted, MERGE fails with an error. So **de-duplicate the source first**, for example with ROW_NUMBER() or QUALIFY in a subquery used as the source.",
          "code": "MERGE sql_sprint.stock T\nUSING (\n  SELECT * FROM sql_sprint.stock_feed\n  WHERE feed_date IS NOT NULL\n  QUALIFY ROW_NUMBER() OVER (PARTITION BY sku, store_id ORDER BY feed_ts DESC) = 1\n) S\nON T.sku = S.sku AND T.store_id = S.store_id\nWHEN MATCHED THEN UPDATE SET qty_on_hand = S.qty\nWHEN NOT MATCHED THEN INSERT (sku, store_id, qty_on_hand) VALUES (S.sku, S.store_id, S.qty);"
        }
      ],
      "example": {
        "sql": "MERGE sql_sprint.stock T\nUSING sql_sprint.stock_feed S\nON T.sku = S.sku AND T.store_id = S.store_id\nWHEN MATCHED AND T.qty_on_hand != S.qty THEN\n  UPDATE SET qty_on_hand = S.qty\nWHEN NOT MATCHED THEN\n  INSERT (sku, store_id, qty_on_hand) VALUES (S.sku, S.store_id, S.qty)\nWHEN NOT MATCHED BY SOURCE THEN\n  DELETE;",
        "explain": "Target before: A=5, B=8, C=2. Feed: A=5, B=3, D=7.\n- A matches, but qty is the same, so nothing happens.\n- B matches and qty changed, so it is UPDATED to 3.\n- D is not in the target, so it is INSERTED.\n- C is in the target but not in the feed, so it is DELETED (fine only because the feed is a full snapshot).\nThe result below is the target after the MERGE.",
        "result": {
          "cols": [
            "sku",
            "store_id",
            "qty_on_hand"
          ],
          "rows": [
            [
              "A",
              1,
              5
            ],
            [
              "B",
              1,
              3
            ],
            [
              "D",
              1,
              7
            ]
          ]
        }
      },
      "bigquery": "BigQuery MERGE supports WHEN MATCHED, WHEN NOT MATCHED [BY TARGET] and WHEN NOT MATCHED BY SOURCE, each with an optional AND condition. `INSERT ROW` inserts all source columns when the source and target schemas match. MERGE errors if a target row matches more than one source row. MERGE is DML: it is billed by bytes processed and is blocked in the Sandbox. Filtering the target on its partition column in the ON clause can limit how much of a partitioned target is scanned.",
      "mistakes": [
        "Duplicate keys in the source, which give the error 'must match at most one source row for each target row'. De-duplicate the source with ROW_NUMBER()/QUALIFY first.",
        "Using WHEN NOT MATCHED BY SOURCE THEN DELETE with an incremental (partial) feed. It deletes every row that was not in today's small file. Use it only with full snapshots.",
        "Updating every matched row even when nothing changed. Add `AND T.col != S.col` (and handle NULLs) to rewrite less data."
      ],
      "remember": [
        "MERGE = update + insert (+ delete) in one statement: an upsert.",
        "MATCHED -> update/delete. NOT MATCHED -> insert. NOT MATCHED BY SOURCE -> delete/flag.",
        "Each target row may match at most one source row: de-dup the source.",
        "SCD Type 1 = overwrite changes, keep no history.",
        "Incremental load = process only new/changed rows."
      ],
      "quiz": [
        {
          "type": "mcq",
          "q": "What is an 'upsert'?",
          "options": [
            "Update the row if it exists, otherwise insert it",
            "Insert only if the table is empty",
            "Delete then reload the full table",
            "Insert and sort the table"
          ],
          "answer": 0,
          "why": "Upsert = UPdate + inSERT. MERGE does it in one statement."
        },
        {
          "type": "fill",
          "q": "Insert source rows that do not exist in the target.",
          "code": "MERGE stock T USING feed S ON T.sku = S.sku\nWHEN MATCHED THEN UPDATE SET qty_on_hand = S.qty\nWHEN NOT ___ THEN INSERT (sku, qty_on_hand) VALUES (S.sku, S.qty);",
          "answer": "MATCHED",
          "why": "WHEN NOT MATCHED (by target) catches source rows with no matching target row, and inserts them."
        },
        {
          "type": "predict",
          "q": "Target: A=5, B=8. Source: B=3, C=1. After this MERGE, what is in the target?",
          "code": "MERGE stock T USING feed S ON T.sku = S.sku\nWHEN MATCHED THEN UPDATE SET qty = S.qty\nWHEN NOT MATCHED THEN INSERT (sku, qty) VALUES (S.sku, S.qty);",
          "options": [
            "B=3, C=1",
            "A=5, B=8, C=1",
            "A=5, B=3, C=1",
            "A=5, B=3"
          ],
          "answer": 2,
          "why": "B matched and is updated to 3. C is new and is inserted. A is not in the source, but there is no NOT MATCHED BY SOURCE clause, so A stays."
        },
        {
          "type": "bug",
          "q": "This MERGE fails with 'must match at most one source row for each target row'. Why?",
          "code": "MERGE stock T\nUSING feed S          -- feed has SKU 'A' twice\nON T.sku = S.sku\nWHEN MATCHED THEN UPDATE SET qty = S.qty;",
          "options": [
            "MERGE needs a NOT MATCHED clause",
            "The source has duplicate keys, so one target row matches two source rows",
            "ON must use USING()",
            "UPDATE SET cannot reference S"
          ],
          "answer": 1,
          "why": "BigQuery cannot choose which duplicate to apply. De-duplicate the source first, for example keep the latest row per SKU with ROW_NUMBER()."
        },
        {
          "type": "tf",
          "q": "SCD Type 1 keeps the full history of every change.",
          "answer": false,
          "why": "SCD Type 1 overwrites the old value, so there is no history. SCD Type 2 keeps history with extra rows and validity dates."
        },
        {
          "type": "mcq",
          "q": "Your feed contains ONLY yesterday's changed SKUs. Which clause is dangerous to add?",
          "options": [
            "WHEN MATCHED THEN UPDATE",
            "WHEN NOT MATCHED THEN INSERT",
            "WHEN MATCHED AND T.qty != S.qty THEN UPDATE",
            "WHEN NOT MATCHED BY SOURCE THEN DELETE"
          ],
          "answer": 3,
          "why": "With a partial feed, almost every target row is 'not matched by source', so they would all be deleted. Use that clause only with full snapshots."
        },
        {
          "type": "order",
          "q": "Order the parts of a MERGE statement.",
          "items": [
            "MERGE target T",
            "USING source S",
            "ON T.key = S.key",
            "WHEN MATCHED THEN UPDATE SET ...",
            "WHEN NOT MATCHED THEN INSERT ..."
          ],
          "why": "Target, source, join condition, then the WHEN clauses."
        }
      ],
      "cards": [
        {
          "f": "What is MERGE used for?",
          "b": "Upserts: update existing rows, insert new ones (and optionally delete) in one statement."
        },
        {
          "f": "WHEN NOT MATCHED BY SOURCE means?",
          "b": "The row is in the target but missing from the source."
        },
        {
          "f": "MERGE error with duplicate source keys?",
          "b": "Each target row must match at most one source row. De-dup the source."
        },
        {
          "f": "SCD Type 1?",
          "b": "Overwrite changed values, keep no history."
        },
        {
          "f": "Incremental load?",
          "b": "Process only new or changed rows instead of the full history."
        },
        {
          "f": "How to skip rewriting unchanged rows?",
          "b": "WHEN MATCHED AND T.col != S.col THEN UPDATE ..."
        }
      ],
      "mission": {
        "title": "Mission: Simulate a MERGE in the Sandbox",
        "steps": [
          "DML is blocked in the free sandbox. Practise with CREATE OR REPLACE TABLE ... AS SELECT, or read along. DML works once billing is enabled (free tier still applies).",
          "Run the starter query. It builds 'today's' stock table and a 'feed' table, then makes the upserted result with a FULL OUTER JOIN.",
          "Check that new rows appear, changed rows show the feed value, and untouched rows keep the old value.",
          "Write the real MERGE you would run with billing enabled."
        ],
        "sql": "CREATE OR REPLACE TABLE sql_sprint.stock_upserted AS\nWITH stock AS (\n  SELECT 'A' AS sku, 5 AS qty UNION ALL\n  SELECT 'B', 8 UNION ALL\n  SELECT 'C', 2\n), feed AS (\n  SELECT 'B' AS sku, 3 AS qty UNION ALL\n  SELECT 'D', 7\n)\nSELECT COALESCE(f.sku, s.sku) AS sku,\n       COALESCE(f.qty, s.qty) AS qty\nFROM stock s\nFULL OUTER JOIN feed f ON s.sku = f.sku;",
        "hint": "COALESCE(feed, stock) means 'the feed wins if present', which is SCD Type 1. Expected: A=5, B=3, C=2, D=7. The MERGE: MERGE stock T USING feed S ON T.sku = S.sku WHEN MATCHED THEN UPDATE SET qty = S.qty WHEN NOT MATCHED THEN INSERT (sku, qty) VALUES (S.sku, S.qty);"
      }
    },
    {
      "id": "m11l04",
      "title": "Scripting: Variables, IF and Loops",
      "minutes": 11,
      "hook": "Sometimes one SELECT is not enough. You need to compute a date, check whether data arrived, then decide what to run. BigQuery scripting lets you write small programs in SQL, without Python.",
      "sections": [
        {
          "h": "Multi-statement queries",
          "p": "A **script** (multi-statement query) is several statements separated by `;` and run together. Each statement runs in order. The console shows each step's result."
        },
        {
          "h": "DECLARE and SET: variables",
          "p": "A **variable** is a labelled box that holds one value. `DECLARE` creates it. It must come at the **start** of the script or of a BEGIN block. `SET` changes it. You can fill a variable from a query.",
          "code": "DECLARE run_date DATE DEFAULT DATE_SUB(CURRENT_DATE(), INTERVAL 1 DAY);\nDECLARE n_orders INT64;\n\nSET n_orders = (\n  SELECT COUNT(*)\n  FROM `bigquery-public-data.thelook_ecommerce.orders`\n  WHERE DATE(created_at) = run_date\n);\n\nSELECT run_date, n_orders;"
        },
        {
          "h": "IF and BEGIN ... END",
          "p": "`IF ... THEN ... ELSEIF ... ELSE ... END IF;` chooses what to run. `BEGIN ... END;` groups statements into a block. Add `EXCEPTION WHEN ERROR THEN` to catch errors. Inside it, `@@error.message` holds the error text.",
          "code": "IF n_orders = 0 THEN\n  SELECT 'No orders yet - skip the load' AS msg;\nELSE\n  SELECT 'Loading', n_orders;\nEND IF;\n\nBEGIN\n  SELECT 1 / 0;\nEXCEPTION WHEN ERROR THEN\n  SELECT @@error.message AS problem;\nEND;"
        },
        {
          "h": "Loops: LOOP, WHILE, FOR",
          "p": "- `LOOP ... END LOOP;` repeats until `BREAK` (or `LEAVE`).\n- `WHILE condition DO ... END WHILE;` repeats while the condition is true.\n- `FOR x IN (SELECT ...) DO ... END FOR;` runs once per row.\nUse loops rarely. A set-based SELECT is almost always faster than looping row by row.",
          "code": "DECLARE i INT64 DEFAULT 0;\nWHILE i < 3 DO\n  SET i = i + 1;\nEND WHILE;\nSELECT i;  -- 3"
        },
        {
          "h": "EXECUTE IMMEDIATE: dynamic SQL",
          "p": "`EXECUTE IMMEDIATE` runs SQL built as a **string**. It is useful when a table name changes, for example a daily shard. Pass values with `USING`, and read a result with `INTO`. Table names cannot be parameters, so build them with `FORMAT()`. Only do this with trusted values.",
          "code": "DECLARE n INT64;\nEXECUTE IMMEDIATE\n  'SELECT COUNT(*) FROM `bigquery-public-data.thelook_ecommerce.orders` WHERE status = @s'\n  INTO n\n  USING 'Returned' AS s;\nSELECT n;"
        }
      ],
      "example": {
        "sql": "DECLARE min_date DATE DEFAULT DATE '2024-01-01';\nDECLARE returned INT64;\nDECLARE total INT64;\n\nSET (returned, total) = (\n  SELECT AS STRUCT COUNTIF(status = 'Returned'), COUNT(*)\n  FROM `bigquery-public-data.thelook_ecommerce.orders`\n  WHERE DATE(created_at) >= min_date\n);\n\nIF SAFE_DIVIDE(returned, total) > 0.1 THEN\n  SELECT 'ALERT: return rate above 10%' AS status, returned, total;\nELSE\n  SELECT 'OK' AS status, returned, total;\nEND IF;",
        "explain": "Three variables are declared at the top. SET (a, b) = (SELECT AS STRUCT ...) fills two variables from one query. IF checks the return rate. SAFE_DIVIDE returns NULL instead of an error if total is 0. Only one branch's SELECT runs, and it shows a status message.",
        "result": {
          "cols": [
            "status",
            "returned",
            "total"
          ],
          "rows": [
            [
              "OK",
              9450,
              98120
            ]
          ]
        }
      },
      "bigquery": "BigQuery's procedural language includes DECLARE, SET, IF, LOOP, WHILE, FOR...IN, REPEAT, BREAK/LEAVE, CONTINUE/ITERATE, BEGIN...END with EXCEPTION, EXECUTE IMMEDIATE, and system variables such as @@row_count and @@error.message. DECLARE statements must come at the start of a script or block. In the console, a script shows the results of each statement. You are billed for the bytes processed by each statement.",
      "mistakes": [
        "Putting DECLARE in the middle of a script after other statements. DECLAREs must be at the top of the script or BEGIN block.",
        "Looping over rows to do work a single GROUP BY could do. Loops run one statement per iteration, which is slow. Think in sets first.",
        "Passing a table name as a query parameter in EXECUTE IMMEDIATE (`FROM @tbl`). Parameters are for values only. Build the table name with FORMAT() from trusted input."
      ],
      "remember": [
        "DECLARE (at the top) creates a variable. SET changes it.",
        "IF ... THEN ... ELSEIF ... ELSE ... END IF;",
        "LOOP/BREAK, WHILE ... DO ... END WHILE, FOR x IN (query) DO ... END FOR.",
        "BEGIN ... EXCEPTION WHEN ERROR THEN ... END catches errors.",
        "EXECUTE IMMEDIATE runs SQL from a string. Use USING for values."
      ],
      "quiz": [
        {
          "type": "fill",
          "q": "Create a variable for the run date.",
          "code": "___ run_date DATE DEFAULT CURRENT_DATE();",
          "answer": "DECLARE",
          "why": "DECLARE creates a variable (with an optional type and DEFAULT). SET changes it later."
        },
        {
          "type": "tf",
          "q": "In BigQuery scripting, you can DECLARE a variable anywhere, even after other statements.",
          "answer": false,
          "why": "DECLARE must appear at the start of the script or BEGIN block, before other statements."
        },
        {
          "type": "mcq",
          "q": "Which statement runs a SQL string built at run time?",
          "options": [
            "CALL",
            "RUN SQL",
            "EXECUTE IMMEDIATE",
            "EVAL"
          ],
          "answer": 2,
          "why": "EXECUTE IMMEDIATE runs dynamic SQL. CALL runs a stored procedure. RUN SQL and EVAL do not exist in GoogleSQL."
        },
        {
          "type": "predict",
          "q": "What does this script return?",
          "code": "DECLARE i INT64 DEFAULT 0;\nDECLARE total INT64 DEFAULT 0;\nWHILE i < 4 DO\n  SET i = i + 1;\n  SET total = total + i;\nEND WHILE;\nSELECT total;",
          "options": [
            "4",
            "6",
            "10",
            "0"
          ],
          "answer": 2,
          "why": "i goes 1, 2, 3, 4 and total adds them: 1+2+3+4 = 10. The loop stops when i = 4, because the check 4 < 4 is false."
        },
        {
          "type": "bug",
          "q": "Why does this script fail?",
          "code": "SELECT 'start';\nDECLARE n INT64 DEFAULT 5;\nSELECT n;",
          "options": [
            "INT64 is not a valid type",
            "SELECT cannot return a variable",
            "DEFAULT is not allowed",
            "DECLARE must come before other statements in the script"
          ],
          "answer": 3,
          "why": "DECLARE statements must be at the beginning of the script or block. Move it above the first SELECT."
        },
        {
          "type": "order",
          "q": "Order this mini script.",
          "items": [
            "DECLARE n INT64;",
            "SET n = (SELECT COUNT(*) FROM t);",
            "IF n = 0 THEN",
            "SELECT 'empty';",
            "END IF;"
          ],
          "why": "Declare first, fill the variable, then branch on it and close the IF."
        },
        {
          "type": "mcq",
          "q": "Which system variable holds the error text inside an EXCEPTION handler?",
          "options": [
            "@@error.message",
            "@@row_count",
            "@@last_error",
            "ERROR()"
          ],
          "answer": 0,
          "why": "@@error.message contains the error text. @@row_count is the number of rows changed by the last DML statement."
        }
      ],
      "cards": [
        {
          "f": "Create a variable?",
          "b": "DECLARE name TYPE [DEFAULT value];"
        },
        {
          "f": "Where must DECLARE go?",
          "b": "At the start of the script or BEGIN block."
        },
        {
          "f": "Fill 2 variables from one query?",
          "b": "SET (a, b) = (SELECT AS STRUCT x, y FROM ...);"
        },
        {
          "f": "Loop while a condition holds?",
          "b": "WHILE cond DO ... END WHILE;"
        },
        {
          "f": "Catch errors in a script?",
          "b": "BEGIN ... EXCEPTION WHEN ERROR THEN ... END;"
        },
        {
          "f": "Run SQL from a string?",
          "b": "EXECUTE IMMEDIATE 'sql' [INTO var] [USING value AS param];"
        }
      ],
      "mission": {
        "title": "Mission: A 'did the data arrive?' check",
        "steps": [
          "Paste the whole script into one query tab and run it.",
          "Read each step's result in the results panel (scripts show one result per statement).",
          "Change the threshold to 1000000 and run again to see the other branch.",
          "Bonus: wrap a `SELECT 1/0;` in BEGIN ... EXCEPTION WHEN ERROR THEN SELECT @@error.message; END;"
        ],
        "sql": "DECLARE check_date DATE DEFAULT DATE_SUB(CURRENT_DATE(), INTERVAL 1 DAY);\nDECLARE threshold INT64 DEFAULT 10;\nDECLARE n INT64;\n\nSET n = (\n  SELECT COUNT(*)\n  FROM `bigquery-public-data.thelook_ecommerce.orders`\n  WHERE DATE(created_at) = check_date\n);\n\nIF n >= threshold THEN\n  SELECT check_date, n, 'Data looks complete - safe to load' AS verdict;\nELSE\n  SELECT check_date, n, 'Too few rows - stop the pipeline' AS verdict;\nEND IF;",
        "hint": "Scripts with only SELECTs work in the Sandbox. You only need billing for DML inside scripts. Each statement is billed separately, so keep the column list small."
      }
    },
    {
      "id": "m11l05",
      "title": "Reusable Logic: UDFs, Procedures, Table Functions",
      "minutes": 11,
      "hook": "Copy-pasting the same 'gross margin %' formula into 20 queries means 20 places to fix when it changes. Functions and procedures put the logic in one place, so you write it once and use it everywhere.",
      "sections": [
        {
          "h": "Temporary SQL UDF",
          "p": "A **UDF** (User-Defined Function) is your own function, like a custom Excel formula. A **TEMP** function lives only for the query or script it is defined in.",
          "code": "CREATE TEMP FUNCTION margin_pct(price FLOAT64, cost FLOAT64)\nRETURNS FLOAT64\nAS (ROUND(SAFE_DIVIDE(price - cost, price) * 100, 1));\n\nSELECT name, margin_pct(retail_price, cost) AS margin\nFROM `bigquery-public-data.thelook_ecommerce.products`\nLIMIT 5;"
        },
        {
          "h": "Persistent UDF",
          "p": "Save the function in a dataset so the whole team can call it with `dataset.function_name(...)`. You can also write UDFs in **JavaScript** (`LANGUAGE js`) for logic SQL cannot express, but SQL UDFs are usually faster.",
          "code": "CREATE OR REPLACE FUNCTION sql_sprint.margin_pct(price FLOAT64, cost FLOAT64)\nRETURNS FLOAT64\nAS (ROUND(SAFE_DIVIDE(price - cost, price) * 100, 1));\n\nSELECT sql_sprint.margin_pct(50, 30);  -- 40.0"
        },
        {
          "h": "Stored procedures and CALL",
          "p": "A **procedure** is a saved **script**: several statements, with IN/OUT parameters. You run it with `CALL`. Use procedures for whole pipeline steps, such as 'load yesterday into the mart'.",
          "code": "DECLARE result INT64;  -- DECLARE must be the first statement in a script\n\nCREATE OR REPLACE PROCEDURE sql_sprint.count_status(IN s STRING, OUT n INT64)\nBEGIN\n  SET n = (\n    SELECT COUNT(*)\n    FROM `bigquery-public-data.thelook_ecommerce.orders`\n    WHERE status = s\n  );\nEND;\n\nCALL sql_sprint.count_status('Returned', result);\nSELECT result;"
        },
        {
          "h": "Table functions",
          "p": "A **table function** (TVF) is like a view **with parameters**: it returns a table, and you use it in FROM.",
          "code": "CREATE OR REPLACE TABLE FUNCTION sql_sprint.orders_by_status(s STRING)\nAS\nSELECT order_id, user_id, created_at\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE status = s;\n\nSELECT COUNT(*) FROM sql_sprint.orders_by_status('Cancelled');"
        },
        {
          "h": "Which one when?",
          "p": "- **UDF**: returns **one value** per row (a formula). Used in SELECT or WHERE.\n- **Table function**: returns **a table**. Used in FROM.\n- **Procedure**: **does things** (runs many statements, DML, IF/loops). Run with CALL.\n- **View**: a table-like query with no parameters."
        }
      ],
      "example": {
        "sql": "CREATE TEMP FUNCTION margin_pct(price FLOAT64, cost FLOAT64)\nRETURNS FLOAT64\nAS (ROUND(SAFE_DIVIDE(price - cost, price) * 100, 1));\n\nSELECT category,\n       ROUND(AVG(margin_pct(retail_price, cost)), 1) AS avg_margin_pct\nFROM `bigquery-public-data.thelook_ecommerce.products`\nGROUP BY category\nORDER BY avg_margin_pct DESC\nLIMIT 3;",
        "explain": "The temp function holds the margin formula once. SAFE_DIVIDE avoids a divide-by-zero error if the price is 0. The main query calls it for every product, then averages it per category. If finance changes the formula, you edit one line.",
        "result": {
          "cols": [
            "category",
            "avg_margin_pct"
          ],
          "rows": [
            [
              "Blazers & Jackets",
              61.2
            ],
            [
              "Suits & Sport Coats",
              60.4
            ],
            [
              "Jumpsuits & Rompers",
              60.1
            ]
          ]
        }
      },
      "bigquery": "GoogleSQL supports SQL and JavaScript UDFs (temporary or persistent), stored procedures (CREATE PROCEDURE / CALL, with IN, OUT and INOUT parameters), and table functions (CREATE TABLE FUNCTION). A TEMP function must be defined in the same query or script where it is used. Persistent routines live in a dataset and appear under 'Routines' in Explorer. Procedures that run DML need billing enabled.",
      "mistakes": [
        "Defining a TEMP FUNCTION in one query tab and calling it from another. Temp functions exist only in the query or script that defines them. Make it persistent to share it.",
        "Using a JavaScript UDF for simple maths. SQL UDFs are usually faster. Use JS only when SQL cannot do the job.",
        "Calling a procedure inside SELECT like a function. Procedures run with CALL. Use a UDF or table function if you need it inside a query."
      ],
      "remember": [
        "UDF = custom formula, one value per row.",
        "TEMP function = this query only. CREATE FUNCTION dataset.f = shared.",
        "Procedure = saved script, run with CALL, can have OUT params.",
        "Table function = view with parameters, used in FROM.",
        "Write logic once, reuse everywhere."
      ],
      "quiz": [
        {
          "type": "mcq",
          "q": "You need a reusable formula that returns one value per row, used in SELECT. Which object?",
          "options": [
            "Stored procedure",
            "UDF",
            "Table function",
            "Materialized view"
          ],
          "answer": 1,
          "why": "A UDF returns one value per call, like a custom Excel formula. Table functions return tables. Procedures are run with CALL."
        },
        {
          "type": "fill",
          "q": "Run a stored procedure.",
          "code": "DECLARE n INT64;\n___ sql_sprint.count_status('Returned', n);\nSELECT n;",
          "answer": "CALL",
          "why": "Stored procedures are executed with CALL procedure_name(args)."
        },
        {
          "type": "tf",
          "q": "A table function is used in the FROM clause and can take parameters.",
          "answer": true,
          "why": "Table functions return a table, so they go in FROM, for example FROM dataset.orders_by_status('Cancelled')."
        },
        {
          "type": "bug",
          "q": "Query 1 (tab A) creates `CREATE TEMP FUNCTION f(x INT64) AS (x * 2);`. Query 2 (tab B) runs `SELECT f(3);` and fails. Why?",
          "code": "-- Tab B\nSELECT f(3);",
          "options": [
            "f needs RETURNS INT64",
            "x * 2 is invalid",
            "TEMP functions exist only in the query/script that defines them",
            "Functions must be called with CALL"
          ],
          "answer": 2,
          "why": "A temp function lives only inside its own query or script. Define it again in tab B, or create a persistent function in a dataset."
        },
        {
          "type": "predict",
          "q": "What does this return?",
          "code": "CREATE TEMP FUNCTION weeks_of_supply(stock INT64, weekly_sales INT64)\nRETURNS FLOAT64\nAS (SAFE_DIVIDE(stock, weekly_sales));\n\nSELECT weeks_of_supply(120, 40) AS a, weeks_of_supply(50, 0) AS b;",
          "options": [
            "a = 3.0, b = 0",
            "Error: division by zero",
            "a = 3, b = Infinity",
            "a = 3.0, b = NULL"
          ],
          "answer": 3,
          "why": "120 / 40 = 3.0. SAFE_DIVIDE returns NULL instead of raising an error when you divide by zero."
        },
        {
          "type": "order",
          "q": "Match by output, from 'one value' to 'does actions'.",
          "items": [
            "UDF (returns one value)",
            "Table function (returns a table)",
            "Stored procedure (runs statements)"
          ],
          "why": "UDFs return scalars, table functions return tables, and procedures execute multi-statement logic via CALL."
        },
        {
          "type": "mcq",
          "q": "Which keyword makes a UDF use JavaScript?",
          "options": [
            "LANGUAGE js",
            "USING JAVASCRIPT",
            "RETURNS JS",
            "AS SCRIPT"
          ],
          "answer": 0,
          "why": "JavaScript UDFs are declared with LANGUAGE js and a JS code body. The other phrases are not GoogleSQL syntax."
        }
      ],
      "cards": [
        {
          "f": "UDF?",
          "b": "User-Defined Function: a custom formula returning one value."
        },
        {
          "f": "Scope of a TEMP FUNCTION?",
          "b": "Only the query or script that defines it."
        },
        {
          "f": "Run a procedure?",
          "b": "CALL dataset.proc(args);"
        },
        {
          "f": "Table function used where?",
          "b": "In FROM, like a view with parameters."
        },
        {
          "f": "Procedure parameter modes?",
          "b": "IN, OUT, INOUT."
        },
        {
          "f": "JS UDF keyword?",
          "b": "LANGUAGE js"
        }
      ],
      "mission": {
        "title": "Mission: Build a margin toolkit",
        "steps": [
          "Run the starter query (temp function + query) and check the margins.",
          "Make it persistent: CREATE OR REPLACE FUNCTION sql_sprint.margin_pct(...) and call it from a new tab.",
          "Create the table function sql_sprint.orders_by_status from the lesson and count 'Cancelled' orders with it.",
          "Bonus: create the count_status procedure and CALL it. It only uses SET and SELECT, so it should work without DML."
        ],
        "sql": "CREATE TEMP FUNCTION margin_pct(price FLOAT64, cost FLOAT64)\nRETURNS FLOAT64\nAS (ROUND(SAFE_DIVIDE(price - cost, price) * 100, 1));\n\nSELECT brand, name, retail_price, cost,\n       margin_pct(retail_price, cost) AS margin\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE category = 'Jeans'\nORDER BY margin DESC\nLIMIT 10;",
        "hint": "Persistent routines show up under your dataset in Explorer. If the CALL fails in the Sandbox, read the error message. Procedures that contain DML need billing."
      }
    }
  ]
});

// m12 - Pipelines, GCP & Interview Patterns
window.CURRICULUM.push({
  "id": "m12",
  "order": 12,
  "title": "Pipelines, GCP & Interview Patterns",
  "emoji": "🚀",
  "color": "#FF006E",
  "tagline": "Connect the pieces, build real pipelines, and get ready for the interview.",
  "lessons": [
    {
      "id": "m12l01",
      "title": "The Google Cloud Map for Data Engineers",
      "minutes": 9,
      "hook": "Job ads list GCS, Pub/Sub, Dataflow, Composer, Dataform... It can feel like alphabet soup. This lesson gives you a one-line meaning for each, so you can draw a GCP data architecture in an interview.",
      "sections": [
        {
          "h": "The analogy: a retail supply chain",
          "p": "Think of data like goods moving through a supply chain:\n- **Cloud Storage (GCS)** = the **receiving dock**. Files (CSV, Parquet, JSON) land in **buckets**.\n- **Pub/Sub** = the **conveyor belt** for live messages (events such as 'item scanned at till 4'), delivered in real time.\n- **BigQuery** = the **central warehouse** where everything is stored and analysed with SQL."
        },
        {
          "h": "Processing engines",
          "p": "- **Dataflow** = managed **Apache Beam**. It runs batch and streaming pipelines in code (Java/Python), for example reading Pub/Sub, cleaning, and writing to BigQuery.\n- **Dataproc** = managed **Spark/Hadoop** clusters. Good when a team already has Spark jobs.\n- **BigQuery SQL itself**: for many pipelines, plain SQL transformations inside BigQuery (ELT) are enough."
        },
        {
          "h": "Orchestration and scheduling",
          "p": "- **Cloud Composer** = managed **Apache Airflow**. It runs DAGs (workflows) that say 'do A, then B, then C, retry on failure'.\n- **Dataform** = SQL workflows **inside BigQuery**: dependencies, tests and incremental tables, written in SQLX files.\n- **Cloud Scheduler** = a managed cron (a timer that fires jobs on a schedule).\n- **Cloud Functions / Cloud Run** = small pieces of code that run when something happens, for example 'a file landed in GCS, so start a load'."
        },
        {
          "h": "IAM: who can do what",
          "p": "**IAM** (Identity and Access Management) gives **roles** to people and service accounts. The three BigQuery roles you will meet most:\n- `roles/bigquery.dataViewer`: **read** tables and their data.\n- `roles/bigquery.dataEditor`: read **and** create, update and delete tables and their data.\n- `roles/bigquery.jobUser`: **run jobs** (including queries) in a project.\nTo query a table you usually need **both** data access (for example dataViewer on the dataset) **and** permission to run jobs (jobUser on the project)."
        },
        {
          "h": "A typical architecture",
          "p": "Batch: source system -> files in **GCS** -> load into **BigQuery** (raw) -> SQL transforms (Dataform/dbt) -> marts -> dashboards (for example Looker Studio).\nStreaming: app events -> **Pub/Sub** -> **Dataflow** (or a Pub/Sub BigQuery subscription) -> **BigQuery**.\n**Composer** or **Scheduler** triggers the steps on time."
        }
      ],
      "example": {
        "sql": "-- Check which datasets and tables exist in a public project (metadata only, very cheap)\nSELECT table_name, table_type, creation_time\nFROM `bigquery-public-data.thelook_ecommerce`.INFORMATION_SCHEMA.TABLES\nORDER BY table_name;",
        "explain": "This is not a pipeline itself, but it is the first thing a data engineer does in a new project: see what exists. INFORMATION_SCHEMA.TABLES lists every table and view in the dataset with its type and creation time. You need dataViewer-type access to the dataset and jobUser-type permission in your own project to run the query.",
        "result": {
          "cols": [
            "table_name",
            "table_type",
            "creation_time"
          ],
          "rows": [
            [
              "distribution_centers",
              "BASE TABLE",
              "2022-01-01 00:00:00 UTC"
            ],
            [
              "events",
              "BASE TABLE",
              "2022-01-01 00:00:00 UTC"
            ],
            [
              "inventory_items",
              "BASE TABLE",
              "2022-01-01 00:00:00 UTC"
            ]
          ]
        }
      },
      "bigquery": "BigQuery sits at the centre of most GCP data stacks. Common ways in: load jobs from GCS, external tables over GCS, Pub/Sub BigQuery subscriptions and the Storage Write API for streaming, and Dataflow. BigQuery access is controlled by IAM at the project, dataset, table and even row/column level. Running a query needs bigquery.jobs.create (for example via jobUser) in the project that runs and pays for the job. That can be a different project from where the data lives, which is how you query public datasets.",
      "mistakes": [
        "Giving someone only dataViewer and wondering why they 'can't query'. They also need permission to run jobs, such as jobUser, in a project.",
        "Picking Dataflow or Dataproc for transformations that plain BigQuery SQL can do. Start simple: SQL in BigQuery (ELT), orchestrated by Dataform, dbt or Composer.",
        "Mixing up Composer and Scheduler. Scheduler fires a single job on a timer. Composer (Airflow) manages multi-step workflows with dependencies and retries."
      ],
      "remember": [
        "GCS = files/dock. Pub/Sub = live messages. BigQuery = warehouse.",
        "Dataflow = Beam (batch + stream). Dataproc = Spark/Hadoop.",
        "Composer = Airflow DAGs. Dataform = SQL workflows in BigQuery.",
        "dataViewer = read, dataEditor = read + write, jobUser = run queries.",
        "Querying needs data access AND job permission."
      ],
      "quiz": [
        {
          "type": "mcq",
          "q": "Which service is managed Apache Airflow?",
          "options": [
            "Cloud Composer",
            "Dataflow",
            "Dataproc",
            "Pub/Sub"
          ],
          "answer": 0,
          "why": "Cloud Composer is managed Airflow, used for orchestration. Dataflow runs Apache Beam, Dataproc runs Spark/Hadoop, and Pub/Sub is messaging."
        },
        {
          "type": "mcq",
          "q": "Live till-scan events must reach BigQuery within seconds. Which service is the 'conveyor belt' for the messages?",
          "options": [
            "Cloud Storage",
            "Cloud Scheduler",
            "Pub/Sub",
            "Dataform"
          ],
          "answer": 2,
          "why": "Pub/Sub is the real-time messaging service. GCS stores files, Scheduler is a timer, and Dataform runs SQL workflows."
        },
        {
          "type": "tf",
          "q": "A user with only roles/bigquery.dataViewer on a dataset can always run queries on it.",
          "answer": false,
          "why": "Reading data is not the same as running jobs. Queries are jobs, so the user also needs bigquery.jobs.create in some project, for example via roles/bigquery.jobUser."
        },
        {
          "type": "fill",
          "q": "Grant permission to run query jobs in a project.",
          "code": "roles/bigquery.___",
          "answer": "jobUser",
          "why": "roles/bigquery.jobUser lets a principal run jobs, including queries, in the project."
        },
        {
          "type": "order",
          "q": "Order a typical batch pipeline.",
          "items": [
            "Source system exports a file",
            "File lands in a Cloud Storage bucket",
            "Load into a BigQuery raw table",
            "SQL transforms build staging and marts",
            "Dashboard reads the mart"
          ],
          "why": "Files land in GCS, are loaded into BigQuery, transformed with SQL into marts, and finally consumed by BI."
        },
        {
          "type": "mcq",
          "q": "Your team already has many Apache Spark jobs. Which service runs them with the least rewriting?",
          "options": [
            "Dataproc",
            "Dataform",
            "Cloud Functions",
            "BigQuery ML"
          ],
          "answer": 0,
          "why": "Dataproc is managed Spark/Hadoop, so existing Spark code runs there with few changes. Dataform is SQL-only."
        },
        {
          "type": "mcq",
          "q": "Which role lets someone create, update and delete tables in a dataset?",
          "options": [
            "roles/bigquery.dataViewer",
            "roles/bigquery.jobUser",
            "roles/bigquery.dataEditor",
            "roles/storage.objectViewer"
          ],
          "answer": 2,
          "why": "dataEditor can read and write table data and metadata. dataViewer is read-only, jobUser only runs jobs, and objectViewer is for Cloud Storage."
        }
      ],
      "cards": [
        {
          "f": "Cloud Storage (GCS) in one line?",
          "b": "Object storage for files, kept in buckets: the landing zone."
        },
        {
          "f": "Pub/Sub in one line?",
          "b": "Real-time messaging between systems."
        },
        {
          "f": "Dataflow in one line?",
          "b": "Managed Apache Beam for batch and streaming pipelines."
        },
        {
          "f": "Cloud Composer in one line?",
          "b": "Managed Apache Airflow for orchestrating workflows (DAGs)."
        },
        {
          "f": "Dataform in one line?",
          "b": "SQL workflow tool inside BigQuery (SQLX, ref, assertions, incremental)."
        },
        {
          "f": "roles/bigquery.jobUser?",
          "b": "Lets you run jobs (queries) in a project."
        },
        {
          "f": "dataViewer vs dataEditor?",
          "b": "dataViewer = read. dataEditor = read + create/update/delete."
        }
      ],
      "mission": {
        "title": "Mission: Map the warehouse you're using",
        "steps": [
          "Run the starter query to list every table in thelook.",
          "Then query `bigquery-public-data.thelook_ecommerce`.INFORMATION_SCHEMA.COLUMNS for table_name = 'orders' to see its schema.",
          "On paper, draw how thelook's data might arrive in a real company: which tables come from files (GCS), and which come from live events (Pub/Sub)?",
          "Open IAM in the console and find which role you have on your own project."
        ],
        "sql": "SELECT table_name, table_type, creation_time\nFROM `bigquery-public-data.thelook_ecommerce`.INFORMATION_SCHEMA.TABLES\nORDER BY table_name;",
        "hint": "INFORMATION_SCHEMA queries read metadata, so they are cheap. The 'events' table looks like streamed web clicks, and products/inventory look like batch files."
      }
    },
    {
      "id": "m12l02",
      "title": "Loading Data into BigQuery",
      "minutes": 10,
      "hook": "Before you can analyse data, you have to get it in. Uploads, LOAD DATA, bq load and external tables each fit a different situation. Picking the right file format alone can make loads much faster and safer.",
      "sections": [
        {
          "h": "Console upload: the easy way",
          "p": "In the console: dataset > **Create table** > Source: **Upload** (a small local file) or **Google Cloud Storage**. Choose the format and tick **Auto detect** for the schema. Good for one-off files, like a supplier's stock sheet."
        },
        {
          "h": "LOAD DATA (SQL) and bq load (CLI)",
          "p": "For repeatable pipelines, load from GCS with SQL or the command line. Batch loading uses a shared pool of slots and is **free** (you pay only for storage).",
          "code": "LOAD DATA INTO sql_sprint.stock_raw\nFROM FILES (\n  format = 'CSV',\n  uris = ['gs://my-bucket/stock/2024-03-01/*.csv'],\n  skip_leading_rows = 1\n);\n\n-- Same idea from the command line:\n-- bq load --source_format=CSV --skip_leading_rows=1 --autodetect \\\n--   sql_sprint.stock_raw 'gs://my-bucket/stock/2024-03-01/*.csv'"
        },
        {
          "h": "External tables: query files where they live",
          "p": "An **external table** points at files in GCS **without loading them**. You query it like a table, and BigQuery reads the files each time. Good for exploring data or for data that is used rarely. It is usually slower than native tables, and it does not give you the full benefits of BigQuery's storage.",
          "code": "CREATE OR REPLACE EXTERNAL TABLE sql_sprint.ext_sales\nOPTIONS (\n  format = 'PARQUET',\n  uris = ['gs://my-bucket/sales/*.parquet']\n);\n\nSELECT COUNT(*) FROM sql_sprint.ext_sales;"
        },
        {
          "h": "Schema auto-detect",
          "p": "With **auto-detect**, BigQuery looks at a sample of rows and guesses the column types. It is handy, but it can guess wrong. For example, it may read SKU '00123' as an integer and lose the leading zeros. In production, **declare the schema explicitly** for CSV and JSON."
        },
        {
          "h": "File formats: Parquet/Avro vs CSV",
          "p": "- **Parquet**: columnar, compressed, and it **carries its own schema** (types included). Great for analytics loads.\n- **Avro**: row-based, compressed, also **self-describing** (schema inside the file). Great for loading.\n- **CSV**: simple, but has no types, and breaks easily on commas inside text, quotes, encodings and newlines.\nRule of thumb: **prefer Parquet or Avro**. Accept CSV when the source can't do better."
        }
      ],
      "example": {
        "sql": "LOAD DATA OVERWRITE sql_sprint.products_raw\nFROM FILES (\n  format = 'PARQUET',\n  uris = ['gs://my-bucket/products/dt=2024-03-01/*.parquet']\n);",
        "explain": "LOAD DATA OVERWRITE replaces the table's contents with the files from that day's folder. Because Parquet stores the column names and types, no schema or skip_leading_rows is needed. Re-running it gives the same result, so it is idempotent. (Plain LOAD DATA INTO appends rows instead.) The bucket path is an example: use your own bucket."
      },
      "bigquery": "Supported load formats include CSV, JSON (newline-delimited), Avro, Parquet and ORC. Batch load jobs are free (shared slot pool). You pay for storage, and for queries afterwards. `LOAD DATA INTO` appends and `LOAD DATA OVERWRITE` replaces. External tables (CREATE EXTERNAL TABLE) read GCS data at query time. Wildcards (`*`) in GCS URIs load many files at once. The Sandbox has a 10 GiB storage limit, so load small samples there.",
      "mistakes": [
        "Trusting auto-detect for IDs like SKUs or pin codes with leading zeros. They become INT64 and the zeros vanish. Define those columns as STRING.",
        "Forgetting `skip_leading_rows = 1` on a CSV with a header row. The header gets loaded as data, or the load fails on type errors.",
        "Using LOAD DATA INTO (append) in a daily job that may re-run. Re-runs duplicate data. Use OVERWRITE on a partition/table, or load to staging and MERGE."
      ],
      "remember": [
        "Upload = one-off. LOAD DATA / bq load = repeatable from GCS.",
        "Batch loading is free. You pay for storage and queries.",
        "External table = query files in GCS without loading.",
        "Prefer Parquet/Avro (typed, self-describing) over CSV.",
        "Auto-detect guesses: declare schemas for important columns."
      ],
      "quiz": [
        {
          "type": "mcq",
          "q": "Which format carries its own schema AND stores data by column?",
          "options": [
            "CSV",
            "Parquet",
            "Newline-delimited JSON",
            "TXT"
          ],
          "answer": 1,
          "why": "Parquet is columnar and self-describing. Avro is self-describing but row-based. CSV and JSON have no embedded schema."
        },
        {
          "type": "tf",
          "q": "Batch load jobs into BigQuery (shared slot pool) are free; you pay for the storage afterwards.",
          "answer": true,
          "why": "Standard batch loading uses a shared slot pool at no charge. Storage is billed, and so are later queries."
        },
        {
          "type": "fill",
          "q": "Skip the CSV header row.",
          "code": "LOAD DATA INTO sql_sprint.stock_raw\nFROM FILES (format = 'CSV', uris = ['gs://b/stock.csv'], ___ = 1);",
          "answer": "skip_leading_rows",
          "why": "skip_leading_rows = 1 tells BigQuery the first line is a header, not data."
        },
        {
          "type": "bug",
          "q": "After loading with auto-detect, SKU '000451' shows as 451. What went wrong?",
          "code": "bq load --source_format=CSV --autodetect sql_sprint.skus gs://b/skus.csv",
          "options": [
            "CSV cannot store numbers",
            "bq load always trims zeros",
            "Auto-detect guessed INT64 for the SKU column, dropping leading zeros",
            "The bucket is in the wrong region"
          ],
          "answer": 2,
          "why": "Auto-detect looked at the values, saw digits and picked INT64. Provide an explicit schema with sku:STRING."
        },
        {
          "type": "mcq",
          "q": "You want to explore 50 GB of Parquet in GCS once, without loading it. Best option?",
          "options": [
            "External table over the GCS files",
            "Upload through the console",
            "Streaming inserts",
            "TRUNCATE TABLE"
          ],
          "answer": 0,
          "why": "An external table lets you query files in place. Console uploads are for small local files, and streaming is for live rows."
        },
        {
          "type": "predict",
          "q": "A daily job runs `LOAD DATA INTO sales FROM FILES(... day=2024-03-01 ...)`. It fails halfway through the pipeline and is re-run in full. What happens to sales for 2024-03-01?",
          "code": "LOAD DATA INTO sql_sprint.sales\nFROM FILES (format = 'PARQUET', uris = ['gs://b/sales/day=2024-03-01/*.parquet']);",
          "options": [
            "Rows are loaded once; BigQuery de-duplicates",
            "The second load fails automatically",
            "The table is replaced",
            "Rows are appended again: duplicates"
          ],
          "answer": 3,
          "why": "LOAD DATA INTO appends. Running it twice loads the same rows twice. Use OVERWRITE, or stage + MERGE, to make it idempotent."
        },
        {
          "type": "order",
          "q": "Order a safe daily file load.",
          "items": [
            "Supplier file lands in GCS",
            "LOAD DATA OVERWRITE into a staging table",
            "Check row counts and nulls",
            "MERGE staging into the target table"
          ],
          "why": "Land, load to staging (safe to re-run), validate, then upsert into the real table."
        }
      ],
      "cards": [
        {
          "f": "SQL statement to load files from GCS?",
          "b": "LOAD DATA INTO / LOAD DATA OVERWRITE ... FROM FILES(...)"
        },
        {
          "f": "CLI command to load data?",
          "b": "bq load --source_format=... dataset.table gs://..."
        },
        {
          "f": "External table?",
          "b": "A table definition over files in GCS. Data is read at query time, not loaded."
        },
        {
          "f": "Why Parquet/Avro over CSV?",
          "b": "They are typed, compressed and self-describing, so they are safer and faster."
        },
        {
          "f": "Cost of batch load jobs?",
          "b": "Free (shared slots). You pay for storage."
        },
        {
          "f": "Auto-detect risk?",
          "b": "Wrong type guesses, for example leading zeros lost in IDs."
        }
      ],
      "mission": {
        "title": "Mission: Upload your own mini stock file",
        "steps": [
          "Create a small CSV on your computer with header `sku,store_id,qty` and 5 rows (give one SKU a leading zero, like 00123).",
          "In BigQuery: sql_sprint > Create table > Upload > CSV > Auto detect > table `stock_upload`. Look at the type it guessed for sku.",
          "Create it again as `stock_upload2`, this time with an explicit schema (sku STRING, store_id INT64, qty INT64) and header rows to skip = 1.",
          "Run the starter query to compare."
        ],
        "sql": "SELECT 'auto' AS how, CAST(sku AS STRING) AS sku, qty FROM sql_sprint.stock_upload\nUNION ALL\nSELECT 'explicit', sku, qty FROM sql_sprint.stock_upload2\nORDER BY sku;",
        "hint": "Local uploads work in the Sandbox. You don't need a GCS bucket for this mission. If auto-detect chose STRING because of other text, put only digits in the sku column to see the problem."
      }
    },
    {
      "id": "m12l03",
      "title": "Building a Pipeline: Layers, Idempotency, dbt & Dataform",
      "minutes": 12,
      "hook": "Interviewers often ask: 'how would you design a pipeline for daily sales?'. A good answer covers layers (raw -> staging -> mart), safe re-runs, and a tool like dbt or Dataform. Here is that answer.",
      "sections": [
        {
          "h": "Layers: raw -> staging -> mart",
          "p": "Like a kitchen: **raw** = groceries as delivered, **staging** = washed and chopped, **mart** = the finished dish.\n- **Raw**: an exact copy of the source. Never edited. Lets you replay history.\n- **Staging**: cleaned. Columns renamed, types fixed, duplicates removed, one row per key.\n- **Mart**: business-ready tables (facts and dimensions, for example `fct_daily_sales`, `dim_product`) that dashboards read."
        },
        {
          "h": "Idempotent loads",
          "p": "**Idempotent** = running it twice gives the **same result** as running it once. Pipelines fail and get re-run, so this matters a lot.\nWays to get it: `CREATE OR REPLACE TABLE` for full rebuilds, **overwrite one partition** (delete that day, then insert it again, or LOAD DATA OVERWRITE into a staging table), or `MERGE` on a key. The **anti-pattern** is a blind `INSERT` of 'yesterday', which duplicates rows on every re-run."
        },
        {
          "h": "Scheduling",
          "p": "**Scheduled queries** in BigQuery run a SQL statement on a timer. They use the Data Transfer Service, so they are **not available in the Sandbox**. Bigger setups use Dataform schedules, Cloud Composer (Airflow), or dbt Cloud / a dbt job runner."
        },
        {
          "h": "How dbt fits on BigQuery",
          "p": "**dbt** (data build tool) does not store data or run its own compute. You write each model as a **SELECT** in a `.sql` file. dbt turns it into BigQuery DDL/DML (CREATE TABLE/VIEW, MERGE) and **BigQuery does the work**.\n- `{{ ref('stg_orders') }}` points to another model. dbt builds them in the right order (a DAG).\n- **Tests** such as `unique` and `not_null` (written in YAML) check your data.\n- **Materializations**: view, table, incremental, ephemeral.\n- **Incremental models** process only new rows. On BigQuery they typically use `merge` or `insert_overwrite` (by partition).",
          "code": "-- models/marts/fct_daily_sales.sql (dbt)\n{{ config(materialized='incremental', unique_key='sale_date',\n          partition_by={'field': 'sale_date', 'data_type': 'date'}) }}\n\nSELECT DATE(created_at) AS sale_date, SUM(sale_price) AS revenue\nFROM {{ ref('stg_order_items') }}\n{% if is_incremental() %}\nWHERE DATE(created_at) >= (SELECT MAX(sale_date) FROM {{ this }})\n{% endif %}\nGROUP BY sale_date"
        },
        {
          "h": "Dataform: Google's built-in cousin",
          "p": "**Dataform** lives inside BigQuery. It uses **SQLX** files with `${ref(\"stg_orders\")}`, `config { type: \"incremental\" }`, and **assertions** (data tests). The ideas are the same as dbt: SQL models, a dependency graph, tests and incremental builds."
        }
      ],
      "example": {
        "sql": "-- Idempotent daily rebuild of a mart (Sandbox-friendly full rebuild)\nCREATE OR REPLACE TABLE sql_sprint.fct_daily_sales\nPARTITION BY sale_date\nAS\nWITH stg_order_items AS (\n  SELECT order_id, product_id, sale_price, DATE(created_at) AS sale_date\n  FROM `bigquery-public-data.thelook_ecommerce.order_items`\n  WHERE status NOT IN ('Cancelled', 'Returned')\n    AND created_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY)\n)\nSELECT sale_date,\n       COUNT(DISTINCT order_id) AS orders,\n       ROUND(SUM(sale_price), 2) AS revenue\nFROM stg_order_items\nGROUP BY sale_date;",
        "explain": "The CTE plays the staging layer: it keeps only needed columns, removes cancelled and returned items, and fixes the date type. The final SELECT is the mart: one row per day. CREATE OR REPLACE makes it idempotent, because running it 5 times still gives exactly one row per day. In dbt, the CTE would be its own model `stg_order_items`, and the mart would use {{ ref('stg_order_items') }}.",
        "result": {
          "cols": [
            "sale_date",
            "orders",
            "revenue"
          ],
          "rows": [
            [
              "2026-12-14",
              412,
              24118.37
            ],
            [
              "2026-12-15",
              398,
              23011.9
            ],
            [
              "2026-12-16",
              431,
              25520.4
            ]
          ]
        }
      },
      "bigquery": "dbt connects to BigQuery through the dbt-bigquery adapter. All SQL runs as BigQuery jobs, billed as normal. On BigQuery, dbt supports partition_by and cluster_by configs and the incremental strategies merge and insert_overwrite. Dataform is built into BigQuery (SQLX, ref, assertions, incremental tables). Scheduled queries need the BigQuery Data Transfer Service, which the Sandbox does not support.",
      "mistakes": [
        "Transforming data directly in the raw layer. Keep raw untouched so you can rebuild everything if logic changes.",
        "A daily `INSERT ... WHERE date = yesterday` with no protection against re-runs. Make it idempotent: MERGE on a key, or overwrite the partition.",
        "Hard-coding table names in dbt models instead of `{{ ref() }}`. dbt then can't work out the build order (DAG) or switch between dev and prod datasets."
      ],
      "remember": [
        "Raw (as-is) -> staging (clean) -> mart (business-ready).",
        "Idempotent = re-running gives the same result.",
        "Idempotency tools: CREATE OR REPLACE, partition overwrite, MERGE.",
        "dbt = SQL models + ref() + tests + incremental. BigQuery does the compute.",
        "Dataform = Google's SQLX version, built into BigQuery."
      ],
      "quiz": [
        {
          "type": "order",
          "q": "Order the layers from source to dashboard.",
          "items": [
            "Raw",
            "Staging",
            "Mart",
            "Dashboard"
          ],
          "why": "Raw keeps the source as-is, staging cleans it, marts model it for the business, and dashboards read the marts."
        },
        {
          "type": "mcq",
          "q": "What does 'idempotent load' mean?",
          "options": [
            "Running it twice gives the same result as running it once",
            "It runs faster each time",
            "It loads only new columns",
            "It never fails"
          ],
          "answer": 0,
          "why": "Idempotent loads are safe to re-run without duplicates or drift, which is vital because pipelines fail and get retried."
        },
        {
          "type": "fill",
          "q": "In dbt, reference another model so dbt knows the build order.",
          "code": "SELECT * FROM {{ ___('stg_orders') }}",
          "answer": "ref",
          "why": "ref() resolves to the right dataset.table and adds a dependency edge to dbt's DAG."
        },
        {
          "type": "tf",
          "q": "dbt runs its own compute engine; BigQuery only stores the results.",
          "answer": false,
          "why": "dbt compiles SQL and sends it to BigQuery. BigQuery runs all the queries and bills them as normal jobs."
        },
        {
          "type": "bug",
          "q": "This daily job duplicates data whenever Airflow retries it. What's the fix?",
          "code": "INSERT INTO mart.fct_daily_sales (sale_date, revenue)\nSELECT DATE(created_at), SUM(sale_price)\nFROM staging.order_items\nWHERE DATE(created_at) = DATE_SUB(CURRENT_DATE(), INTERVAL 1 DAY)\nGROUP BY 1;",
          "options": [
            "Add ORDER BY",
            "Use MERGE on sale_date (or overwrite that day's partition) so re-runs replace instead of append",
            "Use SELECT DISTINCT in the dashboard",
            "Run it less often"
          ],
          "answer": 1,
          "why": "A blind INSERT appends every time. MERGE on the key, or replacing the partition, makes the job idempotent. Fixing it in the dashboard only hides the problem."
        },
        {
          "type": "mcq",
          "q": "Which is NOT available in the free BigQuery Sandbox?",
          "options": [
            "CREATE TABLE AS SELECT",
            "CREATE VIEW",
            "Scheduled queries",
            "Querying public datasets"
          ],
          "answer": 2,
          "why": "Scheduled queries use the Data Transfer Service, which the Sandbox does not support. CTAS, views and public-dataset queries work."
        },
        {
          "type": "mcq",
          "q": "In a dbt incremental model, which macro checks 'are we adding to an existing table?'",
          "options": [
            "is_incremental()",
            "ref()",
            "source_exists()",
            "merge_now()"
          ],
          "answer": 0,
          "why": "is_incremental() is true when the model already exists and is being built incrementally. You use it to filter to only new rows."
        }
      ],
      "cards": [
        {
          "f": "Three pipeline layers?",
          "b": "Raw -> staging -> mart."
        },
        {
          "f": "Idempotent?",
          "b": "Re-running gives the same result as running once."
        },
        {
          "f": "dbt ref()?",
          "b": "References another model, resolving its table name and build order."
        },
        {
          "f": "Who does the compute when dbt runs on BigQuery?",
          "b": "BigQuery."
        },
        {
          "f": "dbt incremental strategies on BigQuery?",
          "b": "merge and insert_overwrite."
        },
        {
          "f": "Dataform's file type?",
          "b": "SQLX."
        },
        {
          "f": "Scheduled queries in the Sandbox?",
          "b": "Not available (they need the Data Transfer Service)."
        }
      ],
      "mission": {
        "title": "Mission: Build a 3-layer mini pipeline",
        "steps": [
          "Raw: run the starter query to copy the last 30 days of order_items into sql_sprint.raw_order_items.",
          "Staging: CREATE OR REPLACE TABLE sql_sprint.stg_order_items: keep needed columns, add sale_date = DATE(created_at), remove 'Cancelled'.",
          "Mart: CREATE OR REPLACE TABLE sql_sprint.fct_daily_sales: one row per sale_date with orders and revenue.",
          "Run all three twice and check that the mart row count doesn't change. That proves it is idempotent."
        ],
        "sql": "CREATE OR REPLACE TABLE sql_sprint.raw_order_items AS\nSELECT *\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nWHERE created_at >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 30 DAY);",
        "hint": "Each layer reads only from the layer before it (raw -> stg -> mart). In dbt, these would be three model files linked with ref()."
      }
    },
    {
      "id": "m12l04",
      "title": "Interview SQL Patterns I",
      "minutes": 12,
      "hook": "Most SQL interviews use the same few patterns again and again: top-N per group, second highest, running totals, growth, de-duplication. Master these five and you will recognise most questions straight away.",
      "sections": [
        {
          "h": "1. Top-N per group",
          "p": "'Top 3 most expensive products **per category**.' Rank inside each group with a window function, then keep rank <= N. In BigQuery, `QUALIFY` filters on window results directly.",
          "code": "SELECT category, name, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE retail_price IS NOT NULL\nQUALIFY ROW_NUMBER() OVER (PARTITION BY category ORDER BY retail_price DESC) <= 3;"
        },
        {
          "h": "2. Second highest value",
          "p": "Use **DENSE_RANK** so ties don't skip numbers. If the top two prices are both 100, ROW_NUMBER would call one of them '2nd', which is wrong. DENSE_RANK gives both rank 1, and the next price gets rank 2.",
          "code": "SELECT DISTINCT retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE retail_price IS NOT NULL\nQUALIFY DENSE_RANK() OVER (ORDER BY retail_price DESC) = 2;"
        },
        {
          "h": "3. Running total",
          "p": "A cumulative sum, like a running stock ledger: `SUM(x) OVER (ORDER BY date ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)`. Add `PARTITION BY` to restart the total per store or product.",
          "code": "WITH daily AS (\n  SELECT DATE(created_at) AS day, SUM(sale_price) AS revenue\n  FROM `bigquery-public-data.thelook_ecommerce.order_items`\n  WHERE created_at >= TIMESTAMP('2024-01-01') AND created_at < TIMESTAMP('2024-02-01')\n  GROUP BY day\n)\nSELECT day, revenue,\n  SUM(revenue) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_revenue\nFROM daily\nORDER BY day;"
        },
        {
          "h": "4. Month-over-month growth",
          "p": "Aggregate to months, then use `LAG()` to fetch the previous month. Growth = (this - last) / last. Use `SAFE_DIVIDE` to avoid dividing by zero.",
          "code": "WITH monthly AS (\n  SELECT DATE_TRUNC(DATE(created_at), MONTH) AS month, SUM(sale_price) AS revenue\n  FROM `bigquery-public-data.thelook_ecommerce.order_items`\n  GROUP BY month\n)\nSELECT month, revenue,\n  LAG(revenue) OVER (ORDER BY month) AS prev_revenue,\n  ROUND(100 * SAFE_DIVIDE(revenue - LAG(revenue) OVER (ORDER BY month),\n                          LAG(revenue) OVER (ORDER BY month)), 1) AS mom_pct\nFROM monthly\nORDER BY month;"
        },
        {
          "h": "5. De-duplication",
          "p": "Keep the **latest** row per key: `ROW_NUMBER() OVER (PARTITION BY key ORDER BY updated_at DESC) = 1`. `SELECT DISTINCT` only removes rows that are identical in **every** column. Real duplicates often differ in a timestamp, so DISTINCT is not enough. Example: keep each customer's latest order.",
          "code": "SELECT user_id, order_id, status, created_at\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE user_id IS NOT NULL\nQUALIFY ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) = 1;"
        }
      ],
      "example": {
        "sql": "WITH brand_sales AS (\n  SELECT p.category, p.brand, ROUND(SUM(oi.sale_price), 2) AS revenue\n  FROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  JOIN `bigquery-public-data.thelook_ecommerce.products` AS p\n    ON oi.product_id = p.id\n  WHERE oi.status = 'Complete'\n  GROUP BY p.category, p.brand\n)\nSELECT category, brand, revenue,\n  RANK() OVER (PARTITION BY category ORDER BY revenue DESC) AS rnk\nFROM brand_sales\nWHERE revenue > 0\nQUALIFY rnk <= 2\nORDER BY category, rnk;",
        "explain": "Step 1 (CTE): revenue per brand within each category, from completed items only. Step 2: RANK() numbers the brands inside each category by revenue. Step 3: QUALIFY rnk <= 2 keeps the top 2 brands per category (RANK keeps ties). This is the classic 'top-N per group' answer, and it is what interviewers want to see.",
        "result": {
          "cols": [
            "category",
            "brand",
            "revenue",
            "rnk"
          ],
          "rows": [
            [
              "Accessories",
              "Ray-Ban",
              18542.1,
              1
            ],
            [
              "Accessories",
              "Oakley",
              9120.55,
              2
            ],
            [
              "Active",
              "Columbia",
              11870,
              1
            ],
            [
              "Active",
              "Under Armour",
              10433.2,
              2
            ]
          ]
        }
      },
      "bigquery": "BigQuery supports QUALIFY for filtering window-function results, so you don't need a subquery. Older docs required WHERE, GROUP BY or HAVING alongside QUALIFY, so adding a WHERE is a safe habit. SAFE_DIVIDE returns NULL instead of an error. DATE_TRUNC(date, MONTH) buckets dates into months. Another BigQuery-only de-dup trick: `ARRAY_AGG(t ORDER BY updated_at DESC LIMIT 1)[OFFSET(0)]` per key.",
      "mistakes": [
        "Using ROW_NUMBER for 'second highest' when ties exist. Use DENSE_RANK so equal values share a rank.",
        "Filtering a window function in WHERE (`WHERE ROW_NUMBER() OVER (...) = 1`). WHERE runs before windows are computed. Use QUALIFY or an outer query.",
        "Running totals without an explicit frame or tie-breaker. With duplicate ORDER BY values, the default RANGE frame adds all tied rows together. Use ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW and a unique order."
      ],
      "remember": [
        "Top-N per group = ROW_NUMBER/RANK OVER (PARTITION BY g ORDER BY x DESC) + QUALIFY <= N.",
        "2nd highest = DENSE_RANK() = 2 (handles ties).",
        "Running total = SUM() OVER (ORDER BY d ROWS UNBOUNDED PRECEDING).",
        "MoM growth = LAG() + SAFE_DIVIDE.",
        "Dedup = ROW_NUMBER() ... = 1, not DISTINCT."
      ],
      "quiz": [
        {
          "type": "mcq",
          "q": "Prices: 100, 100, 90, 80. Which function makes 90 the 'second highest'?",
          "options": [
            "ROW_NUMBER()",
            "RANK()",
            "DENSE_RANK()",
            "NTILE(2)"
          ],
          "answer": 2,
          "why": "DENSE_RANK gives 100, 100 rank 1 and 90 rank 2. RANK gives 90 rank 3 (it skips a number). ROW_NUMBER gives the second 100 rank 2."
        },
        {
          "type": "fill",
          "q": "Filter on a window function without a subquery.",
          "code": "SELECT category, name, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE retail_price > 0\n___ ROW_NUMBER() OVER (PARTITION BY category ORDER BY retail_price DESC) <= 3;",
          "answer": "QUALIFY",
          "why": "QUALIFY filters rows after window functions are computed, just as HAVING does after GROUP BY."
        },
        {
          "type": "predict",
          "q": "What does running_total show for day 3?",
          "code": "SELECT day, qty,\n  SUM(qty) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total\nFROM sales;",
          "table": {
            "name": "sales",
            "cols": [
              "day",
              "qty"
            ],
            "rows": [
              [
                1,
                10
              ],
              [
                2,
                5
              ],
              [
                3,
                20
              ],
              [
                4,
                0
              ]
            ]
          },
          "options": [
            "20",
            "25",
            "35",
            "15"
          ],
          "answer": 2,
          "why": "The running total adds every row up to the current one: 10 + 5 + 20 = 35."
        },
        {
          "type": "bug",
          "q": "Why does this fail?",
          "code": "SELECT order_id, created_at\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nWHERE ROW_NUMBER() OVER (PARTITION BY order_id ORDER BY created_at DESC) = 1;",
          "options": [
            "order_id is not a column",
            "ROW_NUMBER needs an argument",
            "Window functions are not allowed in WHERE; use QUALIFY",
            "PARTITION BY must come after ORDER BY"
          ],
          "answer": 2,
          "why": "WHERE is evaluated before window functions exist. Move the condition into QUALIFY, or into an outer query."
        },
        {
          "type": "mcq",
          "q": "Which function fetches the previous month's revenue onto the current row?",
          "options": [
            "LEAD()",
            "FIRST_VALUE()",
            "PREV()",
            "LAG()"
          ],
          "answer": 3,
          "why": "LAG looks back at an earlier row and LEAD looks forward. PREV() does not exist in GoogleSQL."
        },
        {
          "type": "tf",
          "q": "SELECT DISTINCT removes duplicate orders even if their updated_at timestamps differ.",
          "answer": false,
          "why": "DISTINCT removes only rows identical in every selected column. Different timestamps make them distinct, so use ROW_NUMBER() per key instead."
        },
        {
          "type": "order",
          "q": "Order the steps for 'month-over-month revenue growth %'.",
          "items": [
            "Truncate dates to month with DATE_TRUNC",
            "SUM revenue per month (GROUP BY)",
            "Get previous month with LAG() OVER (ORDER BY month)",
            "Compute SAFE_DIVIDE(curr - prev, prev) * 100"
          ],
          "why": "First bucket the dates, then aggregate, then look back with LAG, and finally compute growth safely."
        }
      ],
      "cards": [
        {
          "f": "Top-N per group pattern?",
          "b": "ROW_NUMBER() OVER (PARTITION BY g ORDER BY x DESC) <= N (with QUALIFY)."
        },
        {
          "f": "Second highest with ties?",
          "b": "DENSE_RANK() OVER (ORDER BY x DESC) = 2"
        },
        {
          "f": "Running total frame?",
          "b": "ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW"
        },
        {
          "f": "Previous row's value?",
          "b": "LAG(col) OVER (ORDER BY ...)"
        },
        {
          "f": "Keep latest row per key?",
          "b": "QUALIFY ROW_NUMBER() OVER (PARTITION BY key ORDER BY ts DESC) = 1"
        },
        {
          "f": "Why not filter windows in WHERE?",
          "b": "WHERE runs before windows are computed. Use QUALIFY."
        }
      ],
      "mission": {
        "title": "Mission: The five-pattern drill",
        "steps": [
          "Run the starter query (top 3 products by retail price per department).",
          "Change it to find the SECOND most expensive distinct price per department with DENSE_RANK.",
          "Write a monthly revenue query on order_items with LAG and SAFE_DIVIDE for MoM %.",
          "Add a running total of monthly revenue next to it."
        ],
        "sql": "SELECT department, category, name, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE retail_price IS NOT NULL\nQUALIFY ROW_NUMBER() OVER (PARTITION BY department ORDER BY retail_price DESC) <= 3\nORDER BY department, retail_price DESC;",
        "hint": "For pattern 2: SELECT DISTINCT department, retail_price ... QUALIFY DENSE_RANK() OVER (PARTITION BY department ORDER BY retail_price DESC) = 2. Products is small, so these drills cost very little."
      }
    },
    {
      "id": "m12l05",
      "title": "Interview SQL Patterns II + BigQuery ML",
      "minutes": 12,
      "hook": "Product and growth teams ask: Do customers come back? Where do shoppers drop off? Who has a 7-day streak? These are the senior-level SQL questions. And BigQuery ML lets you train a model with one statement.",
      "sections": [
        {
          "h": "1. Retention / cohorts",
          "p": "A **cohort** is a group of users who started in the same month, like a class of students who joined together. For each cohort, count how many are still buying 1, 2, 3 months later.\nSteps: first-order month per user -> each user's active months -> `DATE_DIFF(active_month, cohort_month, MONTH)` -> count users.",
          "code": "WITH firsts AS (\n  SELECT user_id, DATE_TRUNC(DATE(MIN(created_at)), MONTH) AS cohort_month\n  FROM `bigquery-public-data.thelook_ecommerce.orders`\n  GROUP BY user_id\n), activity AS (\n  SELECT DISTINCT user_id, DATE_TRUNC(DATE(created_at), MONTH) AS active_month\n  FROM `bigquery-public-data.thelook_ecommerce.orders`\n)\nSELECT f.cohort_month,\n       DATE_DIFF(a.active_month, f.cohort_month, MONTH) AS month_number,\n       COUNT(DISTINCT a.user_id) AS users\nFROM firsts f\nJOIN activity a USING (user_id)\nGROUP BY f.cohort_month, month_number\nORDER BY f.cohort_month, month_number;"
        },
        {
          "h": "2. Funnel conversion",
          "p": "A funnel counts users at each step, like a shop's footfall -> trial room -> till. Use **conditional counts** with `COUNT(DISTINCT IF(...))`, then divide each step by the one before.",
          "code": "SELECT\n  COUNT(DISTINCT IF(event_name = 'view_item', user_pseudo_id, NULL)) AS viewed,\n  COUNT(DISTINCT IF(event_name = 'add_to_cart', user_pseudo_id, NULL)) AS carted,\n  COUNT(DISTINCT IF(event_name = 'purchase', user_pseudo_id, NULL)) AS purchased\nFROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_*`\nWHERE _TABLE_SUFFIX BETWEEN '20210101' AND '20210107';"
        },
        {
          "h": "3. Gaps and islands (streaks)",
          "p": "'Find each user's runs of **consecutive** active days.' The trick: subtract the row number (in days) from the date. Consecutive dates give the **same** result, and that shared value is the island id.\nDates 1, 2, 3, 5, 6 with row numbers 1, 2, 3, 4, 5 give 0, 0, 0, 1, 1. So there are two islands: one of 3 days and one of 2.",
          "code": "WITH days AS (\n  SELECT DISTINCT user_pseudo_id, PARSE_DATE('%Y%m%d', event_date) AS d\n  FROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_*`\n  WHERE _TABLE_SUFFIX BETWEEN '20210101' AND '20210131'\n), grp AS (\n  SELECT user_pseudo_id, d,\n    DATE_SUB(d, INTERVAL ROW_NUMBER() OVER (PARTITION BY user_pseudo_id ORDER BY d) DAY) AS island\n  FROM days\n)\nSELECT user_pseudo_id, MIN(d) AS start_day, MAX(d) AS end_day, COUNT(*) AS streak_days\nFROM grp\nGROUP BY user_pseudo_id, island\nHAVING streak_days >= 3\nORDER BY streak_days DESC\nLIMIT 10;"
        },
        {
          "h": "4. Sessionisation (the idea)",
          "p": "Split a user's events into **sessions**: a new session starts when the gap since the previous event is more than, say, 30 minutes.\n1) `LAG(event_time)` per user. 2) Flag = 1 if the gap is over 30 minutes (or there is no previous event). 3) A running `SUM(flag)` per user gives a session number. This combines LAG with a running total, the patterns you already know."
        },
        {
          "h": "5. BigQuery ML in one statement",
          "p": "**BigQuery ML** trains models with SQL. `CREATE MODEL ... OPTIONS(model_type='linear_reg', input_label_cols=['label_column']) AS SELECT ...`. Then check it with `ML.EVALUATE` and score new rows with `ML.PREDICT`. Other types include 'logistic_reg', 'kmeans' and 'arima_plus' (time-series forecasting, for example demand).",
          "code": "CREATE OR REPLACE MODEL sql_sprint.price_model\nOPTIONS (model_type = 'linear_reg', input_label_cols = ['retail_price']) AS\nSELECT retail_price, cost, category, department\nFROM `bigquery-public-data.thelook_ecommerce.products`\nWHERE retail_price IS NOT NULL AND cost IS NOT NULL;\n\nSELECT * FROM ML.EVALUATE(MODEL sql_sprint.price_model);"
        }
      ],
      "example": {
        "sql": "WITH funnel AS (\n  SELECT\n    COUNT(DISTINCT IF(event_name = 'view_item', user_pseudo_id, NULL)) AS viewed,\n    COUNT(DISTINCT IF(event_name = 'add_to_cart', user_pseudo_id, NULL)) AS carted,\n    COUNT(DISTINCT IF(event_name = 'begin_checkout', user_pseudo_id, NULL)) AS checkout,\n    COUNT(DISTINCT IF(event_name = 'purchase', user_pseudo_id, NULL)) AS purchased\n  FROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_*`\n  WHERE _TABLE_SUFFIX BETWEEN '20210101' AND '20210107'\n)\nSELECT viewed, carted, checkout, purchased,\n  ROUND(100 * SAFE_DIVIDE(carted, viewed), 1) AS view_to_cart_pct,\n  ROUND(100 * SAFE_DIVIDE(purchased, viewed), 1) AS view_to_buy_pct\nFROM funnel;",
        "explain": "_TABLE_SUFFIX limits the scan to 7 daily shards. Each COUNT(DISTINCT IF(...)) counts the users who did that step (IF returns NULL otherwise, and NULLs are not counted). The outer SELECT turns counts into conversion rates with SAFE_DIVIDE. Note: this simple version counts users who did each event at all, not strictly in order. A strict funnel also checks the timestamps.",
        "result": {
          "cols": [
            "viewed",
            "carted",
            "checkout",
            "purchased",
            "view_to_cart_pct",
            "view_to_buy_pct"
          ],
          "rows": [
            [
              9800,
              2100,
              1650,
              520,
              21.4,
              5.3
            ]
          ]
        }
      },
      "bigquery": "BigQuery helpers for these patterns: DATE_TRUNC / DATE_DIFF for cohorts, COUNTIF and COUNT(DISTINCT IF(...)) for funnels, QUALIFY for window filters, PARSE_DATE('%Y%m%d', event_date) for GA4's STRING dates, and _TABLE_SUFFIX to prune wildcard shards. BigQuery ML runs CREATE MODEL, ML.EVALUATE and ML.PREDICT in SQL. Training is billed by data processed, and pricing differs by model type. If CREATE MODEL is not allowed in your setup, just read along.",
      "mistakes": [
        "Using COUNT instead of COUNT(DISTINCT ...) in funnels. One user viewing 10 items would count 10 times. Funnels usually count unique users.",
        "Doing gaps-and-islands without de-duplicating days first. Two events on the same day get different row numbers and break the island. SELECT DISTINCT user, day first.",
        "Querying `events_*` without a _TABLE_SUFFIX filter. That scans every daily shard. Always limit the date range."
      ],
      "remember": [
        "Cohort = group by first-activity month. Retention = DATE_DIFF(month, cohort, MONTH).",
        "Funnel = COUNT(DISTINCT IF(step, user, NULL)) per step.",
        "Islands: date - ROW_NUMBER() days = same value for consecutive days.",
        "Sessions: LAG gap > 30 min -> flag -> running SUM.",
        "BigQuery ML: CREATE MODEL ... OPTIONS(model_type='linear_reg') AS SELECT ..."
      ],
      "quiz": [
        {
          "type": "predict",
          "q": "For user U, what island ids does this produce?",
          "code": "SELECT d,\n  DATE_SUB(d, INTERVAL ROW_NUMBER() OVER (ORDER BY d) DAY) AS island\nFROM days;",
          "table": {
            "name": "days",
            "cols": [
              "d"
            ],
            "rows": [
              [
                "2024-03-01"
              ],
              [
                "2024-03-02"
              ],
              [
                "2024-03-04"
              ]
            ]
          },
          "options": [
            "First two equal, third different",
            "All three equal",
            "All three different",
            "First different, last two equal"
          ],
          "answer": 0,
          "why": "03-01 minus 1 = 02-29, 03-02 minus 2 = 02-29, but 03-04 minus 3 = 03-01. The first two are consecutive (same island). The gap on 03-03 starts a new island."
        },
        {
          "type": "fill",
          "q": "Count unique users who purchased.",
          "code": "SELECT COUNT(DISTINCT ___(event_name = 'purchase', user_pseudo_id, NULL)) AS buyers\nFROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_*`\nWHERE _TABLE_SUFFIX BETWEEN '20210101' AND '20210107';",
          "answer": "IF",
          "why": "IF(condition, value, NULL) keeps the user id only for purchase events. COUNT(DISTINCT ...) ignores NULLs."
        },
        {
          "type": "mcq",
          "q": "In a retention table, what does month_number = 0 mean?",
          "options": [
            "Users who never returned",
            "The cohort's first month (everyone in the cohort)",
            "Users who churned",
            "Next month"
          ],
          "answer": 1,
          "why": "DATE_DIFF(active_month, cohort_month, MONTH) = 0 is the month they started, so it is 100% of the cohort. Month 1 is the next month."
        },
        {
          "type": "order",
          "q": "Order the sessionisation steps.",
          "items": [
            "Sort each user's events by time",
            "Use LAG to get the previous event time",
            "Flag 1 if the gap > 30 minutes (or first event)",
            "Running SUM of flags = session number"
          ],
          "why": "Sessionisation combines LAG (to measure gaps) with a running total (to number sessions)."
        },
        {
          "type": "bug",
          "q": "This funnel shows more 'viewed' than the number of users who exist. Why?",
          "code": "SELECT COUNTIF(event_name = 'view_item') AS viewed,\n       COUNTIF(event_name = 'purchase') AS purchased\nFROM `bigquery-public-data.ga4_obfuscated_sample_ecommerce.events_*`\nWHERE _TABLE_SUFFIX BETWEEN '20210101' AND '20210107';",
          "options": [
            "COUNTIF counts events, not unique users; use COUNT(DISTINCT IF(..., user_pseudo_id, NULL))",
            "_TABLE_SUFFIX is wrong",
            "COUNTIF does not exist",
            "event_name is an array"
          ],
          "answer": 0,
          "why": "Each user can fire many view_item events. COUNTIF counts every matching row, so you need a distinct count of users."
        },
        {
          "type": "fill",
          "q": "Choose the BigQuery ML model type for predicting a number (like price).",
          "code": "CREATE OR REPLACE MODEL sql_sprint.m\nOPTIONS (model_type = '___', input_label_cols = ['retail_price']) AS\nSELECT retail_price, cost, category\nFROM `bigquery-public-data.thelook_ecommerce.products`;",
          "answer": "linear_reg",
          "why": "linear_reg predicts a numeric value. logistic_reg is for categories (yes/no). kmeans finds clusters."
        },
        {
          "type": "tf",
          "q": "ML.PREDICT is used to score new rows with a trained BigQuery ML model.",
          "answer": true,
          "why": "ML.PREDICT(MODEL dataset.model, (SELECT ...)) returns predictions. ML.EVALUATE returns quality metrics."
        },
        {
          "type": "mcq",
          "q": "Why de-duplicate to one row per user per day before gaps-and-islands?",
          "options": [
            "To save storage",
            "Because ROW_NUMBER doesn't allow duplicates",
            "Several events on the same day get different row numbers and break the date-minus-row-number trick",
            "BigQuery requires DISTINCT with window functions"
          ],
          "answer": 2,
          "why": "The trick assumes one row per day. Duplicate days make ROW_NUMBER grow without the date growing, which splits real streaks."
        }
      ],
      "cards": [
        {
          "f": "Cohort?",
          "b": "Users grouped by the month (or week) they first became active."
        },
        {
          "f": "Funnel step count?",
          "b": "COUNT(DISTINCT IF(event_name = 'step', user_id, NULL))"
        },
        {
          "f": "Gaps-and-islands key?",
          "b": "DATE_SUB(d, INTERVAL ROW_NUMBER() OVER (PARTITION BY user ORDER BY d) DAY)"
        },
        {
          "f": "Sessionisation recipe?",
          "b": "LAG time -> flag gap > 30 min -> running SUM of flags."
        },
        {
          "f": "Train a regression in BigQuery?",
          "b": "CREATE MODEL ... OPTIONS(model_type='linear_reg', input_label_cols=['y']) AS SELECT ..."
        },
        {
          "f": "Score rows with a BQML model?",
          "b": "ML.PREDICT(MODEL ds.m, (SELECT ...))"
        }
      ],
      "mission": {
        "title": "Mission: Cohort retention on thelook",
        "steps": [
          "Run the starter cohort query.",
          "Pick one cohort_month and compute retention % = users / users at month_number 0.",
          "Bonus: run the 7-day GA4 funnel from the example and note the biggest drop-off step.",
          "Bonus 2: try the BigQuery ML price model from section 5 and look at ML.EVALUATE (if your project allows CREATE MODEL)."
        ],
        "sql": "WITH firsts AS (\n  SELECT user_id, DATE_TRUNC(DATE(MIN(created_at)), MONTH) AS cohort_month\n  FROM `bigquery-public-data.thelook_ecommerce.orders`\n  GROUP BY user_id\n), activity AS (\n  SELECT DISTINCT user_id, DATE_TRUNC(DATE(created_at), MONTH) AS active_month\n  FROM `bigquery-public-data.thelook_ecommerce.orders`\n)\nSELECT f.cohort_month,\n       DATE_DIFF(a.active_month, f.cohort_month, MONTH) AS month_number,\n       COUNT(DISTINCT a.user_id) AS users\nFROM firsts f\nJOIN activity a USING (user_id)\nWHERE f.cohort_month >= '2024-01-01'\nGROUP BY f.cohort_month, month_number\nORDER BY f.cohort_month, month_number;",
        "hint": "For %, add: ROUND(100 * users / FIRST_VALUE(users) OVER (PARTITION BY cohort_month ORDER BY month_number), 1). Only 2 small columns are read, so it's cheap."
      }
    }
  ]
});
