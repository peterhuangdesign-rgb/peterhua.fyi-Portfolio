"""Flatten analysis.json into the dashboard's two data files, with the code that made them."""
import json

A = json.load(open("analysis.json"))
code = [{"label": n, "value": open(n).read(), "type": "code", "lang": "python"} for n in ("look.py", "analyze.py", "build_data.py")]
ZOOM = {"P": "Characters & action", "U": "Interface & text", "W": "Scenery"}

rows = []
for r in A["rows"]:
    row = {k: r[k] for k in ("appid", "name", "dev", "year", "price", "meta", "reviews", "score_desc", "n_shots",
                             "art", "view", "hud", "family", "sprite")}
    row["pos_pct"] = round(r["pos_pct"], 2)
    row["zoom_target"] = ZOOM[r["zoom"]]
    for k in ("luminance", "contrast", "colorfulness", "pc1", "pc2"):
        row[k] = round(r[k], 2)
    row["dark_pct"] = round(100 * r["dark_share"], 1)
    row["saturation_pct"] = round(100 * r["saturation"], 1)
    row["edge_pct"] = round(100 * r["edge_density"], 2)
    row["palette_breadth"] = round(r["palette_breadth"], 1)
    row["detail_concentration_pct"] = round(100 * r["detail_concentration"], 1)
    row["edge_band_ratio"] = round(r["edge_band_ratio"], 3)
    row["tiles"] = ",".join(f"{v:.4f}" for row_ in r["tile_map"] for v in row_)
    for n, b in enumerate(r["zoom_boxes"]):
        for k, v in zip("xywh", b):
            row[f"z{n}{k}"] = round(v, 4)
    for n, p in enumerate(r["palette"]):
        row[f"c{n+1}"] = p["hex"]; row[f"s{n+1}"] = p["share"]
    row["year_note"] = r.get("year_note", "")
    rows.append(row)

meta = code + [
    {"label": "Input", "value": "Steam store game_details and game_reviews (all-time totals, all languages), pulled 2026-12-10; first 4 store screenshots per game"},
    {"label": "Excluded shots", "value": "Title cards or key art: Cuphead #0, Return of the Obra Dinn #0 and #2, Papers, Please #0, Undertale #0"},
    {"label": "Hand coding", "value": "art, view, hud and zoom_target were coded by Claude from looking at the screenshots and the two zoomed crops of each game's main shot; zoom_target describes what the most detailed region (crop 1) shows"},
]
json.dump({"rows": rows, "meta": meta}, open("games_data.json", "w"))

LABEL = {"luminance": "Brightness", "contrast": "Contrast", "dark_share": "Share of dark pixels", "colorfulness": "Colorfulness",
         "saturation": "Saturation", "edge_density": "Edge detail", "palette_breadth": "Palette breadth",
         "detail_concentration": "Detail concentration", "edge_band_ratio": "Detail at screen edges"}
corr = [dict(c, label=LABEL[c["feature"]], target_label={"pos_pct": "% positive", "log_reviews": "Review count"}[c["target"]]) for c in A["corr"]]
json.dump({"rows": corr, "meta": code + [{"label": "Method", "value": "Spearman rank correlation across 40 games; 95% interval from 4,000 bootstrap resamples (seed 7). 18 tests in all, so about one p < 0.05 is expected by chance."}]},
          open("corr_data.json", "w"))
print(len(rows), len(corr))
