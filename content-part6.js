window.CURRICULUM = window.CURRICULUM || [];

// ───────────────────────────── m15 BigQuery ML & Geography ─────────────────────────────
window.CURRICULUM.push({
  id: "m15", order: 15, title: "BigQuery ML & Geography", emoji: "🔮", color: "#9B5DE5",
  tagline: "Train models and measure distances with plain SQL — no Python, no new tools.",
  lessons: [
    {
      id: "m15l01",
      title: "BigQuery ML: CREATE MODEL, EVALUATE, PREDICT",
      minutes: 10,
      hook: "\"Will this order be returned?\" \"What price will this product sell at?\" With BigQuery ML you answer these with SQL you already know. Interviewers for analytics engineer roles love candidates who can say \"I trained a quick baseline model right in the warehouse\".",
      sections: [
        { h: "The idea: learn from old rows, guess new rows", p: "A **model** is like an experienced shop manager. After seeing thousands of past orders, they can guess what happens to a new one.\nIn ML words:\n• **label** = the column you want to guess (for example `is_returned`).\n• **features** = the columns used to make the guess (price, category, age…).\n**BigQuery ML** (BQML) lets you train this model with a `CREATE MODEL` statement. The data never leaves BigQuery." },
        { h: "Two starter model types", p: "• **linear_reg** (linear regression) — guesses a **number**: sale price, units sold, delivery days.\n• **logistic_reg** (logistic regression) — guesses a **category**, usually yes/no: returned or not, churned or not.\nYou tell BigQuery which column is the label with `input_label_cols`. **Every other column** in your SELECT becomes a feature — so do not select IDs you do not want the model to learn from.", code: "CREATE OR REPLACE MODEL `my_dataset.return_model`\nOPTIONS (\n  model_type = 'logistic_reg',\n  input_label_cols = ['is_returned']\n) AS\nSELECT\n  sale_price,\n  status = 'Returned' AS is_returned\nFROM `bigquery-public-data.thelook_ecommerce.order_items`;" },
        { h: "Train vs evaluate split", p: "If you test a student with the same questions they studied, they look like a genius. Models are the same.\nSo the data is split: most rows are for **training**, some are held back for **evaluation** (the exam).\nFor linear and logistic regression BigQuery does this for you by default (`data_split_method = 'AUTO_SPLIT'`). You can also control it, e.g. `data_split_method = 'RANDOM', data_split_eval_fraction = 0.2` keeps 20% for the exam." },
        { h: "ML.EVALUATE: how good is it?", p: "`ML.EVALUATE` scores the model on the held-back rows.\n• For **linear_reg** you get errors like `mean_absolute_error` and `r2_score` (closer to 1 is better).\n• For **logistic_reg** you get `precision`, `recall`, `accuracy`, `f1_score`, `log_loss`, `roc_auc`.\nAlways look at this before trusting predictions.", code: "SELECT *\nFROM ML.EVALUATE(MODEL `my_dataset.return_model`);" },
        { h: "ML.PREDICT: use it on new rows", p: "`ML.PREDICT` takes the model and a SELECT of new rows. It adds a column named **predicted_<label>** (here `predicted_is_returned`). For logistic_reg it also adds **predicted_<label>_probs** with the probability of each class.\nThe new rows must have the **same feature columns** (same names, compatible types) as training. Other columns you select (like `id`) are passed through to the output.", code: "SELECT id, predicted_is_returned\nFROM ML.PREDICT(\n  MODEL `my_dataset.return_model`,\n  (SELECT id, sale_price\n   FROM `bigquery-public-data.thelook_ecommerce.order_items`\n   LIMIT 100));" }
      ],
      example: {
        sql: "CREATE OR REPLACE MODEL `my_dataset.price_model`\nOPTIONS (\n  model_type = 'linear_reg',\n  input_label_cols = ['retail_price'],\n  data_split_method = 'RANDOM',\n  data_split_eval_fraction = 0.2\n) AS\nSELECT\n  cost,\n  category,\n  department,\n  retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`;\n\nSELECT mean_absolute_error, r2_score\nFROM ML.EVALUATE(MODEL `my_dataset.price_model`);",
        explain: "Statement 1 trains a model that guesses retail_price.\n• model_type = 'linear_reg' because the label is a number.\n• input_label_cols names the label; cost, category and department become features.\n• category and department are STRING — BigQuery one-hot encodes them automatically (turns each value into its own 0/1 input).\n• 20% of rows are held back for evaluation.\nStatement 2 reads the exam score. The numbers below are illustrative — yours will differ because the split is random.",
        result: { cols: ["mean_absolute_error", "r2_score"], rows: [[7.9, 0.93]] }
      },
      bigquery: "A model is stored inside a **dataset**, just like a table: `project.dataset.model`. You need your own dataset (create it in your project) — you cannot save into `bigquery-public-data`. `CREATE MODEL` is DDL, not DML, so it runs in the free Sandbox. Training reads data and counts against your free quota, and ML training is priced differently from normal queries — keep training queries small (few columns, filtered rows). Other databases usually need Python or a separate ML tool; in BigQuery it is all SQL.",
      mistakes: [
        "Leaving ID columns (order_id, user_id) in the training SELECT — the model treats them as features and learns nonsense. Fix: select only real features plus the label.",
        "Using linear_reg to guess yes/no — fix: yes/no or categories need logistic_reg; numbers need linear_reg.",
        "Trusting ML.PREDICT without running ML.EVALUATE first — fix: check the metrics on held-back data before using predictions.",
        "Feeding ML.PREDICT rows that are missing a feature column — fix: the input must have the same feature names as the training SELECT."
      ],
      remember: [
        "label = what you guess; features = every other column you SELECT.",
        "Number → linear_reg. Yes/no → logistic_reg.",
        "Train → ML.EVALUATE → ML.PREDICT. Never skip the exam.",
        "ML.PREDICT adds a column called predicted_<label>.",
        "Models live in a dataset, like tables."
      ],
      quiz: [
        { type: "mcq", q: "You want to guess how many units a SKU will sell next week (a number). Which model_type fits?", options: ["logistic_reg", "kmeans", "linear_reg", "ARIMA_PLUS only"], answer: 2, why: "Guessing a plain number from features is regression → linear_reg. logistic_reg is for categories like yes/no, and kmeans has no label at all." },
        { type: "tf", q: "In CREATE MODEL, every column in the SELECT except the label becomes a feature.", answer: true, why: "BQML uses all non-label columns as inputs. That is why you must leave out IDs and other columns that should not influence the guess." },
        { type: "fill", q: "Complete the option that tells BigQuery which column to predict.", code: "OPTIONS (model_type = 'logistic_reg', ___ = ['is_returned'])", answer: "input_label_cols", why: "input_label_cols takes an array with the label column name. Without it BigQuery looks for a column literally named `label`." },
        { type: "order", q: "Put the BigQuery ML workflow in the correct order", items: ["Pick the label and features", "CREATE MODEL ... AS SELECT", "ML.EVALUATE on held-back data", "ML.PREDICT on new rows"], why: "Decide what to guess, train, check the exam score, then use the model. Predicting before evaluating means trusting a model you never tested." },
        { type: "predict", q: "The model's label is `is_returned`. What new column will ML.PREDICT add?", code: "SELECT *\nFROM ML.PREDICT(MODEL `my_dataset.return_model`,\n  (SELECT id, sale_price FROM `my_dataset.new_items`));", options: ["prediction", "predicted_is_returned", "is_returned_predicted", "label"], answer: 1, why: "BQML names the output predicted_<label>. For logistic_reg you also get predicted_is_returned_probs with class probabilities." },
        { type: "bug", q: "What is wrong with this training query?", code: "CREATE OR REPLACE MODEL `my_dataset.price_model`\nOPTIONS (model_type = 'linear_reg', input_label_cols = ['retail_price']) AS\nSELECT id, sku, cost, category, retail_price\nFROM `bigquery-public-data.thelook_ecommerce.products`;", options: ["linear_reg cannot use STRING features", "id and sku are being used as features, so the model learns from meaningless identifiers", "input_label_cols must be a string, not an array", "CREATE MODEL cannot read public datasets"], answer: 1, why: "All non-label columns are features. id and sku are unique codes with no general pattern, so they add noise. STRING features are fine (they get one-hot encoded) and reading public data is allowed." },
        { type: "mcq", q: "Why hold back an evaluation split?", options: ["To make training faster", "To test the model on rows it never saw, like an exam with new questions", "Because BigQuery charges less for evaluation", "To remove NULLs"], answer: 1, why: "Scoring on training rows flatters the model. Held-back rows show how it will do on truly new data." }
      ],
      cards: [
        { f: "BQML statement to train a model?", b: "CREATE [OR REPLACE] MODEL `dataset.name` OPTIONS(...) AS SELECT ..." },
        { f: "model_type for guessing a number?", b: "'linear_reg'" },
        { f: "model_type for yes/no?", b: "'logistic_reg'" },
        { f: "Option that names the label column?", b: "input_label_cols = ['col']" },
        { f: "Function that scores a model?", b: "ML.EVALUATE(MODEL `dataset.model`)" },
        { f: "Output column name from ML.PREDICT?", b: "predicted_<label>" }
      ],
      mission: {
        title: "Mission: Will this item come back?",
        steps: [
          "Create a dataset in your own project (e.g. `sql_sprint`) if you do not have one.",
          "Run the starter query to train a small logistic_reg return model on 2023 order items only (keeps the bill tiny). Check the byte estimate first.",
          "Run SELECT * FROM ML.EVALUATE(MODEL `sql_sprint.return_model`) and note precision and recall.",
          "Run ML.PREDICT on 20 items and look at predicted_is_returned and its _probs column.",
          "Bonus: add a feature (e.g. the product category via a join to products) and see if roc_auc improves."
        ],
        sql: "CREATE OR REPLACE MODEL `sql_sprint.return_model`\nOPTIONS (\n  model_type = 'logistic_reg',\n  input_label_cols = ['is_returned']\n) AS\nSELECT\n  sale_price,\n  EXTRACT(DAYOFWEEK FROM created_at) AS order_dow,\n  status = 'Returned' AS is_returned\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nWHERE created_at >= TIMESTAMP('2023-01-01')\n  AND created_at <  TIMESTAMP('2024-01-01');",
        hint: "Returns are rare, so accuracy can look high even for a weak model — look at recall (how many real returns it caught). Replace `sql_sprint` with your dataset name."
      }
    },
    {
      id: "m15l02",
      title: "Demand forecasting with ARIMA_PLUS",
      minutes: 11,
      hook: "Inventory planning is a guessing game: order too much and stock gathers dust; order too little and shelves go empty. ARIMA_PLUS turns your daily sales history into a 30-day demand forecast — for every category at once — with a few lines of SQL.",
      sections: [
        { h: "Time series: one number per day", p: "A **time series** is a list of values over time: units sold per day, orders per week.\n**ARIMA_PLUS** is a BigQuery ML model built for this. It looks at the history and learns the **trend** (going up or down), **seasonality** (weekends busier, Diwali spikes) and then projects forward.\nUnlike linear_reg, you do not give it features — just dates and values." },
        { h: "The three time-series options", p: "• `time_series_timestamp_col` — the date/time column (DATE, DATETIME or TIMESTAMP).\n• `time_series_data_col` — the number to forecast (units, revenue).\n• `time_series_id_col` — optional; one forecast **per value** of this column (per category, per SKU, per store). One CREATE MODEL can train many series at once.", code: "CREATE OR REPLACE MODEL `my_dataset.demand_model`\nOPTIONS (\n  model_type = 'ARIMA_PLUS',\n  time_series_timestamp_col = 'sale_date',\n  time_series_data_col = 'units',\n  time_series_id_col = 'category'\n) AS\nSELECT sale_date, category, units\nFROM `my_dataset.daily_category_sales`;" },
        { h: "Prepare the input: one row per date per series", p: "The training SELECT should have **exactly one row per date per id** — so aggregate first with GROUP BY.\nWatch out for days with zero sales: if no row exists for that day, the model sees a *missing* day, not a zero. For inventory, a quiet day is a real 0 — fill gaps yourself (e.g. with `GENERATE_DATE_ARRAY` and a LEFT JOIN, then `COALESCE(units, 0)`)." },
        { h: "ML.FORECAST: look into the future", p: "`ML.FORECAST` takes the model and a STRUCT of settings:\n• `horizon` — how many future time points (30 = 30 days if your data is daily).\n• `confidence_level` — how wide the safety band is (0.9 = 90%).\nOutput columns include `forecast_timestamp`, `forecast_value`, `prediction_interval_lower_bound` and `prediction_interval_upper_bound`, plus your id column.", code: "SELECT category, forecast_timestamp, forecast_value,\n       prediction_interval_lower_bound,\n       prediction_interval_upper_bound\nFROM ML.FORECAST(\n  MODEL `my_dataset.demand_model`,\n  STRUCT(30 AS horizon, 0.9 AS confidence_level));" },
        { h: "From forecast to stock decision", p: "The forecast is the **middle guess**. The upper bound is your friend for **safety stock**: planning to the upper bound means you are less likely to run out.\nSum the next 30 days of `forecast_value` per category, compare with stock on hand → you get a rough **weeks of supply** and a reorder list.\nCaution: sales history shows what you *sold*, not what customers *wanted*. Days when the shelf was empty pull the forecast down." }
      ],
      example: {
        sql: "CREATE OR REPLACE MODEL `my_dataset.cat_demand`\nOPTIONS (\n  model_type = 'ARIMA_PLUS',\n  time_series_timestamp_col = 'sale_date',\n  time_series_data_col = 'units',\n  time_series_id_col = 'category'\n) AS\nSELECT\n  DATE(oi.created_at) AS sale_date,\n  p.category,\n  COUNT(*) AS units\nFROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\nJOIN `bigquery-public-data.thelook_ecommerce.products` AS p\n  ON p.id = oi.product_id\nWHERE p.category IN ('Jeans', 'Sweaters')\n  AND oi.created_at >= TIMESTAMP('2023-01-01')\n  AND oi.created_at <  TIMESTAMP('2024-01-01')\nGROUP BY sale_date, p.category;\n\nSELECT category, DATE(forecast_timestamp) AS day,\n       ROUND(forecast_value, 1) AS units,\n       ROUND(prediction_interval_upper_bound, 1) AS units_high\nFROM ML.FORECAST(MODEL `my_dataset.cat_demand`,\n                 STRUCT(30 AS horizon, 0.9 AS confidence_level))\nORDER BY category, day;",
        explain: "Training input: one row per day per category — each order_items row is one unit, so COUNT(*) = units sold.\nOnly 2 categories and 1 year keeps training cheap.\ntime_series_id_col = 'category' → BigQuery trains one series for Jeans and one for Sweaters in a single model.\nML.FORECAST returns 30 future days per category with a 90% band. Values below are illustrative.",
        result: { cols: ["category", "day", "units", "units_high"], rows: [["Jeans", "2024-01-01", 31.4, 42.0], ["Jeans", "2024-01-02", 30.9, 41.7], ["Sweaters", "2024-01-01", 27.2, 36.8]] }
      },
      bigquery: "ARIMA_PLUS automatically handles things like trend, seasonality, holiday effects (with the `holiday_region` option) and outlier spikes, and searches for good ARIMA settings itself (auto_arima). Use `ML.EVALUATE` (or `ML.ARIMA_EVALUATE`) to inspect the fitted series and `ML.EXPLAIN_FORECAST` to see the forecast split into trend and seasonal parts. Training many series (e.g. every SKU) costs more — start with a few categories in the Sandbox.",
      mistakes: [
        "Feeding raw order rows instead of one row per date per id — fix: GROUP BY date (and id) before training.",
        "Swapping the options: putting the date in time_series_data_col — fix: timestamp_col = the date, data_col = the number.",
        "Expecting horizon to mean days when the data is weekly — fix: horizon counts time points of your data's frequency (weekly data → weeks).",
        "Ignoring missing days with zero sales — fix: build a full date spine and COALESCE(units, 0)."
      ],
      remember: [
        "ARIMA_PLUS = forecasting a number over time, no features needed.",
        "timestamp_col = when, data_col = how many, id_col = for which series.",
        "ML.FORECAST(MODEL m, STRUCT(30 AS horizon, 0.9 AS confidence_level)).",
        "Plan safety stock with the upper prediction bound.",
        "Sales ≠ demand when shelves were empty."
      ],
      quiz: [
        { type: "mcq", q: "You want a separate forecast for every distribution center in one model. Which option do you set?", options: ["time_series_data_col", "time_series_id_col", "input_label_cols", "num_clusters"], answer: 1, why: "time_series_id_col splits the data into one series per value, so one CREATE MODEL trains a forecast per DC. data_col is the number being forecast." },
        { type: "fill", q: "Complete the forecast call for 30 future points.", code: "SELECT * FROM ML.FORECAST(MODEL `ds.demand`, STRUCT(30 AS ___, 0.9 AS confidence_level))", answer: "horizon", why: "horizon = how many future time points to forecast. confidence_level sets the width of the prediction band." },
        { type: "tf", q: "ARIMA_PLUS needs you to list feature columns like price and category, just like linear_reg.", answer: false, why: "ARIMA_PLUS learns from the history of one value over time. You give it a timestamp column, a data column and optionally an id column — no feature list." },
        { type: "predict", q: "Your daily sales table has no row on days with zero sales. What does ARIMA_PLUS see for those days?", code: "SELECT sale_date, units\nFROM `ds.daily_sales`\n-- 2024-03-05 has no row because nothing sold", options: ["A sale of 0 units", "A missing time point, not a zero", "An error: training fails", "The average of all days"], answer: 1, why: "No row means no data point. The model treats it as missing rather than as a real zero. For inventory you usually want zeros, so fill the gaps with a date spine and COALESCE." },
        { type: "bug", q: "Why will this model be wrong?", code: "CREATE OR REPLACE MODEL `ds.demand`\nOPTIONS (model_type = 'ARIMA_PLUS',\n         time_series_timestamp_col = 'units',\n         time_series_data_col = 'sale_date') AS\nSELECT sale_date, units FROM `ds.daily_sales`;", options: ["ARIMA_PLUS needs input_label_cols", "The timestamp and data columns are swapped", "sale_date must be a STRING", "horizon is missing from OPTIONS so it fails"], answer: 1, why: "timestamp_col must be the date and data_col the number to forecast. Here they are reversed. horizon is optional in CREATE MODEL (it has a default) and is usually set in ML.FORECAST." },
        { type: "mcq", q: "For safety stock, which ML.FORECAST column is most useful?", options: ["forecast_timestamp", "prediction_interval_upper_bound", "standard_error only", "prediction_interval_lower_bound"], answer: 1, why: "Planning to the upper bound covers higher-than-expected demand, so you run out less often. The lower bound is the optimistic-for-stock side and would under-stock." },
        { type: "order", q: "Put these forecasting steps in the correct order", items: ["Aggregate to one row per date per category", "Fill missing dates with 0", "CREATE MODEL with ARIMA_PLUS", "ML.FORECAST with a horizon", "Compare forecast to stock on hand"], why: "Clean, complete input first; then train; then forecast; then turn the forecast into an inventory decision." }
      ],
      cards: [
        { f: "BQML model type for time-series forecasting?", b: "'ARIMA_PLUS'" },
        { f: "Option for the date column in ARIMA_PLUS?", b: "time_series_timestamp_col" },
        { f: "Option for the value to forecast?", b: "time_series_data_col" },
        { f: "Option to forecast many series at once?", b: "time_series_id_col" },
        { f: "ML.FORECAST settings STRUCT?", b: "STRUCT(30 AS horizon, 0.9 AS confidence_level)" },
        { f: "Column holding the forecast number?", b: "forecast_value" }
      ],
      mission: {
        title: "Mission: 30-day demand for two categories",
        steps: [
          "Run the starter query (replace `sql_sprint` with your dataset). It trains on one year of daily units for 2 categories only.",
          "Run ML.FORECAST with STRUCT(30 AS horizon, 0.9 AS confidence_level).",
          "SUM(forecast_value) and SUM(prediction_interval_upper_bound) per category — that is your expected vs safe 30-day demand.",
          "Bonus: rebuild the input with a GENERATE_DATE_ARRAY date spine so zero-sale days become 0, retrain and compare."
        ],
        sql: "CREATE OR REPLACE MODEL `sql_sprint.cat_demand`\nOPTIONS (\n  model_type = 'ARIMA_PLUS',\n  time_series_timestamp_col = 'sale_date',\n  time_series_data_col = 'units',\n  time_series_id_col = 'category'\n) AS\nSELECT\n  DATE(oi.created_at) AS sale_date,\n  p.category,\n  COUNT(*) AS units\nFROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\nJOIN `bigquery-public-data.thelook_ecommerce.products` AS p\n  ON p.id = oi.product_id\nWHERE p.category IN ('Jeans', 'Sweaters')\n  AND oi.created_at >= TIMESTAMP('2023-01-01')\n  AND oi.created_at <  TIMESTAMP('2024-01-01')\nGROUP BY sale_date, p.category;",
        hint: "For step 3: SELECT category, SUM(forecast_value), SUM(prediction_interval_upper_bound) FROM ML.FORECAST(...) GROUP BY category."
      }
    },
    {
      id: "m15l03",
      title: "Clustering customers with k-means",
      minutes: 10,
      hook: "Marketing asks: \"What kinds of customers do we have?\" Nobody gave you labels — you have to discover groups. k-means finds natural groups (bargain hunters, big spenders, one-timers) so each can get its own offer or stock plan.",
      sections: [
        { h: "No label: let the data find groups", p: "Regression guesses a known answer. **Clustering** has no answer column — it groups rows that look alike.\nAnalogy: tipping a box of mixed items onto a table and sorting them into piles by how similar they look.\n**k-means** needs one decision from you: **k**, the number of piles (`num_clusters`). Each pile has a centre point called a **centroid**." },
        { h: "Build one row per customer first", p: "Clustering works on **features per thing you want to group**. To cluster customers you need one row per customer: number of orders, total spend, average item price, days since last order.\nThat is a GROUP BY user_id. Then **leave user_id out of the training SELECT** — remember, every column you select becomes a feature." },
        { h: "CREATE MODEL with kmeans", p: "Set `model_type = 'kmeans'` and `num_clusters`. No `input_label_cols`.", code: "CREATE OR REPLACE MODEL `my_dataset.customer_segments`\nOPTIONS (model_type = 'kmeans', num_clusters = 4) AS\nSELECT orders, total_spend, avg_item_price\nFROM `my_dataset.customer_features`;" },
        { h: "ML.PREDICT returns centroid_id", p: "`ML.PREDICT` on a k-means model adds **centroid_id** — the cluster number each row belongs to (1 to k). It also returns the distances to centroids. Extra columns you pass, like user_id, come through untouched so you can join back.\n`ML.CENTROIDS(MODEL ...)` shows each centroid's feature values — that is how you *name* clusters (\"cluster 3 = high spend, few orders\").", code: "SELECT user_id, centroid_id\nFROM ML.PREDICT(MODEL `my_dataset.customer_segments`,\n  (SELECT user_id, orders, total_spend, avg_item_price\n   FROM `my_dataset.customer_features`));" },
        { h: "Feature preprocessing basics", p: "k-means measures **distance**. If spend is in thousands and orders is 1–10, spend dominates.\n• **Scaling**: for kmeans BigQuery standardizes numeric features by default (`standardize_features`), so they are on a similar scale.\n• **Categories**: STRING features are one-hot encoded automatically.\n• **Skew**: a few huge spenders can pull centroids — consider caps or LOG().\n• **TRANSFORM** clause lets you put preprocessing *inside* the model (e.g. `ML.STANDARD_SCALER`), so ML.PREDICT applies the same steps automatically." }
      ],
      example: {
        sql: "WITH customer_features AS (\n  SELECT\n    user_id,\n    COUNT(DISTINCT order_id) AS orders,\n    SUM(sale_price) AS total_spend,\n    AVG(sale_price) AS avg_item_price\n  FROM `bigquery-public-data.thelook_ecommerce.order_items`\n  WHERE status = 'Complete'\n  GROUP BY user_id\n)\nSELECT centroid_id, COUNT(*) AS customers,\n       ROUND(AVG(total_spend), 0) AS avg_spend\nFROM ML.PREDICT(MODEL `my_dataset.customer_segments`,\n                (SELECT * FROM customer_features))\nGROUP BY centroid_id\nORDER BY avg_spend DESC;",
        explain: "The CTE builds one row per customer with three features.\nML.PREDICT assigns each customer a centroid_id. user_id is passed through (the model was trained without it).\nThe outer query profiles each cluster: how many customers and their average spend.\nNumbers are illustrative — they depend on your trained model.",
        result: { cols: ["centroid_id", "customers", "avg_spend"], rows: [[3, 1850, 412], [1, 6120, 158], [4, 9800, 71], [2, 14300, 38]] }
      },
      bigquery: "BigQuery k-means: `model_type='kmeans'`, `num_clusters` sets k, numeric features are standardized by default, STRING features are one-hot encoded. `ML.EVALUATE` returns `davies_bouldin_index` (lower is better) and `mean_squared_distance` — handy for comparing different k values. `ML.CENTROIDS` lists centroid feature values. The centroid numbers themselves are just labels; retraining can renumber them.",
      mistakes: [
        "Including user_id as a feature — fix: leave IDs out of training; pass them to ML.PREDICT only to join back.",
        "Training on raw order rows instead of one row per customer — fix: aggregate to the grain you want to cluster.",
        "Assuming centroid_id 1 means 'best customers' — fix: the number is arbitrary; read ML.CENTROIDS and name clusters yourself.",
        "Picking k randomly once — fix: try a few k values and compare ML.EVALUATE plus business sense."
      ],
      remember: [
        "k-means = unsupervised grouping, no label.",
        "num_clusters = k = how many groups.",
        "ML.PREDICT on kmeans gives centroid_id.",
        "One row per thing you cluster; no IDs as features.",
        "Distance-based → scale matters; BQML standardizes by default."
      ],
      quiz: [
        { type: "mcq", q: "Which column does ML.PREDICT add for a k-means model?", options: ["predicted_label", "cluster_name", "forecast_value", "centroid_id"], answer: 3, why: "k-means assigns each row to its nearest centroid and returns centroid_id. There is no label, so no predicted_<label>." },
        { type: "fill", q: "Complete the option that sets k.", code: "OPTIONS (model_type = 'kmeans', ___ = 4)", answer: "num_clusters", why: "num_clusters is k — how many groups k-means should find." },
        { type: "tf", q: "A k-means model needs input_label_cols.", answer: false, why: "Clustering is unsupervised: there is no known answer to learn from, so there is no label column." },
        { type: "bug", q: "What is wrong with this training query?", code: "CREATE OR REPLACE MODEL `ds.seg`\nOPTIONS (model_type = 'kmeans', num_clusters = 4) AS\nSELECT user_id, orders, total_spend\nFROM `ds.customer_features`;", options: ["kmeans cannot use numeric columns", "num_clusters must be at least 10", "user_id is used as a feature, so customers are grouped partly by their ID number", "CREATE MODEL needs a WHERE clause"], answer: 2, why: "Every selected column is a feature. user_id has no meaning as a distance, so it distorts the clusters. Keep it out of training; pass it through in ML.PREDICT instead." },
        { type: "mcq", q: "Why does feature scale matter for k-means?", options: ["It changes the number of clusters", "Distances are dominated by features with big numbers unless features are scaled", "BigQuery charges more for big numbers", "It does not matter at all"], answer: 1, why: "k-means groups by distance. A feature in thousands outweighs one in single digits. BQML standardizes numeric features by default for k-means to help with this." },
        { type: "predict", q: "You trained with 4 clusters. Which set of values can centroid_id take?", code: "SELECT DISTINCT centroid_id\nFROM ML.PREDICT(MODEL `ds.seg`, (SELECT * FROM `ds.customer_features`))\nORDER BY centroid_id;", options: ["0, 1, 2, 3", "1, 2, 3, 4", "Any customer's user_id", "'A', 'B', 'C', 'D'"], answer: 1, why: "BigQuery numbers centroids starting at 1, so with num_clusters = 4 you see 1 to 4 (if every cluster got members)." },
        { type: "order", q: "Put these segmentation steps in the correct order", items: ["Aggregate to one row per customer", "Train kmeans without the ID column", "ML.PREDICT to get centroid_id per customer", "Read ML.CENTROIDS and name each cluster"], why: "Features first, train, assign, then interpret. Naming comes last because centroid numbers have no meaning until you look at them." }
      ],
      cards: [
        { f: "model_type for clustering?", b: "'kmeans'" },
        { f: "Option for number of clusters?", b: "num_clusters" },
        { f: "What does ML.PREDICT add for kmeans?", b: "centroid_id (plus distances to centroids)" },
        { f: "Function to see each centroid's feature values?", b: "ML.CENTROIDS(MODEL ...)" },
        { f: "Does kmeans have a label?", b: "No — it is unsupervised." },
        { f: "Clause to embed preprocessing inside a BQML model?", b: "TRANSFORM(...)" }
      ],
      mission: {
        title: "Mission: Find your customer tribes",
        steps: [
          "Run the starter query to train a 4-cluster model on one year of completed items (replace `sql_sprint`).",
          "Run SELECT * FROM ML.CENTROIDS(MODEL `sql_sprint.customer_segments`) and describe each cluster in one sentence.",
          "Run ML.EVALUATE and note davies_bouldin_index. Retrain with num_clusters = 3 and 5 and compare.",
          "Bonus: count customers per centroid_id with ML.PREDICT, passing user_id through."
        ],
        sql: "CREATE OR REPLACE MODEL `sql_sprint.customer_segments`\nOPTIONS (model_type = 'kmeans', num_clusters = 4) AS\nSELECT\n  COUNT(DISTINCT order_id) AS orders,\n  SUM(sale_price) AS total_spend,\n  AVG(sale_price) AS avg_item_price\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nWHERE status = 'Complete'\n  AND created_at >= TIMESTAMP('2023-01-01')\n  AND created_at <  TIMESTAMP('2024-01-01')\nGROUP BY user_id;",
        hint: "GROUP BY user_id without selecting user_id is legal — you get one row per customer but the ID is not a feature. Lower davies_bouldin_index = tighter, better-separated clusters."
      }
    },
    {
      id: "m15l04",
      title: "GEOGRAPHY: points, distances, nearest warehouse",
      minutes: 10,
      hook: "\"Which warehouse should ship this order?\" \"Which stores are within 50 km of a DC?\" Distance questions drive delivery cost and stock placement. BigQuery has a GEOGRAPHY type that does the earth-curve maths for you.",
      sections: [
        { h: "GEOGRAPHY: a place on the globe", p: "A **GEOGRAPHY** value is a point, line or shape on Earth. Most retail work uses **points**: a store, a DC, a customer.\nYou build a point from two numbers with `ST_GEOGPOINT(longitude, latitude)`.\n⚠️ **Longitude first!** Think \"x then y\": longitude is east–west (x), latitude is north–south (y). Most maps write lat, long — BigQuery wants long, lat.", code: "SELECT name,\n  ST_GEOGPOINT(longitude, latitude) AS location\nFROM `bigquery-public-data.thelook_ecommerce.distribution_centers`;" },
        { h: "ST_DISTANCE: how far, in metres", p: "`ST_DISTANCE(point_a, point_b)` returns the shortest distance along the Earth's surface in **metres** (FLOAT64). Divide by 1000 for km.\nIt is straight-line (\"as the crow flies\"), not road distance — good for ranking and rough cost, not for delivery ETAs.", code: "SELECT ROUND(ST_DISTANCE(\n  ST_GEOGPOINT(-89.97, 35.12),   -- Memphis\n  ST_GEOGPOINT(-87.68, 41.84)    -- Chicago\n) / 1000) AS km;" },
        { h: "ST_DWITHIN: is it within X metres?", p: "`ST_DWITHIN(a, b, distance_in_metres)` returns TRUE if the two are within that distance. Use it in WHERE or JOIN ON for \"everything within 100 km\".\nIt reads more clearly than `ST_DISTANCE(a, b) <= 100000` and is the idiomatic way to write a radius filter.", code: "WHERE ST_DWITHIN(store_geo, dc_geo, 100000)  -- 100 km" },
        { h: "Nearest DC pattern", p: "To find the nearest DC for each customer:\n1. CROSS JOIN customers to DCs (every pair). thelook has only a handful of DCs, so this is small.\n2. Compute ST_DISTANCE for each pair.\n3. Keep the closest per customer with ROW_NUMBER() OVER (PARTITION BY customer ORDER BY distance) = 1.\nWith many points on both sides, avoid giant cross joins — filter with ST_DWITHIN first." }
      ],
      example: {
        sql: "WITH customers AS (\n  SELECT 'Dallas' AS city, ST_GEOGPOINT(-96.797, 32.7767) AS geo UNION ALL\n  SELECT 'Atlanta', ST_GEOGPOINT(-84.388, 33.749) UNION ALL\n  SELECT 'Boston',  ST_GEOGPOINT(-71.0589, 42.3601)\n),\npairs AS (\n  SELECT\n    c.city,\n    dc.name AS dc_name,\n    ST_DISTANCE(c.geo, ST_GEOGPOINT(dc.longitude, dc.latitude)) / 1000 AS km,\n    ROW_NUMBER() OVER (\n      PARTITION BY c.city\n      ORDER BY ST_DISTANCE(c.geo, ST_GEOGPOINT(dc.longitude, dc.latitude))\n    ) AS rn\n  FROM customers AS c\n  CROSS JOIN `bigquery-public-data.thelook_ecommerce.distribution_centers` AS dc\n)\nSELECT city, dc_name, ROUND(km) AS km\nFROM pairs\nWHERE rn = 1\nORDER BY city;",
        explain: "customers: three sample customer locations as points (longitude first!).\npairs: every customer × every DC, with the distance in km and a rank (1 = closest) per city.\nFinal SELECT keeps only rank 1 — the nearest DC. Distances are approximate and DC names come from the table.",
        result: { cols: ["city", "dc_name", "km"], rows: [["Atlanta", "Savannah GA", 361], ["Boston", "Port Authority of New York/New Jersey NY/NJ", 297], ["Dallas", "Houston TX", 362]] }
      },
      bigquery: "BigQuery GEOGRAPHY uses the WGS84 coordinate system and measures on the Earth's surface, so distances are in metres — not 'degrees' like a flat GEOMETRY type in some other databases. Function names follow the ST_ standard (ST_GEOGPOINT, ST_DISTANCE, ST_DWITHIN, ST_ASTEXT…). ST_GEOGPOINT errors if latitude is outside −90 to 90, which often reveals swapped arguments. Results with a GEOGRAPHY column can be shown on a map in BigQuery's visualisation tools.",
      mistakes: [
        "ST_GEOGPOINT(latitude, longitude) — fix: it is ST_GEOGPOINT(longitude, latitude). Swapped points land in the wrong place (or error if the value exceeds ±90).",
        "Reading ST_DISTANCE as km — fix: it returns metres; divide by 1000.",
        "Using straight-line distance as delivery time — fix: it ignores roads; use it for ranking and rough cost only.",
        "Cross joining millions of customers to millions of stores — fix: pre-filter with ST_DWITHIN or reduce one side."
      ],
      remember: [
        "ST_GEOGPOINT(longitude, latitude) — x before y.",
        "ST_DISTANCE returns metres.",
        "ST_DWITHIN(a, b, metres) = radius filter.",
        "Nearest = CROSS JOIN + ST_DISTANCE + ROW_NUMBER() = 1."
      ],
      quiz: [
        { type: "mcq", q: "Which call builds the point for a DC correctly?", options: ["ST_GEOGPOINT(latitude, longitude)", "ST_GEOGPOINT(longitude, latitude)", "ST_POINT(lat, long)", "GEOGRAPHY(latitude, longitude)"], answer: 1, why: "BigQuery's ST_GEOGPOINT takes longitude first (x), then latitude (y). Swapping is the classic bug." },
        { type: "tf", q: "ST_DISTANCE between two GEOGRAPHY points returns kilometres.", answer: false, why: "It returns metres. Divide by 1000 for km." },
        { type: "fill", q: "Keep stores within 50 km of the DC.", code: "WHERE ___(store_geo, dc_geo, 50000)", answer: "ST_DWITHIN", why: "ST_DWITHIN(a, b, metres) is TRUE when the two geographies are within that distance. 50 km = 50000 metres." },
        { type: "predict", q: "Roughly what does this return?", code: "SELECT ROUND(ST_DISTANCE(\n  ST_GEOGPOINT(0, 0),\n  ST_GEOGPOINT(0, 1)) / 1000) AS km;", options: ["1", "About 111", "About 111000", "NULL"], answer: 1, why: "One degree of latitude is about 111 km. ST_DISTANCE gives ~111,000 metres; dividing by 1000 gives ~111 km." },
        { type: "bug", q: "These points end up in Antarctica or error out. Why?", code: "SELECT ST_GEOGPOINT(latitude, longitude) AS geo\nFROM `bigquery-public-data.thelook_ecommerce.distribution_centers`;", options: ["distribution_centers has no coordinates", "The arguments are swapped: it must be longitude, latitude", "GEOGRAPHY needs CAST to STRING", "ST_GEOGPOINT only works on DATE columns"], answer: 1, why: "US longitudes are around −70 to −120. Passed as latitude, values below −90 are invalid (error) and others land far south. Correct: ST_GEOGPOINT(longitude, latitude)." },
        { type: "order", q: "Put the nearest-DC steps in the correct order", items: ["Build GEOGRAPHY points for customers and DCs", "CROSS JOIN customers to DCs", "Compute ST_DISTANCE per pair", "ROW_NUMBER per customer ordered by distance", "Keep rows where rank = 1"], why: "Points first, then every pair, then distances, then rank, then filter to the closest." }
      ],
      cards: [
        { f: "Argument order of ST_GEOGPOINT?", b: "(longitude, latitude)" },
        { f: "Unit of ST_DISTANCE?", b: "Metres" },
        { f: "Function for 'within X metres'?", b: "ST_DWITHIN(a, b, metres)" },
        { f: "BigQuery type for places on Earth?", b: "GEOGRAPHY" },
        { f: "Pattern for nearest location?", b: "CROSS JOIN + ST_DISTANCE + ROW_NUMBER() = 1" }
      ],
      mission: {
        title: "Mission: Which DC is closest to each DC?",
        steps: [
          "Run the starter query: it pairs every DC with every other DC and measures distance.",
          "Add ROW_NUMBER() OVER (PARTITION BY a.name ORDER BY km) and keep rank 1 — each DC's nearest neighbour (a backup shipper).",
          "Add a column with ST_DWITHIN(a_geo, b_geo, 500000) to flag pairs within 500 km.",
          "Bonus: swap the arguments in ST_GEOGPOINT on purpose and watch it break — then fix it."
        ],
        sql: "WITH dc AS (\n  SELECT name, ST_GEOGPOINT(longitude, latitude) AS geo\n  FROM `bigquery-public-data.thelook_ecommerce.distribution_centers`\n)\nSELECT\n  a.name AS dc,\n  b.name AS other_dc,\n  ROUND(ST_DISTANCE(a.geo, b.geo) / 1000) AS km\nFROM dc AS a\nCROSS JOIN dc AS b\nWHERE a.name != b.name\nORDER BY dc, km;",
        hint: "This table is tiny, so the query costs almost nothing. Wrap the starter in a CTE before adding ROW_NUMBER, then filter WHERE rn = 1."
      }
    }
  ]
});

// ───────────────────────────── m16 Data Modeling ─────────────────────────────
window.CURRICULUM.push({
  id: "m16", order: 16, title: "Data Modeling: Think Like an Engineer", emoji: "🏛️", color: "#FEE440",
  tagline: "Analysts write queries; engineers design tables that make every query easy and correct.",
  lessons: [
    {
      id: "m16l01",
      title: "Grain: one row per what?",
      minutes: 8,
      hook: "The most common reason numbers \"don't match\" is that someone misunderstood what one row means. In data engineer interviews, \"What is the grain of this table?\" is often the very first question.",
      sections: [
        { h: "Grain = what one row represents", p: "**Grain** is the answer to: \"One row per **what**?\"\n• `orders` → one row per order.\n• `order_items` → one row per item in an order.\n• A daily stock snapshot → one row per SKU per store per day.\nAnalogy: an inventory register. If one line is \"one carton\" but someone counts lines as \"products\", every total is wrong." },
        { h: "Say the grain out loud before writing SQL", p: "Before any join or SUM, write a comment like `-- grain: one row per order_id`.\nIf you join orders (1 row per order) to order_items (many per order), the result's grain becomes **one row per item**. Summing an order-level column after that join double counts — the fan-out trap from the Joins module." },
        { h: "Primary key = the columns that make a row unique", p: "The **primary key** is the column (or set of columns) that is unique at the grain.\n• Single key: `order_id`.\n• Composite key: `(sku, store_id, snapshot_date)` for a daily stock table.\nIf the key is not unique, your idea of the grain is wrong — or the data has duplicates." },
        { h: "Prove it: the uniqueness check", p: "Group by the key and look for counts above 1. **Zero rows back = unique.**", code: "SELECT order_id, COUNT(*) AS n\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nGROUP BY order_id\nHAVING COUNT(*) > 1;" },
        { h: "Quick one-line version", p: "Compare total rows with distinct keys. If they are equal, the key is unique.\nFor a composite key, use the GROUP BY ... HAVING check with all key columns.", code: "SELECT\n  COUNT(*) AS row_count,\n  COUNT(DISTINCT id) AS distinct_ids\nFROM `bigquery-public-data.thelook_ecommerce.order_items`;" }
      ],
      example: {
        sql: "SELECT\n  COUNT(*) AS item_rows,\n  COUNT(DISTINCT id) AS distinct_item_ids,\n  COUNT(DISTINCT order_id) AS distinct_orders\nFROM `bigquery-public-data.thelook_ecommerce.order_items`;",
        explain: "item_rows = distinct_item_ids → id is unique, so the grain is one row per order item.\ndistinct_orders is smaller → order_id repeats, so order_id is NOT a key of this table.\nNumbers are illustrative; thelook is regenerated over time.",
        result: { cols: ["item_rows", "distinct_item_ids", "distinct_orders"], rows: [[181000, 181000, 125000]] }
      },
      bigquery: "BigQuery does not enforce uniqueness — you can declare a PRIMARY KEY only as NOT ENFORCED, so duplicates can still get in (more in lesson 4). That makes uniqueness checks your job. Checks like COUNT(DISTINCT) scan the key columns only, so they are cheap on BigQuery's columnar storage. For very large tables, APPROX_COUNT_DISTINCT is cheaper but approximate — do not use it to *prove* uniqueness.",
      mistakes: [
        "Assuming order_id is unique in order_items — fix: it repeats once per item; the key is id.",
        "Joining two tables and summing without restating the new grain — fix: write the grain of every CTE in a comment.",
        "Using APPROX_COUNT_DISTINCT to prove uniqueness — fix: use exact COUNT(DISTINCT) or GROUP BY ... HAVING COUNT(*) > 1."
      ],
      remember: [
        "Grain = one row per what?",
        "Primary key = the columns unique at that grain.",
        "Uniqueness test: GROUP BY key HAVING COUNT(*) > 1 → expect 0 rows.",
        "Joins can change the grain — restate it after every join."
      ],
      quiz: [
        { type: "mcq", q: "What is the grain of thelook `order_items`?", options: ["One row per order", "One row per user", "One row per item in an order", "One row per product"], answer: 2, why: "Each row is one item (id) belonging to an order. An order with 3 items has 3 rows, so order_id repeats." },
        { type: "tf", q: "If GROUP BY order_id HAVING COUNT(*) > 1 returns zero rows, order_id is unique in that table.", answer: true, why: "No key appears more than once, so every order_id is unique." },
        { type: "fill", q: "Complete the duplicate-key check.", code: "SELECT sku, COUNT(*) FROM `ds.dim_product`\nGROUP BY sku\n___ COUNT(*) > 1;", answer: "HAVING", why: "HAVING filters groups after aggregation. WHERE cannot use COUNT(*)." },
        { type: "predict", q: "What does this return?", code: "SELECT COUNT(*) AS n_rows, COUNT(DISTINCT order_id) AS n_orders\nFROM t;", table: { name: "t", cols: ["id", "order_id"], rows: [[1, 100], [2, 100], [3, 101], [4, 102]] }, options: ["4, 4", "3, 3", "4, 3", "3, 4"], answer: 2, why: "4 rows, but order_id 100 appears twice, so only 3 distinct orders. order_id is not a key of t; id is." },
        { type: "mcq", q: "A daily stock snapshot has one row per SKU per store per day. What is the primary key?", options: ["sku", "(sku, store_id)", "snapshot_date", "(sku, store_id, snapshot_date)"], answer: 3, why: "All three columns together identify one row. Any subset repeats — e.g. the same SKU in the same store appears every day." },
        { type: "bug", q: "Items per order look too high (a 3-item order shows 9). What is wrong?", code: "SELECT o.order_id, SUM(o.num_of_item) AS items\nFROM `bigquery-public-data.thelook_ecommerce.orders` AS o\nJOIN `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  ON oi.order_id = o.order_id\nGROUP BY o.order_id;", options: ["JOIN should be CROSS JOIN", "The join changed the grain to one row per item, so the order-level num_of_item is summed once per item", "num_of_item is a STRING", "GROUP BY must come before JOIN"], answer: 1, why: "After the join there is a row per item. num_of_item is an order-level value, so summing it repeats it per item. Aggregate at the right grain, or skip the join." }
      ],
      cards: [
        { f: "What is grain?", b: "What one row represents — one row per what." },
        { f: "Primary key?", b: "Column(s) unique at the table's grain." },
        { f: "Composite key?", b: "A key made of several columns together." },
        { f: "SQL to find duplicate keys?", b: "GROUP BY key HAVING COUNT(*) > 1" },
        { f: "Grain of thelook order_items?", b: "One row per order item (key: id)." }
      ],
      mission: {
        title: "Mission: Grain detective",
        steps: [
          "Run the starter query on products: is id unique? Is sku unique?",
          "Run the same check on inventory_items for id, and for product_id — which one is a key?",
          "Write one sentence for each table: \"one row per ___, key = ___\".",
          "Bonus: check whether (order_id, product_id) is unique in order_items."
        ],
        sql: "SELECT\n  COUNT(*) AS row_count,\n  COUNT(DISTINCT id) AS distinct_id,\n  COUNT(DISTINCT sku) AS distinct_sku\nFROM `bigquery-public-data.thelook_ecommerce.products`;",
        hint: "If row_count = distinct count, that column is unique. For the bonus, use GROUP BY order_id, product_id HAVING COUNT(*) > 1."
      }
    },
    {
      id: "m16l02",
      title: "Star schema: facts and dimensions",
      minutes: 10,
      hook: "Almost every retail data warehouse is built as a star schema. If you can sketch fact_sales with its dimensions on a whiteboard, you can pass a large share of analytics-engineering design interviews.",
      sections: [
        { h: "Facts = events you measure", p: "A **fact table** records business **events**: a sale, a stock movement, a return.\nIt is long and thin: many rows, mostly **keys** and **measures**.\n**Measures** are numbers you add up: quantity, sales_amount, cost.\nExample grain: `fact_sales` = one row per product per store per receipt line." },
        { h: "Dimensions = the who, what, where, when", p: "A **dimension table** describes things: products, stores, dates, customers.\nIt is short and wide: fewer rows, many descriptive **attributes** — brand, category, city, region, is_weekend.\nAttributes are what you **group by and filter on**. Measures are what you **sum**." },
        { h: "The star shape", p: "Put the fact in the middle, dimensions around it, each joined by a key:\n• fact_sales.product_id → dim_product\n• fact_sales.store_id → dim_store\n• fact_sales.date_key → dim_date\nIt looks like a star ⭐. Every report is the same pattern: fact JOIN dims, GROUP BY attributes, SUM measures.", code: "SELECT d.month_name, s.region, p.category,\n       SUM(f.sales_amount) AS revenue\nFROM `my_dataset.fact_sales` AS f\nJOIN `my_dataset.dim_date`    AS d ON d.date_key = f.date_key\nJOIN `my_dataset.dim_store`   AS s ON s.store_id = f.store_id\nJOIN `my_dataset.dim_product` AS p ON p.product_id = f.product_id\nGROUP BY d.month_name, s.region, p.category;" },
        { h: "dim_date: the calendar table", p: "A date dimension has one row per day with handy attributes: week start, month name, is_weekend, festival flags, fiscal year.\nYou build it once with `GENERATE_DATE_ARRAY` and never write messy date logic again.", code: "SELECT\n  d AS date_key,\n  FORMAT_DATE('%B', d) AS month_name,\n  DATE_TRUNC(d, WEEK(MONDAY)) AS week_start,\n  EXTRACT(DAYOFWEEK FROM d) IN (1, 7) AS is_weekend\nFROM UNNEST(GENERATE_DATE_ARRAY('2024-01-01', '2024-12-31')) AS d;" },
        { h: "Additive vs non-additive measures", p: "• **Additive**: can be summed across everything — units sold, revenue.\n• **Semi-additive**: can be summed across stores but NOT across time — stock on hand (adding Monday's and Tuesday's stock is meaningless; take the last value or the average).\n• **Non-additive**: ratios like margin %. Store the parts (revenue, cost) and divide at the end." }
      ],
      example: {
        sql: "-- fact: one row per order item\nWITH fact_sales AS (\n  SELECT product_id, DATE(created_at) AS date_key, sale_price AS sales_amount\n  FROM `bigquery-public-data.thelook_ecommerce.order_items`\n  WHERE status = 'Complete'\n),\ndim_product AS (\n  SELECT id AS product_id, category, department\n  FROM `bigquery-public-data.thelook_ecommerce.products`\n)\nSELECT p.department, p.category,\n       COUNT(*) AS units,\n       ROUND(SUM(f.sales_amount), 0) AS revenue\nFROM fact_sales AS f\nJOIN dim_product AS p USING (product_id)\nGROUP BY p.department, p.category\nORDER BY revenue DESC\nLIMIT 3;",
        explain: "fact_sales holds keys (product_id, date_key) and a measure (sales_amount).\ndim_product holds attributes (category, department).\nJoin on the key, group by attributes, sum the measure — the star pattern.\nValues are illustrative.",
        result: { cols: ["department", "category", "units", "revenue"], rows: [["Men", "Outerwear & Coats", 2100, 305000], ["Men", "Jeans", 3100, 300000], ["Women", "Jeans", 2900, 260000]] }
      },
      bigquery: "Star schemas work well on BigQuery: dimension tables are usually small, and BigQuery handles joins to small tables efficiently. Partition big fact tables by date and cluster by common filter keys (e.g. store_id, product_id). Many teams also build a wide, denormalized 'mart' table on top of the star for dashboards (next lessons). In thelook, order_items behaves like a fact table and products/users/distribution_centers like dimensions.",
      mistakes: [
        "Putting descriptive text (category, brand name) in the fact table everywhere — fix: keep attributes in dimensions and join by key.",
        "Summing stock on hand across days — fix: it is semi-additive; take the closing value per period.",
        "Storing margin % in the fact and averaging it — fix: store revenue and cost, compute SUM(revenue - cost) / SUM(revenue).",
        "Forgetting a date dimension and repeating date logic in every query — fix: build dim_date once."
      ],
      remember: [
        "Fact = events + measures (numbers to sum).",
        "Dimension = descriptions + attributes (things to group/filter by).",
        "Star = fact in the middle, dims around it, joined by keys.",
        "Stock on hand is semi-additive: don't sum it over time."
      ],
      quiz: [
        { type: "mcq", q: "Which is a measure in fact_sales?", options: ["brand", "store_city", "quantity_sold", "month_name"], answer: 2, why: "Measures are numbers you add up. brand, store_city and month_name are descriptive attributes that live in dimensions." },
        { type: "tf", q: "Dimension tables are usually much larger (more rows) than fact tables.", answer: false, why: "Facts record every event, so they are the big ones. Dimensions describe things like products or stores — far fewer rows." },
        { type: "mcq", q: "Daily stock on hand per SKU — can you SUM it across days to get monthly stock?", options: ["Yes, it is fully additive", "No, it is semi-additive: sum across stores, but not across time", "Only with SUM(DISTINCT)", "Only if you use APPROX_SUM"], answer: 1, why: "Stock is a level, not a flow. Adding Monday's 10 and Tuesday's 10 does not mean 20 units. Use the closing or average value per month." },
        { type: "order", q: "Put a typical star-schema report query in the correct order of thinking", items: ["Start from the fact table", "JOIN the dimensions you need by key", "GROUP BY dimension attributes", "SUM the fact measures"], why: "Facts are the base; dimensions add context; attributes become groups; measures get aggregated." },
        { type: "predict", q: "What is the correct margin % for the whole table?", code: "SELECT ROUND(SUM(revenue - cost) / SUM(revenue) * 100) AS margin_pct\nFROM t;", table: { name: "t", cols: ["sku", "revenue", "cost"], rows: [["A", 100, 50], ["B", 900, 810]] }, options: ["50", "30", "14", "10"], answer: 2, why: "SUM(revenue - cost) = 50 + 90 = 140; SUM(revenue) = 1000 → 14%. Averaging the row margins (50% and 10%) would wrongly give 30%." },
        { type: "fill", q: "Generate one row per day for a date dimension.", code: "SELECT d AS date_key\nFROM UNNEST(___('2024-01-01', '2024-12-31')) AS d;", answer: "GENERATE_DATE_ARRAY", why: "GENERATE_DATE_ARRAY builds an array of dates; UNNEST turns it into rows — the base of dim_date." },
        { type: "bug", q: "The designer put this in fact_sales. What is the modeling problem?", code: "fact_sales(sale_id, product_id, product_name, brand, category,\n           store_id, store_city, store_region, qty, amount)", options: ["qty and amount should be STRING", "Product and store attributes are copied into the fact instead of living in dim_product and dim_store", "sale_id should be removed", "Facts must not have product_id"], answer: 1, why: "In a star schema the fact keeps keys and measures; descriptive attributes belong in dimensions. (Later you may build a denormalized mart on purpose — but the core star keeps them apart.)" }
      ],
      cards: [
        { f: "Fact table?", b: "Records events; holds keys + measures." },
        { f: "Dimension table?", b: "Describes things; holds attributes." },
        { f: "Measure vs attribute?", b: "Measure = number you sum; attribute = thing you group/filter by." },
        { f: "Semi-additive example?", b: "Stock on hand — sum across stores, not across days." },
        { f: "How to build dim_date in BigQuery?", b: "UNNEST(GENERATE_DATE_ARRAY(start, end))" }
      ],
      mission: {
        title: "Mission: Build a mini star",
        steps: [
          "Create views (CREATE VIEW works in the Sandbox) in your dataset: fact_sales from order_items, dim_product from products.",
          "Create dim_date with GENERATE_DATE_ARRAY for 2023.",
          "Write the star query: revenue by month_name and department for 2023.",
          "Bonus: add dim_user from users and break revenue down by country."
        ],
        sql: "CREATE OR REPLACE VIEW `sql_sprint.fact_sales` AS\nSELECT\n  id AS sale_id,\n  product_id,\n  user_id,\n  DATE(created_at) AS date_key,\n  sale_price AS sales_amount\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nWHERE status = 'Complete';",
        hint: "Views store no data, so they are free to create — you pay only when you query them. Join dim_date ON dim_date.date_key = fact_sales.date_key."
      }
    },
    {
      id: "m16l03",
      title: "Slowly changing dimensions: Type 1 vs Type 2",
      minutes: 11,
      hook: "A product moves from 'Casual' to 'Premium' in March. Should January's sales now count as Premium? Your answer decides whether history reports stay honest — and SCD Type 2 is a favourite interview topic.",
      sections: [
        { h: "Dimensions change slowly", p: "Attributes change over time: a store changes region, a SKU changes category, a customer moves city. These are **slowly changing dimensions** (SCD).\nThe question: when an attribute changes, what happens to the past?" },
        { h: "Type 1: overwrite (no history)", p: "Just replace the old value. Simple, one row per product.\nEffect: **all history** now shows the new value — January sales appear under 'Premium' too.\nGood for fixing typos or when history does not matter." },
        { h: "Type 2: add a new row (keep history)", p: "Keep the old row, close it, and add a new row. Extra columns:\n• `valid_from` — when this version started.\n• `valid_to` — when it ended (the current row uses NULL or a far-future date like `DATE '9999-12-31'`).\n• `is_current` — TRUE only for the latest version.\nNow the table's grain is **one row per product per version**, so product_id alone is no longer unique.", code: "-- dim_product_scd2\n-- product_id | category | valid_from | valid_to   | is_current\n-- 501        | Casual   | 2024-01-01 | 2024-03-01 | FALSE\n-- 501        | Premium  | 2024-03-01 | 9999-12-31 | TRUE" },
        { h: "Point-in-time join", p: "To see each sale with the category **as it was on the sale date**, join on the key AND the date range.\nUse `>= valid_from` and `< valid_to` (half-open range) so a date on the boundary matches exactly one version.", code: "SELECT f.sale_date, f.product_id, d.category, f.amount\nFROM fact_sales AS f\nJOIN dim_product_scd2 AS d\n  ON  d.product_id = f.product_id\n  AND f.sale_date >= d.valid_from\n  AND f.sale_date <  d.valid_to;" },
        { h: "Building Type 2 from a change log", p: "If you have a log of changes (product_id, category, changed_on), LEAD gives each version its end date:", code: "SELECT\n  product_id,\n  category,\n  changed_on AS valid_from,\n  COALESCE(LEAD(changed_on) OVER (PARTITION BY product_id ORDER BY changed_on),\n           DATE '9999-12-31') AS valid_to,\n  LEAD(changed_on) OVER (PARTITION BY product_id ORDER BY changed_on) IS NULL AS is_current\nFROM product_changes;" }
      ],
      example: {
        sql: "WITH dim_product_scd2 AS (\n  SELECT 501 AS product_id, 'Casual' AS category,\n         DATE '2024-01-01' AS valid_from, DATE '2024-03-01' AS valid_to UNION ALL\n  SELECT 501, 'Premium', DATE '2024-03-01', DATE '9999-12-31'\n),\nfact_sales AS (\n  SELECT 501 AS product_id, DATE '2024-01-15' AS sale_date, 40 AS amount UNION ALL\n  SELECT 501, DATE '2024-03-01', 60 UNION ALL\n  SELECT 501, DATE '2024-04-10', 70\n)\nSELECT f.sale_date, d.category, f.amount\nFROM fact_sales AS f\nJOIN dim_product_scd2 AS d\n  ON  d.product_id = f.product_id\n  AND f.sale_date >= d.valid_from\n  AND f.sale_date <  d.valid_to\nORDER BY f.sale_date;",
        explain: "Product 501 has two versions.\nThe Jan 15 sale falls in the Casual window.\nMar 1 is exactly the boundary: >= valid_from matches Premium, < valid_to excludes Casual — so exactly one match, no double count.\nApr 10 is Premium.",
        result: { cols: ["sale_date", "category", "amount"], rows: [["2024-01-15", "Casual", 40], ["2024-03-01", "Premium", 60], ["2024-04-10", "Premium", 70]] }
      },
      bigquery: "In production, SCD Type 2 is usually maintained with MERGE (DML — blocked in the free Sandbox) or with dbt snapshots / Dataform incremental tables, which add validity columns for you (dbt snapshots use dbt_valid_from and dbt_valid_to). In the Sandbox you can still practise by rebuilding the whole dimension with CREATE OR REPLACE TABLE ... AS SELECT from a change log. Use a far-future DATE like '9999-12-31' for open rows if you want simple range joins without NULL checks.",
      mistakes: [
        "Joining a Type 2 dimension on product_id only — fix: add the date-range condition, or filter is_current = TRUE when you want today's view; otherwise sales fan out once per version.",
        "Using BETWEEN valid_from AND valid_to — fix: BETWEEN includes both ends, so boundary dates match two versions; use >= and <.",
        "Leaving valid_to NULL and then using f.sale_date < d.valid_to — fix: the comparison with NULL is never TRUE, so current rows vanish; use a far-future date or COALESCE.",
        "Using Type 1 when finance needs historical reports — fix: choose Type 2 for attributes that change how history is reported."
      ],
      remember: [
        "Type 1 = overwrite, no history.",
        "Type 2 = new row per version with valid_from, valid_to, is_current.",
        "Point-in-time join: key AND date >= valid_from AND date < valid_to.",
        "Type 2 changes the grain: one row per key per version."
      ],
      quiz: [
        { type: "mcq", q: "A store moves from region 'North' to 'West'. You want last year's reports to still show 'North'. Which SCD type?", options: ["Type 1", "Type 2", "Either — no difference", "Neither; delete the store"], answer: 1, why: "Type 2 keeps the old version with its validity dates, so history stays as it was. Type 1 would overwrite and rewrite history to 'West'." },
        { type: "tf", q: "In a Type 2 dimension, product_id alone is still a unique key.", answer: false, why: "Each change adds a row, so product_id repeats. The key is (product_id, valid_from) or a surrogate version key." },
        { type: "predict", q: "How many rows does the join return for the sale on 2024-03-01?", code: "SELECT COUNT(*) FROM fact_sales f\nJOIN dim d ON d.product_id = f.product_id\n AND f.sale_date BETWEEN d.valid_from AND d.valid_to\nWHERE f.sale_date = DATE '2024-03-01';", table: { name: "dim", cols: ["product_id", "category", "valid_from", "valid_to"], rows: [[501, "Casual", "2024-01-01", "2024-03-01"], [501, "Premium", "2024-03-01", "9999-12-31"]] }, options: ["0", "1", "2", "3"], answer: 2, why: "BETWEEN includes both ends, so 2024-03-01 matches the Casual row (valid_to) AND the Premium row (valid_from) → 2 rows, a double count. Use >= valid_from AND < valid_to." },
        { type: "fill", q: "Find the end date of each version from a change log.", code: "___(changed_on) OVER (PARTITION BY product_id ORDER BY changed_on) AS valid_to", answer: "LEAD", why: "LEAD looks at the next row in the window — the next change date is when the current version ends." },
        { type: "bug", q: "Revenue doubled after joining the SCD2 dimension. Why?", code: "SELECT p.category, SUM(f.amount)\nFROM fact_sales f\nJOIN dim_product_scd2 p ON p.product_id = f.product_id\nGROUP BY p.category;", options: ["SUM cannot be used with joins", "The join is only on product_id, so each sale matches every version of the product", "category must be in the fact table", "GROUP BY needs product_id too"], answer: 1, why: "A Type 2 dimension has several rows per product. Without the date-range condition (or is_current = TRUE), sales fan out once per version." },
        { type: "order", q: "Put the Type 2 update steps in the correct order when a category changes", items: ["Detect the attribute changed for the key", "Close the current row: valid_to = change date, is_current = FALSE", "Insert a new row with the new value, valid_from = change date, is_current = TRUE"], why: "Close the old version first, then open the new one, so there is never a gap or overlap in validity." }
      ],
      cards: [
        { f: "SCD Type 1?", b: "Overwrite the value; no history." },
        { f: "SCD Type 2?", b: "Add a new row per change; keep history." },
        { f: "Type 2 helper columns?", b: "valid_from, valid_to, is_current" },
        { f: "Safe point-in-time condition?", b: "date >= valid_from AND date < valid_to" },
        { f: "Why avoid BETWEEN for SCD2 joins?", b: "It includes both ends → boundary dates match two versions." },
        { f: "Window function to derive valid_to?", b: "LEAD(changed_on) OVER (PARTITION BY key ORDER BY changed_on)" }
      ],
      mission: {
        title: "Mission: Time-travel product categories",
        steps: [
          "DML is blocked in the free sandbox — practise with CREATE OR REPLACE TABLE ... AS SELECT, or read along; DML works once billing is enabled (free tier still applies).",
          "Run the starter query: it turns a small change log into a Type 2 table in your dataset.",
          "Query it with a point-in-time join against a few made-up sales dates, including a boundary date.",
          "Bonus: change the join to BETWEEN and watch the boundary sale double count."
        ],
        sql: "CREATE OR REPLACE TABLE `sql_sprint.dim_product_scd2` AS\nWITH product_changes AS (\n  SELECT 501 AS product_id, 'Casual' AS category, DATE '2024-01-01' AS changed_on UNION ALL\n  SELECT 501, 'Premium', DATE '2024-03-01' UNION ALL\n  SELECT 502, 'Basics',  DATE '2024-01-01'\n)\nSELECT\n  product_id,\n  category,\n  changed_on AS valid_from,\n  COALESCE(LEAD(changed_on) OVER w, DATE '9999-12-31') AS valid_to,\n  LEAD(changed_on) OVER w IS NULL AS is_current\nFROM product_changes\nWINDOW w AS (PARTITION BY product_id ORDER BY changed_on);",
        hint: "The WINDOW clause names a window once so you can reuse it. Product 502 has only one version, so it is current with valid_to = 9999-12-31."
      }
    },
    {
      id: "m16l04",
      title: "Normalized vs denormalized vs nested + NOT ENFORCED keys",
      minutes: 10,
      hook: "App databases split data into many small tables; BigQuery often prefers fewer, wider, nested tables. Knowing *why* — and when joins are still fine — is a classic \"why BigQuery?\" interview question.",
      sections: [
        { h: "Normalized: every fact stored once", p: "**Normalized** design splits data so each fact lives in exactly one place: orders, order_items, products, brands, categories… joined by keys.\nGreat for apps that update single rows often (no copies to keep in sync).\nCost for analytics: many joins in every report." },
        { h: "Denormalized: copy attributes onto the rows", p: "**Denormalized** = pre-join and store attributes with the facts, e.g. a wide `sales_mart` with category, brand and store_city on every row.\nAnalogy: printing the product name on every invoice line instead of only the product code.\nPros: simple, fast reads. Cons: more storage, and if an attribute changes you must rebuild." },
        { h: "Nested: BigQuery's special trick", p: "BigQuery can store child rows **inside** the parent row with `ARRAY<STRUCT<...>>` (repeated records) — like GA4's event_params.\nAn order row can hold its items as a nested array: no join needed, and the parent's data is not repeated per item.\nYou met ARRAY, STRUCT and UNNEST in the Nested Data module — this is why they matter for modeling.", code: "SELECT\n  order_id,\n  ARRAY_AGG(STRUCT(product_id, sale_price)) AS items\nFROM `bigquery-public-data.thelook_ecommerce.order_items`\nWHERE order_id IN (1, 2, 3)\nGROUP BY order_id;" },
        { h: "When joins are totally fine", p: "BigQuery handles joins well. A star schema with small dimensions is a perfectly good choice.\nPrefer denormalized/nested when: tables are huge on both sides, the same join runs in every dashboard, or children are always read with the parent (order + items).\nPrefer separate tables when: dimensions change often, many facts share them, or you need SCD Type 2 history." },
        { h: "Primary/foreign keys: NOT ENFORCED", p: "BigQuery lets you declare keys, but **only as NOT ENFORCED**. BigQuery does **not** check them — duplicates and orphans can still get in.\nWhy declare them? They document the model, and the query optimizer can use them (e.g. to skip an unnecessary join). But if the data breaks the constraint, results can be **wrong** — so test your keys (next lesson).", code: "ALTER TABLE `my_dataset.dim_product`\n  ADD PRIMARY KEY (product_id) NOT ENFORCED;\n\nALTER TABLE `my_dataset.fact_sales`\n  ADD CONSTRAINT fk_product\n  FOREIGN KEY (product_id) REFERENCES `my_dataset.dim_product`(product_id)\n  NOT ENFORCED;" }
      ],
      example: {
        sql: "WITH nested_orders AS (\n  SELECT\n    order_id,\n    ARRAY_AGG(STRUCT(product_id, sale_price)) AS items\n  FROM `bigquery-public-data.thelook_ecommerce.order_items`\n  WHERE order_id IN (1, 2)\n  GROUP BY order_id\n)\nSELECT\n  order_id,\n  ARRAY_LENGTH(items) AS item_count,\n  (SELECT ROUND(SUM(i.sale_price), 2) FROM UNNEST(items) AS i) AS order_total\nFROM nested_orders\nORDER BY order_id;",
        explain: "nested_orders: one row per order, items nested inside as an array of structs.\nARRAY_LENGTH counts the items without any join.\nThe correlated subquery UNNESTs only that order's items to total them.\nValues depend on the current thelook data.",
        result: { cols: ["order_id", "item_count", "order_total"], rows: [[1, 1, 59.99], [2, 2, 85.5]] }
      },
      bigquery: "BigQuery supports PRIMARY KEY and FOREIGN KEY only with NOT ENFORCED; there is no UNIQUE constraint. NOT NULL is enforced for columns declared NOT NULL (REQUIRED mode). Constraints can be seen in INFORMATION_SCHEMA.TABLE_CONSTRAINTS. Google's guidance: denormalize and use nested/repeated fields for large tables that are always read together; star schemas with small dimensions also perform well. Unlike Postgres/MySQL, inserting a duplicate primary key will NOT raise an error.",
      mistakes: [
        "Believing a PRIMARY KEY stops duplicates in BigQuery — fix: it is NOT ENFORCED; add uniqueness tests.",
        "Declaring a key that is not actually unique — fix: the optimizer may trust it and return wrong results; verify before declaring.",
        "Denormalizing an attribute that changes daily into a billion-row table — fix: keep fast-changing attributes in a dimension and join.",
        "Nesting and then joining the UNNESTed array back to the parent table — fix: UNNEST in the same row with a correlated subquery or CROSS JOIN UNNEST(items)."
      ],
      remember: [
        "Normalized = store once, many joins. Denormalized = copy attributes, fewer joins.",
        "Nested ARRAY<STRUCT> = children inside the parent row.",
        "BigQuery PK/FK = NOT ENFORCED: documentation + optimizer hints, not guards.",
        "Joins to small dimensions are fine in BigQuery."
      ],
      quiz: [
        { type: "tf", q: "In BigQuery, a PRIMARY KEY ... NOT ENFORCED blocks duplicate keys from being inserted.", answer: false, why: "NOT ENFORCED means BigQuery never checks it. Duplicates get in silently. It is metadata for people and the optimizer." },
        { type: "fill", q: "Complete the only allowed way to add a primary key in BigQuery.", code: "ALTER TABLE `ds.dim_store` ADD PRIMARY KEY (store_id) NOT ___;", answer: "ENFORCED", why: "BigQuery accepts primary and foreign keys only with NOT ENFORCED." },
        { type: "mcq", q: "Why might you still declare NOT ENFORCED keys?", options: ["They make BigQuery reject bad rows", "They document relationships and the optimizer can use them to plan queries", "They reduce storage cost", "They are required for joins"], answer: 1, why: "Keys describe the model and can help the optimizer (for example, removing unneeded joins). They never reject data, and joins work without them." },
        { type: "mcq", q: "Orders are always read with their items, and both tables are huge. Which design fits BigQuery best?", options: ["Split items into 5 more normalized tables", "Nest items as ARRAY<STRUCT> inside each order row", "Store items as a comma-separated STRING", "Keep a separate table per day"], answer: 1, why: "Nested repeated fields keep children with the parent, avoid a large join and do not repeat order columns per item. A STRING list loses types and needs parsing." },
        { type: "bug", q: "The dashboard total is wrong after adding this. What happened?", code: "ALTER TABLE `ds.dim_product` ADD PRIMARY KEY (sku) NOT ENFORCED;\n-- but dim_product actually has 3 rows with the same sku", options: ["The ALTER failed so nothing changed", "The key is declared but not true; BigQuery trusts it and may optimize joins in a way that gives wrong results", "sku must be INT64", "Primary keys are not supported at all"], answer: 1, why: "BigQuery does not verify NOT ENFORCED keys. If they are false, optimizations based on them can produce incorrect results. Always test uniqueness before declaring." },
        { type: "predict", q: "What does this return?", code: "SELECT order_id, ARRAY_LENGTH(items) AS n\nFROM (\n  SELECT 1 AS order_id,\n         [STRUCT('A' AS sku, 2 AS qty), STRUCT('B', 1)] AS items\n);", options: ["1, 3", "1, 2", "2 rows: (1,1) and (1,1)", "1, NULL"], answer: 1, why: "The array holds 2 structs, so ARRAY_LENGTH = 2. It counts elements, not the sum of qty (which would be 3)." },
        { type: "order", q: "Order these from MOST to LEAST normalized", items: ["Separate orders, order_items, products, brands tables", "Star schema: fact_sales + dimension tables", "One wide denormalized sales_mart table"], why: "Fully normalized splits everything; a star keeps facts and dimensions apart but with flatter dimensions; a wide mart copies everything onto each row." }
      ],
      cards: [
        { f: "Normalized design?", b: "Each fact stored once; many tables joined by keys." },
        { f: "Denormalized design?", b: "Attributes copied onto rows; fewer joins." },
        { f: "BigQuery nested repeated field type?", b: "ARRAY<STRUCT<...>>" },
        { f: "Are BigQuery PK/FK enforced?", b: "No — only NOT ENFORCED is allowed." },
        { f: "Why declare NOT ENFORCED keys?", b: "Documentation + optimizer hints." },
        { f: "Where to see declared constraints?", b: "INFORMATION_SCHEMA.TABLE_CONSTRAINTS" }
      ],
      mission: {
        title: "Mission: Prove keys are not enforced",
        steps: [
          "Run the starter: it creates a tiny table with a duplicate sku (CREATE TABLE AS SELECT works in the Sandbox).",
          "Run: ALTER TABLE `sql_sprint.dim_sku` ADD PRIMARY KEY (sku) NOT ENFORCED; — notice it succeeds despite the duplicate.",
          "Query `sql_sprint`.INFORMATION_SCHEMA.TABLE_CONSTRAINTS to see the key listed.",
          "Write the GROUP BY sku HAVING COUNT(*) > 1 check that catches the duplicate BigQuery ignored."
        ],
        sql: "CREATE OR REPLACE TABLE `sql_sprint.dim_sku` AS\nSELECT 'SKU-1' AS sku, 'Jeans' AS category UNION ALL\nSELECT 'SKU-2', 'Tops' UNION ALL\nSELECT 'SKU-1', 'Jeans';",
        hint: "Replace `sql_sprint` with your dataset name. The ALTER succeeds because BigQuery does not check NOT ENFORCED keys — that is the whole lesson."
      }
    },
    {
      id: "m16l05",
      title: "Data quality & testing with SQL assertions",
      minutes: 11,
      hook: "A wrong number in a stock report can cause a wrong purchase order worth lakhs. Engineers don't hope data is clean — they test it automatically every run. These tests are exactly what dbt and Dataform interviews ask about.",
      sections: [
        { h: "A test is a query that should return nothing", p: "The simplest data test: write a query that finds **bad rows**. If it returns **0 rows**, the test passes.\nAnalogy: a stock audit checklist — you look for problems, and an empty problem list means all good.\nThe five classic checks: **not null, unique, accepted values, referential integrity, freshness**." },
        { h: "Not null, unique, accepted values", p: "• **Not null**: keys and must-have fields are never empty.\n• **Unique**: the primary key has no duplicates (lesson 1).\n• **Accepted values**: a column only holds allowed values, e.g. status in a known list.", code: "-- not null\nSELECT * FROM `bigquery-public-data.thelook_ecommerce.orders` WHERE order_id IS NULL;\n\n-- accepted values\nSELECT status, COUNT(*) AS n\nFROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE status IS NULL\n   OR status NOT IN ('Complete', 'Shipped', 'Processing', 'Cancelled', 'Returned')\nGROUP BY status;" },
        { h: "Referential integrity and freshness", p: "• **Referential integrity**: every foreign key finds its parent — no order item points to a missing product. Use an anti-join (LEFT JOIN ... WHERE parent IS NULL).\n• **Freshness**: the newest row is recent enough, e.g. loaded within the last 24 hours. Stale data looks fine but is quietly wrong.", code: "-- orphans\nSELECT oi.product_id\nFROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\nLEFT JOIN `bigquery-public-data.thelook_ecommerce.products` AS p\n  ON p.id = oi.product_id\nWHERE p.id IS NULL;" },
        { h: "ASSERT: make the query fail loudly", p: "BigQuery scripting has an **ASSERT** statement. It takes a boolean expression; if it is FALSE, the job **fails with an error** showing your message. Perfect for pipelines: a failed check stops bad data moving on.\nSyntax: `ASSERT <boolean expression> AS '<description>';`", code: "ASSERT (\n  SELECT COUNT(*)\n  FROM `bigquery-public-data.thelook_ecommerce.products`\n  WHERE id IS NULL\n) = 0 AS 'products.id must never be NULL';" },
        { h: "dbt and Dataform automate the same checks", p: "You will not hand-write every test forever.\n• **dbt**: declare tests in YAML — `not_null`, `unique`, `accepted_values`, `relationships` — and `dbt test` turns each into a SQL query that must return 0 rows. `dbt source freshness` checks freshness.\n• **Dataform** (inside BigQuery): add `assertions` in a table's config — e.g. `uniqueKey`, `nonNull`, `rowConditions` — or write custom assertion queries. Same rule: rows returned = failure.\nUnder the hood it is exactly the SQL you just learned." }
      ],
      example: {
        sql: "ASSERT (\n  SELECT COUNT(*)\n  FROM (\n    SELECT id\n    FROM `bigquery-public-data.thelook_ecommerce.products`\n    GROUP BY id\n    HAVING COUNT(*) > 1\n  )\n) = 0 AS 'products.id must be unique';\n\nASSERT NOT EXISTS (\n  SELECT 1\n  FROM `bigquery-public-data.thelook_ecommerce.order_items` AS oi\n  LEFT JOIN `bigquery-public-data.thelook_ecommerce.products` AS p\n    ON p.id = oi.product_id\n  WHERE p.id IS NULL\n) AS 'every order item must point to a real product';\n\nSELECT 'all checks passed' AS result;",
        explain: "This is a script with three statements.\nASSERT 1: counts duplicate product ids; must be 0.\nASSERT 2: NOT EXISTS is TRUE when there are no orphan items.\nIf either assertion is FALSE, the script stops with an error showing your description ('products.id must be unique') and the last SELECT never runs.\nIf both pass, you see the final row.",
        result: { cols: ["result"], rows: [["all checks passed"]] }
      },
      bigquery: "ASSERT is part of BigQuery procedural language (scripting). It is not DML, so it runs in the free Sandbox — each assertion is a query that scans data and counts against your quota. The expression must return a single BOOL; a scalar subquery works. A failed ASSERT fails the whole job, which is what makes it useful inside scheduled scripts or orchestration. NOT EXISTS only says whether bad rows exist — use COUNT when you also want to know how many.",
      mistakes: [
        "Writing `status NOT IN (...)` and forgetting NULLs — fix: NULL NOT IN (...) is not TRUE, so add `OR status IS NULL` explicitly.",
        "Checking only that a query runs, not that it returns 0 rows — fix: wrap it in ASSERT or a dbt/Dataform test so failures stop the pipeline.",
        "Using an INNER JOIN to find orphans — fix: orphans disappear in an inner join; use LEFT JOIN ... WHERE parent.key IS NULL.",
        "No freshness check — fix: assert MAX(loaded_at) is within the expected window, e.g. TIMESTAMP_DIFF(CURRENT_TIMESTAMP(), MAX(loaded_at), HOUR) < 24."
      ],
      remember: [
        "A data test = a query for bad rows; 0 rows = pass.",
        "Five classics: not null, unique, accepted values, referential integrity, freshness.",
        "ASSERT <bool> AS 'message' fails the job when FALSE.",
        "dbt/Dataform tests generate the same SQL for you."
      ],
      quiz: [
        { type: "mcq", q: "Which check catches order items pointing to products that don't exist?", options: ["Not null", "Accepted values", "Referential integrity", "Freshness"], answer: 2, why: "Referential integrity checks that every foreign key has a matching parent. Not null would pass because product_id is filled — it just points nowhere." },
        { type: "fill", q: "Complete the statement that makes a script fail when the check is false.", code: "___ (SELECT COUNT(*) FROM `ds.orders` WHERE order_id IS NULL) = 0\n  AS 'order_id must not be NULL';", answer: "ASSERT", why: "ASSERT evaluates the boolean; if FALSE, the job errors with your description." },
        { type: "tf", q: "A dbt or Dataform test passes when its underlying query returns zero rows.", answer: true, why: "Both tools write tests as queries that select failing rows. No rows = no failures = pass." },
        { type: "bug", q: "This accepted-values test passes even though some orders have status = NULL. Why?", code: "SELECT * FROM `bigquery-public-data.thelook_ecommerce.orders`\nWHERE status NOT IN ('Complete', 'Shipped', 'Processing', 'Cancelled', 'Returned');", options: ["NOT IN is not supported in BigQuery", "NULL NOT IN (...) evaluates to NULL, not TRUE, so NULL rows are filtered out; add OR status IS NULL", "The list must be in alphabetical order", "Strings must use double quotes"], answer: 1, why: "Comparisons with NULL give NULL, and WHERE keeps only TRUE. NULL statuses slip through unless you test for them explicitly." },
        { type: "predict", q: "What happens when this script runs?", code: "ASSERT (SELECT COUNT(*) FROM t WHERE sku IS NULL) = 0 AS 'sku required';\nSELECT 'done' AS result;", table: { name: "t", cols: ["sku", "qty"], rows: [["A", 5], [null, 3], ["C", 2]] }, options: ["Returns 'done'", "Returns 1", "Fails with an error mentioning 'sku required'; 'done' is never returned", "Returns NULL"], answer: 2, why: "One row has a NULL sku, so COUNT(*) = 1 and the assertion is FALSE. ASSERT raises an error and the script stops before the final SELECT." },
        { type: "mcq", q: "Which dbt generic test checks that a foreign key exists in another model?", options: ["unique", "not_null", "accepted_values", "relationships"], answer: 3, why: "relationships checks every value in a column exists in a column of another model — referential integrity. The others check one column on its own." },
        { type: "order", q: "Put a safe pipeline run in the correct order", items: ["Load or build the staging table", "Run data tests (assertions) on it", "Stop the run if any test fails", "Publish to the reporting table only if tests pass"], why: "Test before you publish. A failing check should stop bad data from reaching dashboards and purchase orders." }
      ],
      cards: [
        { f: "Five classic data tests?", b: "Not null, unique, accepted values, referential integrity, freshness." },
        { f: "When does a SQL data test pass?", b: "When the bad-rows query returns 0 rows." },
        { f: "BigQuery assertion syntax?", b: "ASSERT <bool_expression> AS 'description';" },
        { f: "How to find orphan rows?", b: "LEFT JOIN parent ... WHERE parent.key IS NULL" },
        { f: "dbt test for allowed values?", b: "accepted_values" },
        { f: "Freshness check idea?", b: "TIMESTAMP_DIFF(CURRENT_TIMESTAMP(), MAX(loaded_at), HOUR) < threshold" }
      ],
      mission: {
        title: "Mission: Write your first test suite",
        steps: [
          "Run the starter script: three ASSERTs on thelook orders. Check the byte estimate — it touches only two columns.",
          "Add an accepted-values ASSERT for orders.status (remember the NULL trap).",
          "Add a referential-integrity ASSERT: every order_items.order_id exists in orders.",
          "Break a test on purpose (e.g. remove 'Returned' from the list) and read the error message.",
          "Bonus: write how each assertion would look as a dbt test (not_null, unique, accepted_values, relationships)."
        ],
        sql: "ASSERT (\n  SELECT COUNT(*) FROM `bigquery-public-data.thelook_ecommerce.orders`\n  WHERE order_id IS NULL\n) = 0 AS 'orders.order_id must not be NULL';\n\nASSERT (\n  SELECT COUNT(*) = COUNT(DISTINCT order_id)\n  FROM `bigquery-public-data.thelook_ecommerce.orders`\n) AS 'orders.order_id must be unique';\n\nASSERT (\n  SELECT COUNT(*) FROM `bigquery-public-data.thelook_ecommerce.orders`\n  WHERE user_id IS NULL\n) = 0 AS 'orders.user_id must not be NULL';\n\nSELECT 'all checks passed' AS result;",
        hint: "In the script results you can click each statement to see which one failed. For referential integrity use ASSERT NOT EXISTS (SELECT 1 FROM order_items oi LEFT JOIN orders o ON o.order_id = oi.order_id WHERE o.order_id IS NULL)."
      }
    }
  ]
});
