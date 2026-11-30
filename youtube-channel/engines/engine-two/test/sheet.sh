#!/bin/bash
# test/sheet.sh <module> t1,t2,... <out.jpg>  -> stills in a contact sheet (3 columns)
cd "$(dirname "$0")/.." && node test/shot.js "$1" "$2" 2>&1 | grep -v "^wrote" ; cd test && python3 -c "
import sys
from PIL import Image
v=sys.argv[1].split(',');ims=[Image.open(f'out_{x}.jpg').resize((640,360)) for x in v];c=3;r=(len(ims)+c-1)//c
o=Image.new('RGB',(640*c,360*r))
for i,im in enumerate(ims): o.paste(im,((i%c)*640,(i//c)*360))
o.save(sys.argv[2])" "$2" "$3"
