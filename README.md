# Agentic Coder Academy

## Open the academy on Windows

Double-click **Start Academy.cmd**. The launcher starts the local server and opens [the dashboard](http://127.0.0.1:4173/). Keep the server window open while studying. Press Ctrl+C there to stop. The included build requires only Node.js (tested with Node 26) and a modern browser. No API token, account, database installation or internet connection is needed for the lessons.

For another computer, extract the entire archive to one folder first. The launcher uses the Node.js installation on that computer. From another OS, run `node server.mjs` inside the extracted folder, then use the same link. Opening dist/index.html directly does not start the local runtimes.

## First session

1. Use Settings to choose your display name and daily XP target. The language control at the top switches the entire course between English and Arabic. Ctrl+K opens search.
2. Open **The Agentic Coding Loop**. Trace the three decisions, draft a control case and compare your reasoning with the example. Pass the knowledge check.
3. Open **Agent simulator → Two bookings, one chair**. Inspect each result before choosing the next instruction. Save and download your decision log.
4. Try **Code labs → Shipping at the boundary**. Run the original implementation, read the failing examples and write your own fix. The playground runs general Python and SQLite snippets. Ctrl+Enter runs code. Shift+Tab leaves the editor.
5. Review **The discounted total**. Choose a diagnosis, then repair the generated code. Use the reference solution after you have tested your own.
6. Return to **My progress** for recommended review. After five lessons take a module exam. Results include an explanation and a link to the relevant lesson.

## ابدأ التعلّم

شغّل ملف **Start Academy.cmd** وافتح [لوحة التعلّم](http://127.0.0.1:4173/). اضغط «العربية» في الأعلى واضبط اسم العرض والهدف اليومي في الإعدادات. ابدأ بدرس «دورة البرمجة الوكيلة»، ثم جرّب «حجزان لكرسي واحد» في محاكي الوكلاء. اكتب تعليماتك وسجّل الأدلة قبل الموافقة على التعديلات. في المختبر شغّل الاختبارات قبل التعديل وبعده. احفظ نسخة احتياطية من الإعدادات قبل تغيير المتصفح أو حذف بياناته.

## How scoring works

- First completions earn 50 XP per lesson, 75 per coding lab, 100 per code review, 125 per simulation, 150 per passed exam and 200 per self-assessed project. A level is 250 XP.
- Each skill score combines the five quiz passes (50%) and best exam score (50%). Four correct answers out of five pass an exam. The first-try percentage counts only attempted lesson quizzes. Repeating an activity earns no additional XP. The streak counts consecutive local calendar days with newly earned XP.
- The three simulations use authored decisions and feedback. They do not call a live agent, change repositories or incur costs. The five projects are implementation briefs for your own development environment. Complete their acceptance checklists and keep evidence in the academy. It does not run Django, Docker, Firebase or deployment infrastructure for you.
- Browser tests are practice checks against example cases. They are not a security boundary or certification. Run only trusted snippets and keep sensitive data out. Workers have a 15-second cutoff. Python uses the bundled Pyodide standard library. SQL labs check one query against fresh in-memory databases. The SQL playground supports multiple statements and displays up to 100 rows of the last result.

## Data and offline access

Notes, bookmarks, drafts, progress and results live in localStorage for the current browser profile on **http://127.0.0.1:4173**. A different address, port or browser has separate storage. Use Settings → Export progress to save a JSON backup. Importing a backup replaces the current profile after confirmation. Keep backups private. Private windows and cleared browser data can lose progress. Use a single active tab for editing.

The server binds only to the loopback interface. It serves the bundled course, artwork, fonts, React app, Pyodide and SQLite. Settings shows when the service worker has cached the app for offline reloads. Browser storage can be evicted. The local launcher can always serve the included files again. External documentation links need internet access.

## Source workspace

The source folder includes the six bilingual course files in `course/`, project briefs in `projects.js`, the simulator in `sim.jsx`, exercises in `data.js`, workshops in `guide.js` and the application components. `art.py` reproduces the original landscape with Pillow and NumPy. The generated image is included. No Python install is needed to study.

Use `npm ci` for a fresh source checkout, `npm run build` to rebuild dist, or `npm start` to build and serve. Use `npm test` to build and run the Chrome suite on a temporary port in a fresh browser context. Set BROWSER=msedge for Edge. Refresh after a rebuild so the service worker can cache the new version, then reload again. The portable ZIP contains the prebuilt app and launcher.

## Technical reading

The lessons link to primary documentation including [OWASP Authorization](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), [Django security](https://docs.djangoproject.com/en/5.2/topics/security/), [MCP architecture](https://modelcontextprotocol.io/docs/learn/architecture), [Firestore rules](https://firebase.google.com/docs/firestore/security/rules-conditions), [PostgreSQL isolation](https://www.postgresql.org/docs/current/transaction-iso.html) and [Docker networking](https://docs.docker.com/compose/how-tos/networking/).

Third-party notices for React, Lucide, sql.js and bundled fonts are in dist/lib. Pyodide 0.27.7 is distributed under MPL-2.0. [Pyodide source and notices](https://github.com/pyodide/pyodide/tree/0.27.7) and [Python license](https://docs.python.org/3/license.html) apply to the included runtime.
