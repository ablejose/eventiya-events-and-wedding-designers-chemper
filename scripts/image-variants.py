"""
Make phone-sized and AVIF versions of the site's bundled images, plus the list
(lib/image-variants.json) that <Img> and the video posters read to build srcset.

    python scripts/image-variants.py

Re-run after changing any image under public/events/<slug>/. Variants sit next to
the original:  styles/haldi.webp  ->  styles/haldi-360.webp, haldi-360.avif, haldi.avif
An AVIF is only kept (and listed) when it is actually smaller than the WebP.
"""
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SLUG = "wink-events-and-catering-pathanapuram"
PUBLIC = os.path.join(ROOT, "public")
BASE = os.path.join(PUBLIC, "events", SLUG)

# folder glob -> extra widths below the original (the original is always offered too)
PLAN = [
    ("styles", [360, 540]),
    ("create", [320, 480]),
    ("gallery/thumb", [380, 560]),
    ("gallery", [1000]),
    ("video", [480, 720, 960, 1280]),  # posters + the stage still (sizes above an image's own width are skipped)
]
WEBP_Q, AVIF_Q = 76, 58


def save_pair(img, stem, width, out):
    """Write stem-<w>.webp/.avif (or stem.avif for the original). Returns True if the AVIF won."""
    suffix = "" if width is None else f"-{width}"
    webp_path = f"{stem}{suffix}.webp"
    if width is not None:
        img.save(webp_path, "WEBP", quality=WEBP_Q, method=6)
    avif_path = f"{stem}{suffix}.avif"
    img.save(avif_path, "AVIF", quality=AVIF_Q, speed=4)
    if os.path.getsize(avif_path) >= os.path.getsize(webp_path):
        os.remove(avif_path)
        return False
    out["bytes_webp"] += os.path.getsize(webp_path)
    out["bytes_avif"] += os.path.getsize(avif_path)
    return True


def make(job):
    """All sizes and formats of one image -> (url, manifest entry, byte counts)."""
    src, widths = job
    stem, stats = os.path.splitext(src)[0], {"bytes_webp": 0, "bytes_avif": 0}
    with Image.open(src) as im:
        im.load()
        w0, h0 = im.size
        avif = save_pair(im, stem, None, stats)
        ws = [w for w in widths if w < w0]
        for w in ws:
            avif = save_pair(im.resize((w, round(h0 * w / w0)), Image.LANCZOS), stem, w, stats) and avif
    url = "/" + os.path.relpath(src, PUBLIC).replace(os.sep, "/")
    return url, {"w": sorted(ws) + [w0], "avif": avif}, stats


def main():
    jobs = []
    for folder, widths in PLAN:
        d = os.path.join(BASE, folder)
        for name in sorted(os.listdir(d)):
            # skip our own variants (name-360.webp) and non-webp files
            base, ext = os.path.splitext(name)
            # (a bare number like "01" is an original; "01-560" is a variant)
            if ext != ".webp" or ("-" in base and base.rsplit("-", 1)[-1].isdigit()):
                continue
            if folder == "video" and "poster" not in base:
                continue
            jobs.append((os.path.join(d, name), widths))
    manifest, stats = {}, {"bytes_webp": 0, "bytes_avif": 0}
    # A few images at a time; half the cores, so the computer stays usable.
    with ProcessPoolExecutor(max_workers=max(1, (os.cpu_count() or 2) // 2)) as pool:
        for url, entry, st in pool.map(make, jobs):
            manifest[url] = entry
            for k in stats:
                stats[k] += st[k]

    out = os.path.join(ROOT, "lib", "image-variants.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=1, sort_keys=True)
    print(f"{len(manifest)} images; AVIF {stats['bytes_avif']//1024} KB vs WebP {stats['bytes_webp']//1024} KB for the same files")


if __name__ == "__main__":
    sys.exit(main())
