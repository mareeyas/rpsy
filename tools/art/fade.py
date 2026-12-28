"""Fades the top of the spider's legs and the horror's tentacles into the dark, so they never look cut off."""
import sys
from PIL import Image,ImageChops
for f in sys.argv[1:]:
    im=Image.open(f).convert('RGBA');w,h=im.size;m=Image.new('L',(1,h),255)
    for y in range(int(h*.16)):m.putpixel((0,y),int(255*(y/(h*.16))**1.4))
    im.putalpha(ImageChops.multiply(im.getchannel('A'),m.resize((w,h))));im.save(f,quality=82,alpha_quality=85,method=6)
