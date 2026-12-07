"""Track the speaker's face in a prepared clip (YuNet). Writes src/yello/data/<clip>_faces.json:
[{t, box:[x,y,w,h], core:[x,y,w,h]}] every 3rd frame (10 fps), 1080x1920 coords.
`core` = eyes+nose+mouth region (the part that must never be covered).
Usage: python3 faces.py <clipId>
"""
import json, subprocess, sys
import numpy as np, cv2

cid = sys.argv[1]
W, H = 1080, 1920
det = cv2.FaceDetectorYN.create('scripts/yello/models/yunet.onnx', '', (270, 480), 0.6, 0.3, 5)
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'public/yello/{cid}.mp4', '-vf', "select='not(mod(n,3))',scale=270:480", '-vsync', '0',
                      '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True).stdout
frames = np.frombuffer(raw, np.uint8).reshape(-1, 480, 270, 3)
out, last = [], None
for i, fr in enumerate(frames):
    _, faces = det.detect(fr)
    t = i * 3 / 30
    if faces is not None and len(faces):
        f = max(faces, key=lambda r: r[2] * r[3]) * 4  # back to 1080x1920
        x, y, w, h = [float(v) for v in f[:4]]
        lm = f[4:14].reshape(5, 2)
        cx0, cy0 = lm[:, 0].min(), lm[:, 1].min()
        cx1, cy1 = lm[:, 0].max(), lm[:, 1].max()
        pad = 0.12 * w
        core = [cx0 - pad, cy0 - pad * 1.2, (cx1 - cx0) + 2 * pad, (cy1 - cy0) + 2.4 * pad]
        last = {'t': round(t, 2), 'box': [round(v) for v in (x, y, w, h)], 'core': [round(v) for v in core]}
        out.append(last)
    else:
        out.append({'t': round(t, 2), 'box': None, 'core': None})
json.dump(out, open(f'src/yello/data/{cid}_faces.json', 'w'))
found = sum(1 for o in out if o['box'])
print(cid, f'{found}/{len(out)} samples with a face')
