# SQL Sprint: VS Code guide for beginners

You don't need to write any code. You will use VS Code for three things: (1) open the app, (2) preview it on your laptop, and (3) put it online so your phone can install it.

## Part 1: Open the app in VS Code (5 min)
1. Unzip `SQL-Sprint-app.zip`: right-click it → **Extract All**. You'll get a `sql-sprint` folder.
2. In VS Code, go to **File → Open Folder…**, choose `sql-sprint`, then click **Select Folder**. If it asks "Do you trust the authors?", click **Yes**.
3. The left sidebar (**Explorer**) shows the files: `index.html`, `app.js`, `features.js`, `styles.css`, `content-part1.js`, and so on.

## Part 2: Preview it on your laptop with Live Server (5 min)
1. Open the **Extensions** panel (four squares on the far-left bar, or `Ctrl+Shift+X`).
2. Search for **Live Server** and install the one by **Ritwick Dey**.
3. In the Explorer, right-click `index.html` → **Open with Live Server**. Your browser opens `http://127.0.0.1:5500/index.html`.
4. To see it like a phone, press `F12` → click the phone icon (**Toggle device toolbar**) → pick **Pixel 7**.
5. Whenever you save a file (`Ctrl+S`), the page reloads by itself.

To test the natural AI voice: go to **Me → Settings**, paste your Gemini key, then tap **▶ Test AI voice**.

## Part 3 (phone only, no laptop needed): publish and install
1. On the phone, download `SQL-Sprint-app.zip` → open **Files** → tap the zip → **Extract**.
2. In Chrome, go to **github.com** and sign up. Tap **⋮** and tick **Desktop site** (this makes the upload buttons visible).
3. Tap **+ → New repository** → name it `sql-sprint` → **Public** → tick **Add a README file** → **Create repository**.
4. Tap **Add file → Upload files** → choose files → select **all files** in the extracted `sql-sprint` folder → **Commit changes**.
5. Go to the repo's **Settings → Pages** → Source **Deploy from a branch** → Branch **main**, folder **/ (root)** → **Save**. Wait about 2 minutes.
6. Untick **Desktop site**. Open `https://<your-username>.github.io/sql-sprint/` → tap **⋮ → Add to Home screen** (older Chrome: **Install app**). Choose **Install**, not "Create shortcut".
7. **To update later:** upload the new files the same way (they replace the old ones). Then close and reopen the app twice.

## Part 3 (laptop way): Publish it for free and install it on Android (15 min, one time only)
Your phone needs an `https://` link to install the app, and GitHub Pages gives you one for free.
1. Create a free account at **github.com**.
2. In VS Code, open **Source Control** (the branch icon on the left, or `Ctrl+Shift+G`). If it says Git is missing, install it from **git-scm.com** with the default options, then restart VS Code.
3. Click **Publish to GitHub** → sign in → choose **public repository** → name it `sql-sprint` → include all files.
4. On github.com, open the repo → **Settings → Pages** → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)` → **Save**. Wait 1–2 minutes.
5. Your link is `https://<your-username>.github.io/sql-sprint/`.
6. On your phone, open that link in **Chrome** → tap **⋮** → **Add to Home screen** (or **Install app**) → choose **Install**.

### Updating later
1. Edit and save your files.
2. In **Source Control**, type a message → **✓ Commit** → **Sync Changes**.
3. Wait about 1 minute, then close and reopen the app on your phone twice. The second time it loads the new version.

> ⚠️ Never put your API key in any file. A public repo can be seen by everyone. Paste the key only inside the app on your phone.

## Handy shortcuts
| Action | Keys |
|---|---|
| Save | `Ctrl+S` |
| Find in file | `Ctrl+F` |
| Find in all files | `Ctrl+Shift+F` |
| Open file by name | `Ctrl+P` |
| Undo | `Ctrl+Z` |
| Toggle sidebar | `Ctrl+B` |

## Optional: add your own questions
- Lessons are in `content-part1.js` to `content-part6.js`. Interview problems are in `content-gym1.js` and `content-gym2.js`.
- To add a question, copy an existing block, change the text, and keep the commas and brackets exactly as they were.
- If the app goes blank after an edit, press `Ctrl+Z` to undo it and save again.
