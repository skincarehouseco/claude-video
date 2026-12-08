"""Tatagaltier video: cut-outs for the "bukan satu, bukan dua, tapi lima" scene (she holds the serum bottle).
BiRefNet-portrait (keeps held bottles) on every 2nd frame, max u2net_human_seg on every frame; holes filled, firm edges."""
import os, gc, subprocess, cv2, numpy as np, onnxruntime as ort
from PIL import Image, ImageFilter
from rembg import new_session, remove
A, B = 268, 354  # 8.92-11.8 s (scene 9.12-11.6 plus 0.2 s cross-fades)
MF, BI, OUT = "raw/serum2_mf", "raw/serum2_bi", "public/serum2/cut"
for d in (MF, BI, OUT): os.makedirs(d, exist_ok=True)
if not os.path.exists(f"{MF}/f_{B:04d}.png"):
    subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-i", "public/serum2/main.mp4", "-start_number", "0", f"{MF}/f_%04d.png"], check=True)
so = ort.SessionOptions(); so.enable_cpu_mem_arena = False; so.enable_mem_pattern = False; so.intra_op_num_threads = 4
sess = ort.InferenceSession(os.path.expanduser("~/.rembg/models/birefnet-portrait/birefnet-portrait.onnx"), so, providers=["CPUExecutionProvider"])
name = sess.get_inputs()[0].name
mean = np.array([0.485, 0.456, 0.406], np.float32); std = np.array([0.229, 0.224, 0.225], np.float32)
for f in list(range(A, B + 1, 2)) + [B]:
    out = f"{BI}/f_{f:04d}.png"
    if os.path.exists(out): continue
    im = Image.open(f"{MF}/f_{f:04d}.png").convert("RGB")
    x = ((np.asarray(im.resize((1024, 1024), Image.LANCZOS), np.float32) / 255 - mean) / std).transpose(2, 0, 1)[None]
    pred = 1 / (1 + np.exp(-sess.run(None, {name: x})[0][0, 0]))
    pred = (pred - pred.min()) / (pred.max() - pred.min() + 1e-8)
    Image.fromarray((pred * 255).astype(np.uint8)).resize(im.size, Image.LANCZOS).save(out)
    del x, pred; gc.collect(); print(f, flush=True)
s = new_session("u2net_human_seg")
L = lambda p: np.asarray(Image.open(p).convert("L"), np.float32) / 255
for f in range(A, B + 1):
    hm = np.asarray(remove(Image.open(f"{MF}/f_{f:04d}.png").convert("RGB"), session=s, only_mask=True), np.float32) / 255
    p = f"{BI}/f_{f:04d}.png"
    bi = L(p) if os.path.exists(p) else sum(L(f"{BI}/f_{g:04d}.png") for g in (f - 1, f + 1)) / 2
    m = np.maximum(hm, bi)
    n, lab, st, _ = cv2.connectedComponentsWithStats((m > 0.5).astype(np.uint8), 8)
    if n > 2:
        big = [k for k in range(1, n) if st[k, cv2.CC_STAT_AREA] >= 15000]
        m = m * cv2.dilate(np.isin(lab, big).astype(np.uint8), np.ones((15, 15), np.uint8))
    ff = (m > 0.45).astype(np.uint8); h, w = ff.shape
    cv2.floodFill(ff, np.zeros((h + 2, w + 2), np.uint8), (0, 0), 2)
    m = np.maximum(m, (ff == 0).astype(np.float32))
    a = Image.fromarray((np.clip(m, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(1.3))
    a = np.clip((np.asarray(a, np.float32) / 255 - 0.3) / 0.4, 0, 1)
    rgb = Image.open(f"{MF}/f_{f:04d}.png").convert("RGB"); rgb.putalpha(Image.fromarray((a * 255).astype(np.uint8)))
    rgb.save(f"{OUT}/c_{f:04d}.webp", quality=88, alpha_quality=90, method=4)
print("done", flush=True)
