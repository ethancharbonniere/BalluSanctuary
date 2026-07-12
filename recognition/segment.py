"""
Hero-box grid segmentation for AFK Arena screenshots.

Step 1 of the recognition pipeline: take a full "Heroes" screenshot and cut it
into one image per hero tile. No network needed. The matching step (identify the
hero + read investment by comparing each tile against the CDN framed icons) runs
afterwards.

Validated on 1080x1920 phone screenshots: detects the 5-column grid by looking
at where the tan background is broken up by tiles, so it adapts to resolution
rather than relying on hard-coded pixel offsets.
"""

from __future__ import annotations

import os
from dataclasses import dataclass

import cv2
import numpy as np


@dataclass
class Tile:
    row: int
    col: int
    x1: int
    y1: int
    x2: int
    y2: int


def _bands(profile: np.ndarray, min_frac: float, min_run: int) -> list[tuple[int, int]]:
    """Find contiguous runs where a 1-D projection stays above a threshold."""
    thr = profile.max() * min_frac
    on = profile > thr
    runs: list[tuple[int, int]] = []
    start: int | None = None
    for i, v in enumerate(on):
        if v and start is None:
            start = i
        elif not v and start is not None:
            if i - start >= min_run:
                runs.append((start, i))
            start = None
    if start is not None and len(on) - start >= min_run:
        runs.append((start, len(on)))
    return runs


def detect_tiles(
    img: np.ndarray,
    band_top_frac: float = 0.10,
    band_bot_frac: float = 0.76,
    pad: int = 20,
) -> list[Tile]:
    """
    Return the tile boxes of a hero-box screenshot.

    band_top/bot_frac bound the vertical region that holds the grid (below the
    player header, above the faction filter bar). `pad` grows each box outward so
    the frame decorations (furniture crown, engraving gems) are fully included.
    """
    h, w = img.shape[:2]

    # Estimate the tan background from a few gap patches near the top of the grid.
    gaps = [
        img[int(0.107 * h) : int(0.110 * h), int(0.23 * w) : int(0.245 * w)],
        img[int(0.107 * h) : int(0.110 * h), int(0.42 * w) : int(0.435 * w)],
    ]
    bg = np.median(np.concatenate([g.reshape(-1, 3) for g in gaps], axis=0), axis=0)

    diff = np.linalg.norm(img.astype(int) - bg.astype(int), axis=2)
    fg = (diff > 40).astype(np.uint8)

    band_top, band_bot = int(band_top_frac * h), int(band_bot_frac * h)
    mask = np.zeros_like(fg)
    mask[band_top:band_bot] = fg[band_top:band_bot]

    cols = _bands(mask.sum(axis=0).astype(float), 0.25, int(0.08 * w))
    rows = _bands(mask.sum(axis=1).astype(float), 0.20, int(0.045 * h))

    tiles: list[Tile] = []
    for r, (y1, y2) in enumerate(rows):
        for c, (x1, x2) in enumerate(cols):
            tiles.append(
                Tile(
                    row=r,
                    col=c,
                    x1=max(0, x1 - pad),
                    y1=max(0, y1 - pad),
                    x2=min(w, x2 + pad),
                    y2=min(h, y2 + pad),
                )
            )
    return tiles


def crop_tiles(img: np.ndarray, tiles: list[Tile]) -> list[np.ndarray]:
    return [img[t.y1 : t.y2, t.x1 : t.x2] for t in tiles]


def segment_file(path: str, out_dir: str | None = None) -> list[Tile]:
    """Segment a screenshot; optionally write per-tile crops + an overlay."""
    img = cv2.imread(path)
    if img is None:
        raise FileNotFoundError(path)
    tiles = detect_tiles(img)

    if out_dir:
        os.makedirs(out_dir, exist_ok=True)
        overlay = img.copy()
        for t in tiles:
            crop = img[t.y1 : t.y2, t.x1 : t.x2]
            cv2.imwrite(os.path.join(out_dir, f"tile_r{t.row}c{t.col}.png"), crop)
            cv2.rectangle(overlay, (t.x1, t.y1), (t.x2, t.y2), (0, 0, 255), 4)
        cv2.imwrite(os.path.join(out_dir, "overlay.png"), overlay)

    return tiles


if __name__ == "__main__":
    import sys

    src = sys.argv[1] if len(sys.argv) > 1 else "screenshot.png"
    found = segment_file(src, out_dir="tiles_out")
    print(f"{len(found)} tuiles détectées")
