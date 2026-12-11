"""Measure every downloaded miss screenshot with the hits' look_lib.measure (same code, same settings)."""
import json, os, cv2
from look_lib import measure
sel = json.load(open("selection.json"))["selected"]
out = {}
for a in sel["reception"] + sel["reach"]:
    per = []
    for k in range(4):
        key = f"{a}_{k}"
        raw = cv2.imread(f"shots/{key}.jpg")
        m, img = measure(f"shots/{key}.jpg")
        m["shot"] = key; m["native_w"], m["native_h"] = int(raw.shape[1]), int(raw.shape[0])
        per.append(m)
        h, w = img.shape[:2]
        for n, z in enumerate(m["zoom"]):
            x, y, cw, ch = z["box"]
            cv2.imwrite(f"crops/{key}_z{n}.jpg", cv2.resize(img[int(y*h):int((y+ch)*h), int(x*w):int((x+cw)*w)], (480, 270)))
        cv2.imwrite(f"crops/{key}_full.jpg", cv2.resize(img, (480, 270)))
    out[str(a)] = per
json.dump(out, open("metrics_misses.json", "w"))
print(len(out))
