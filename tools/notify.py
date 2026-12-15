#!/usr/bin/env python3
"""Send the Study Guide notifications through OneSignal. Run by .github/workflows/notify.yml.

  python3 tools/notify.py morning        today's 7:00 AM reminder and class reminders, set to go out on time
  python3 tools/notify.py evening        streak reminder, only to people who studied yesterday but not yet today
  python3 tools/notify.py new OLD_COMMIT weeks that were not in the app at that commit
  python3 tools/notify.py test           one message now, to everyone who turned notifications on
Add --dry to print instead of send. The key comes from the ONESIGNAL_API_KEY secret, never from a file.
"""
import datetime as dt, json, os, random, subprocess, sys, urllib.error, urllib.request, uuid

os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PH = dt.timezone(dt.timedelta(hours=8))
BIT = {"daily": 1, "class": 2, "streak": 4, "new": 8}
DRY = "--dry" in sys.argv
CFG = json.load(open("tools/notify.json", encoding="utf-8"))
APP = json.load(open("data/notify.json", encoding="utf-8")).get("appId", "")
SUBJECTS = json.load(open("data/index.json", encoding="utf-8"))["subjects"]
BY = {s["folder"]: s for s in SUBJECTS}
NOW = dt.datetime.now(PH)
if os.environ.get("NOTIFY_NOW"):  # for tests
    NOW = dt.datetime.fromisoformat(os.environ["NOTIFY_NOW"]).replace(tzinfo=PH)
TODAY = NOW.date()


def has(kind, without=0):
    """People who have this reminder on (and do not have the other one)."""
    ok = [str(p) for p in range(16) if p & BIT[kind] and not p & without]
    return {"field": "tag", "key": "p", "relation": "in_array", "value": ",".join(ok)}


def at(hhmm):
    h, m = map(int, hhmm.split(":"))
    return dt.datetime.combine(TODAY, dt.time(h, m), PH)


def nice(t):
    return f"{t.hour % 12 or 12}:{t.minute:02d} {'AM' if t.hour < 12 else 'PM'}"


def choose(kind, key):
    """The same day always picks the same message, so a repeated run cannot send a second, different one."""
    m = CFG["messages"][kind]  # shuffled once, then one after another, so no message comes back too soon
    return random.Random(len(m)).sample(m, len(m))[(TODAY.toordinal() + sum(map(ord, str(key)))) % len(m)]


def send(kind, key, filters, when=None, folder="", **words):
    named, unnamed, body = choose(kind, key)
    # every day, and every kind of message, gets its own call: the list is shuffled once and walked through day by day
    calls = random.Random(7).sample(CFG["calls"], len(CFG["calls"]))
    words["call"] = calls[(TODAY.toordinal() + 5 * list(BIT).index(kind if kind in BIT else "daily")) % len(calls)]
    words["nick"] = "{{ nick }}"
    for k, v in words.items():
        named, unnamed, body = (x.replace("{" + k + "}", v) for x in (named, unnamed, body))
    title = '{% if nick and nick != "" %}' + named + "{% else %}" + unnamed + "{% endif %}"
    if when and when < NOW - dt.timedelta(minutes=40):
        print(f"Too late for {kind} {key}, skipped")
        return
    msg = {"app_id": APP, "target_channel": "push", "filters": filters, "name": f"{kind} {key}",
           "headings": {"en": title}, "contents": {"en": body}, "ttl": 4 * 3600,
           "url": CFG["site"] + (f"#/c/{folder}" if folder else ""),
           "idempotency_key": str(uuid.uuid5(uuid.NAMESPACE_URL, f"{CFG['site']}{TODAY}/{kind}/{key}"))}
    if when and when > NOW + dt.timedelta(minutes=1):
        msg["send_after"] = when.isoformat()
    if DRY:
        print(f"{kind:7} {when.strftime('%a %H:%M') if when else 'now':10} {named}  //  {unnamed}  |  {body}  -> {filters}")
        return
    q = urllib.request.Request("https://api.onesignal.com/notifications", json.dumps(msg).encode(),
                               {"Content-Type": "application/json; charset=utf-8", "Authorization": "Key " + os.environ["ONESIGNAL_API_KEY"]})
    try:
        with urllib.request.urlopen(q, timeout=30) as r:
            out = json.load(r)
            print(kind, key, "sent" if out.get("id") else "nobody to send to yet", out.get("errors", ""))
    except urllib.error.HTTPError as e:
        sys.exit(f"OneSignal said no ({e.code}): {e.read().decode()[:400]}")


def no_class():
    for x in CFG["noClass"]:
        a, _, b = x.partition("..")
        if dt.date.fromisoformat(a) <= TODAY <= dt.date.fromisoformat(b or a):
            return True
    return False


def morning():
    ready = [s for s in SUBJECTS if s["weeks"]]  # only classes that have something to review
    today = [] if no_class() else [(at(t), f) for d, t, f in CFG["schedule"] if d == TODAY.strftime("%a") and BY[f]["weeks"]]
    early = False
    for start, f in today:
        when = start - dt.timedelta(minutes=CFG["classMinutesBefore"])
        early = early or when <= at(CFG["daily"]) + dt.timedelta(minutes=30)
        send("class", f + start.strftime("%H%M"), [has("class")], when, f, code=BY[f]["code"], time=nice(start))
    if ready:
        s = BY[today[0][1]] if today else ready[TODAY.toordinal() % len(ready)]
        # a class reminder minutes after 7:00 is enough for people who get those
        send("daily", "all", [has("daily", BIT["class"] if early else 0)], at(CFG["daily"]), s["folder"], code=s["code"])


def evening():
    yesterday = str(TODAY - dt.timedelta(days=1))
    send("streak", "all", [has("streak"), {"field": "tag", "key": "last", "relation": "=", "value": yesterday}], at(CFG["streak"]))


def new(old):
    r = subprocess.run(["git", "show", f"{old}:data/index.json"], capture_output=True, text=True)
    if r.returncode:
        print("No older version to compare with")
        return
    before = {s["folder"]: {w["week"] for w in s["weeks"]} for s in json.loads(r.stdout)["subjects"]}
    for s in SUBJECTS:
        add = sorted({w["week"] for w in s["weeks"]} - before.get(s["folder"], set()))
        if add:
            when = None if 7 <= NOW.hour < 21 else at("07:10") + dt.timedelta(days=NOW.hour >= 21)  # never wake anyone
            send("new", s["folder"] + "-" + "-".join(map(str, add)), [has("new")], when, s["folder"],
                 code=s["code"], weeks="Week " + " at ".join(map(str, add)))


def test():
    CFG["messages"]["test"] = [["Huy {nick}, gumagana na!", "{call} Gumagana na!", "Test lang 'to mula sa kuwago. Huwag kang tamad, ha."]]
    send("test", NOW.isoformat(), [{"field": "tag", "key": "p", "relation": "exists"}])


args = [a for a in sys.argv[1:] if a != "--dry"]
if not args or args[0] not in ("morning", "evening", "new", "test") or (args[0] == "new" and len(args) < 2):
    sys.exit(__doc__)
if not DRY and not (APP and os.environ.get("ONESIGNAL_API_KEY")):
    print("Notifications are not set up yet (data/notify.json needs appId, and the repo needs the ONESIGNAL_API_KEY secret).")
    sys.exit(0)
{"morning": morning, "evening": evening, "test": test, "new": lambda: new(args[1])}[args[0]]()
