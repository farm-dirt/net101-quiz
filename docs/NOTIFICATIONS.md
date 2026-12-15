# Notifications

OneSignal (free account) sends them. GitHub Actions decides when (`.github/workflows/notify.yml` runs `tools/notify.py`).
Until both steps below are done, the app hides its Notifications button and nothing is sent.

## Turn it on (once)

1. On onesignal.com make an app, pick **Web**, then **Custom Code**. Site URL: `https://farm-dirt.github.io`.
2. Put the **App ID** in `data/notify.json` (`appId`). It is public, so it is fine in the repo. Then run `python3 tools/build.py`.
3. Put the **App API Key** in GitHub: Settings, Secrets and variables, Actions, New repository secret, name `ONESIGNAL_API_KEY`.
   Never put this key in a file or a chat.
4. Test: Actions tab, Notifications, Run workflow. Everyone who turned notifications on gets one test message.

## Change things

Messages, times, the class schedule and days with no class (`noClass`) are in `tools/notify.json`.
Class reminders go out only for classes that have a reviewer in the app.
Try it without sending: `python3 tools/notify.py morning --dry`.

OneSignal gets three things per person: the nickname they typed, which reminders are on, and the last day they studied.
GitHub can start a scheduled run late, and it pauses schedules after 60 days with no change in the repo.
