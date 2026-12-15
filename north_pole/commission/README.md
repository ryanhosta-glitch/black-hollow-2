# The True Cost

## Integration and release

The production root redirects to casa_game.html. Its existing North Pole preview area now has a Christmas House link. The department is a separate illustrated location like the standalone North Pole studio. It does not add a walkable Three.js street lot. Street lots in casa_game/street.json point to compiled CASA mansions with haunted objectives, fingerprinted checkpoints and different navigation. No mansion, haunting mode, student blueprint, renderer, catalog or save key needs conversion. The office uses the landing page's illustrated approach, system typography and gold accents. The 3D cutaway uses the repository’s pinned Three.js module. Run npm ci --ignore-scripts before local play. The Pages workflow copies that module and its license. The numbered cases still work without WebGL.

Serve the repository over HTTP with the existing local server command in the root README. Open casa_game.html or north_pole/commission/index.html. Direct file URLs cannot load the modules and classroom configuration. The existing Pages workflow copies north_pole recursively after the successful main branch regression workflow. Include the updated .github/workflows/pages.yml, this directory, the landing page, tests and package.json in the normal reviewed release. No hosting changes or new secrets. To withdraw the expansion, remove its landing link or publish closed set to yes in classroom.json. Keep browser data intact. The link remains visible when the department is closed.

## Before class

1. Open north_pole/commission/teacher.html in a private teacher browser profile. This is a public, local configuration editor. There is no login or remote write capability. Only repository publishers can install settings.
2. Choose availability, care days, tax percentages, hints, challenge difficulty and calculator availability. Each day accepts a supplemental brief, approved URLs, item requirements and simulated package prices and sizes. Blank values use content.mjs defaults. Numeric inputs use decimal notation. Keep the item units, animal counts, fixed lesson geometry and booking schedules consistent with the questions. Editing a label does not rewrite problems.
3. Verify each URL manually, including redirects, content, student privacy and district permission. Only enter approved HTTPS links. These open with no opener or referrer. Student-entered product URLs remain plain text. No vendor links were verified in the build environment. Checks of Stark Bro’s pear tree category, McMurray’s Salmon Faverolles page and Sweetwater’s drumsticks category were denied by the network proxy. No candidate URL is shipped. For other days consider approved local suppliers, public rate sheets or printed quotes. Use simulation for species with legal or conservation concerns. Never direct students to complete transactions.
4. Download classroom.json, replace this folder's copy in a reviewed change and publish. The editor does not change the live game. Reload before starting a new session. Initial defaults enable all days, seven care days, no sales tax and optional tools. Students may fill simulations for practice or blocked websites. Set Require one researched price for each day needing documented research. The Research Specialist honour needs twelve researched quotes. Evidence quality still needs review. Simulated quotes already copied into a student's file are retained when defaults change.
5. Give each student a private, unique agent code of 3–32 letters, digits, hyphens or underscores. Use separate browser profiles on shared devices. Codes select local files and confer no access security. Do not use names or personal contact information. Never publish student files in this repository.

## Class mission · recommended first route

Use Class mission from the header or the strip above Holly House. Set Class periods in the teacher office before exporting classroom.json. These are suggested stopping points with no timer or lockout. Allow approximately 40–50 minutes per lesson and adjust for your class. This pacing has not been tested with students.

| Periods | Suggested sequence |
| --- | --- |
| 3 | Days 1–4, 5–8, then 9–12 and the final calculation |
| 4 (default) | Days 1–3, 4–6, 7–9, then 10–12 and the final calculation |
| 5 | Three gifts per period for four periods, then one period to check totals, explain and print |

Each case needs an offer choice, a repeated gift count and a verse cost. The game supplies labeled simulated quotes for untouched lines, preserves existing work and honors evidence requirements. For a short week, prepare printed listings in advance and require research on selected days. Leave all twelve days available to complete the assignment. The two routes share quotes, so reviewing a price may require checking that verse again.

After the twelve invoices, students add the gift counts and costs, then explain a hidden expense. The saved class report is a dated snapshot with a one-page print layout. It stays separate from later work unless the student explicitly replaces it. Nothing is sent automatically. Collect the PDF or student JSON by the school's approved method. Teacher imports distinguish the submitted amount from the current estimate and extended case count.

Class cases count toward the yard and estate unlocks. The longer math investigations, full calendar, ten extended reflections and house activities are optional enrichment. Students can re-enter with their code, print the class report again, explore and revise. The 3D desk, books and abacus launch extended work. Use Class mission for the short route.

## Extended student route

Select the house, enter the code, read the commission and choose a numbered door. The brief lists every required line. Open research rows and record quotes or fill untouched rows with clearly marked simulations. One comparison item needs A and B. Record online evidence or notes about a printed source. For workers, enter the rate and covered hours. For a one-time instrument purchase B, quote the whole ensemble set. Package sizes use the specified unit. Prices use up to two decimal places and sizes up to five.

Check each response, compare suitable plans, choose one, inspect the invoice, then explain the decision and a calculation. Review and file each case. Use the calendar to reconstruct daily and cumulative gift units and verify ledger totals. The report opens after all twelve completed cases. Complete the ten reflections and use Print / Save PDF. The calendar is checked separately and the report flags unresolved calendar work.

## Data and review

Automatic saves and Save write a versioned JSON envelope to localStorage under bh-christmas:v1: plus the lower-case code. Re-enter that code on the same origin, browser and device to restore. Close the agent file before handing over a device. The storage is local, readable by scripts on the origin, and subject to browser clearing and quotas. Do not use concurrent tabs for a single code. Export from the agent menu at each session end, especially on managed Chromebooks. Use the restore control on the porch or in the agent menu to transfer files. Invalid files are rejected and replacement or deletion needs confirmation. If the save status reports failure, export immediately. An unreadable local record is left alone until explicitly overwritten by a valid import.

Collect exports through an already approved private school channel. In the teacher office select one or more student JSON files. Review the class summary, individual responses, evidence, decisions, incomplete fields and attempts. Export the summary as JSON with integer cents. Use the original files for individual records. Results are computed against the currently loaded rules. Reimport after changing rules. Close the teacher tab after review. No class list is stored by this app. Local JSON can be edited and is not tamper-proof.

## Model and tests

- content.mjs defines twelve briefs and item specifications. classroom.json overrides defaults. engine.mjs scales quantities to hundred-thousandths and uses integer cents and BigInt for proportional rounding. Round discounts first and tax on the net second, half up. Freight is charged once on initial purchase. Displayed unit prices never determine invoice extensions.
- Each delivery reserves its full care commitment. A shared system runs through the last care day. The ledger buys the ceiling of cumulative demand divided by pack size per line, and charges the difference from the preceding day. Transport covers the listed group per delivery. Separate lines do not automatically share inventory or vehicles. Welfare, legal compliance, product quality and the accuracy of a vendor claim require teacher judgment.
- questions.mjs supplies calculations, equivalence, units, scaffolding and response signatures. model.mjs derives current status, milestones, calendar, accuracy and file validation. A changed dependency invalidates its checked response. First-try results stay historical. Current accuracy includes retries. Attempts do not subtract points. Written work has a minimum length and requires human review.
- app.mjs and teacher.mjs control the two pages. ui.mjs builds tables, charts and review views. art.mjs and style.css draw the house and office and provide motion and print styles.
- Run npm ci --ignore-scripts then npm test from the repository root. The existing test preparation regenerates sample houses. Keep those artifacts separate from a deployment. Run node tests/commission.test.mjs for just the simulation. tests/commission-profile.mjs supplies the two synthetic profiles. Run node tests/browser-commission.mjs with Chromium installed at /usr/bin/chromium or CHROMIUM set to its path. The offline browser test intercepts requests and serves local files. It never checks live vendor pages or live district devices.

## Front yard

Filing an investigation opens the snowy yard at that verse's first delivery. Use Front yard to return, select a date to replay signed orders, and select a group to see the individual gift symbols and itemized shipment. Gold highlights the day's arrivals. Each performer symbol represents a paid engagement. The yard derives counts and costs from completed invoices. Editing a case removes its display until it is completed again. Replaying a day never adds a charge. The selected day and group travel with the agent file.


## Holly House life simulation

Accept the commission or return to Christmas house to play in a 3D cutaway. Pick a case and select the desk, books or abacus to walk to its next step, research or maths. Students can also open any available numbered case below the scene. Select the floor or focus the scene and use arrow keys to move. Up to four activities queue in order. Opening an assignment or leaving the scene ends the queue. Sound is optional. Play music enables the piano notes too.

Try three wishes each shift to illuminate the front garland. The first visit to each different activity in a shift earns a star. Twenty-four half-hour actions advance to another shift. The game clock is independent of the delivery calendar, care period and actual time. Stars and play never modify invoices, math scores or animal requirements.

Change coat cycles colours. Move furniture opens a placement grid with an accessible destination list. The snow entrance, agent location and every path stay clear. Finishing one, three and six investigations unlocks additional objects. One miniature appears per filed case in the 3D yard. Open Front yard for exact numbers and invoices. The illustration is a display of progress, not a scale animal habitat.

life.mjs manages movement, layout checks and shifts. estate.mjs runs activities. dollhouse.mjs renders the scene. The existing student file carries the clock, star count, activity history, position, coat and layout. If WebGL2 is unavailable, use the activity buttons and numbered investigations. Device performance and district content filters should be checked on school hardware before rollout.

## Optional Holly House Bank

Open Bank from the header or the estate card. Each signed short or extended investigation automatically reserves its full verse invoice once, covering all repeats. Choosing a different price and refiling replaces that charge. Edits can temporarily remove an unsigned order. Event receipts remain on the statement and final results wait for all orders to be valid. The bank does not change the class report, prices, grades, or care requirements.

Students may run one event per day as they file orders, or play all twelve later. Two plans compare a no-extra-cost outdoor activity with a paid sheltered upgrade. The forecast changes expected turnout. Soft snow helps festive outdoor events and reduces ordinary tour attendance. The crowd can vary about ten percent after weather. Some upgrades add potential visitors on later days. The outcomes are repeatable on reload. Striped awnings mark upgrades in the yard.

The estate card spends pretend cash only. Teachers can set starting funds (default $25,000) and a one-time interest percentage (default 5%) in classroom.json through the teacher office. Set these before play. Changing starting funds recalculates current balances. Existing loans retain their original rate. An order beyond available funds creates unpaid supplier bills. Earnings or borrowed funds cover those first. A no-extra-cost event is always available after the corresponding order is filed. New upgrades need cash up front.

For example, a $1,000 loan at 5% adds $1,000 to cash and $1,050 to debt. Interest is rounded to cents, halves up. Repay all or part at the bank counter. No compounding, automatic borrowing, real cards or online transactions are involved. Profit equals sales less gift orders, upgrades and interest. The statement separately tracks card cash, supplier bills and loan balance. Imported class data includes those balances in cents. Export the file to keep a season before confirming a replay. Replay resets loans and events and rotates the weather, retaining the same gift invoices and academic work.
