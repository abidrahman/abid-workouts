# Victoria · iPhone setup

**Already using Victoria?** Copy all of **Victoria-Paste.txt** into your
**existing Victoria** script, replacing the old code. Tap **▶** in Scriptable
and save it. Keep your working Shortcuts. The original large and medium widgets
still work, or you can replace the pair with **Harbour Dawn**.
If **Victoria Daily** updates sleep but not workouts, open **Health Auto Export
→ Export → Manual Export → Advanced → Select a Preset → Victoria Daily**.
Turn on **Export Workouts → Select Workouts → all types**, keep **Export Health
Metrics** on, then tap **Update Preset**. Run the existing Shortcut once unlocked.
See [Add local COROS workouts](#add-local-coros-workouts) for the expected result.

## Full-page widgets (iOS 27+)

1. Run **Victoria** in Scriptable. Choose a Harbour Dawn design or **Weekboard**
   to preview it. This menu doesn't change your Home Screen. If you only see
   the classic previews, check for a Scriptable update.
2. On an empty Home Screen page, add a **Scriptable → Extra Large Portrait**
   widget. Long-press it → **Edit Widget → Script → Victoria**. Leave
   **Parameter** blank for Harbour Dawn, or enter a name below.
3. Add the same size on another page. Choose **Victoria** again and type
   `weekboard` in **Parameter**. Once Harbour Dawn shows your data, you can
   remove the old large and medium widgets. Don't delete the script.

| Home Screen Parameter | What you see |
| --- | --- |
| Blank or `sport` | Harbour Dawn with artwork for the next workout or rest |
| `rings` | Harbour Dawn with weekly swim, bike, run and lift progress rings |
| `bib` | Harbour Dawn with the days to Victoria on a race bib |
| `weekboard` | Monday–Sunday calendar with today's row highlighted and completed sessions checked |

All three Harbour Dawn designs combine today, tomorrow, weekly goals and the
seven-day health panel. Change **Edit Widget → Parameter** to switch designs,
not the **Run Script** parameter in Shortcuts.

Weekboard totals the week's scheduled minutes, including optional workouts.
The footer counts sessions with volume goals and StairMaster sessions due through today.
**1 due · awaiting sync**
means there hasn't been a successful workout import this week. **0 of 1 completed**
means an import ran this week but no workout matched the session. Last week's
workouts don't count, even when included in the seven-day export.
An untimed race is listed separately. **No plan** means the date isn't covered
by the calendar, not that a rest day was scheduled. On days with more than four
sessions, tap the widget to see the full schedule.

## First install or red editor

1. Open **Victoria-Paste.txt**, select all and copy. The first line starts
   `// Victoria |` and the last is `Script.complete();`.
2. In **Scriptable**, open the broken **Victoria** script, select **all** the
   red text, replace it with the copied code, then tap **▶**. Don't edit
   **Calories**. If starting from scratch, tap **+** and name the script **Victoria**.
3. Choose a preview if prompted. Allow the schedule reads from
   `abidrahman.github.io` and `firestore.googleapis.com`.
4. Follow the full-page steps above, or add a **large** and a **medium**
   Scriptable widget. Long-press each → **Edit Widget → Script → Victoria**.
   Leave the classic widgets' **Parameter** fields blank.

**Don't paste a `.scriptable` file.** It's a JSON import package, not JavaScript.
If you'd rather import, open **Victoria.scriptable** from Files with Scriptable
instead of steps 1–2, then run the imported script. Use only one copy.

## Widget taps

**Weekboard or large:** opens the [fall archive](https://abidrahman.github.io/abid-workouts/fall-2026/)
until the Victoria plan starts. The first widget refresh on or after Monday, January 4, 2027
(local time) switches it to [Victoria](https://abidrahman.github.io/abid-workouts/)
automatically. iOS may not refresh it at midnight.

**Harbour Dawn or medium:** reuse **Open COROS** if you already have it.
Otherwise, in **Shortcuts → Shortcuts → +**, add **Open App**, tap **App**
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
on the iPhone. That's the app, not an action name. Some features may require
payment. In **Health → profile → Apps → Health Auto Export**, grant read access
to **Workouts**, the relevant distances, **Sleep** and **Resting Heart Rate**.
**Do not create a cloud export or upload automation.**

**In Health Auto Export**, use one [manual export preset](https://help.healthyapps.dev/en/health-auto-export/manual-export/)
for both workouts and health readings:

1. Open **Export → Manual Export → Advanced**. If you already have a preset, use
   **Select a Preset → Victoria Daily**. Choose **Last 7 Days** including today, not fixed dates.
   Choose **JSON → Version 2**, **Summarize Data → On**, **Time Grouping → Days**.
   Turn off unit localization if offered.
2. Turn on **Export Health Metrics → Select Health Metrics**. Select only
   **Sleep Analysis** and **Resting Heart Rate**.
3. Turn on **Export Workouts → Select Workouts**. Choose all types, including
   **Traditional Strength Training** and **Other**. Leave **Include GPX Routes**,
   **Include Workout Metrics** and other data types off. Tap **Update Preset**
   or, if new, **Save as Preset** and name it **Victoria Daily**.

**In Shortcuts**, open the shortcut that runs when you close COROS. After
the existing calorie steps, use these actions in order. If they're already
there, don't add a second copy.

1. Search for **Run Manual Export Preset** and select **Victoria Daily**.
   [This action returns a ZIP](https://help.healthyapps.dev/en/health-auto-export/manual-export/#run-a-preset-in-shortcuts),
   even for one JSON file.
2. **Extract Archive** → use the ZIP from the previous action.
3. **Get Item from List** → choose **First Item** from the extracted files.
   With GPX routes off, the preset produces [one JSON file with both data types](https://help.healthyapps.dev/en/health-auto-export/export-format/).
4. **Scriptable → Run Script** → select **Victoria**. **Long-press Parameter
   → Select Variable** and tap the output directly under **Get Item from List**.
   A short tap opens Files. Don't select the ZIP or the calorie file.
   [Scriptable reads the JSON file](https://scriptable.app/docs/reference/args/#shortcutparameter).
   The Home Screen widget's Parameter is separate; don't change it here.

For the first run, add **Show Result** immediately after **Run Script** and
choose its **Script Result**. Run unlocked after the watch has synced. Look for
the last seven days' COROS count and a separate line like `Today: 2 (strength, other)`,
then the health readings. **No workouts in this file** means this step didn't
update workouts. Check the preset, permissions and whether today's records
appear in Health Auto Export → **Browse → Workouts**. Calories and sleep can
update independently. Remove **Show Result** after confirming. Run **Victoria**
in Scriptable to preview either widget immediately. iOS controls the Home Screen
refresh; the script requests one after 15 minutes.

If you already use a separate **Export Workouts → Run Script (Victoria)** pair,
it still works. Check **Script Result** on that specific **Run Script**, not the
metrics-only one. You only need one workout import. Confirm the combined preset
works before removing the separate pair.

Each successful workout import replaces the seven-day snapshot, so repeats don't
add workouts twice. An empty workout-only export confirms zero unless it conflicts
with workouts already saved this week. Metrics-only exports leave the snapshot
alone. If an import reports no supported records, check the [workout's own source](https://help.healthyapps.dev/en/health-auto-export/export-format/workouts/)
in Apple Health, not a heart-rate sample's source. Don't share the export.
Until the first import, actuals are **—**. Missing swim/run distance also shows
**—**, never the planned distance.

## Sleep, resting HR and sleep debt

**7-day sleep debt** adds up the minutes short of **8 hours** for each recorded
wake date from six days ago through today. For example, 7h 30m, 9h and 7h
contribute 30, 0 and 60 minutes, for **1h 30m**. Extra sleep doesn't cancel a
short night. **Sleep debt · 5/7** means only five dates have sleep data.
Unrecorded nights don't add debt. **—** means no sleep data; **0 min** means
all recorded dates met the target. This is a comparison with a goal, not a
COROS recovery score.

If two devices track the same sleep, choose one under **Health Auto Export →
Browse → Metrics → Sleep Analysis → Preferred Sources**.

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
instead, put its filename in the medium or portrait XL widget's Parameter.
On XL, this selects Harbour Dawn with the Sport header.

## What syncs

- **Plan:** [website schedule](https://abidrahman.github.io/abid-workouts/widget-plan.json)
  plus synced moves and skips. Browser-only changes must sync first. The
  widget ignores website completions and unplanned website activities. It
  reads only the calendar documents and never writes to the site. **Cached**
  means a previous response is in use; **Edits offline** means the base plan
  is shown without edits. **Plan unavailable** means no valid plan has been
  downloaded yet. Tap Weekboard or the large widget to open the site.
- **Progress:** Monday–Sunday, split at the block change for volume targets.
  Filled bars show local actuals; white markers show the plan through tonight.
  The completion count tracks sessions with volume goals plus StairMaster.
  COROS Gym Cardio can appear as **Other** in Health. Victoria treats **Other**
  as StairMaster only when there's an unmatched stair session on that date,
  never as swim, bike, run or lift volume. If the workout was moved on the
  website, the new date applies. Targets include optional sessions and exclude
  skips. Fall duration ranges use the upper bound.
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
