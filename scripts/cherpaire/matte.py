"""Per-frame subject mattes with BiRefNet-portrait (ONNX, via the rembg model file).

Usage: python3 matte.py <video.mp4> <out_dir> <frame ranges, e.g. 0-125,149,408-458>
Writes <out_dir>/m_<frame:04d>.png (8-bit grayscale, full resolution). Skips frames already done,
so it can be resumed.
"""
import os, sys, subprocess, numpy as np, onnxruntime as ort
from PIL import Image

MODEL = os.path.expanduser('~/.rembg/models/birefnet-portrait/birefnet-portrait.onnx')
video, out, spec = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(out, exist_ok=True)
frames = []
for part in spec.split(','):
    a, _, b = part.partition('-')
    frames += list(range(int(a), int(b or a) + 1))

so = ort.SessionOptions(); so.enable_cpu_mem_arena = False; so.enable_mem_pattern = False; so.intra_op_num_threads = 4
sess = ort.InferenceSession(MODEL, so, providers=['CPUExecutionProvider'])
name = sess.get_inputs()[0].name
probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
                        '-of', 'csv=p=0', video], capture_output=True, text=True).stdout.strip().split(',')
W, H = int(probe[0]), int(probe[1])

def read_frame(n):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-vf', f'select=eq(n\\,{n})', '-vsync', '0',
                          '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
    return Image.frombytes('RGB', (W, H), raw)

for n in frames:
    dst = os.path.join(out, f'm_{n:04d}.png')
    if os.path.exists(dst):
        continue
    im = read_frame(n)
    x = np.asarray(im.resize((1024, 1024), Image.BICUBIC), np.float32) / 255.0
    x = ((x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).transpose(2, 0, 1)[None].astype(np.float32)
    y = sess.run(None, {name: x})[0][0, 0]
    m = 1 / (1 + np.exp(-y))
    Image.fromarray((m * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC).save(dst + '.tmp.png')
    os.replace(dst + '.tmp.png', dst)
    print(n, flush=True)
