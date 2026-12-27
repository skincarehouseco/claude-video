"""Crop NASA Blue Marble (public domain) into the three globe textures.
usage: python3 scripts/build_textures.py <dir with D1.jpg D2.jpg world.jpg> public/tex <world|regions>"""
import sys
from PIL import Image; Image.MAX_IMAGE_PIXELS=None
S,out,job=sys.argv[1:4]
L=Image.LANCZOS
if job=='world': Image.open(S+'/world.jpg').resize((8192,4096),L).save(out+'/world.jpg',quality=88)
else:
  a=Image.open(S+'/D1.jpg'); b=Image.open(S+'/D2.jpg'); f=240
  def crop(w,e,n,s):
    im=Image.new('RGB',((e-w)*f,(n-s)*f))
    im.paste(a.crop(((w-90)*f,(90-n)*f,(e-90)*f,21600)),(0,0)); im.paste(b.crop(((w-90)*f,0,(e-90)*f,-s*f)),(0,n*f)); return im
  crop(94,126,13,-12).save(out+'/sea.jpg',quality=88)
  crop(90,150,50,-15).resize((7200,7800),L).save(out+'/asia.jpg',quality=88)
