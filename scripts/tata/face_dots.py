"""Per-frame positions of 8 moisturizer dots on the speaker's face (YuNet landmarks).
2 forehead, 2 left cheek, 2 right cheek, 2 chin. Usage: python3 face_dots.py <clipId> <startSec> <endSec>
Writes src/yello/data/<clipId>_dots.json {start: frame, pts: [[[x,y]x8] per frame]} in 1080x1920 coords."""
import json, subprocess, sys
import numpy as np, cv2
cid, s, e = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
f0, f1 = round(s * 30), round(e * 30)
det = cv2.FaceDetectorYN.create('scripts/yello/models/yunet.onnx', '', (540, 960), 0.5, 0.3, 5)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'public/yello/{cid}.mp4', '-vf', f"select='between(n,{f0},{f1 - 1})',scale=540:960", '-vsync', '0',
                      '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, 960, 540, 3)
rows, last = [], None
for fr in frames:
    _, faces = det.detect(fr)
    if faces is not None and len(faces):
        lm = (max(faces, key=lambda r: r[2] * r[3])[4:14] * 2).reshape(5, 2)  # re, le, nose, rm, lm (image coords)
        last = lm
    rows.append(last)
first = next(r for r in rows if r is not None)
rows = [r if r is not None else first for r in rows]
L = np.array(rows, float)
# temporal smoothing (centred 5-frame mean)
k = 2
S = np.array([L[max(0, i - k):i + k + 1].mean(0) for i in range(len(L))])
pts = []
for eA, eB, nose, mA, mB in S:
    eye = (eA + eB) / 2; mouth = (mA + mB) / 2
    ux = (eB - eA); d = np.linalg.norm(ux); ux /= d          # across the face
    uy = mouth - eye; uy /= np.linalg.norm(uy)              # down the face
    P = lambda a, b: (eye + ux * a * d + uy * b * d).round(1).tolist()
    pts.append([P(-0.3, -0.72), P(0.3, -0.72),            # forehead
                P(-0.85, 0.55), P(-0.62, 0.95),             # one cheek
                P(0.85, 0.55), P(0.62, 0.95),               # other cheek
                P(-0.17, 1.68), P(0.17, 1.68)])             # chin
json.dump({'start': f0, 'pts': pts}, open(f'src/yello/data/{cid}_dots.json', 'w'))
print(cid, len(pts), 'frames of dots; detected', sum(1 for r in rows if r is not None))
