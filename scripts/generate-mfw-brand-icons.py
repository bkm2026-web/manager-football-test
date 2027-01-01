"""Regenerate the four MFW launcher icons with the bundled Barlow Bold typeface.
Run from the repository root with Pillow. No network or new font dependency.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
root=Path(__file__).resolve().parents[1]
fontpath=root/'fonts/Barlow/Barlow-Bold.ttf'
for file,size in [('icon-192.png',192),('icon-512.png',512),('icon-maskable-512.png',512),('apple-touch-icon.png',180)]:
    n=1024
    im=Image.new('RGB',(n,n),'#111e18')
    draw=ImageDraw.Draw(im)
    draw.rounded_rectangle((76,76,948,948),radius=177,fill='#182923',outline='#314b3e',width=10)
    draw.rounded_rectangle((172,172,852,852),radius=124,fill='#14241e',outline='#476c53',width=10)
    fs=320
    while True:
        font=ImageFont.truetype(str(fontpath),fs)
        bb=draw.textbbox((0,0),'MFW',font=font)
        w,h=bb[2]-bb[0],bb[3]-bb[1]
        if w<=610 and h<=305:break
        fs-=2
    # The entire wordmark is inside the maskable safe circle (r=0.4*size).
    assert ((w/2)**2+(h/2)**2)**.5<=.4*n
    draw.text(((n-w)/2-bb[0],(n-h)/2-bb[1]),'MFW',font=font,fill='#d9f76d')
    im.resize((size,size),Image.Resampling.LANCZOS).save(root/file,optimize=True)
