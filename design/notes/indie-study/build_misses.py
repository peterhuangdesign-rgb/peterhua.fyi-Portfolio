"""Turn measured miss screenshots + hand coding into rows with the same fields as the hits."""
import json, datetime, numpy as np
sel = json.load(open("selection.json"))["selected"]
M = json.load(open("metrics_misses.json")); C = json.load(open("coding_misses.json"))
FEATS = ["luminance", "contrast", "dark_share", "colorfulness", "saturation", "edge_density",
         "palette_breadth", "detail_concentration", "edge_band_ratio"]
DROP = {"Indie", "Early Access"}
rows = []
for group, ids in (("Didn't land", sel["reception"]), ("Flopped", sel["reach"])):
    for a in ids:
        d = json.load(open(f"raw/appdetails/{a}.json"))["data"]; s = json.load(open(f"raw/spy/{a}.json"))
        shots = [m for m in M[str(a)] if m["shot"] not in C["exclude"]]
        r = {k: float(np.mean([m[k] for m in shots])) for k in FEATS}
        main = shots[0]; k0 = int(main["shot"].split("_")[1])
        pr = d["price_overview"]; tot = s["positive"] + s["negative"]
        art, view, hud, zoom = C["codes"][str(a)]
        row = dict(appid=a, name=d["name"], dev=", ".join(d.get("developers", [])),
                   year=datetime.datetime.strptime(d["release_date"]["date"], "%b %d, %Y").year, year_note="",
                   price=pr["initial_formatted"] or pr["final_formatted"], meta=None, reviews=tot, score_desc=None,
                   n_shots=len(shots), art=art, view=view, hud=hud, zoom_target=zoom, group=group,
                   pos_pct=round(100 * s["positive"] / tot, 2), owners=s["owners"])
        row.update(luminance=round(r["luminance"], 2), contrast=round(r["contrast"], 2), colorfulness=round(r["colorfulness"], 2),
                   saturation_pct=round(100 * r["saturation"], 1), dark_pct=round(100 * r["dark_share"], 1),
                   edge_pct=round(100 * r["edge_density"], 2), palette_breadth=round(r["palette_breadth"], 1),
                   detail_concentration_pct=round(100 * r["detail_concentration"], 1), edge_band_ratio=round(r["edge_band_ratio"], 3))
        row["tiles"] = ",".join(f"{v:.4f}" for t in main["tile_map"] for v in t)
        for n, z in enumerate(main["zoom"]):
            for kk, v in zip("xywh", z["box"]): row[f"z{n}{kk}"] = round(v, 4)
        for n, p in enumerate(main["palette"]): row[f"c{n+1}"] = p["hex"]; row[f"s{n+1}"] = p["share"]
        row["shot"] = d["screenshots"][k0]["path_full"].split("?")[0].split("/")[-1]
        row["shot_path"] = d["screenshots"][k0]["path_full"].split("?")[0].split("/apps/")[1]
        row["genres"] = [g["description"] for g in d["genres"] if g["description"] not in DROP]
        row["native_w"] = [m["native_w"] for m in shots]
        rows.append(row)
json.dump(rows, open("misses.json", "w"), ensure_ascii=False)
print(len(rows), sum(r["n_shots"] for r in rows))
