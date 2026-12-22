# The Whatever Times

*Published whenever. About whatever.*

Turn a list of articles into an A4 newspaper with a custom masthead, illustrated asides and selectable text. [Open the editor](https://whatever-times.vercel.app) · [Read a sample PDF](sample.pdf).

## Chrome extension

Open **Chrome extension** beside the masthead for installation instructions and the [ZIP download](https://whatever-times.vercel.app/whatever-times-extension.zip). The [extension folder](extension/) contains the source and a guide to installation, permissions and local testing. Run `npm run build` to regenerate the ZIP after changing the extension. To test with a running local editor, run `node test-extension.mjs`.

## Make an edition

1. Paste public article links, one per line, and click **Add articles**. For pages behind a login or missing text, use **Paste text**. The first article replaces the sample edition.
2. Click a title to correct the imported text or byline. Use the arrows to reorder stories; the first gets the front-page headline.
3. Choose **Distinguished** (Victorian broadsheet), **The Daily** (red and black tabloid), **Sunday Review** (illustrated weekend supplement) or **After Dark** (neon night edition). Pick **2, 3 or 4** article columns. An explicit column choice persists across styles.
4. Adjust **Nonsense level** and click **Shuffle extras** to rotate Indian classifieds, local news jokes, illustrated cartoons, handwritten notes, trivia, puzzles and word jumbles. Puzzle answers are printed upside down. **Strictly Business** disables the extras.
5. Change the title and date under **Edition settings**. Review the preview and click **Download PDF**. If the browser print dialog appears, choose Save as PDF, A4, 100% scale, with headers and footers off.

## Local development

Use Node.js 24 and npm. Puppeteer downloads Chromium on install. No database, API keys or other services are required.

```sh
git clone https://github.com/surragence/whatever-times.git
cd whatever-times
npm ci
npm start
```

Visit [localhost:3210](http://localhost:3210). To use another port, run `PORT=4000 npm start`. If Chrome is missing locally, run `npx puppeteer browsers install chrome`.

### Check the installation

With the server running, use a second terminal:

```sh
node smoke.mjs
# Optional: test a real import too
node smoke.mjs http://localhost:3210 https://www.paulgraham.com/greatwork.html
```

The smoke test checks static resources, rejection of a loopback URL and generation of a sample PDF. The optional import depends on the external site. For layout changes, check all three column counts with a long article and compare the first and last paragraphs with the PDF.

## Deployment on Vercel

The project uses the **Other** framework preset. `vercel.json` configures the build, API routes and function files. The build skips Puppeteer’s desktop browser download, copies local fonts and icons into `public/`, and bundles serverless Chromium for Linux. Generated assets are ignored by Git.

```sh
npx vercel login
npx vercel link
npx vercel deploy           # preview
npx vercel deploy --prod    # production
```

The GitHub repository is connected to Vercel. Push to `main` to deploy production, or use the commands above for manual deployments. When linking, choose the existing `whatever-times` project. Run `node smoke.mjs https://whatever-times.vercel.app` after deploying. For failures, check Vercel’s function logs for `/api`. A successful static build alone does not verify PDF generation.

## How it works

The renderer first measures the article columns without boxes. It then measures a shuffled mix from `public/extras.js` at the selected column width and spreads the boxes across the full edition. The combined allowance remains at most two pages, so longer editions may have gaps. The shuffle seed is saved with the draft and sent to the PDF renderer. Add new material to the appropriate group in `public/extras.js`; each word jumble must use exactly the letters of its answer.

| File | Responsibility |
| --- | --- |
| `public/app.js` | Draft storage, story editing, measured pagination, layout and preview |
| `public/style.css` | Editor, newspaper templates, A4 print styles |
| `server.mjs` | Express API, article extraction, image processing and PDF generation |
| `api/index.mjs` | Vercel entry point for the API |
| `build.mjs` | Copies the font and icon files used by the browser and print renderer |

- `POST /article` accepts JSON `{"url":"https://…"}`. It fetches public HTTP(S) pages, checks each redirect, parses static HTML with LinkeDOM and Mozilla Readability, and optionally converts one image to grayscale with Sharp. An unreadable page returns 422.
- `POST /pdf` accepts the editor’s edition JSON and returns `application/pdf`. Puppeteer runs the same renderer used for the preview. Hosted Chromium reads only bundled page resources and embedded images.

## Privacy and limits

Drafts are saved in browser local storage on the current origin. Localhost and the hosted site have separate drafts. Remove all stories to return to the sample. The server receives URLs for imports and the complete edition for PDF generation. The application does not maintain a server-side article database. Hosting infrastructure and source websites may log requests. Avoid private links, credentials and sensitive documents.

Imports are limited to 150,000 characters per article. Static extraction can miss JavaScript-loaded content, tables, captions or paywalled text. Review stories and use content you have permission to reproduce.

Direct PDF generation accepts up to 60 stories and 250,000 text characters per edition, subject to a 4 MB hosted JSON limit and Vercel response and duration limits. Large images can exceed these limits. The browser print dialog is the fallback for large exports and busy renderers. The public API has no user accounts; monitor function usage and configure Vercel rate limits before high-traffic promotion.
