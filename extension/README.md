# The Whatever Times — Chrome extension

1. [Download the extension](https://whatever-times.vercel.app/whatever-times-extension.zip) and unzip it into a permanent folder. In desktop Chrome visit `chrome://extensions`, enable **Developer mode**, click **Load unpacked**, and select the folder containing `manifest.json`. Pin The Whatever Times from the puzzle-piece menu. Refresh any existing editor tab.
2. Open an article, click the newspaper icon and review the headline, byline and article text. Click **Add & open newspaper** to save and switch to your edition in one step. To stay on the article, choose **Add to newspaper** instead. To save only an excerpt, highlight it on the page before clicking the icon, then choose **Use selection**.
3. For faster clipping, enable **One-click save on future articles**. Short or uncertain extractions and pages with a selection still show the review form. Turn it off in the popup at any time.
4. Repeat for more articles. Click **Open newspaper** to review the draft, reorder stories and download a PDF. Click an article title in the editor to correct it. Repeated clips of the same URL are skipped once imported.

Use one editor tab in the same Chrome profile. The default destination is [the hosted editor](https://whatever-times.vercel.app/). Articles wait in Chrome extension storage until saved to the chosen editor’s browser draft. Pending clips can be removed in the popup. Removing the extension clears pending clips.

For local development, choose **Localhost (testing)** before saving and run `npm start` in the project root. The local and hosted queues are separate. Changing editors disables one-click saving. Existing v0.1 clips stay in the local queue. To update, replace files in the existing folder, click **Reload** at `chrome://extensions`, approve the updated permissions and refresh the editor.

The extension reads the active page when you invoke it, using a bundled copy of Mozilla Readability (`LICENSE.md`) plus filters for common page clutter. The popup font is UnifrakturMaguntia (`LICENSE`). It clips text, byline, title and source URL, without images or page styling. Filters can miss unusual layouts or omit useful paragraphs; review before printing. Chrome internal pages, browser PDF viewers and protected pages are unsupported.

Chrome requests permission for `https://whatever-times.vercel.app/` and localhost. Chrome match patterns cannot restrict ports; the local bridge checks for `http://localhost:3210/`. Do not run a different app at that address. The chosen page receives the clipped text and source URL. When you download a PDF, the editor sends the edition to its renderer. Avoid clipping sensitive pages or URLs containing private information.

To run the automated test, start the local server and run `node test-extension.mjs` from the project root. It uses an isolated Chrome profile.
