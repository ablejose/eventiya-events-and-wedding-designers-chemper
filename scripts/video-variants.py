"""
Smaller copies of the site's bundled videos in newer codecs, plus the list
(lib/video-variants.json) that <LoopVideo> reads to offer them before the H.264 file.

    python scripts/video-variants.py

  hero.mp4 (H.264, plays everywhere)  ->  hero.av1.mp4   (Chrome, Android, Firefox, newest iPhones)
                                          hero.hevc.mp4  (Safari on every iPhone / Mac)

Browsers take the first <source> they can play, so each gets the smallest file it supports.
A variant is only listed when it is actually smaller than the H.264 file. Needs ffmpeg with
libsvtav1 and libx265. Admin-uploaded videos stay H.264 only and are not touched.
"""
import json
import os
import subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PUBLIC = os.path.join(ROOT, "public")
VIDEO = os.path.join(PUBLIC, "events", "eventiya-events-and-wedding-designers-chemper", "video")

# 24 fps is plenty for a muted background loop and saves ~15% over 30.
# Settings chosen by SSIM against the H.264 originals (~0.97, no visible loss on a phone).
COMMON = ["-an", "-vf", "fps=24", "-g", "48", "-pix_fmt", "yuv420p", "-movflags", "+faststart"]
CODECS = {
    "av1": ["-c:v", "libsvtav1", "-preset", "3", "-crf", "48", "-svtav1-params", "tune=0"],
    "hevc": ["-c:v", "libx265", "-preset", "slower", "-crf", "32", "-tag:v", "hvc1", "-x265-params", "log-level=error"],
}


def main():
    manifest = {}
    for name in sorted(os.listdir(VIDEO)):
        stem, ext = os.path.splitext(name)
        if ext != ".mp4" or "." in stem:  # originals only, not hero.av1.mp4
            continue
        src = os.path.join(VIDEO, name)
        size = os.path.getsize(src)
        entry = {}
        for codec, args in CODECS.items():
            out = os.path.join(VIDEO, f"{stem}.{codec}.mp4")
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, *COMMON, *args, out], check=True,
                           stderr=subprocess.DEVNULL if codec == "av1" else None)
            if os.path.getsize(out) < size:
                entry[codec] = True
                print(f"{name:14} {codec:4} {size // 1024:5} KB -> {os.path.getsize(out) // 1024:5} KB")
            else:
                os.remove(out)
                print(f"{name:14} {codec:4} not smaller, skipped")
        url = "/" + os.path.relpath(src, PUBLIC).replace(os.sep, "/")
        manifest[url] = entry

    with open(os.path.join(ROOT, "lib", "video-variants.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=1, sort_keys=True)


if __name__ == "__main__":
    main()
