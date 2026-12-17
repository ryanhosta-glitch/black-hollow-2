# Ferre Christmas Tree Farm in Black Hollow

## Student guide

Choose **Ferre Christmas Tree Farm** on the Black Hollow welcome screen. On your first visit, Mr. Ferre meets you on **Day 0**. Follow the gold outlines on the farm. Use the real game buttons and fields. Choose **Next** when Mr. Ferre asks you to look at something. The clock waits for you. Click **Back** to try a step again or use the lesson list to jump to another topic. Use **Show me how** for math help.

Choose **Skip training** at any point or finish all seven lessons. Day 1 begins with an empty farm, $5,000 in farm cash and $0 in your pocket. To practice again before opening or after closing, choose **Day 0 training** at the top or in **Handbook**. Choose **Back to my farm** to leave the lesson.

Select **Save & reports → Practice day** for a free-play trial without the step-by-step instructions. Practice uses a separate temporary farm. Exit practice or finish its math check to return.

On a Chromebook, shopper requests and checkout controls are on the left and the live farm is on the right. Use **Previous** and **Next** at the bottom of the desk or a report when it has more than one page.

1. Check the forecast and Gazette. **Guide me through today** walks you through the morning. Farm cash buys supplies. Your earnings belong to you.
2. Order a few trees. Multiply the price in cents by the quantity. For example, three trees at $28.50 cost 3 × 2,850 cents, or $85.50.
3. Hire a cashier or plan to press **Checkout** yourself. Check shift hours. A booth improves checkout. It is optional. The cart unlocks cocoa and a completed greenhouse unlocks Norfolk pines.
4. Choose hours, speed and prices. Once open, follow the queue. Recommend a product, help at checkout or tend the stock. A manager action takes five game minutes. Change prices to help shoppers on a budget.
5. Review the day’s results and optional worker bonuses. Start the math check for a rotating assignment from the day’s records. The farm settles town tax and commission before you answer. Correct any outstanding order math and the closing assignment to advance.
6. Use **Save & reports → Download JSON** before changing devices. On your next device, open **Save & reports → Import JSON** outside Day 0 or an open shift. Choose the original farm JSON, check the day in the preview, and select **Load saved farm**. Open only one farm tab at a time. Use **Black Hollow** to return to town.


## Tree artwork references

The display racks and checkout use the same species artwork.

- Balsam fir has a dense, dark crown and a tapered tip. [Michigan DNR](https://www.michigan.gov/dnr/education/michigan-species/plants-trees/balsam-fir)
- Noble fir has blue-green foliage and upward-curved needles, shown in the lifted tips of its tiers. [Oregon State University](https://landscapeplants.oregonstate.edu/plants/abies-procera)
- Colorado blue spruce has stiff horizontal branches and prickly, silvery-blue foliage. [Oregon State University](https://landscapeplants.oregonstate.edu/plants/picea-pungens-var-glauca)
- Norfolk Island pine has widely spaced whorls of horizontal branches. The farm sells it as a potted tree. [NC State Extension](https://plants.ces.ncsu.edu/plants/araucaria-heterophylla/)
- The aluminum tree uses bright foil needles on regular branches, based on mid-century examples. [Lyon County Museum](https://lyoncomuseum.org/aluminum-christmas-tree/)

## Teacher and setup guide

From the repository root, serve with `python3 -m http.server 8162 --bind 127.0.0.1`. Visit http://127.0.0.1:8162/casa_game.html or use the direct activity at /north_pole/farm/. No build step, accounts or external services are required for the activity. The existing Pages workflow includes north_pole. The investigation and lighting studio retain their own state.

Import [empty-lot.json](empty-lot.json) for a repeatable starting market or [opening-day.json](opening-day.json) for a stocked booth and cashier. Back up current progress first. Local archives remain on this browser until site data is removed or storage runs out. Download the archive JSON for a permanent copy. Avoid personal identifiers on shared devices.

For example, $10 in sales gives $0.625 in town tax, which rounds to $0.63. Take $0.63 from the $10.63 collected and $10 remains. The manager earns $0.50 commission, leaving $9.50 before other costs.

Use **Math report** for skill and first-attempt scores, split at day 15. Print from the report. **Teacher CSV** includes the problem, expected and first values, attempts and completion. Monetary answers use cents and inventory answers have their own item-count columns. Use the game ledger separately to discuss cash, inventory and profit. Ask why spending $100 on trees changes cash immediately and changes profit later. Reports and saves are local learning aids, editable by anyone with device access.

### Day 0 for teachers

The seven lessons cover pay, morning planning, setup, serving shoppers, bonuses, math and reports. The 50 short steps are untimed. Each uses the regular farm screens. Unrelated controls are disabled during training. Day 0 uses fixed shoppers, prices and a scripted clock. The same engine calculates purchases, sales, wages and rewards. Going back or jumping to a lesson rebuilds the example, so a payment cannot be counted twice. The final lesson shows a simulated season in the real certificate view. The example pay slip includes $100 daily pay, $5 commission, $20 for the first sale, $12 for the challenge and $8 for eight correct calculations ($145 total). Retries are guided and ungraded. Only the lesson position and chosen lights are saved separately from real play. No practice answers go into the real teacher report.

For a child usability check, watch whether the student can buy two trees, explain who gets the $5, find a math hint, and begin a real day without an adult pointing. A browser test checks the controls but cannot measure comprehension.

Run `node tests/browser-ferre-training.mjs` with the server described below to test the entire walkthrough, retries, saved progress, lesson selection and return to the real game. Set FARM_WIDTH=375 to repeat the walkthrough on a narrow screen. The full-season browser test uses the skip option.

## Architecture and traceability

The existing production entry is casa_game.html. The separate module follows the existing North Pole activity pattern and reuses the static deployment, welcome area and Playwright dependency. It avoids coupling the simulation clock or finances to the WebGL investigation. The controller owns DOM events and the browser timer. The seeded engine owns transitions. State flows from morning to trading, optional emergency or overtime, evening, audit and next day or final archive.

|Pass and PDF section|Files and implementation|Verification and limitations|
|---|---|---|
|1 · §1,5|engine.mjs, index.html, casa_game.html. Seed, 31 dates, ledger, schema, town link|Season balance and restore tests. One active browser save.|
|2 · §2|engine.mjs, farm.mjs. Forecast, supplier news, nine products, lots, grading, compost and donation|Weather, salvage and donation tests. Price bands and aging are provisional.|
|3 · §3|engine.mjs, farm.mjs. Building placement, construction, seven workers, paid shifts and experience|Construction, resignation and overtime tests. Fixed applicant list.|
|4 · §2–4|engine.mjs, farm.mjs. Audience ads, visitors, budgets, repeat business, queues, reputation and pricing|Trading and live price tests. Family decisions use one shared budget.|
|5 · §3,4,6|scene.mjs, farm.css, farm.mjs. Side view, changing sky, design, three emergency actions|Storm pause and browser checks. Stylized SVG and emoji. One emergency scenario.|
|6 · §5|assessment.mjs, engine.mjs, farm.mjs. Orders, rotating closing assignments, correction history, handbook|Incorrect purchase, evening correction and CSV checks. Worked hints reveal answers.|
|7 · §4,6|engine.mjs, farm.mjs. Pay, bonus, prevention, takeover, final settlement, letter, reflection and certificate|Recovery, profit share, wind protection and season tests. Challenge format is a sales goal.|
|8 · §5,6|farm.css, farm.mjs. Guided navigation, motion control, quiet default and isolated practice|Practice exit and desktop screen review. Student and assistive technology trials pending.|
|9 · §6|engine.mjs, farm.mjs, assessment.mjs. Schema validation, local archives, JSON, print and CSV|Example import, malformed save, browser round trip and archive export. No cloud sync.|
|10 · §7|tests/ferre.test.mjs, tests/browser-ferre.mjs, tests/browser-ferre-timing.mjs|Run commands below. Automated play cannot establish student pacing.|

## Decision register

Confirmed start is $5,000 and November 25 to December 25. Base pay is $100 plus 5% of sales. Per user direction the two takeover days count toward Christmas and each earns base pay. Takeover ends at Christmas even if fewer days remain. No commission on inactive days. No borrowing, rankings, competing farms or background music.

Other tuning is provisional. Edit rules, goods, staff and buildings in engine.mjs. Forecast, traffic, care, shifts and demand coefficients are in morning, arrive, tick, close and advance. Keep the same tuning when resuming a saved season.

- Planning and audit have no timers. The normal clock runs four simulated minutes per second. Faster modes multiply this by 3 or 12. Default shift is 9 am to 5 pm.
- Town tax is 6.25% of daily pretax sales. The ledger adds each sale’s change to the rounded daily tax reserve and shows it separately from spendable farm cash. At closing, the farm sends the reserve to town and credits the manager with 5% of pretax sales. The amounts round to the nearest cent, with half a cent rounded up.
- In the season, closing rotates through sales, inventory, regular wages, town tax, commission, profit and cash reconciliation. The final day checks sales, profit and cash. Earlier orders that need correction still appear first. Day 0 demonstrates each payment step on its practice farm. Older saves already in a math check finish their original payment sequence.
- Open **Transactions** under the closing results, in the math check ledger, or in a completed day’s report. Each entry shows the game time, cash change, farm cash, tax held and stock value. Older days retain their summaries. A day resumed from an older save starts recording at its imported balance. Closing questions use the books before evening accuracy rewards, spoilage, recovery and final profit share. The completed day’s ledger includes those entries.
- Construction stays at cost until disposal. Purchases become expenses through sale or disposal. Liquidation recovers 50% of construction and 55% of durable and healthy living inventory at cost. The rest is written off. New recovery funds restore at least $3,000 before takeover wages. Grants are financing and excluded from profit.
- Marginal profit share uses 5%, 10%, 15%, 20% and 25% at $0, $2,500, $5,000, $10,000 and $20,000 of pre-share profit. First-try math pays $1, capped at nine order rewards daily. Donations require healthy overnight trees and ten earlier cut-tree sales for one award. Ad copy has no effect.
- Check demand, price and wage balance, product sizes, employee effectiveness, special quantities, ad reach, three-day bonus duration, overtime acceptance and reward sizes with a class before release. Validate 3–5 minutes per complete day and reading load with fifth graders.

## Verification

Run `npm ci --ignore-scripts`, then `node tests/ferre.test.mjs` and `node tests/release-entry.test.mjs`. With the server running, run `node tests/browser-ferre.mjs` for 31 short shifts and `node tests/browser-ferre-timing.mjs` for one normal shift. Set CHROMIUM to your Chromium executable and BASE to a different local origin if needed. The season browser test enters answers from the saved ledger for automation. It uses the visible controls to progress.

### Recorded local checks

All ten farm engine tests passed. Chromium completed 31 accelerated 30-minute shifts in 36.4 seconds plus setup, including keyboard correction, a live reload, JSON import, CSV download and archived season download. A separate default-speed eight-hour shift took 120.5 seconds with 24 visitors and $791.50 sales. That measurement excludes planning and evening work. Two release-entry tests and twelve CASA game checks passed, the latter after generating the repository's test-only houses in an isolated copy. Physical printing, the entire Black Hollow regression suite and classroom testing remain unverified.

## Visual design and layout checks

The farm bundles Fraunces and DM Sans locally. Their SIL Open Font Licenses are in `fonts/`. The farm uses SVG illustrations in `scene.mjs`, `merchandise.mjs` and `people.mjs`. Small screens wrap the displays into rows. Gold badges show actual stock. Green aprons identify employees. Shoppers show their requests and carry purchases away with a “Yes!” bubble. The customer list shows the entire line. Motion can be disabled in the header.

Run `node tests/browser-ferre-layout.mjs` with the local server running. It checks each morning activity at 320, 390, 768, 1024 and 1440 pixels, then waits for a live customer. Screenshots go to the temporary directory under `/tmp/ferre-*.png`.

Run `node tests/browser-ferre-storefront.mjs` to check a stocked farm, staff, customers and checkout at desktop and phone sizes.

## Working in the yard

The camera follows browsing, recommendations, checkout and cleanup. Motion off keeps the wide view. A shopper who waits nine minutes without help can leave a tree in the aisle. High winds can blow trees down, snow can block the path and a thaw can leave a puddle. Unassisted shoppers lose one extra minute of patience every five minutes while the yard is blocked. Tend stock clears one problem. On-shift handlers, caretakers and maintenance workers can also clear problems after six minutes. Fallen trees remain in inventory. Each display illustrates up to ten trees and shows the exact count on its badge.
