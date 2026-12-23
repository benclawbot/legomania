from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import math
root=Path(__file__).resolve().parent
W,H=1920,640
art=Image.open(root/'festival-art-direction.webp').convert('RGB')
im=Image.new("RGB",(W,H),(6,21,57))
# Place the original concept as an intact image block; all typography and graphics are separate banner layout.
art=art.resize((round(art.width*H/art.height),H),Image.Resampling.LANCZOS)
im.paste(art,(W-art.width,0))
d=ImageDraw.Draw(im)
# Sloped brand panel, saturated electric blues and warm red/yellow accents.
d.polygon([(0,0),(890,0),(735,640),(0,640)],fill='#081c47')
d.polygon([(0,0),(895,0),(888,29),(0,29)],fill='#116bf2')
d.polygon([(875,0),(895,0),(740,640),(720,640)],fill='#ffd021')
d.polygon([(895,0),(903,0),(748,640),(740,640)],fill='#e82b28')
# Distinct technical grid / speed stripe elements kept behind typography
for i in range(5):
  d.polygon([(0,590+i*8),(290+i*40,590+i*8),(274+i*40,598+i*8),(0,598+i*8)],fill='#104494')
for i in range(3):
  x=48+i*35; d.polygon([(x,83),(x+22,83),(x+12,110),(x-10,110)],fill=['#ffcf20','#ffcf20','#ed332d'][i])
fbase='/usr/share/fonts/truetype/artifacts/'
title=ImageFont.truetype(fbase+'barlow-condensed/BarlowCondensed_700Bold_Italic.ttf',150)
sub=ImageFont.truetype(fbase+'barlow-condensed/BarlowCondensed_700Bold.ttf',55)
mini=ImageFont.truetype(fbase+'inter/Inter_700Bold.ttf',21)
body=ImageFont.truetype(fbase+'inter/Inter_400Regular.ttf',25)
tag=ImageFont.truetype(fbase+'inter/Inter_700Bold.ttf',18)
# Brand wordmark deliberately on one line.
label='LEGOMANIA'
d.text((46,115),label,font=title,fill='#040e26',stroke_width=7,stroke_fill='#040e26')
d.text((46,106),label,font=title,fill='#ffdb2d',stroke_width=2,stroke_fill='#ffc41d')
d.text((53,281),'BRICK FESTIVAL',font=sub,fill='white')
d.text((53,337),'STUNT RACING',font=sub,fill='#35dcf1')
d.rounded_rectangle((51,429,685,482),radius=9,fill='#1250a4')
d.text((67,443),'12 CIRCUITS   /   LOOPS   /   RIVALS',font=mini,fill='#fff4b9')
d.text((53,518),'Tiny cars. Massive stunts.',font=body,fill='#e5f2ff')
# Title artwork clearly distinguished from verified gameplay.
d.rounded_rectangle((1717,13,1908,65),radius=8,fill='#081a42')
d.text((1733,29),'CONCEPT ART',font=tag,fill='#faffff')
im.save(root/'legomania-hero.webp',format='WEBP',quality=93,method=6)
im.save(root/'legomania-hero-preview.png')
