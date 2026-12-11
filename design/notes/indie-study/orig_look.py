"""Glimpse-style visual pass: look at the whole frame, find where the detail is,
crop and zoom there, and measure again. Writes metrics.json + crops/."""
import json, os
import cv2
import numpy as np
from sklearn.cluster import KMeans

EXCLUDE = {"268910_0", "653530_0", "653530_2", "239030_0", "391540_0"}
GRID = 8          # 8x8 tiles for the "where is the detail" map
BAND = 0.12       # outer band (share of width/height) where HUDs usually sit
os.makedirs("crops", exist_ok=True)


def trim_borders(img, tol=8):
    """Remove uniform letterbox/pillarbox bars of any colour."""
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY).astype(int)
    def uniform(v):  # a row/col is a bar if nearly constant and equal to the corner
        return v.std() < tol and abs(v.mean() - g[0, 0]) < tol
    t, b, l, r = 0, g.shape[0], 0, g.shape[1]
    while t < b // 3 and uniform(g[t]): t += 1
    while b > 2 * g.shape[0] // 3 and uniform(g[b - 1]): b -= 1
    while l < r // 3 and uniform(g[:, l]): l += 1
    while r > 2 * g.shape[1] // 3 and uniform(g[:, r - 1]): r -= 1
    return img[t:b, l:r]


def colorfulness(img):
    b, g, r = [c.astype(float) for c in cv2.split(img)]
    rg, yb = r - g, 0.5 * (r + g) - b
    return float(np.sqrt(rg.std() ** 2 + yb.std() ** 2) + 0.3 * np.sqrt(rg.mean() ** 2 + yb.mean() ** 2))


def edges(img):
    g = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    return cv2.Canny(cv2.GaussianBlur(g, (3, 3), 0), 60, 160) > 0


def measure(path):
    img = cv2.imread(path)
    img = trim_borders(img)
    img = cv2.resize(img, (1280, int(1280 * img.shape[0] / img.shape[1])), interpolation=cv2.INTER_AREA)
    h, w = img.shape[:2]
    lab = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)
    L = lab[..., 0].astype(float) * 100 / 255
    hsv = cv2.cvtColor(img, cv2.COLOR_BGR2HSV)
    E = edges(img)

    # Pass 1: whole frame
    m = dict(
        luminance=float(L.mean()),
        contrast=float(L.std()),
        dark_share=float((L < 20).mean()),
        colorfulness=colorfulness(img),
        saturation=float(hsv[..., 1].mean() / 255),
        edge_density=float(E.mean()),
    )
    # palette breadth: how many 4-bit colours it takes to cover 90% of the pixels
    q = (img // 16).reshape(-1, 3)
    keys = q[:, 0].astype(int) * 256 + q[:, 1] * 16 + q[:, 2]
    counts = np.sort(np.bincount(keys))[::-1]
    m["palette_breadth"] = int(np.searchsorted(np.cumsum(counts), 0.9 * counts.sum()) + 1)

    # Pass 2: where is the detail? 8x8 tile map of edge density
    th, tw = h // GRID, w // GRID
    tiles = np.array([[E[i*th:(i+1)*th, j*tw:(j+1)*tw].mean() for j in range(GRID)] for i in range(GRID)])
    flat = np.sort(tiles.ravel())[::-1]
    m["detail_concentration"] = float(flat[:6].sum() / max(flat.sum(), 1e-9))  # share in top ~10% tiles
    band = np.zeros_like(E); bh, bw = int(h*BAND), int(w*BAND)
    band[:bh] = band[-bh:] = 1; band[:, :bw] = band[:, -bw:] = 1
    m["edge_band_ratio"] = float(E[band == 1].mean() / max(E[band == 0].mean(), 1e-9))
    m["tile_map"] = tiles.round(4).tolist()

    # Pass 3: crop and zoom on the two most detailed tiles (3x3-tile window), measure again
    order = np.dstack(np.unravel_index(np.argsort(tiles.ravel())[::-1], tiles.shape))[0]
    picked, crops = [], []
    for i, j in order:
        if any(abs(i - a) < 3 and abs(j - b) < 3 for a, b in picked):
            continue
        picked.append((i, j))
        i0, j0 = int(np.clip(i - 1, 0, GRID - 3)), int(np.clip(j - 1, 0, GRID - 3))
        c = img[i0*th:(i0+3)*th, j0*tw:(j0+3)*tw]
        crops.append(dict(box=[j0*tw/w, i0*th/h, 3*tw/w, 3*th/h], in_band=bool(i in (0, GRID-1) or j in (0, GRID-1)),
                          colorfulness=colorfulness(c), edge_density=float(edges(c).mean())))
        if len(picked) == 2:
            break
    m["zoom"] = crops
    # palette for the visualization: 6 k-means colours, ordered by share
    px = cv2.cvtColor(cv2.resize(img, (160, 90)), cv2.COLOR_BGR2RGB).reshape(-1, 3).astype(float)
    km = KMeans(6, n_init=3, random_state=0).fit(px)
    share = np.bincount(km.labels_, minlength=6) / len(px)
    pal = sorted(zip(share, km.cluster_centers_), key=lambda t: -t[0])
    m["palette"] = [{"hex": "#%02x%02x%02x" % tuple(int(v) for v in c), "share": round(float(s), 3)} for s, c in pal]
    return m, img


if __name__ == "__main__":
    games = json.load(open("games.json"))
    out = {}
    for g in games:
        per = []
        for k in range(4):
            key = f"{g['appid']}_{k}"
            if key in EXCLUDE or not os.path.exists(f"shots/{key}.jpg"):
                continue
            m, img = measure(f"shots/{key}.jpg")
            m["shot"] = key
            per.append(m)
            for n, z in enumerate(m["zoom"]):  # save zoomed crops for the second look
                h, w = img.shape[:2]; x, y, cw, ch = z["box"]
                cv2.imwrite(f"crops/{key}_z{n}.jpg", cv2.resize(img[int(y*h):int((y+ch)*h), int(x*w):int((x+cw)*w)], (480, 270)))
            cv2.imwrite(f"crops/{key}_full.jpg", cv2.resize(img, (480, 270)))
        out[g["appid"]] = per
        print(g["name"][:24], len(per))
    json.dump(out, open("metrics.json", "w"))
