"""
Investment detectors for a segmented hero tile (AFK Arena).

Reads, from a single box tile, the four investment dimensions:
  - ascension  : number of stars in the bottom row (a0..a5)
  - engraving  : colour of those stars (E0 gold / E30 orange / E60 red / E80 purple)
  - signature  : medallion decoration (SI0 ring .. SI30 wings .. SI40 wings+crown)
  - furniture  : red pendant gems below the medallion (0 / 3 / 9 / 36)

STATUS (measured on real screenshots, to iterate):
  - ascension star count: mostly correct, some over-counts (frame edges) to fix.
  - engraving: RED (E60) and PURPLE (E80) separate cleanly by hue; GOLD (E0) vs
    ORANGE (E30) are ~3 degrees apart in hue and NOT yet separable — needs a
    second cue (saturation/brightness) calibrated on a labelled set.
  - signature / furniture: region calibration in progress; treat as provisional.

The reliable path is to calibrate thresholds against a handful of user-labelled
tiles, then lock them. Hero identity (portrait -> unit_id) is a separate step
that matches against the CDN and needs network.
"""

from __future__ import annotations

from dataclasses import dataclass

import cv2
import numpy as np


@dataclass
class Investment:
    ascension: int          # 0..5  (a0..a5)
    engraving: int          # 0/30/60/80
    signature: int          # 0/10/20/30/40   (provisional)
    furniture: int          # 0/3/9/36         (provisional)
    star_confidence: float  # 0..1 rough confidence on the star readout


# Engraving hue references (OpenCV hue 0..180), measured from the named crops.
_ENGRAVE_HUE = {0: 21.5, 30: 18.3, 60: 175.9, 80: 131.3}


def _hue_dist(a: float, b: float) -> float:
    d = abs(a - b) % 180
    return min(d, 180 - d)


def read_stars(tile: np.ndarray) -> tuple[int, int, float]:
    """Return (ascension_count, engraving_level, confidence) from the star row."""
    h, w = tile.shape[:2]
    strip = tile[int(0.70 * h) : int(0.90 * h), int(0.08 * w) : int(0.92 * w)]
    hsv = cv2.cvtColor(strip, cv2.COLOR_BGR2HSV)
    mask = ((hsv[..., 1] > 90) & (hsv[..., 2] > 110)).astype(np.uint8) * 255
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))

    # Count stars via column projection (a row of up to 5 equal blobs).
    col = mask.sum(0) / 255.0
    on = col > 0.15 * mask.shape[0]
    widths, run, start = [], False, 0
    for i, v in enumerate(on):
        if v and not run:
            run, start = True, i
        elif not v and run:
            run = False
            widths.append(i - start)
    if run:
        widths.append(len(on) - start)
    widths = [x for x in widths if x >= 0.05 * strip.shape[1]]
    count = min(len(widths), 5)

    hs = hsv[..., 0][mask > 0].astype(float)
    if len(hs) == 0:
        return 0, 0, 0.0
    ang = hs / 180.0 * 2 * np.pi
    mean_hue = (np.arctan2(np.sin(ang).mean(), np.cos(ang).mean()) / (2 * np.pi) * 180 + 180) % 180
    engraving = min(_ENGRAVE_HUE, key=lambda k: _hue_dist(mean_hue, _ENGRAVE_HUE[k]))
    conf = float(min(1.0, mask.sum() / 255 / (strip.shape[0] * strip.shape[1] * 0.15)))
    return count, engraving, round(conf, 2)


def read_signature(tile: np.ndarray) -> int:
    """Provisional SI readout: detect white wings (>=30) and crown (40)."""
    h, w = tile.shape[:2]
    reg = tile[0 : int(0.46 * h), 0 : int(0.44 * w)].astype(int)
    b, g, r = reg[..., 0], reg[..., 1], reg[..., 2]
    blue = (b > 90) & (b > r + 15)
    ys, xs = np.where(blue)
    if len(xs) < 15:
        return 0
    cy, cx = int(ys.mean()), int(xs.mean())
    rad = int(max(xs.max() - xs.min(), ys.max() - ys.min()) / 2) + 1
    Hh, Ww = reg.shape[:2]
    yy, xx = np.mgrid[0:Hh, 0:Ww]
    dist = np.hypot(xx - cx, yy - cy)
    light = (r > 120) & (g > 120) & (b > 120)
    wings = (dist > rad * 1.15) & (np.abs(yy - cy) < rad * 1.0)
    wing_frac = light[wings].mean() if wings.sum() else 0.0
    gold = (r > 150) & (g > 110) & (b < 140) & (r > b + 30)
    crown_zone = (yy < cy - rad * 0.9) & (np.abs(xx - cx) < rad * 1.2)
    crown_frac = gold[crown_zone].mean() if crown_zone.sum() else 0.0
    if wing_frac > 0.12 and crown_frac > 0.12:
        return 40
    if wing_frac > 0.12:
        return 30
    return 0  # 0/10/20 not yet separated — placeholder


def read_furniture(tile: np.ndarray) -> int:
    """Provisional furniture readout: count red pendant gems below the medallion."""
    h, w = tile.shape[:2]
    reg = tile[int(0.22 * h) : int(0.55 * h), 0 : int(0.30 * w)].astype(int)
    b, g, r = reg[..., 0], reg[..., 1], reg[..., 2]
    red = ((r > 120) & (r > g + 45) & (r > b + 45)).astype(np.uint8) * 255
    red = cv2.morphologyEx(red, cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    n, _, stats, _ = cv2.connectedComponentsWithStats(red)
    gems = [i for i in range(1, n) if stats[i, cv2.CC_STAT_AREA] > reg.shape[0] * reg.shape[1] * 0.01]
    area = sum(stats[i, cv2.CC_STAT_AREA] for i in gems)
    if not gems:
        return 0
    if len(gems) >= 2 and area > reg.shape[0] * reg.shape[1] * 0.10:
        return 36
    if len(gems) >= 2:
        return 9
    return 3


def read_investment(tile: np.ndarray) -> Investment:
    count, engraving, conf = read_stars(tile)
    return Investment(
        ascension=count,
        engraving=engraving,
        signature=read_signature(tile),
        furniture=read_furniture(tile),
        star_confidence=conf,
    )
