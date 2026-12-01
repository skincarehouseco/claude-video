# RobustVideoMatting (recurrent -> temporally stable) alpha for every frame -> grayscale alpha video
import sys, torch, cv2, numpy as np, subprocess
sys.path.insert(0, "/home/user/tools/rvm")
from model import MattingNetwork
torch.set_num_threads(4)
m = MattingNetwork("resnet50").eval(); m.load_state_dict(torch.load("/home/user/models/rvm_resnet50.pth", map_location="cpu"))
src, out = sys.argv[1], sys.argv[2]
cap = cv2.VideoCapture(src); W, H = int(cap.get(3)), int(cap.get(4))
ff = subprocess.Popen(["ffmpeg","-v","error","-y","-f","rawvideo","-pix_fmt","gray","-s",f"{W}x{H}","-r","30","-i","-","-c:v","libx264","-crf","8","-pix_fmt","yuv420p",out], stdin=subprocess.PIPE)
rec = [None]*4; n = 0
with torch.no_grad():
    while True:
        ok, fr = cap.read()
        if not ok: break
        # reset recurrent state at hard cuts in the source so the matte re-locks immediately
        if n in (28, 33, 85, 137, 218, 332, 608, 639, 723, 841, 969, 1124, 1222, 1292, 1486, 1579): rec = [None]*4
        x = torch.from_numpy(cv2.cvtColor(fr, cv2.COLOR_BGR2RGB)).permute(2,0,1).float().div(255).unsqueeze(0)
        fgr, pha, *rec = m(x, *rec, downsample_ratio=0.25)
        ff.stdin.write((pha[0,0].clamp(0,1).numpy()*255).astype(np.uint8).tobytes()); n += 1
        if n % 100 == 0: print(n, flush=True)
ff.stdin.close(); ff.wait(); print("done", n)
