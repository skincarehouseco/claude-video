"""Frame-by-frame safe-zone + centring QC.
Renders of the YellowQC composition show ONLY essential text (letters, highlight backgrounds, label chips,
subtitles) in white on black. Every frame is checked against the TikTok exclusion mask measured from the
supplied reference, and the text's horizontal extent is checked for centring on the full canvas (X=540).
usage: python3 scripts/yellow/qc_safezone.py out/yellow_qc.mp4"""
import subprocess, sys, numpy as np
W, H = 1080, 1920
TOP, BOTTOM, RAIL_TOP, RAIL_X, SIDE = 223, 1581, 538, 852, 60
danger = np.zeros((H, W), bool)
danger[:TOP] = True; danger[BOTTOM:] = True
danger[:, :SIDE] = True; danger[:, W - SIDE:] = True
danger[RAIL_TOP:, RAIL_X:] = True
p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-f", "rawvideo", "-pix_fmt", "gray", "-"], stdout=subprocess.PIPE)
bad, offc, n = [], [], 0
while True:
    buf = p.stdout.read(W * H)
    if len(buf) < W * H: break
    g = np.frombuffer(buf, np.uint8).reshape(H, W)
    on = g > 110
    v = on & danger
    if v.sum() > 0:
        ys, xs = np.nonzero(v)
        bad.append((n, int(v.sum()), int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())))
    # centring: check each separate text band (rows grouped by vertical gaps) — each must be centred on X=540
    rows = np.nonzero(on.sum(1) > 0)[0]
    if len(rows):
        groups = np.split(rows, np.nonzero(np.diff(rows) > 12)[0] + 1)
        for gr in groups:
            if len(gr) < 20: continue  # ignore slivers (fading edges)
            cols = np.nonzero(on[gr[0]:gr[-1] + 1].any(0))[0]
            c = (cols.min() + cols.max()) / 2
            if abs(c - 540) > 14:
                offc.append((n, int(gr[0]), int(gr[-1]), int(cols.min()), int(cols.max()), round(c - 540, 1)))
    n += 1
print(f"frames checked: {n}")
print(f"frames with text in a danger zone: {len(bad)}")
for b in bad[:60]: print("  DANGER frame %d: %d px, x %d-%d, y %d-%d" % b)
print(f"off-centre text bands (>14px from X=540): {len(offc)}")
for o in offc[:80]: print("  OFFCENTRE frame %d: rows %d-%d, x %d-%d, offset %+.1f" % o)
sys.exit(1 if bad else 0)
