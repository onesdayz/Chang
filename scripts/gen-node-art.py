# 아이소메트릭 SVG 생성기: 그룹 네트워크 카드용 3개 장면
import math
C30=math.cos(math.radians(30)); S30=0.5
OX,OY=120,92
EXT=[]
def P(x,y,z):
    p=(OX+(x-y)*C30, OY+(x+y)*S30 - z); EXT.append(p); return p
def pts(*ps): return ' '.join(f'{a:.1f},{b:.1f}' for a,b in ps)
def box(x,y,z,w,d,h,top,left,right,cls='',extra=''):
    A=P(x,y,z+h);B=P(x+w,y,z+h);Cc=P(x+w,y+d,z+h);D=P(x,y+d,z+h)
    b1=P(x+w,y,z);b2=P(x+w,y+d,z);b3=P(x,y+d,z)
    c=f' class="{cls}"' if cls else ''
    return (f'<g{c}{extra}>'
      f'<polygon points="{pts(D,Cc,b2,b3)}" fill="{left}"/>'
      f'<polygon points="{pts(B,Cc,b2,b1)}" fill="{right}"/>'
      f'<polygon points="{pts(A,B,Cc,D)}" fill="{top}"/></g>')
def slab(x,y,w,d,h,top,left,right): return box(x,y,0,w,d,h,top,left,right)
def ellipse_iso(x,y,z,r,fill,cls='',extra=''):
    cx,cy=P(x,y,z); c=f' class="{cls}"' if cls else ''
    return f'<ellipse{c}{extra} cx="{cx:.1f}" cy="{cy:.1f}" rx="{r*1.22:.1f}" ry="{r*0.7:.1f}" fill="{fill}"/>'
GRAY=('#eef0f3','#d5d9e0','#c3c8d0')
BLUE=('#5b8cf5','#2f6bec','#1f4fb8')
ORANGE=('#ff8a52','#f05a1a','#c9450c')
DARK=('#4a515b','#2c3138','#3a4048')
WHITE=('#ffffff','#e6e9ee','#d3d8df')
def wrap(name, body, defs='', top_extra=0):
    xs=[p[0] for p in EXT]; ys=[p[1] for p in EXT]; EXT.clear()
    x0=min(xs)-8; y0=min(ys)-8-top_extra; w=max(xs)+8-x0; h=max(ys)+8-y0
    return f'<svg viewBox="{x0:.0f} {y0:.0f} {w:.0f} {h:.0f}" preserveAspectRatio="xMidYMid meet" class="node-art__svg node-art--{name}" aria-hidden="true" focusable="false">{defs}{body}</svg>'

# ---------- 1. 송도 본사: 타워 + 공장 + 수출 박스가 컨베이어로 나감 ----------
b=[]
b.append('<g class="na-layer" style="--d:.4">'+slab(-60,-46,120,92,8,*GRAY)+'</g>')
# road strip
road=[P(-60,22,8),P(60,22,8),P(60,36,8),P(-60,36,8)]
b.append(f'<g class="na-layer" style="--d:.5"><polygon points="{pts(*road)}" fill="#c9ced6"/>')
for i in range(5):
    x=-50+i*24; seg=[P(x,28.5,8.1),P(x+12,28.5,8.1),P(x+12,29.5,8.1),P(x,29.5,8.1)]
    b.append(f'<polygon class="na-dash" style="--i:{i}" points="{pts(*seg)}" fill="#ffffff"/>')
b.append('</g>')
# tower
t=['<g class="na-layer" style="--d:1"><g class="na-lift">']
t.append(box(-40,-34,8,26,26,78,*BLUE))
# window strips (right face) blink
for r in range(6):
    z=20+r*11
    p1=P(-14,-30,z);p2=P(-14,-12,z);p3=P(-14,-12,z+5);p4=P(-14,-30,z+5)
    t.append(f'<polygon class="na-win" style="--i:{r}" points="{pts(p1,p2,p3,p4)}" fill="#bcd2ff"/>')
    q1=P(-36,-8,z);q2=P(-18,-8,z);q3=P(-18,-8,z+5);q4=P(-36,-8,z+5)
    t.append(f'<polygon class="na-win" style="--i:{r+3}" points="{pts(q1,q2,q3,q4)}" fill="#9fbcfa"/>')
t.append(box(-34,-28,86,14,14,6,*WHITE))
# beacon
bx,by=P(-27,-21,95)
t.append(f'<circle class="na-ping" cx="{bx:.1f}" cy="{by:.1f}" r="6" fill="none" stroke="#f05a1a" stroke-width="2"/>')
t.append(f'<circle cx="{bx:.1f}" cy="{by:.1f}" r="3.2" fill="#f05a1a"/>')
t.append('</g></g>')
b+=t
# warehouse
b.append('<g class="na-layer" style="--d:.8">'+box(4,-34,8,40,30,22,*WHITE)+box(4,-34,30,40,30,4,*ORANGE)+'</g>')
# cartons moving along road (loop)
cart=[]
for i in range(3):
    cart.append(f'<g class="na-cart" style="--i:{i}">'+box(-56,24,8,10,10,9,'#f6c9a8','#e3a273','#d18c5a')+'</g>')
b.append('<g class="na-layer" style="--d:1.3">'+''.join(cart)+'</g>')
hq=wrap('hq',''.join(b),top_extra=8)

# ---------- 2. 홍콩: 물 위 컨테이너선 + 회전하는 정산 코인 ----------
b=[]
b.append('<g class="na-layer" style="--d:.4">'+slab(-62,-46,124,92,6,'#dfe9fd','#c4d5f8','#b0c6f3')+'</g>')
# wave lines
wv=['<g class="na-layer" style="--d:.6">']
for i,(y) in enumerate([-30,-6,18,38]):
    a=P(-50,y,6.2); c2=P(40,y,6.2)
    wv.append(f'<line class="na-wave" style="--i:{i}" x1="{a[0]:.1f}" y1="{a[1]:.1f}" x2="{c2[0]:.1f}" y2="{c2[1]:.1f}" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-dasharray="10 14"/>')
wv.append('</g>'); b+=wv
# ship
s=['<g class="na-layer" style="--d:1.1"><g class="na-lift"><g class="na-bob">']
s.append(box(-44,-8,6,70,22,10,*DARK))
s.append(box(-44,-8,16,70,22,2,'#f4f5f7','#dfe2e7','#cdd2d9'))
cols=[ORANGE,BLUE,GRAY,BLUE,ORANGE]
for i,cc in enumerate(cols):
    s.append(box(-36+i*11,-4,18,10,14,9,*cc))
for i,cc in enumerate([BLUE,ORANGE,BLUE]):
    s.append(box(-25+i*11,-4,27,10,14,9,*cc))
s.append(box(14,-6,18,10,18,20,*WHITE))
s.append('</g></g></g>')
b+=s
# coin with exchange arrows
cx,cy=P(30,-34,60)
coin=(f'<g class="na-layer" style="--d:1.6"><g class="na-float">'
  f'<g class="na-spin-wrap" transform="translate({cx:.1f} {cy:.1f})">'
  f'<g class="na-orbit"><circle r="22" fill="none" stroke="#2f6bec" stroke-width="2" stroke-dasharray="6 6"/><path d="M 22.8 0.1 L 24.1 -10.6 L 16.4 -8.5 Z" fill="#2f6bec"/><path d="M -22.8 -0.1 L -24.1 10.6 L -16.4 8.5 Z" fill="#f05a1a"/></g>'
  f'<g class="na-coin"><circle r="14" fill="#f05a1a"/><circle r="10.5" fill="#ff8a52"/>'
  f'<text y="4.5" text-anchor="middle" font-size="13" font-weight="800" fill="#fff" font-family="inherit">$</text></g>'
  f'</g></g></g>')
b.append(coin)
hk=wrap('hk',''.join(b),top_extra=26)

# ---------- 3. 상하이: 스마트폰 매장 + 성장 막대 + 떠오르는 하트·말풍선 ----------
b=[]
b.append('<g class="na-layer" style="--d:.4">'+slab(-60,-46,120,92,8,*GRAY)+'</g>')
# bars growing
bars=['<g class="na-layer" style="--d:.9">']
spec=[(16,BLUE),(28,BLUE),(42,BLUE),(58,ORANGE)]
for i in reversed(range(4)):
    h,cc=spec[i]
    bars.append(f'<g class="na-bar" style="--i:{i}">'+box(18,22-i*16,8,12,12,h+10,*cc)+'</g>')
bars.append('</g>'); b+=bars
# phone (thin slab standing)
ph=['<g class="na-layer" style="--d:1.2"><g class="na-lift">']
ph.append(box(-46,-6,8,8,40,70,*DARK))
# screen on right face (x=-38 plane)
scr=[P(-38,-2,16),P(-38,30,16),P(-38,30,74),P(-38,-2,74)]
ph.append(f'<polygon points="{pts(*scr)}" fill="#e7eefc"/>')
# screen rows (product cards)
for r in range(3):
    z=60-r*16
    a1=[P(-37.9,2,z),P(-37.9,26,z),P(-37.9,26,z+10),P(-37.9,2,z+10)]
    ph.append(f'<polygon class="na-row" style="--i:{r}" points="{pts(*a1)}" fill="{["#f05a1a","#2f6bec","#9fbcfa"][r]}"/>')
ph.append('</g></g>'); b+=ph
# rising hearts/bubbles
hx,hy=P(-38,14,80)
heart='M0 3 C -6 -3 -3 -9 0 -5 C 3 -9 6 -3 0 3 Z'
rise=['<g class="na-layer" style="--d:1.7">']
for i,(dx,col) in enumerate([(-10,'#f05a1a'),(4,'#2f6bec'),(16,'#f05a1a')]):
    rise.append(f'<g transform="translate({hx+dx:.1f} {hy:.1f})"><g class="na-rise" style="--i:{i}"><path d="{heart}" fill="{col}" transform="scale(2)"/></g></g>')
# chat bubble
bx,by=P(-30,-40,70)
rise.append(f'<g transform="translate({bx:.1f} {by:.1f})"><g class="na-pop"><g transform="scale(2)"><rect x="-14" y="-10" width="28" height="18" rx="6" fill="#2f6bec"/><path d="M -4 8 l -2 6 l 7 -6 z" fill="#2f6bec"/><circle cx="-6" cy="-1" r="2" fill="#fff"/><circle cx="0" cy="-1" r="2" fill="#fff"/><circle cx="6" cy="-1" r="2" fill="#fff"/></g></g></g>')
rise.append('</g>'); b+=rise
sh=wrap('sh',''.join(b),top_extra=44)

open('/home/user/chang/src/components/NodeArt.astro','w').write(f'''---
// 그룹 네트워크 카드용 아이소메트릭 그래픽 (정적 SVG, 반복 애니메이션은 global.css 의 .na-*, 마우스 반응은 motion.ts)
// 생성: scripts/gen-node-art.py. 0 = 송도 본사, 1 = 홍콩, 2 = 상하이
interface Props {{ index: number }}
const {{ index }} = Astro.props;
---
{{index === 0 && <Fragment set:html={{`{hq}`}} />}}
{{index === 1 && <Fragment set:html={{`{hk}`}} />}}
{{index === 2 && <Fragment set:html={{`{sh}`}} />}}
''')
print(len(hq),len(hk),len(sh))
