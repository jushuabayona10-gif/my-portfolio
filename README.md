# Jushua V. Bayona — BSEMC Portfolio

A responsive personal portfolio for **Jushua V. Bayona**, BS Entertainment and Multimedia Computing (BSEMC) 2B, State University of Northern Negros (SUNN).

Built with hand-written **HTML, CSS and a small amount of JavaScript** (navigation, animations and the built-in page editor). Ready for **GitHub Pages**.

---

## Files

```
index.html                 Main page — all sections and content
styles.css                 All styling, layout and animations
script.js                  Navigation, lightbox and the built-in editor
.nojekyll                  Tells GitHub Pages to serve files as-is
assets/
  favicon.svg              Browser tab icon
  profile/                 Profile photo (full + small version)
  projects/                Plate Stack cover artwork
  videos/                  Burger Angels animation + poster frame
  works/                   Three sample creative-work images
```

---

## View it locally

Open `index.html` directly, or serve the folder:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

---

## Edit the portfolio

### Option 1 — Built-in editor (no code)

1. Open the site and click **Edit page** (bottom-right).
2. Click any text to edit it. Click a photo to replace it with your own image.
3. Use **Dup** / **Del** on project and work cards to add or remove entries.
4. Changes save automatically **in this browser only**.
5. When you're finished, click **Download index.html**.
6. Replace the `index.html` in this folder with the downloaded file, then commit and push.

> The editor stores changes in the browser's local storage. Downloading the page is what makes the edits permanent for visitors.

### Option 2 — Edit the code

* Every editable text block is marked with `data-edit`. Search `index.html` for `data-edit`.
* Images live in `assets/` and keep the same file names if you replace them.
* Colors, spacing and fonts are defined once at the top of `styles.css` under `:root`.

---

## Before submitting — required personal updates

- [ ] Replace the placeholder email: `jushua.bayona@example.com`
- [ ] Replace the social links and handles (`github.com/yourname`, etc.)
- [ ] Replace the three **sample creative works** in `assets/works/` with your own original illustrations, posters or animation frames. They are deliberately labelled "SAMPLE ARTWORK" in the images.
- [ ] Review the skills and tools list — only keep tools you actually use.
- [ ] Add real project screenshots for **Plate Stack** and update the project link.
- [ ] Confirm your name, year level and school are correct.
- [ ] Test every link in a browser.
- [ ] Take one desktop and one mobile screenshot for submission.

---

## Publish / update on GitHub Pages

The site is a static site, so GitHub Pages needs no build step.

**This copy is already published:**

1. Repository: `https://github.com/jushuabayona10-gif/my-portfolio` (public).
2. Pages source: branch `main`, folder `/ (root)`.
3. The site is served at `https://jushuabayona10-gif.github.io/my-portfolio/`.

To publish from a different account or repo name, create the repository, set Pages to branch `main` / root, and push.

**To publish future edits:**

```powershell
git add .
git commit -m "Update portfolio content"
git push
```

GitHub Pages redeploys automatically after each push (usually within a minute).

---

## Credits and honesty notes

* Typefaces: **Bricolage Grotesque** and **Instrument Sans** from Google Fonts (SIL Open Font License).
* The **Burger Angels** animation is the portfolio owner's own FlipaClip exercise, included with permission.
* The three works in `assets/works/` are **sample template artwork** created for layout purposes. They must be replaced with the student's own work before final submission.
* The profile photo is provided by the portfolio owner.
* Code was developed with AI assistance (OpenCode) and must be reviewed and understood by the student, in line with the activity's AI rules.
