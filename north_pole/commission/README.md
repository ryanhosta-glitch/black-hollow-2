# The True Cost

## Integration and release

The production root redirects to casa_game.html. Its existing North Pole preview area now has a Christmas House link. The department is a separate illustrated location like the standalone North Pole studio. It does not add a walkable Three.js street lot. Street lots in casa_game/street.json point to compiled CASA mansions with haunted objectives, fingerprinted checkpoints and different navigation. No mansion, haunting mode, student blueprint, renderer, catalog or save key needs conversion. The office uses the landing page's illustrated approach, system typography and gold accents. The 3D cutaway uses the repository’s pinned Three.js module. Run npm ci --ignore-scripts before local play. The Pages workflow copies that module and its license. The numbered cases still work without WebGL.

Serve the repository over HTTP with the existing local server command in the root README. Open casa_game.html or north_pole/commission/index.html. Direct file URLs cannot load the modules and classroom configuration. The existing Pages workflow copies north_pole recursively after the successful main branch regression workflow. Include the updated .github/workflows/pages.yml, this directory, the landing page, tests and package.json in the normal reviewed release. No hosting changes or new secrets. To withdraw the expansion, remove its landing link or publish closed set to yes in classroom.json. Keep browser data intact. The link remains visible when the department is closed.

## Before class

1. Open north_pole/commission/teacher.html in a private teacher browser profile. This is a public, local configuration editor. There is no login or remote write capability. Only repository publishers can install settings.
2. Choose availability, care days, simulated tax percentages, hints and calculator availability. The 2026 catalog ships with a 6% classroom goods tax. Open **Edit the purchasing catalog** to review item prices, package sizes, units, capacities, source classifications and dates. Students have enough information in the game to finish every order.
3. Enter price overrides in dollars, assign a new version and publication date, then download classroom.json. A teacher override is a simulated quotation. It does not inherit the original listing’s verified status. The file includes the version and overrides and requires publication through the repository. Existing visits retain their own pricing rules and quotes.
4. Keep the edition fixed during an assignment. The parlor offers a new visit before requesting a private code. Legacy student files retain the original quote-based cases. Live day closures still apply to any visit.
5. Give each student a private, unique agent code of 3–32 letters, digits, hyphens or underscores. Use separate browser profiles on shared devices. Codes select local files and confer no access security. Do not use names or personal contact information. Never publish student files in this repository.

## First visit and class mission

Step inside and open a present under the tree. Aunt Holly introduces the promise and asks the student to count the first gift's deliveries. A correct count lights the tree and carries into that gift's invoice. Students can open the gifts or discover the hearth, window and bell without loading 3D. Walk around in 3D, the class plan and the bank are under Explore the rest of Holly House.

A new visit starts without a code. Save my visit gives the visit a private code and keeps it in this browser. Until then, the visit is stored in the current tab's session if storage is available. Returning students use Continue a saved visit on the porch. Assign a code before closing the tab.

Use the presents or open the class plan under Explore the rest of Holly House. Set Class periods in the teacher office before exporting classroom.json. These are suggested stopping points with no timer or lockout. Allow approximately 40–50 minutes per lesson and adjust for your class. This pacing has not been tested with students.

Current Mission and I'm Stuck return to the active gift and keep drafts and checked answers. The walkable Map is optional. My Supplies and the village Supply Shop show the selected gift's items, with a separate link to the full catalog. Find saved visits and the list of all gifts under More. Teachers can turn off guided directions or optional activities in classroom settings. Import the latest student exports to review saved objectives, requests for help and repeated attempts.

| Periods | Suggested sequence |
| --- | --- |
| 3 | Days 1–4, 5–8, then 9–12 and the final calculation |
| 4 (default) | Days 1–3, 4–6, 7–9, then 10–12 and the final calculation |
| 5 | Three gifts per period for four periods, then one period to check totals, explain and print |

Each case needs an offer choice, a repeated gift count, a purchasing calculation and an itemized invoice total. The game supplies frozen catalog quotes and an accessible purchasing basket. Once the math checks out, the student reviews the itemized receipt and confirms the pretend card payment with their existing private agent code. New students can set their code at their first checkout. The checkout verifies the code on the device, uses no payment service and preserves earlier paid orders. Leave all twelve days available to complete the assignment. Class and extended routes share quotes, so a changed offer can require checking the affected work again.

After the twelve invoices, students add the gift counts and costs, then explain a hidden expense. The saved class report is a dated snapshot with a one-page print layout. It stays separate from later work unless the student explicitly replaces it. Nothing is sent automatically. Collect the PDF or student JSON by the school's approved method. Teacher imports distinguish the submitted amount from the current estimate and extended case count.

Checked calculations prepare a site. The verified purchase order delivers materials and opens the chapter project. The completed estate, ornaments and rank can be reviewed in My estate & collection. The longer math investigations, full calendar, seven curiosity cabinet tasks and house activities provide optional enrichment. The skippable finale uses the student’s saved report and completed plots. Students can re-enter with their code, print the class report again, explore and revise. The 3D desk, books and abacus launch extended work. Use Class mission for the short route.

## Extended student route

Open Explore the rest of Holly House and choose Walk around in 3D. Select a numbered investigation or visit the desk in the 3D room. The brief lists every required line. Open research rows and record quotes or fill untouched rows with clearly marked simulations. One comparison item needs A and B. Record online evidence or notes about a printed source. For workers, enter the rate and covered hours. For a one-time instrument purchase B, quote the whole ensemble set. Package sizes use the specified unit. Prices use up to two decimal places and sizes up to five.

Check each response, compare suitable plans, choose one, inspect the invoice, then explain the decision and a calculation. Review and file each case. Use the calendar to reconstruct daily and cumulative gift units and verify ledger totals. The report opens after all twelve completed cases. Complete the ten reflections and use Print / Save PDF. The calendar is checked separately and the report flags unresolved calendar work.

## Data and review

Automatic saves write a versioned JSON file to localStorage under bh-christmas:v1: plus the lower-case code. **Save progress** shows whether the browser saved and offers **Save backup to a folder** where the browser supports it. On a Chromebook, choose **Google Drive → My Drive** if it appears in the picker. With **Download backup (.json)**, students can move the file from Downloads to My Drive in the Files app. The timestamped file includes checked math, purchases, the estate and practice-market holdings. On another device use **Restore a backup** and choose the file from My Drive or drop it into the restore area. The app validates backups and confirms before replacing a different local visit. When browser storage is blocked, students can continue in the open tab and save a current backup file.

Collect exports through an already approved private school channel. In the teacher office select one or more student JSON files. Review the class summary, individual responses, evidence, decisions, incomplete fields and attempts. Export the summary as JSON with integer cents. Use the original files for individual records. Versioned results use the saved visit’s catalog and pricing rules. Close the teacher tab after review. No class list is stored by this app. Local JSON can be edited and is not tamper-proof.

### Student compatibility for every release

Keep the public origin, agent code normalization and local storage key stable. Support imports from every published save format. If a format needs to change, migrate its data on read and preserve the old record until the new data validates and saves successfully.

Keep previously checked answers, filed orders, submitted reports and unfinished work valid under their original rules. Preserve the catalog edition and question signatures used to calculate them when changing prices, prompts or item specifications. If a student edits the inputs to a calculation, continue to require the affected work to be checked again.

The Pages release gate runs both the model tests and the student and teacher browser tests against fixed synthetic exports from the published pre-catalog and December catalog versions. Keep these exports and their expected results when adding cases for a newer format. Never use real student codes or files as fixtures.

## Model and tests

- content.mjs defines twelve briefs and item specifications. classroom.json overrides defaults. engine.mjs scales quantities to hundred-thousandths and uses integer cents and BigInt for proportional rounding. Round discounts first and tax on the net second, half up. Freight is charged once on initial purchase. Displayed unit prices never determine invoice extensions.
- Each delivery reserves its full care commitment. A shared system runs through the last care day. The ledger buys the ceiling of cumulative demand divided by pack size per line, and charges the difference from the preceding day. Transport covers the listed group per delivery. Separate lines do not automatically share inventory or vehicles. Welfare, legal compliance, product quality and the accuracy of a vendor claim require teacher judgment.
- questions.mjs supplies calculations, equivalence, units, scaffolding and response signatures. model.mjs derives current status, milestones, calendar, accuracy and file validation. A changed dependency invalidates its checked response. First-try results stay historical. Current accuracy includes retries. Attempts do not subtract points. Written work has a minimum length and requires human review.
- app.mjs and teacher.mjs control the two pages. ui.mjs builds tables, charts and review views. art.mjs and style.css draw the house and office and provide motion and print styles.
- Run npm ci --ignore-scripts then npm test from the repository root. The existing test preparation regenerates sample houses. Keep those artifacts separate from a deployment. Run node tests/commission.test.mjs for just the simulation. tests/commission-profile.mjs supplies the two synthetic profiles. Install Chromium with `npx playwright-core install chromium`, then run `node tests/browser-commission.mjs` from the repository root. Set `CHROMIUM` to use an existing Chromium executable. The CASA Forge regression workflow runs this suite before the Pages release and uploads browser evidence from `tests/artifacts/commission/`. The offline browser test intercepts requests and serves local files. It never checks live vendor pages or live district devices.

## Front yard

Filing an investigation opens the snowy yard at that verse's first delivery. Use Front yard to return, select a date to replay signed orders, and select a group to see the individual gift symbols and itemized shipment. Gold highlights the day's arrivals. Each performer symbol represents a paid engagement. The yard derives counts and costs from completed invoices. Editing a case removes its display until it is completed again. Replaying a day never adds a charge. The selected day and group travel with the agent file.


## Holly House life simulation

Accept the commission or return to Christmas house to play in a 3D cutaway. Pick a case and select the desk, books or abacus to walk to its next step, research or maths. Students can also open any available numbered case below the scene. Select the floor or focus the scene and use arrow keys to move. Up to four activities queue in order. Opening an assignment or leaving the scene ends the queue. Sound is optional. Play music enables the piano notes too.

Try three wishes each shift to illuminate the front garland. The first visit to each different activity in a shift earns a star. Twenty-four half-hour actions advance to another shift. The game clock is independent of the delivery calendar, care period and actual time. Stars and play never modify invoices, math scores or animal requirements.

Change coat cycles colours. Move furniture opens a placement grid with an accessible destination list. The snow entrance, agent location and every path stay clear. Finishing one, three and six investigations unlocks additional objects. One miniature appears per filed case in the 3D yard. Open Front yard for exact numbers and invoices. The illustration is a display of progress, not a scale animal habitat.

life.mjs manages movement, layout checks and shifts. estate.mjs runs activities. dollhouse.mjs renders the scene. The existing student file carries the clock, star count, activity history, position, coat and layout. If WebGL2 is unavailable, use the activity buttons and numbered investigations. Device performance and district content filters should be checked on school hardware before rollout.

## Holly House economy

Open Bank from the header or the estate card. Each signed short or extended investigation automatically reserves its full verse invoice once, covering all repeats. Choosing a different price and refiling replaces that charge. Edits can temporarily remove an unsigned order. Event receipts remain on the statement and final results wait for all orders to be valid. The bank does not change the class report, prices, grades, or care requirements.

The Christmas clock advances as students file new gifts. Each newly filed catalog gift earns $18,000 in play-money commission pay once. Earlier approved work remains valid. At checkout students can use a bank loan, sell shares or explicitly accept a supplier balance if cash falls short. Later commission pay and estate income reduce any unpaid balance.

The Commission practice market uses market cash first and estate cash for the remainder of a share purchase. Confirm the quote and estate-card amount before placing an order. Share sales return their proceeds to the estate card. The transfer ledger keeps those movements separate from investment gain. Teacher-hosted live rooms retain their separate wallets.

Students may run one event per day as they file orders, or play all twelve later. Two plans compare a no-extra-cost outdoor activity with a paid sheltered upgrade. The forecast changes expected turnout. Soft snow helps festive outdoor events and reduces ordinary tour attendance. The crowd can vary about ten percent after weather. Some upgrades add potential visitors on later days. The outcomes are repeatable on reload. Striped awnings mark upgrades in the yard.

The estate card spends pretend cash only. Teachers can set starting funds (default $25,000) and a one-time interest percentage (default 5%) in classroom.json through the teacher office. Set these before play. Changing starting funds recalculates current balances. Existing loans retain their original rate. An order beyond available funds creates unpaid supplier bills. Earnings or borrowed funds cover those first. A no-extra-cost event is always available after the corresponding order is filed. New upgrades need cash up front.

For example, a $1,000 loan at 5% adds $1,000 to cash and $1,050 to debt. Interest is rounded to cents, halves up. Repay all or part at the bank counter. No compounding, automatic borrowing, real cards or online transactions are involved. Profit equals sales less gift orders, upgrades and interest. The statement separately tracks card cash, supplier bills and loan balance. Imported class data includes those balances in cents. Export the file to keep a season before confirming a replay. Replay resets loans and events and rotates the weather, retaining the same gift invoices and academic work.

## Village renderer and audio

The illustrated parlor is the fast-loading first visit and the village is an optional three-quarter orthographic Three.js view. Both use the same student file. The village imports Three.js and the glTF loader only when entered. It shares the indoor tile pathfinder through tile-grid.mjs, with a larger outdoor grid and reserved walkable doors. Click the ground, use WASD or arrows, or use the touch directions. A building click approaches the entrance. Press E or use the entrance button to open the activity. The map offers keyboard-accessible direct travel and also works when WebGL is unavailable. The map’s placement controls move buildings within approved plot limits.

The renderer uses shared geometry and materials, instanced static scenery, one shared Kenney color atlas, simple positional lighting and authored shadows. No live shadow maps are used. Low, medium and high graphics settings set the pixel ratio cap, render cap and snowfall count. Construction reads approved math and filed invoices. Visiting a newly filed site replays the transition into furnishings, residents and decorations. Projects, the map, and the final show derive from saved data.

### Visit the buildings

Walk up to a door in the village and select **Go inside**, or use the map to arrive at the entrance. Each of the twelve gifts has a walkable workspace with a front desk and an object to inspect. The counter shows prices for that gift, including its two supplier options and their source links. **Open this gift order** returns to the existing math and purchasing flow. Supporting displays describe the building's purpose without revealing checked answers. The bank, general Supply Shop and Grand Christmas Entrance Hall also have interiors. The accessible counter and exhibit buttons work when 3D is unavailable.

The entrance hall, dance hall and theatre reuse selected columns and chandeliers from BlackHollow's `special_main_hall.glb`. The swan conservatory reuses rear plant and ironwork geometry from `special_floor13_conservatory.glb`. Both models come from the repository's Ferres Estate geometry and are loaded only when a room uses them. Christmas decor, furniture, clerks and task displays are specific to the village. There are no haunting interactions in these scenes. Before student projects are ready, existing village offices give access to prices and examples. Completed work still determines whether the actual project is built and populated.

The snowy village uses four exterior models generated with the existing Gingerlight Forge. Each uses the same centered front approach as the indoor door. The village reuses models across locations, loading them on map entry. Regenerate the committed models with `node tools/build-christmas-village-exteriors.mjs`.

Sound is opt-in. The audio panel adjusts master, music, environment and interface levels separately, pauses music, changes tracks, and enables quiet math or an evening playlist. Menu navigation preserves music. Changes between musical locations use a roughly three-second crossfade. On a new browser session, Enable sound grants playback permission again. The soundtrack manifest contains 15 themes and 12 effects or ambient recordings with local paths and credits. No live MIDI synthesis or external media hosting is used in class.

See [the asset manifest](assets/manifest.json) and [music provenance](assets/audio/christmas/licenses/PROVENANCE.md) for individual licenses. Actual district Chromebook performance and play with fifth-grade students still require classroom observation.

## Winter Exchange release

This route keeps the production village, interiors, class catalog, frozen settings and original browser save keys. Students who have saved a visit can open Winter Exchange from the navigation when optional activities are enabled. Use exchange-teacher.html for private class rounds. See [exchange setup and seat matching](../winter/README.md#winter-exchange).

The optional exchange continues after the twelfth gift. Students can trade shares in nine fictional companies, borrow and repay simulated dollars, earn dividends, read market news and visit classmates' estates with paid tickets. Filed gift orders affect the shared market. Teachers can award individual or classwide bonuses, issue weather and market news, declare dividend days, set interest and volatility, pause trading, control the private top-three boards and review transactions. New seasons reset exchange wallets and investments while preserving student codes, schoolwork and estate balances.

The public GitHub Pages release supports practice trading and teacher-distributed bulletins. Shared trading, class comparisons and ticket payments use the first-party classroom server on an approved school-controlled host. The release test suite starts that server locally with two synthetic seats and checks purchase demand, awards, news, ticket payments, restart recovery and season rollover.

Students can read the automatic daily Gazette in the house or at the Exchange. It includes a fictional weather report and a market clue. Opening the practice wallet applies that edition's price event once, even after a refresh. Missed dates are skipped. Students can use the market guide and simulate another market event any time.

New players enter the North Pole Commission from the Holly House or former Winter link. Mr. Ledger guides the same orders in the walkable village. Use **Buy The Day of Christmas** to reach the next verified purchasing step. The agent card, showcase photos, festival, Christmas Credits and equipment locker use that visit's progress. Guest identities live in the current session until students create a private code from **Save my visit**.

Students with earlier Mr. Ledger work can enter their existing code from Holly House. If that code has work in both catalogs, **Open my earlier winter work** in the agent files opens the original worksheet and prices. The two older catalogs used different calculations, so both original records stay independently recoverable.
