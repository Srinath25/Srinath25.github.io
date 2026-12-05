"""Fetch the latest videos from the YouTube channel feed into assets/videos.json.
Runs in the GitHub Pages workflow (daily) so the site always shows recent uploads."""
import json, re, sys, urllib.request
from xml.etree import ElementTree as ET

CHANNEL = "UCmTMf9i26_RrulOsCANiVKQ"
OUT = sys.argv[1] if len(sys.argv) > 1 else "assets/videos.json"
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015", "media": "http://search.yahoo.com/mrss/"}

def clean(title):
    title = re.sub(r"#\w+", "", title)                                  # hashtags
    title = re.sub(r"[\U0001F000-\U0001FAFF☀-➿️⏩-⏺]", "", title)  # emoji
    return re.sub(r"\s{2,}", " ", title).strip(" -|·")

try:
    req = urllib.request.Request(f"https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL}", headers={"User-Agent": "portfolio-build"})
    root = ET.fromstring(urllib.request.urlopen(req, timeout=20).read())
except Exception as e:  # keep the last good file if YouTube is unreachable
    print("feed unavailable, keeping existing videos.json:", e)
    sys.exit(0)

videos = []
for entry in root.findall("a:entry", NS)[:12]:
    vid = entry.findtext("yt:videoId", namespaces=NS)
    title = entry.findtext("a:title", namespaces=NS) or ""
    videos.append({
        "id": vid,
        "title": clean(title),
        "short": "#shorts" in title.lower(),
        "published": (entry.findtext("a:published", namespaces=NS) or "")[:10],
    })
with open(OUT, "w", encoding="utf-8") as f:
    json.dump(videos, f, ensure_ascii=False, indent=1)
print(f"wrote {len(videos)} videos to {OUT}")
