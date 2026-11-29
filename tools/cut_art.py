"""Prepare the artwork for Dhyan.

Usage:  python3 tools/cut_art.py <folder with the originals> art

The originals folder must hold five PNG files from the image generator:
  morn.png, eve.png, night.png   the three 9:16 paintings of the empty ghat
  obj.png                        3 x 3 sheet of objects on a transparent background
  dog.png                        2 x 2 sheet of dog poses on a transparent background

The paintings are shrunk to 720 x 1280 WebP. Each sheet is split into separate
pieces by finding connected areas of non-transparent pixels, sorted row by row,
trimmed, shrunk and saved as WebP with alpha.
Needs Pillow, numpy and scipy.
"""
import sys, json
from PIL import Image
import numpy as np
from scipy import ndimage as ndi
src, out = sys.argv[1], sys.argv[2]
import os; os.makedirs(out, exist_ok=True)
for n in ['morn','eve','night']:
    Image.open(f'{src}/{n}.png').convert('RGB').resize((720,1280),Image.LANCZOS).save(f'{out}/{n}.webp',quality=84,method=6)
def cut(name, n, names, maxdim):
    im=Image.open(f'{src}/{name}.png').convert('RGBA'); a=np.array(im)[...,3]>24
    lab,k=ndi.label(ndi.binary_dilation(a,iterations=7))
    sl=ndi.find_objects(lab); sizes=ndi.sum(a,lab,range(1,k+1))
    idx=sorted(range(k),key=lambda i:-sizes[i])[:n]
    boxes=[(sl[i][1].start,sl[i][0].start,sl[i][1].stop,sl[i][0].stop,i+1) for i in idx]
    rowh=im.height/ (3 if n==9 else 2)
    boxes.sort(key=lambda b:(int(((b[1]+b[3])/2)//rowh),b[0]))
    meta={}
    for b,nm in zip(boxes,names):
        m=(lab[b[1]:b[3],b[0]:b[2]]==b[4])
        c=np.array(im.crop(b[:4])); c[...,3]=np.where(m,c[...,3],0)
        ys,xs=np.where(c[...,3]>24); c=c[ys.min():ys.max()+1,xs.min():xs.max()+1]
        s=Image.fromarray(c); w,h=s.size; md=maxdim.get(nm,maxdim['*']); f=md/max(w,h)
        s=s.resize((max(1,round(w*f)),max(1,round(h*f))),Image.LANCZOS); s.save(f'{out}/{nm}.webp',quality=90,method=6)
        meta[nm]=[w,h]
    return meta
m=cut('obj',9,['diya','bowl','tall','flame','ring','float','lantern','boat','lotus'],{'*':220,'ring':300,'boat':340,'tall':300,'flame':140,'lotus':140,'float':200,'lantern':200})
m.update(cut('dog',4,['dog_sit','dog_sleep','dog_walk1','dog_walk2'],{'*':320}))
print(json.dumps(m))
