# Victoria · iPhone setup

**Already using Victoria?** Copy all of **Victoria-Paste.txt** into your
**existing Victoria** script, replacing the old code. Tap **▶** in Scriptable
and save it. Keep both Home Screen widgets and your working Shortcut actions.
If you already have **Victoria Daily**, check that it includes **Last 7 Days**
through today, **Summarize Data → On** and **Time Grouping → Days**. Run the
Shortcut once unlocked to backfill sleep. HRV is no longer needed; leaving
it selected is fine. See [Widget taps](#widget-taps) and
[Sleep, resting HR and sleep debt](#sleep-resting-hr-and-sleep-debt) below.

## First install or red editor

1. Open **Victoria-Paste.txt**, select all and copy. The first line starts
   `// Victoria |` and the last is `Script.complete();`.
2. In **Scriptable**, open the broken **Victoria** script, select **all** the
   red text, replace it with the copied code, then tap **▶**. Don't edit
   **Calories**. If starting from scratch, tap **+** and name the script **Victoria**.
3. Allow the schedule reads from `abidrahman.github.io` and
   `firestore.googleapis.com`. Dismiss the large preview to see the medium one.
4. Add a **large** and a **medium** Scriptable widget. Long-press each →
   **Edit Widget → Script → Victoria**. Leave both **Parameter** fields blank.

**Don't paste a `.scriptable` file.** It's a JSON import package, not JavaScript.
If you'd rather import, open **Victoria.scriptable** from Files with Scriptable
instead of steps 1–2, then run the imported script. Use only one copy.

## Widget taps

**Large:** opens the [fall archive](https://abidrahman.github.io/abid-workouts/fall-2026/)
until the Victoria plan starts. The first widget refresh on or after Monday, January 4, 2027
(local time) switches it to [Victoria](https://abidrahman.github.io/abid-workouts/)
automatically. iOS may not refresh it at midnight.

**Medium:** in **Shortcuts → Shortcuts → +**, add **Open App**, tap **App**
and choose **COROS**. Name this new shortcut exactly **Open COROS** and save it.
Run it once. It's a separate one-action shortcut, **not** part of the COROS-close
automation. The widget runs it without passing any data. Shortcuts may appear
briefly before COROS opens.

## Keep your calorie Shortcut

Leave the existing **When COROS Is Closed** automation and its `cals.txt` save
action in place. Victoria reads **iCloud Drive → Scriptable → cals.txt** without
changing it. Each line is a daily calorie total, newest first. Since there are
no dates, line 1 belongs to the file's last modified day. Blank lines preserve
gaps; missing days show **—**, not sample data. Real zeroes count in the average.

## Add local COROS workouts

**Check this before paying for an exporter.** Sync the watch, then open **Health →
Browse/Search → Activity → Workouts → Show All Data**. Open a recent workout and
check **Source**. It needs to be **COROS**, not just a distance sample, Strava
or an Apple Watch workout. Check swim/run distance and cycling duration too.

If absent, check **COROS → Profile → Settings → 3rd Party Apps → Data Sync →
Apple Health**, then **Health → profile → Apps → COROS**. [COROS lists
distance and other metrics](https://support.coros.com/hc/en-us/articles/360041549551-Connecting-Apple-Health-with-COROS-App)
but doesn't guarantee complete workout records. If those records aren't there,
stop here: an exporter can't create them. The calendar and calories still work.

If you see COROS workouts, install and open [Health Auto Export](https://apps.apple.com/us/app/health-auto-export-json-csv/id1115567069)
on the iPhone. That's the app, not an action name. Its
[Export Workouts action and JSON v2 format](https://help.healthyapps.dev/en/health-auto-export/export-format/workouts/)
support recording source, time, duration and distance. The action may require a
paid feature. Grant read access to Workouts and the relevant distances. **Do not
create a cloud export or upload automation.**

Append these actions **after** the existing calorie steps in your Shortcut:

1. **Health Auto Export → Export Workouts**. Choose **JSON**, **Version 2**,
   **last 7 days including today** (or start of day 6 days ago through now),
   all workout types. Include source and distance if offered. Leave unit
   localization, routes, detailed samples and compression off if offered.
2. **Scriptable → Run Script**. Select **Victoria**. **Long-press Parameter →
   Select Variable** and tap the blue output below **Export Workouts**. A
   short tap opens Files instead. Don't select the calorie file. If
   needed, insert **Get Text from Input** first and use that text. No **Save
   File** or network action is needed. Turn **Show When Run** off if offered.
3. For the first run, add **Show Result** using the **Run Script** output.
   Run unlocked and allow the prompts. Expect `Victoria: … COROS workouts in
   the last 7 days`. Remove **Show Result** after confirming. Run Victoria in
   Scriptable to see the new totals immediately. iOS schedules Home Screen
   refreshes; the script requests one after 15 minutes.

Each successful run replaces the seven-day snapshot, so repeats don't add
workouts twice. A missing source, no supported COROS records or an invalid
export won't erase a good snapshot. If the import fails, check the workout's
**own** `source.name` or `source.identifier` in the JSON, not a heart-rate
sample's source. Don't share the export. Until the first import, actuals are
**—**. Missing swim/run distance also shows **—**, never the planned distance.

## Sleep, resting HR and sleep debt

**7-day sleep debt** adds up the minutes short of **8 hours** for each recorded
wake date from six days ago through today. For example, 7h 30m, 9h and 7h
contribute 30, 0 and 60 minutes, for **1h 30m**. Extra sleep doesn't cancel a
short night. **Sleep debt · 5/7** means only five dates have sleep data.
Unrecorded nights don't add debt. **—** means no sleep data; **0 min** means
all recorded dates met the target. This is a comparison with a goal, not a
COROS recovery score.

**Export Workouts** doesn't include daily readings. First, open **Apple Health**
and check for the past week's **Sleep** and today's **Resting Heart Rate**.
Under **Health → profile → Apps → Health Auto Export**, allow read access to
those categories. The widget can't import readings that aren't in Apple Health.

**In Health Auto Export**, create a preset once:

1. Open **Export → Manual Export → Advanced**. Choose **Last 7 Days** including
   today, not fixed dates.
   Choose **JSON → Version 2**, **Summarize Data → On**, **Time Grouping → Days**.
   Turn off unit localization if offered.
2. Turn on **Export Health Metrics → Select Health Metrics**. Select only
   **Sleep Analysis** and **Resting Heart Rate**.
   Turn off **Export Workouts** and all other data
   types **in this preset only**. Choose **Save as Preset** and name it
   **Victoria Daily**. No manual export or cloud destination is needed.

**In Shortcuts**, open the shortcut that runs when you close COROS. After
the existing calorie and workout steps, add these actions in order:

1. Search for **Run Manual Export Preset** and select **Victoria Daily**.
   [This action returns a ZIP](https://help.healthyapps.dev/en/health-auto-export/manual-export/#run-a-preset-in-shortcuts),
   even for one JSON file.
2. **Extract Archive** → use the ZIP from the previous action.
3. **Get Item from List** → choose **First Item** from the extracted files.
   The metrics-only preset produces one JSON file.
4. **Scriptable → Run Script** → select **Victoria**. **Long-press Parameter
   → Select Variable** and tap the output directly under **Get Item from List**.
   A short tap opens Files. Don't select the ZIP or the earlier workout export.
   [Scriptable reads the JSON file](https://scriptable.app/docs/reference/args/#shortcutparameter).
   Leave the Home Screen widget's own Parameter blank.

For the first run, add **Show Result** immediately after this new **Run Script**
action. Run unlocked and allow the prompts. The result shows sleep debt and
the number of recorded nights when available, plus any readings missing from
today's export. Remove **Show Result** afterward. Run Victoria in
Scriptable and dismiss the large preview to see the medium one immediately.
The Home Screen updates on its next refresh.

If two devices track the same sleep, choose one under **Health Auto Export →
Browse → Metrics → Sleep Analysis → Preferred Sources**. If your version
offers a health metrics action that returns one uncompressed JSON file, you
can use it instead of actions 1–3 with the same daily settings. In action 4,
select its output instead.

Victoria takes `totalSleep` from the [daily summary](https://help.healthyapps.dev/en/health-auto-export/export-format/health-metrics/)
on the wake date, not time in bed or the sum of duplicate stages. Running the
Shortcut again updates each date instead of adding duplicate nights. A partial
export preserves previously imported readings within the seven-day window.
Victoria saves only the daily values locally, not the raw Health export.

**Alternative:** a Shortcuts **Dictionary** of numbers still works:
`sleepMinutes` (time asleep) and `restingHR` (bpm). To supply multiple nights,
use a dated list such as `[{"date":"2027-04-15","sleepMinutes":450}]`.

Without `cals.txt`, that dictionary can also contain `calories` (today's
cumulative active kcal). A number, a dated list such as
`[{"date":"2027-04-15","calories":800}]`, or a date-to-total JSON dictionary
also works. To read a compatible JSON file in Scriptable's **local** documents
instead, put its filename in the medium widget's Parameter.

## What syncs

- **Plan:** [website schedule](https://abidrahman.github.io/abid-workouts/widget-plan.json)
  plus synced moves and skips. Browser-only changes must sync first. The
  widget ignores website completions and unplanned website activities. It
  reads only the calendar documents and never writes to the site. **Cached**
  means a previous response is in use; **Edits offline** means the base plan
  is shown without edits. **Plan unavailable** means no valid plan has been
  downloaded yet. Tap the large widget to open the site.
- **Progress:** Monday–Sunday, split at the block change. Mint bars show local
  actuals; white markers show the plan through tonight. Targets include optional
  sessions and exclude skips. Fall duration ranges use the upper bound.
  Each completed workout matches at most one session by date and sport. A brick
  run requires an earlier ride that day. Unplanned local workouts count toward
  volume. A dated COROS label means the last import predates today.
- **Privacy:** the Shortcut import makes no network requests. Victoria retains
  only the workout day, start time, sport and volume in `FileManager.local()`,
  not routes, notes or the raw export. It does not send workouts to iCloud,
  Strava, the website or Firestore. Your existing `cals.txt` is still in iCloud.
  This doesn't change independent sync or backup settings in other apps.

## Rebuild

`npm run build` generates `dist/widget-plan.json` from the same fall and
Victoria plan data used by the website. Deploy the site through the normal
GitHub Pages workflow. Schedule edits never require reinstalling Victoria.
`npm run widget` creates the two install options and `Victoria.js` in
`dist/widget/`; run it **after** the site build, which clears `dist/`.
Run `npm run test:widget` for widget tests.
