# Original low-resolution landscape and sprites. Only needed to regenerate assets.
from PIL import Image,ImageDraw,ImageColor
import math,random as R,numpy as np,os
os.makedirs("public",exist_ok=True)
R.seed(21)
ri=R.randint
def col(s):return np.array(ImageColor.getrgb('#'+s))
def mix(a,b,n):return tuple(np.clip(a+(b-a)*n,0,255).astype(int))
w,h=600,152
y,x=np.mgrid[0:h,0:w]
mx,my=422,46
r=np.hypot(x-mx,y-my)
sky=np.zeros((h,w,3))
for i,c in enumerate(zip(*map(col,['0a112e','14346a','167492','3ed8c2','9bf9cf','2186a1','10264b']))):
 sky[:,:,i]=np.interp(y,[0,34,60,82,101,103,152],c)
sky+=np.exp(-r[:,:,None]**2/4800)*[20,70,47]+np.exp(-r[:,:,None]/21)*[62,104,76]
im=Image.fromarray(np.clip(sky,0,255).astype('uint8'))
d=ImageDraw.Draw(im)
def rect(x,y,a,b,c):d.rectangle((x,y,x+a-1,y+b-1),fill='#'+c if type(c)==str else c)
def line(x,y,l,c):rect(x,y,l,1,c)
def pix(x,y,c):line(x,y,1,c)
for i in range(320):
 a,b=ri(0,w-1),ri(0,77)
 if r[b,a]<25:continue
 pix(a,b,mix(np.array(im.getpixel((a,b))),col("effffe"),R.random()**2*.91))
for a,b in [(304,24),(351,48),(385,12),(475,27),(539,16),(255,69),(193,31),(572,48),(333,9),(404,5),(243,14)]:
 line(a-2,b,5,"6ea9cc");rect(a,b-2,1,5,"aacbe3");pix(a,b,'ffffff')
for a,b in [(350,24),(514,32),(267,54)]:
 for k in range(22):pix(a+k,b-k//3,mix(col('c1fffa'),np.array(im.getpixel((a+k,b-k//3))),k/22))
 line(a-1,b,3,'edffff')
for rad,c in [(25,'58d2d5'),(24,'8df2e5'),(23,'c8fff0'),(22,'e4fff3')]:
 d.ellipse((mx-rad,my-rad,mx+rad,my+rad),fill='#'+c)
for j in range(34):
 a,b=ri(-19,19),ri(-20,20)
 if a*a+b*b<340 and (a<0 or b>10):line(mx+a,my+b,ri(1,4),'cefbea')
# Long cloud banks
for a,b,L,base,edge in [(309,40,43,'244577','3975a2'),(534,29,53,'183464','346491'),(489,50,46,'226589','3998ad'),(390,60,28,'47bfc1','87e9d6'),(458,65,34,'53cdbf','a3f8d2'),(307,63,49,'306796','3da8b7'),(556,57,48,'266080','55b8b6'),(237,25,48,'1b366b','275883')]:
 for j in range(19):
  dx=ri(-L,L)
  height=1+int((1-abs(dx/L))*ri(2,12))
  length=ri(5,20)
  rect(a+dx,b-height,length,height,base)
  line(a+dx+2,b,length,edge)
 for j in range(8):line(a+ri(-L,L),b+ri(2,6),ri(1,16),edge)
def ridge(points,colors,noise):
 heights=np.interp(np.arange(w),*zip(*points))
 for step,F in [(16,4),(6,2),(3,1.5),(1,.9)]:
  ix=np.arange(0,w+step,step)
  heights+=np.interp(np.arange(w),ix,[R.uniform(-F,F)*noise for _ in ix])
 for a in range(w):
  b=int(heights[a]);slope=heights[min(w-1,a+5)]-heights[max(0,a-5)]
  light=slope*(1 if a<mx else -1)
  rect(a,b,1,115-b,colors[0])
  for j in range(min(114-b,ri(5,17)+int(light))):
   k=light+ri(-5,5)-j*.52+3*math.sin(a*.86+j*.39)
   if k>0:pix(a,b+j,colors[1 if k<6 else 2 if j>3 or k<10 else 3])
 return heights
ridge([(0,65),(290,56),(349,76),(377,62),(403,83),(425,90),(454,73),(463,76),(487,54),(527,73),(600,45)],['2885a1','32a5b0','58ceca','9af4d7'],.85)
ridge([(0,52),(262,64),(302,80),(337,52),(369,83),(386,80),(418,96),(455,87),(482,68),(490,74),(527,47),(580,82),(600,67)],['185080','206492','319caf','6bd2ce'],1.15)
ridge([(0,67),(267,51),(312,81),(349,76),(392,97),(435,100),(462,89),(488,91),(513,74),(548,62),(600,42)],['102f58','15416c','206692','44a0aa'],.7)
# lake with moon path
for b in range(103,152):
 line(0,b,w,mix(col('48c9c7'),col('0c1b43'),(b-103)/33))
 for k in range(54):
  a=ri(230,598)
  line(a,b,ri(1,17),mix(np.array(im.getpixel((a,b))),col('154172'),R.random()*.76))
 for k in range(6):
  a=int(R.gauss(mx-4,7+(b-103)*.33))
  line(a,b,ri(1,10),mix(col('34babe'),col('eeffcd'),R.random()**2))
def pine(a,b,H,c,shine=None):
 rect(a,b-H,1,H,c)
 for j in range(3,H-1):
  l=int((j*.19+.35)*(1+(j%(H/7+1))/(H/7+1))*.59)
  u,v=ri(max(0,l-2),l+1),ri(max(0,l-2),l+1)
  line(a-u,b-H+j,u+v+1,c)
  if shine and ri(0,3)==0:pix(a-u if a>mx else a+v,b-H+j,shine)
for j,(left,right,level,c) in enumerate([(401,449,104,'0c294a'),(368,474,110,'0b1e38'),(334,512,121,'081427'),(317,548,137,'060f1e')]):
 for a in range(w):
  dist=max(left-a,a-right)
  if dist<0:continue
  b=int(level-dist*(.093+j*.062)+math.sin(a/11)*1.3)
  rect(a,b,1,level-b+3,c)
  if ri(0,2)==0:pine(a,b+1,ri(4,6+int(min(dist,106)*(.06+j*.078))),c)
  if not j and ri(0,6)==0:line(a,b-2,ri(1,2),R.choice(['ffcf74','f59250','81ecdd']))
for a,b,H in [(299,144,75),(333,152,51),(278,143,86),(571,145,95),(553,139,63),(595,138,123),(582,149,77),(565,148,70),(536,136,34),(358,152,39)]:
 pine(a,b,H,'060e20','13405a')
# cliff ledge
for a in range(424,600):
 b=int(np.interp(a,[424,439,446,473,495,544,600],[150,144,134,131,132,126,120])+2*math.sin(a*.11)+ri(-1,0))
 rect(a,b,1,160-b,'070e1e')
 rect(a,b,1,ri(1,3),'20516a')
 if ri(0,1):line(a,b,ri(1,5),'347e85')
 for j in range(3):
  line(a,b+ri(2,19),ri(1,10),R.choice(['0d1b36','163053','0a1329']))
 if 505<a or a<452:
  rect(a,b-ri(1,5),1,5,'08182a')
  if ri(0,6)==0:pix(a,b-ri(4,7),'57dbb6')
# hooded programmer
pal=dict(k='050d1d',b='0e1832',s='192949',m='2c4670',v='486097',h='5894ac',c='44dfcb',a='bcfff0',w='edffdf',o='f68948',t='ae4938',l='562f41',g='276181',p='7561b5')
def sprite(pic,X,Y,scale=1):
 for j,row in enumerate(pic.strip('\n').splitlines()):
  for i,k in enumerate(row):
   if k in pal:rect(X+i*scale,Y+j*scale,scale,scale,pal[k])
sprite("""
                  cccccccc
               ccaahhhhhhhgg
             ccaahhmmmmmmmbbkk
            caahhmmssssssssbbbk
           cahhmmsbbbbbbbbbbssbk
          cahmmssbbbbbbbbbbbbbsbk
          ahmmssbbbbsssssssbbbbsbk
         cammssbbbsmmvvvmmsbbbbbsk
         ahmssbbbsmvmmmmmmmmssbbbsk
         ahmsbbbsmmssbbbbbbbmmsbbbk
        chmsbbbbmsbbbbbbbbbbbmsbbbsk
        chmsbbbsmbbbbbbbbbbbbbmbbbsk
        chssbbbsbbbbbbbbbbbbbbbbbbsk
        ahsskbbsbbbbbbbbbbbbbbbbbbbk
       cahskkkbsbbbbsbbbbbbbbbbbbbsk
       ahmkkkksbbbbbbssssbbbbbbbbsk
       chmkkkksbbbbbssbbbbbbbbbbsbk
       chmkkkksbbbbbbbbbbbbbbbbsbk
        cmkkkksbbbbbbbbbbbbbbbssbk
        chskkkksbbbbbbbbbbbbssbbk
         cmkkkkssbbbbbbbbbssbbkk
          hhkkkbsmmmmmmmmssbkkk
           ccbkkbbbbbbbbbbkkssskk
           chmmssbbbbkkkksmmvmmmbk
          chsmhhmmmsssssmmmsssbsskk
        cchmmmsssssbbbbbbssbbbbbbbk
       cahhmmsssssbbkkbbbbbbbbbbbbsk
       ahhmmsbbbbbbkkkbbbsssssssbbbk
      chhmmsbbbbbbkkkbbsmhhmmmmmmsbk
      ahmmssbbbbbkkkbsmhmmmmmmmmmbbkk
     chmmssbbbbbbkkkbsmssbbbbbbbbsbkk
     chmmssbbbbbbkkkbsmssssssssbsbbkk
    cahmssbbbbbbskkkbsmboooooootbsbkk
    chhmsbbbbbbskkkkbsmblttttttlbsbkk
   cahmsbbbbbbssbkkkbsmbbbbbbbbbbsbkk
  cahmsbbbbbbssbbkkkbsmsssssssssbsbkk
  chmsbbbbbbssbbbkksbsbbbbbbbbbbbsbkk
 chmmssssssbbbbbkksbssbbbbbbbbbbbsbkk
  hhmmsbbbbbbbbkkksbssbbbbbbbbbbsbbkk
   hhmssbbbbbkkkkkkbsbbbbbbbbbbbbbkk
     hkbbbbkkkkkkkkkkkkkkkkkkkkkkkk
""",461,91)
sprite("""
  ccccccccccccccc
  ahhhhhhhhhhhhmms
   hmmsmmmmmmmmmmss
   hmmmmmmmmmmmmmss
    hmmmmmmmmmmmmmss
    hmmmmcammmmmmmss
     hmmcwaammmmmmmss
     hmmmccmmmmmmmmss
      hmmmmmmmmmmmmmss
      hmmmmmmmmmmmmmss
       hmmmmmmmmmmmmmhhhhhh
       ggggggggggggggggggggg
      cccccccccccccccccsskk
    chhmmmmmssssssssbbbbkk
   chmmssssbbbbbbbbbbbbkk
   ahmssbbbbbbbbbbbbbbkk
  chmssbbbbbbkkkkkkkkk
  ahmsbbbbbkk
 chmsbbbbbk
 chmsbbbbk
 hmsbbbbk
 hmsbbbk
 hmsbbbk
 hsbbbk
 mssbbk
bssbbbk
""",444,116)
for j in range(76):
 a,b=ri(306,579),ri(98,151)
 if not 435<a<501 and ri(0,1):pix(a,b,R.choice(['ffb750','59ebd0','40a6a1']))
im.save("public/ridge.png")
im.resize((1200,304),0).save("scene.png")
