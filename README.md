# Pinball Years

[Open Pinball Years on CoolCode](https://coolcode.ca/pinballyears/) · By Jeffrey Dyer

Explore model years across five published collections or load a local CSV. Switch to **Which came first?** to practise putting two designs in order. The questions use the selected rows.

<!-- coolcode:guide -->
Choose Canada only and search for Eight Ball Deluxe. Two Canadian collections list the same 1981 Bally design, so the chart counts two listings and the results show one model. A listing gives no guarantee of present availability.
<!-- /coolcode:guide -->

## Reading the chart

The height of a bar counts entries with a model year in that decade. The tallest bar sets the scale. Choosing a decade keeps the other bars visible for context. Its percentage divides that decade’s count by all entries matching the other filters. The model count groups the title, manufacturer and listed year after folding letter case, accents and apostrophes. Different editions and labels can remain distinct. “Listed in multiple places” requires two distinct location labels in the chosen scope.

The chart describes selected entries. It cannot measure regional popularity, copies built, survival rates, condition or the machines available to play today. A catalogue year is the year a source assigns to a design. It can differ from the date of the individual cabinet. The quiz compares different years, gives the source for each answer and keeps the score only in tab memory.

## Reference selection

The editorial selection reviewed on 2026-12-13 covers 1931–2025. It brings together early machines, later eras and recurring models across lists. It favours Canadian examples and uses two international museums for comparison. Every listing links to its publisher and can be checked by title, maker and year. Titles and punctuation have been lightly standardized. No catalogue photos, descriptions, venue addresses or live inventory are included.

- [Ottawa Pinball & Amusements](https://www.ottawapinball.com/pinball-history-exhibit) · Historical Exhibit, Ottawa, Ontario.
- [The Canadian Pinball Museum](https://canadianpinballmuseum.ca/games-list/) · Games List, Alfred, Ontario.
- [Flippins Bar Arcade](https://www.flippins.ca/games) · Pinball Machines, Fredericton, New Brunswick.
- [Roanoke Pinball Museum](https://roanokepinball.org/our-machines) · Our Machines, Virginia, USA.
- [Dutch Pinball Museum](https://dutchpinballmuseum.com/gb/museum/collection/) · Collection, Rotterdam, Netherlands.

## Expand or customize

- For private use select **Use my CSV**. Save a UTF-8 comma-separated file with the headers in [web/example.csv](web/example.csv). The example's room labels illustrate the format. One data row is one listing, even if repeated. Double quote cells containing commas. Column order is flexible. Use a four-digit model year, a title, manufacturer and location label. Files up to 2 MiB, 10,000 entries and 180 characters per field are accepted. A malformed replacement leaves the previous collection intact.
- For the shared selection edit [web/collection.mjs](web/collection.mjs). Check the publisher's collection page, update the review date, add a source with place, country, name, HTTPS URL and listings, or append a year, maker and title tuple. Use the same labels for matching models. Review the worked example and update this note. Controls, bars, totals and quiz choices derive from the actual records. The selection requires editorial review and has no scheduled fetch.
- For a future authorized source, transform allowed entries into the internal fields title, maker, year, place, country, name and url, retaining the exact source links. Check permission for the proposed use and retention first. Keep any token server-side, exclude it from logs and never include it in this static repository. There is **no active Pinball Map integration**. Review the [data use agreement](https://pinballmap.com/faq#data-usage) and [token instructions](https://blog.pinballmap.com/2026/07/16/api-tokens/) before enabling one. Pinball Map remains the destination for finding a place to play.

## Privacy and deployment

The application does all filtering and CSV processing in memory. It does not upload files, persist rows, or send searches to a collection. The public selection's filters use the URL fragment so copied links can reopen a view. Imported collections disable share links and clear that fragment. Quiz scores and randomly drawn questions are never part of a link. External links open the linked site when selected. The standard CoolCode navigation and public visit counter remain enabled.

Use Python 3.12+ and Node 24+. Run from this directory.

```sh
node --test tests/*.test.mjs
python3 -m unittest discover -s tests -v
python3 scripts/build.py
python3 -m pip install -r tests/browser-requirements.txt
python3 -m playwright install chromium
python3 tests/browser_smoke.py
python3 -m http.server 8000 --directory dist
```

The build works offline. GitHub Pages uses GitHub Actions. Push reviewed source to main or run the publication workflow manually. PRs run checks only. Publish only dist via the workflow. Check the deployed example, quiz and private import on phone and desktop, then update the central catalogue and guide via the [CoolCode lifecycle](https://github.com/jsdyer/jsdyer.github.io/blob/main/docs/tool-lifecycle.md).
