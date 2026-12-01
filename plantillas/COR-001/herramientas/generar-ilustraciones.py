# Genera las ilustraciones SVG de COR-001 (paleta Cumbrera). Uso: python3 svg.py <carpeta_assets_images>
import sys, math, random, os
OUT=sys.argv[1]; os.makedirs(OUT+'/proyectos',exist_ok=True); os.makedirs(OUT+'/equipo',exist_ok=True)
PET='#172B3A'; PET2='#22405A'; PET3='#2E5470'; MAR='#F5F1E9'; TER='#C8754D'; TER2='#E0A07E'; PIE='#D9D4CA'; BL='#FFFFFF'; GR='#667078'
def w(name, body, vw, vh, title):
    open(f'{OUT}/{name}','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {vw} {vh}" role="img" aria-label="{title}"><title>{title}</title>{body}</svg>')
def ridges(vw,vh,n,base,amp,cols,seed,step=40):
    random.seed(seed); s=''
    for i in range(n):
        y0=base+i*(vh-base)/n*0.9; pts=[]
        ph=random.random()*6
        for x in range(0,vw+step,step):
            y=y0-amp*(0.55*math.sin(x/170+ph)+0.3*math.sin(x/63+ph*2)+0.15*math.sin(x/27+i))-(amp*0.6 if abs(x-vw*0.62)<vw*0.18 else 0)*math.cos((x-vw*0.62)/(vw*0.18)*math.pi/2)
            pts.append(f'{x},{y:.1f}')
        s+=f'<polygon points="0,{vh} {" ".join(pts)} {vw},{vh}" fill="{cols[i%len(cols)]}"/>'
    return s
def contours(vw,vh,cx,cy,n,col,op,seed):
    random.seed(seed); s=''
    for i in range(1,n+1):
        r=i*vw/(n*1.6); pts=[]
        for a in range(0,361,10):
            t=math.radians(a); rr=r*(1+0.12*math.sin(3*t+i*0.7)+0.06*math.cos(5*t+seed))
            pts.append(f'{cx+rr*math.cos(t):.1f},{cy+rr*0.62*math.sin(t):.1f}')
        s+=f'<polyline points="{" ".join(pts)}" fill="none" stroke="{col}" stroke-opacity="{op}" stroke-width="1.4"/>'
    return s
# HERO: cordillera nocturna con línea de datos
vw,vh=1600,1000
b=f'<rect width="{vw}" height="{vh}" fill="{PET}"/>'+contours(vw,vh,1150,260,14,MAR,0.07,3)
b+=f'<circle cx="1180" cy="250" r="90" fill="{TER}" opacity=".9"/>'
b+=ridges(vw,vh,5,520,150,[PET3,PET2,'#1C3447',PET,'#12222E'],7)
pts=[(120,760),(380,700),(600,720),(820,610),(1040,640),(1260,500),(1480,470)]
b+='<polyline points="'+' '.join(f'{x},{y}' for x,y in pts)+f'" fill="none" stroke="{TER2}" stroke-width="4" stroke-linejoin="round"/>'
b+=''.join(f'<circle cx="{x}" cy="{y}" r="9" fill="{PET}" stroke="{TER2}" stroke-width="4"/>' for x,y in pts)
w('hero-cumbrera.svg',b,vw,vh,'Ilustración: cordillera andina con una línea de crecimiento de datos')
# NOSOTROS: mapa topográfico marfil
vw,vh=1000,1200
b=f'<rect width="{vw}" height="{vh}" fill="{PIE}"/>'+contours(vw,vh,520,520,18,PET,0.35,11)+contours(vw,vh,300,980,9,TER,0.5,5)
b+=f'<circle cx="520" cy="520" r="10" fill="{TER}"/><line x1="520" y1="520" x2="520" y2="300" stroke="{PET}" stroke-width="2"/><rect x="520" y="300" width="80" height="44" fill="{PET}"/>'
w('nosotros-topografia.svg',b,vw,vh,'Ilustración: mapa topográfico con un punto de llegada marcado')
# PROYECTOS (4:3)
vw,vh=1200,900
def marco(bg): return f'<rect width="{vw}" height="{vh}" fill="{bg}"/>'
# 1 pedidos: celular con lista
b=marco(TER)+contours(vw,vh,300,700,10,BL,0.18,2)
b+=f'<rect x="440" y="120" width="320" height="660" rx="44" fill="{PET}"/><rect x="462" y="160" width="276" height="580" rx="18" fill="{MAR}"/>'
for i in range(6):
    y=200+i*88; b+=f'<rect x="486" y="{y}" width="56" height="56" rx="10" fill="{[TER2,PIE,PET3][i%3]}"/><rect x="558" y="{y+8}" width="{150-i*8}" height="14" rx="7" fill="{PET}"/><rect x="558" y="{y+32}" width="90" height="10" rx="5" fill="{GR}" opacity=".6"/>'
b+=f'<circle cx="760" cy="200" r="34" fill="{PET}"/><path d="M745 200 l11 11 l20 -22" stroke="{MAR}" stroke-width="7" fill="none"/>'
w('proyectos/pedidos-distribuidora.svg',b,vw,vh,'Ilustración: aplicación de pedidos en un celular')
# 2 ferreterías: tablero de barras
b=marco(PET)+contours(vw,vh,950,180,10,MAR,0.08,4)
b+=f'<rect x="160" y="150" width="880" height="600" rx="22" fill="{MAR}"/>'
for i,h in enumerate([180,260,220,340,300,420]):
    b+=f'<rect x="{230+i*130}" y="{660-h}" width="74" height="{h}" rx="8" fill="{TER if i==5 else PET3}"/>'
b+=f'<rect x="230" y="200" width="220" height="22" rx="11" fill="{PET}"/><rect x="230" y="236" width="140" height="14" rx="7" fill="{GR}" opacity=".6"/><line x1="210" y1="670" x2="990" y2="670" stroke="{PET}" stroke-width="3"/>'
w('proyectos/tablero-ferreterias.svg',b,vw,vh,'Ilustración: tablero de ventas con gráfico de barras')
# 3 facturación: pila de documentos
b=marco(PIE)
for i,(dx,rot,c) in enumerate([(-60,-8,PET3),(40,5,TER2),(0,0,BL)]):
    b+=f'<g transform="rotate({rot} 600 450) translate({dx} 0)"><rect x="400" y="140" width="400" height="540" rx="14" fill="{c}" stroke="{PET}" stroke-opacity=".15"/></g>'
for i in range(7): b+=f'<rect x="450" y="{240+i*44}" width="{300 if i%3 else 200}" height="14" rx="7" fill="{PET}" opacity="{.85 if i==0 else .3}"/>'
b+=f'<rect x="590" y="580" width="160" height="52" rx="26" fill="{TER}"/><circle cx="860" cy="250" r="70" fill="{PET}"/><path d="M860 210 v40 l28 18" stroke="{MAR}" stroke-width="9" fill="none" stroke-linecap="round"/>'
w('proyectos/facturacion-automatica.svg',b,vw,vh,'Ilustración: facturas generadas automáticamente y un reloj de recordatorio')
# 4 capacitación: aula con pantalla y asistentes
b=marco(MAR)+ridges(vw,vh,3,640,60,['#7C8F5A','#5F7347','#46573A'],9)
b+=f'<rect x="330" y="110" width="540" height="300" rx="16" fill="{PET}"/><rect x="360" y="140" width="220" height="20" rx="10" fill="{MAR}"/><rect x="360" y="180" width="160" height="14" rx="7" fill="{TER2}"/>'
for i in range(3): b+=f'<rect x="{620+i*70}" y="{330-i*50}" width="44" height="{50+i*50}" rx="6" fill="{TER}"/>'
for r in range(2):
    for c in range(5):
        x=250+c*175; y=520+r*150; b+=f'<circle cx="{x}" cy="{y}" r="34" fill="{[PET3,TER,PET2,TER2,PET][(c+r)%5]}"/><rect x="{x-58}" y="{y+38}" width="116" height="70" rx="30" fill="{[PET3,TER,PET2,TER2,PET][(c+r)%5]}"/>'
w('proyectos/capacitacion-cooperativa.svg',b,vw,vh,'Ilustración: taller de capacitación con asistentes frente a una pantalla')
# 5 veterinaria: calendario + huella
b=marco('#2E5470')+contours(vw,vh,200,200,9,MAR,0.1,8)
b+=f'<rect x="300" y="160" width="600" height="580" rx="24" fill="{MAR}"/><rect x="300" y="160" width="600" height="110" rx="24" fill="{TER}"/><rect x="300" y="230" width="600" height="40" fill="{TER}"/>'
for r in range(4):
    for c in range(6):
        x=340+c*92; y=300+r*104; sel=(r,c)==(1,3)
        b+=f'<rect x="{x}" y="{y}" width="70" height="80" rx="10" fill="{PET if sel else PIE}"/>'
px,py=826,454
b+=f'<g fill="{MAR}"><ellipse cx="{px-60}" cy="{py+10}" rx="9" ry="12"/><ellipse cx="{px-44}" cy="{py-4}" rx="9" ry="12"/><ellipse cx="{px-28}" cy="{py+10}" rx="9" ry="12"/><ellipse cx="{px-44}" cy="{py+30}" rx="16" ry="13"/></g>'.replace(f'cx="{px-60}"','cx="550"').replace(f'cx="{px-44}" cy="{py-4}"','cx="566" cy="400"').replace(f'cx="{px-28}"','cx="582"').replace(f'cx="{px-44}" cy="{py+30}"','cx="566" cy="436"').replace(f'cy="{py+10}"','cy="414"')
w('proyectos/citas-veterinaria.svg',b,vw,vh,'Ilustración: calendario de citas con una huella de mascota')
# 6 confección: rollos de tela
b=marco(PET)
cols=[TER,PIE,TER2,'#8FA6B5',MAR,'#A95F3D']
for i,c in enumerate(cols):
    x=150+i*160; b+=f'<rect x="{x}" y="220" width="120" height="460" rx="12" fill="{c}"/><ellipse cx="{x+60}" cy="220" rx="60" ry="22" fill="{c}" stroke="{PET}" stroke-opacity=".3" stroke-width="3"/><ellipse cx="{x+60}" cy="220" rx="14" ry="6" fill="{PET}" opacity=".5"/>'
    for k in range(5): b+=f'<line x1="{x}" y1="{280+k*80}" x2="{x+120}" y2="{300+k*80}" stroke="{PET}" stroke-opacity=".12" stroke-width="6"/>'
b+=f'<rect x="120" y="700" width="960" height="18" rx="9" fill="{MAR}" opacity=".3"/><circle cx="1030" cy="150" r="46" fill="{TER}"/><path d="M1012 150 h36 M1030 132 v36" stroke="{PET}" stroke-width="7"/>'
w('proyectos/inventario-confeccion.svg',b,vw,vh,'Ilustración: rollos de tela de colores en un taller con alerta de inventario')
# EQUIPO: retratos ilustrados (4:5), sin rasgos faciales
vw,vh=800,1000
def retrato(fn,nombre,fondo,piel,pelo,ropa,estilo,lentes=False,barba=False):
    b=f'<rect width="{vw}" height="{vh}" fill="{fondo}"/>'+contours(vw,vh,400,330,8,BL,0.18,len(nombre))
    b+=f'<path d="M110 1000 C130 760 250 690 400 690 C550 690 670 760 690 1000 Z" fill="{ropa}"/>'
    b+=f'<rect x="355" y="560" width="90" height="150" rx="40" fill="{piel}"/>'
    if estilo=='largo': b+=f'<path d="M245 420 C230 250 300 180 400 180 C500 180 570 250 555 420 L575 690 L225 690 Z" fill="{pelo}"/>'
    if estilo=='rizado': b+=''.join(f'<circle cx="{400+170*math.cos(t/9*math.pi*2)}" cy="{380+175*math.sin(t/9*math.pi*2)*0.95}" r="70" fill="{pelo}"/>' for t in range(9))
    b+=f'<ellipse cx="400" cy="420" rx="135" ry="165" fill="{piel}"/>'
    if estilo=='corto': b+=f'<path d="M265 400 C255 260 330 225 400 225 C485 225 548 265 535 400 C520 330 470 300 400 300 C330 300 280 330 265 400 Z" fill="{pelo}"/>'
    if estilo=='largo': b+=f'<path d="M268 380 C290 270 350 250 420 255 C380 300 330 330 268 380 Z" fill="{pelo}"/>'
    if estilo=='rizado': b+=f'<path d="M270 360 C300 260 500 250 530 360 C470 310 330 310 270 360 Z" fill="{pelo}"/>'
    if barba: b+=f'<path d="M275 430 C285 560 340 590 400 590 C460 590 515 560 525 430 C500 520 300 520 275 430 Z" fill="{pelo}"/>'
    if lentes: b+=f'<g fill="none" stroke="{PET}" stroke-width="8"><rect x="300" y="395" width="80" height="56" rx="18"/><rect x="420" y="395" width="80" height="56" rx="18"/><path d="M380 420 h40"/></g>'
    b+=f'<path d="M340 700 L400 780 L460 700" fill="none" stroke="{MAR}" stroke-width="10" opacity=".6"/>'
    w(f'equipo/{fn}',b,vw,vh,f'Retrato ilustrado de {nombre} (persona ficticia)')
retrato('mariana-ocampo.svg','Mariana Ocampo Ruiz',PIE,'#C98E6B','#2B1D16',PET,'largo')
retrato('julian-arango.svg','Julián Arango Pérez','#E7DDD0','#B97C57','#1E1A18','#2E5470','corto',barba=True)
retrato('daniela-restrepo.svg','Daniela Restrepo Gil','#E9D2C3','#8E5B3F','#24160F',TER,'rizado')
retrato('camilo-henao.svg','Camilo Henao Ríos','#DCD8CF','#D6A27F','#5B4A3E',MAR,'corto',lentes=True)
print('ok')
