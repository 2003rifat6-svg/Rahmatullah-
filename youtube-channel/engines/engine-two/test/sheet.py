import sys
from PIL import Image,ImageDraw
# python3 sheet.py out.jpg t1 t2 ... (reads out_<t>.jpg), 3 columns
out=sys.argv[1]; ts=sys.argv[2:]; ims=[]
for t in ts:
    im=Image.open(f'out_{t}.jpg').convert('RGB').resize((640,360)); ImageDraw.Draw(im).text((6,6),f't={t}',fill=(255,255,0)); ims.append(im)
c=3; r=(len(ims)+c-1)//c; W=Image.new('RGB',(640*c,360*r))
for i,im in enumerate(ims): W.paste(im,((i%c)*640,(i//c)*360))
W.save(out,quality=85)
