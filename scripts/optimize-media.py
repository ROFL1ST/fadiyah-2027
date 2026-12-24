import json
from pathlib import Path
from PIL import Image, ImageOps

raw_dir = Path(".assets-raw")
mid_dir = raw_dir / "converted"
pub_dir = Path("public/media")
pub_dir.mkdir(parents=True, exist_ok=True)
data_dir = Path("src/data")
data_dir.mkdir(parents=True, exist_ok=True)

sources = []
for p in sorted(raw_dir.glob("*.jpg")):
    sources.append(p)
for p in sorted(mid_dir.glob("*.jpg")):
    sources.append(p)

MAX_EDGE = 1600
dimensions = {}

for src in sources:
    with Image.open(src) as img:
        img = ImageOps.exif_transpose(img)
        if img.mode != "RGB":
            img = img.convert("RGB")
        w, h = img.size
        longest = max(w, h)
        if longest > MAX_EDGE:
            scale = MAX_EDGE / longest
            new_size = (round(w * scale), round(h * scale))
            img = img.resize(new_size, Image.Resampling.LANCZOS)
        out_path = pub_dir / src.name
        img.save(out_path, format="JPEG", quality=84, optimize=True, progressive=True)
        out_w, out_h = img.size
        dimensions[src.name] = {"width": out_w, "height": out_h}
        size_kb = round(out_path.stat().st_size / 1024)
        print(f"Optimized {src.name}: {out_w}x{out_h} ({size_kb} KB)")

with open(data_dir / "mediaDimensions.json", "w", encoding="utf-8") as f:
    json.dump(dimensions, f, indent=2)
    f.write("\n")

print(f"Wrote {len(dimensions)} entries to src/data/mediaDimensions.json")
