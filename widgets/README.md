# Victoria · iPhone setup

## Fix the red editor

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

If you see COROS workouts, use **Health Auto Export** on the iPhone. Its
[Export Workouts action and JSON v2 format](https://help.healthyapps.dev/en/health-auto-export/export-format/workouts/)
support recording source, time, duration and distance. The action may require a
paid feature. Grant read access to Workouts and the relevant distances. **Do not
create a cloud export or upload automation.**

Append these actions **after** the existing calorie steps in your Shortcut:

1. **Health Auto Export → Export Workouts**. Choose **JSON**, **Version 2**,
   **last 7 days including today** (or start of day 6 days ago through now),
   all workout types. Include source and distance if offered. Leave unit
   localization, routes, detailed samples and compression off if offered.
2. **Scriptable → Run Script**. Select **Victoria**. Tap **Parameter** and
   select the **Export Workouts** output variable, not the calorie file. If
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

## Optional health fields

For the medium widget's lower row, use a separate **Run Script → Victoria**
with a Shortcuts **Dictionary** of numbers. Include only available fields:
`sleepMinutes` (last night's time asleep, excluding awake/in-bed and overlapping
samples), `restingHR` (today's resting bpm), `hrv` (SDNN in ms). These are
independent of the workout export. Missing measurements stay blank.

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
