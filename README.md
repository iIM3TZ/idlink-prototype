# ID Link — Prototype

Interactive prototype for the **ID Link** graduation project (PSAU): a web platform that matches
missing-person reports with unidentified-patient records and shows ranked potential matches.

Built with plain **HTML, CSS and JavaScript** — no libraries and no build step.

## Project structure

```
Prototype-IDLINK/
├── index.html      → page shell (loads the CSS and JS)
├── css/style.css   → all styles
├── js/data.js      → sample cases + simulated AI matching results (edit here to add cases)
└── js/app.js       → screens, navigation and all button logic
```

## Screens

Sign in / Create account / Forgot password · Dashboard (stats, region map, notifications) ·
Cases (search, filters, case details, update status) · Add Case · Matching Results (confirm / reject).

Two demo roles: **Police Officer** and **Healthcare User** (chosen on the sign-in page).
Any email and password work. Data is kept in memory, so refreshing the page resets the demo.

## Run it locally (VS Code)

1. Open the `Prototype-IDLINK` folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html` → **Open with Live Server**.

(Or simply double-click `index.html` to open it in the browser.)

## Publish it (free public link) — GitHub Pages

1. Create a free account on github.com, then click **New repository**, name it `idlink-prototype`, set it to **Public**, and create it.
2. On the new repo page click **uploading an existing file**, drag in everything inside `Prototype-IDLINK` (index.html, README.md and the `css` and `js` folders), then click **Commit changes**.
3. Go to **Settings → Pages**. Under *Build and deployment* choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then **Save**.
4. Wait about a minute and refresh the page. The link appears at the top:
   `https://YOUR-USERNAME.github.io/idlink-prototype/`

To update the site later, upload the changed files to the same repo; the link stays the same.
