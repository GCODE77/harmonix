"""konti.ico·splash.png 를 만든다(그림은 저장소 맨 위 icon-512.png).   python desktop/make_icon.py"""
import os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))


import math
BG = (19, 26, 35, 255); GOLD = (255, 196, 64, 255); CREAM = (247, 244, 236, 255); MINT = (127, 200, 169, 255); RED = (217, 103, 79, 255)
S=4
def base(n):
    N=n*S; im=Image.new('RGBA',(N,N),(0,0,0,0)); d=ImageDraw.Draw(im)
    d.rounded_rectangle([0,0,N-1,N-1],radius=N//4.5,fill=BG); return im,d,N
def note(d,N,cx,cy,sc,col=GOLD):
    # eighth note: head ellipse, stem, flag
    hw,hh=0.13*N*sc,0.095*N*sc
    ang=-0.35
    pts=[(cx+hw*math.cos(t)*math.cos(ang)-hh*math.sin(t)*math.sin(ang), cy+hw*math.cos(t)*math.sin(ang)+hh*math.sin(t)*math.cos(ang)) for t in [i*math.pi/30 for i in range(61)]]
    d.polygon(pts,fill=col)
    sx=cx+hw*0.88; top=cy-0.52*N*sc
    d.rectangle([sx-0.022*N*sc,top,sx+0.022*N*sc,cy],fill=col)
    flag=[(sx+0.02*N*sc,top),(sx+0.22*N*sc,top+0.16*N*sc),(sx+0.2*N*sc,top+0.34*N*sc),(sx+0.1*N*sc,top+0.22*N*sc),(sx+0.02*N*sc,top+0.2*N*sc)]
    d.polygon(flag,fill=col)


def draw(n):
    """v158: 저장소 맨 위 icon-512.png(원본 icon.svg 에서 뽑은 것)를 둥근 사각으로 줄인다."""
    src = Image.open(os.path.join(os.path.dirname(HERE), 'icon-512.png')).convert('RGBA')
    S2 = 4; N = n * S2
    big = src.resize((N, N), Image.LANCZOS)
    m = Image.new('L', (N, N), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, N - 1, N - 1], radius=int(N * 0.22), fill=255)
    big.putalpha(m)
    return big.resize((n, n), Image.LANCZOS)


def splash():
    """설치 파일이 스스로를 푸는 동안(20초 남짓) 띄우는 그림 — 없으면 아무것도 안 떠서 멈춘 것처럼 보인다."""
    W, H = 520, 200
    im = Image.new('RGB', (W, H), (19, 26, 35))
    d = ImageDraw.Draw(im)
    fonts = os.path.join(os.environ.get('WINDIR', 'C:/Windows'), 'Fonts')
    im.paste(draw(120), (36, 40), draw(120))
    d.text((180, 62), '하모닉스', font=ImageFont.truetype(os.path.join(fonts, 'malgunbd.ttf'), 40), fill=(255, 255, 255))
    d.text((182, 122), '설치를 준비하는 중입니다… 잠시만 기다려 주세요', font=ImageFont.truetype(os.path.join(fonts, 'malgun.ttf'), 15), fill=(170, 185, 205))
    return im


if __name__ == '__main__':
    splash().save(os.path.join(HERE, 'splash.png'))
    big = draw(256)
    # 웹·폰용 PNG 는 icon.svg 에서 브라우저로 뽑는다(v158) — 여기서 덮어쓰지 않는다
    big.save(os.path.join(HERE, 'konti.ico'), sizes=[(16, 16), (24, 24), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)])
    big.save(os.path.join(HERE, 'build', 'icon_preview.png') if os.path.isdir(os.path.join(HERE, 'build')) else os.path.join(HERE, 'icon_preview.png'))
    print('konti.ico 완료')
