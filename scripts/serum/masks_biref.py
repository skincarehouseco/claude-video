"""BiRefNet-portrait masks (keeps the bottles in her hands) on every 2nd frame of the background-scene ranges.
Direct onnxruntime with the memory arena off (rembg's session grows past the container limit). Resumable."""
import os, gc, numpy as np, onnxruntime as ort
from PIL import Image
RANGES = [(160, 226), (565, 688), (944, 1018), (1263, 1313)]
os.makedirs("raw/bi", exist_ok=True)
so = ort.SessionOptions()
so.enable_cpu_mem_arena = False
so.enable_mem_pattern = False
so.intra_op_num_threads = 4
sess = ort.InferenceSession(os.path.expanduser("~/.rembg/models/birefnet-portrait/birefnet-portrait.onnx"), so, providers=["CPUExecutionProvider"])
name = sess.get_inputs()[0].name
mean = np.array([0.485, 0.456, 0.406], np.float32); std = np.array([0.229, 0.224, 0.225], np.float32)
for a, b in RANGES:
    for f in list(range(a, b + 1, 2)) + [b]:
        out = f"raw/bi/f_{f:04d}.png"
        if os.path.exists(out): continue
        im = Image.open(f"raw/mf/f_{f:04d}.png").convert("RGB")
        x = np.asarray(im.resize((1024, 1024), Image.LANCZOS), np.float32) / 255
        x = ((x - mean) / std).transpose(2, 0, 1)[None]
        pred = sess.run(None, {name: x})[0][0, 0]
        pred = 1 / (1 + np.exp(-pred))
        pred = (pred - pred.min()) / (pred.max() - pred.min() + 1e-8)
        Image.fromarray((pred * 255).astype(np.uint8)).resize(im.size, Image.LANCZOS).save(out)
        del x, pred; gc.collect()
        print(f, flush=True)
print("done", flush=True)
