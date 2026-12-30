"""Run with Blender 4.5 LTS. The model uses metres, authored in Y-up game coordinates."""
import bpy, os, math, random
from math import pi, sin,cos,sqrt
from mathutils import Vector
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(root)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
rng=random.Random(1328)
def linear(h):
    return tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 for i in (0,2,4))+(1,)
def material(key,emit=False):
    mat=bpy.data.materials.new(key)
    mat.use_nodes=True
    tree=mat.node_tree
    node=tree.nodes.get('Principled BSDF')
    col=tree.nodes.new('ShaderNodeVertexColor')
    col.layer_name='COLOR_0'
    tree.links.new(col.outputs[0],node.inputs['Base Color'])
    node.inputs['Roughness'].default_value=.77
    if emit:
        tree.links.new(col.outputs[0],node.inputs['Emission Color'])
        node.inputs['Emission Strength'].default_value=1.1
    return mat
mats=[material('Pigments'),material('Fire',True)]
red='ac2820';lac='70241b';deep='401822';ink='192236';navy='31425a'
gold='edaa42';brass='c0782e';sun='ffdc82';silk='db2920';dark='251c26'
tile='344350';ridge='495c60';rock='888581';white='fff1c6';wall='ca9d6e'
warm='!ff9738';flame='!ffdc81'
class Batch:
    def __init__(self):
        self.v=[]; self.f=[]; self.cols=[]
    def poly(self,points,c):
        i=len(self.v)
        self.v.extend((x,-z,y) for x,y,z in points)
        self.f.append(tuple(range(i,i+len(points))))
        self.cols.append(c)
    def save(self,name,pos=(0,0,0),parent=None):
        me=bpy.data.meshes.new(name)
        me.from_pydata(self.v,[],self.f)
        me.update()
        ob=bpy.data.objects.new(name,me)
        scene.collection.objects.link(ob)
        if parent:ob.parent=parent
        ob.location=(pos[0],-pos[2],pos[1])
        for m in mats:me.materials.append(m)
        colors=me.color_attributes.new(name='COLOR_0',type='BYTE_COLOR',domain='CORNER')
        pal={c:linear(c.lstrip('!')) for c in set(self.cols)}
        buf=[]
        for p,c in zip(me.polygons,self.cols):
            if c.startswith('!'):p.material_index=1
            buf.extend(pal[c]*p.loop_total)
        colors.data.foreach_set('color',buf)
        self.__init__()
        return ob
b=Batch()
def empty(name,x=0,y=0,z=0):
    obj=bpy.data.objects.new(name,None)
    scene.collection.objects.link(obj)
    obj.location=(x,-z,y)
    return obj
def box(x,y,z,w,h,d,c):
    a=w/2;e=h/2;f=d/2
    vs=[(x+i*a,y+j*e,z+k*f) for j in [-1,1] for i,k in [(-1,-1),(-1,1),(1,1),(1,-1)]]
    for inds in [(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]:
        b.poly([vs[i] for i in inds],c)
def lathe(x,y,z,profile,c,n=12,ratio=1):
    def ring(d,r):return [(x+cos(i*pi*2/n)*r,y+d,z+sin(i*pi*2/n)*r*ratio) for i in range(n)]
    first=last=ring(*profile[0])
    for j,s in enumerate(profile[1:]):
        nxt=ring(*s)
        for i in range(n):b.poly([last[i-1],nxt[i-1],nxt[i],last[i]],c[j] if isinstance(c,list) else c)
        last=nxt
    b.poly(first,c[0] if isinstance(c,list) else c);b.poly(last[::-1],c[-1] if isinstance(c,list) else c)
def cyl(x,y,z,r,h,c,n=12,ratio=1):
    lathe(x,y,z,[(-h/2,r),(h/2,r)],c,n,ratio)
def beam(a,d,r,c,n=6,r2=None):
    a=Vector(a);d=Vector(d)
    v=(d-a).normalized()
    u=v.cross(Vector((0,1,0)) if abs(v.y)<.9 else Vector((1,0,0))).normalized()
    t=v.cross(u)
    a1=[];b1=[]
    for i in range(n):
        xy=u*cos(i*2*pi/n)+t*sin(i*2*pi/n)
        a1.append(a+xy*r);b1.append(d+xy*(r if r2 is None else r2))
    for i in range(n):b.poly([a1[i-1],a1[i],b1[i],b1[i-1]],c)
    b.poly(a1[::-1],c);b.poly(b1,c)
def line(ps,r,c,n=5):
    for i in range(len(ps)-1):beam(ps[i],ps[i+1],r,c,n)
def lantern(x,y,z,size=1):
    s=size
    lathe(x,y,z,[(v*s,r*s) for v,r in [(-.38,.13),(-.29,.22),(-.18,.255),(0,.275),(.20,.25),(.31,.18),(.34,.13)]],['!c93209','!f7560d',warm,'!ff7820','!fb4e09','!db3206'],12)
    for f in [-1,1]:
        cyl(x,y+.355*s*f,z,.15*s,.08*s,brass,12)
        cyl(x,y+.295*s*f,z,.2*s,.022*s,sun)
    cyl(x,y-.47*s,z,.026*s,.16*s,gold,8)
    lathe(x,y-.55*s,z,[(-.2*s,.048*s),(0,.025*s)],silk,8)
def flower(x,y,z,r):
    beam((x,y,z),(x,y,z+.022),r,brass,24)
    beam((x,y,z+.022),(x,y,z+.025),r*.87,deep,24)
    for i in range(12):
        a=i*2*pi/12
        def p(k,t):return (x+r*k*cos(t),y+r*k*sin(t),z+.027)
        b.poly([p(.22,a-.26),p(.8,a),p(.22,a+.26)],gold)
    beam((x,y,z+.025),(x,y,z+.03),r*.26,sun,12)
# A travelling court messenger and a watchman, both with articulated legs.
def costume(guard=False):
    prefix='Watch' if guard else 'Envoy'
    base=empty(prefix,3 if guard else 0,0,20)
    cloth=navy if guard else '9e121a'
    scarlet=gold if guard else 'e83922'
    leather='392732'
    skin='be7250'
    for side,k in [(-1,'L'),(1,'R')]:
        lathe(0,0,0,[(-.43,.077),(-.32,.094),(-.06,.103),(.03,.081)],ink,10,1.1)
        # split robe and piped bottom hem
        lathe(side*.021,0,.01,[(-.44,.151),(-.407,.149),(-.39,.145),(-.10,.112),(.06,.11)],[cloth,brass,cloth,cloth],12,1.45)
        for h in [-.30,-.224,-.15]:
            lathe(0,h,0,[(-.02,.128-h*.062),(-.011,.129-h*.062),(.046,.111-h*.062)],[brass,leather],10,1.27)
        thigh=b.save(prefix+'Hip'+k,(.11*side,.883,0),base)
        lathe(0,0,0,[(-.357,.063),(-.22,.072),(-.09,.086),(.011,.079)],[dark,leather,ink],10,1.18)
        for h in [-.14,-.31]:cyl(0,h,0,.083,.025,brass,10,1.14)
        lathe(0,-.38,-.049,[(-.052,.081),(-.023,.084),(.02,.079),(.074,.052)],[ink,dark,leather],10,1.85)
        b.save(prefix+'Knee'+k,(0,-.44,0),thigh)
        lathe(0,0,0,[(-.325,.083),(-.19,.087),(-.063,.099),(.039,.068)],cloth,12,1.1)
        for i in range(3):
            lathe(0,-i*.042,0,[(-.052,.119),(-.041,.12),(.016,.09)],[gold,leather],10,1.26)
        arm=b.save(prefix+'Arm'+k,(.262*side,1.327,0),base)
        lathe(0,0,0,[(-.271,.061),(-.234,.073),(-.075,.086),(.046,.08)],leather,10)
        for h in [-.244,-.108]:cyl(0,h,0,.084,.029,brass,10)
        lathe(0,-.29,0,[(-.11,.039),(-.086,.068),(0,.052)],skin,8,1.15)
        if guard and side==1:
            beam((0,-.33,-1.095),(0,-.33,1.114),.022,leather)
            beam((0,-.33,-1.08),(0,-.33,-1.38),.067,'abbaba',5,.002)
            beam((0,-.33,-.98),(0,-.33,-1.07),.045,silk)
        b.save(prefix+'Elbow'+k,(0,-.288,0),arm)
    lathe(0,0,0,[(.77,.25),(.99,.19),(1.12,.206),(1.34,.268),(1.42,.191)],cloth,16,.77)
    lathe(0,0,0,[(.892,.243),(.918,.245),(.998,.225),(1.01,.217)],[gold,leather,brass],12,.79)
    for j in range(11):
        a=j*2*pi/11
        cyl(.241*cos(a),.96,.192*sin(a),.012,.034,gold,6)
    lathe(0,0,0,[(1.18,.239),(1.198,.246),(1.342,.268),(1.409,.211),(1.452,.13)],[brass,leather,leather,gold],14,.81)
    flower(0,1.288,.203,.095)
    cyl(0,1.445,0,.082,.152,skin)
    lathe(0,0,-.017,[(1.45,.071),(1.53,.115),(1.61,.12),(1.7,.09)],skin,12,1.17)
    lathe(0,0,.015,[(1.535,.108),(1.64,.133),(1.739,.104),(1.783,.05)],ink,14,1.05)
    for f in [-1,1]:
        box(f*.049,1.565,-.139,.043,.009,.007,ink)
        beam((f*.019,1.588,-.148),(f*.073,1.601,-.128),.008,dark)
    beam((0,1.571,-.147),(0,1.535,-.167),.012,skin)
    lathe(0,0,0,[(1.389,.151),(1.439,.168),(1.474,.137)],scarlet,14)
    if guard:
        lathe(0,0,0,[(1.59,.182),(1.62,.177),(1.7,.132),(1.774,.065),(1.834,.025)],[brass,navy,ink,brass],14)
        lathe(0,0,.013,[(1.81,.023),(1.894,.067),(1.99,.005)],silk)
        for f in [-1,1]:box(.125*f,1.505,.01,.045,.175,.202,navy)
    else:
        lathe(0,0,0,[(1.62,.40),(1.641,.407),(1.658,.396),(1.797,.134),(1.814,.088),(1.862,.009)],[deep,brass,'d79843','a04d20',gold],36)
        for i in range(36):
            a=i*pi/18
            beam((0,1.858,0),(.4*cos(a),1.648,.4*sin(a)),.003,'e7b665',4)
        # scabbard, guard and grip
        beam((-.23,1.06,.01),(-.65,.37,.40),.037,ink,8,.032)
        beam((-.62,.41,.38),(-.651,.369,.403),.036,gold,8)
        beam((-.23,1.06,.01),(-.124,1.236,-.09),.025,brass)
        beam((-.23,1.055,.014),(-.248,1.03,.024),.078,gold,10)
    b.save(prefix+'Body',(0,0,0),base)
costume()
costume(True)

# Hip-and-gable roofs with swept eaves, tips, ribs and layered purlins
def roof(x,y,z,w,d,h,detail=1):
    def sample(side,u,v):
        # u across the roof. v from the gutter to the ridge
        a=w*(1-v)+max(.15,w-d*.82)*v
        t=.80*v*v+.20*v
        tip=(abs(u)**5)*min(d*.17,.9)*(1-.7*v)
        return (x+u*a,y+h*t+tip,z+side*(1-v)*d)
    for side in [-1,1]:
        N=round(w*4*detail)+2
        for i in range(N):
            u=-1+2*i/N;k=-1+2*(i+1)/N
            pigment=rng.choice(['293c45','304557','30404a','344651','394953'])
            for j in range(5):
                v=j/5;m=(j+1)/5
                b.poly([sample(side,u,v),sample(side,u,m),sample(side,k,m),sample(side,k,v)],pigment)
            if detail>.6:line([sample(side,u,j/5) for j in range(6)],.043,ridge,5)
        for offset,r,c in [(-.182,.088,lac),(-.089,.054,gold),(0,.078,tile)]:
            line([(a,q+offset,m) for a,q,m in (sample(side,i/12,0) for i in range(-12,13))],r,c)
        for end in [-1,1]:
            line([sample(side,end,j/8) for j in range(9)],.113,brass,6)
            a,q,m=sample(side,end,0)
            line([(a,q,m),(a+end*.36,q+.21,m+side*.24),(a+end*.59,q+.59,m+side*.32)],.079,brass,7)
            beam((a+end*.59,q+.55,m+side*.32),(a+end*.67,q+.97,m+side*.30),.104,gold,6,.009)
    for side in [-1,1]:
        for j in range(5):
            for i in range(6):
                def patch(a,v):
                    p=sample(1,side,v)
                    return (p[0],p[1]-(1-v)*.48*(1-a*a),z+(p[2]-z)*a)
                m=i/3-1;n=(i+1)/3-1
                b.poly([patch(m,j/5),patch(n,j/5),patch(n,(j+1)/5),patch(m,(j+1)/5)],tile)
        line([patch(i/6,0) for i in range(-6,7)],.127,lac)
    length=max(.15,w-d*.82)*2
    box(x,y+h+.03,z,length,.19,.24,brass)
    box(x,y+h+.16,z,length+.45,.091,.27,gold)
    lathe(x,y+h+.19,z,[(0,.22),(.16,.12),(.29,.19),(.55,.01)],gold,8)
    for f in [-1,1]:
        e=x+length/2*f
        line([(e-.53*f,y+h+.20,z),(e,y+h+.32,z),(e+f*.28,y+h+.61,z)],.072,brass)
def column(x,y,z,h,r=.185):
    lathe(x,y,z,[(0,r*1.6),(.22,r*1.56),(.31,r*1.18),(.4,r),(.44,r*1.1),(h-.43,r),(h-.34,r*1.17),(h-.24,r*1.24),(h,r*1.42)],[rock,'c0aa8c',lac,brass,red,brass,lac,red])
    for f in [-1,1]:
        beam((x,y+h-.81,z),(x+f*.83,y+h-.11,z),.072,brass)
    for i in range(3):box(x,y+h-.05+i*.16,z,.66+i*.36,.14,.6+i*.16,brass if i==1 else lac)
def lattice(x,y,z,w,h,lit='!fc9641'):
    box(x,y+h/2,z,w,h,.17,lac)
    box(x,y+h*.57,z+.09,w*.86,h*.69,.03,lit)
    for i in range(7):box(x+w*.14*(i-3),y+h*.57,z+.14,.046,h*.735,.062,deep)
    for f in [-.34,-.29,-.19,0,.19,.29,.34]:
        box(x,y+h*(.57+f),z+.15,w*.89,.042,.053,lac)
    for f in [-1,1]:box(x+f*w*.464,y+h*.5,z+.13,.065,h,.076,brass)
def steps(x,z,width,n,height,run):
    for i in range(n):
        box(x,(i+1)*height/2,z-i*run,width,(i+1)*height,run+.012,rng.choice(['a19a89','988f79','958777']))
        box(x,(i+1)*height-.021,z-i*run+run*.48,width,.046,.04,'c0b599')
# The main sanctuary faces south. Doors pivot as two independent meshes.
box(0,.55,-13,19,1.1,9,rock)
steps(0,-5.9,6.85,8,.1375,.36)
for f in [-1,1]:
    for x in [1.93,4.59,7.29]:
        column(x*f,1.1,-8.97,4.1,.211)
        lantern(x*f,4.27,-8.43,1.08)
        cyl(x*f,4.97,-8.43,.018,.65,brass)
    for x in [2.48,4.58,6.68]:lattice(x*f,1.1,-10.53,2.05,3.52)
    box(7.85*f,3.1,-13.6,.34,4.02,6.4,lac)
    box(8.58*f,3.03,-9.66,1.44,3.86,1.04,lac)
    box(3.68*f,1,-7.19,.34,.38,3.01,rock)
    beam((3.67*f,.72,-5.75),(3.67*f,1.85,-8.73),.136,'c0aa8b',8)
    for j in range(5):
        cyl(f*3.67,.39+.25*j,-5.91-.67*j,.103,.72,rock,8)
    for j in range(5):
        column(f*8.47,1.1,-10-j*1.52,4.1)
box(0,3.06,-16.7,16.1,3.94,.4,red)
for i in range(-3,4):lattice(i*2,1.14,-16.45,1.77,3.2)
for i in [-1,1]:lantern(i*2.6,3.8,-14)
box(0,4.94,-10.5,16,.7,.4,lac)
for i in range(4):
    box(0,5.16+i*.122,-12.27,18.73+i*.31,.117,7.36+i*.39,[red,gold,lac,brass][i])
box(0,4.91,-8.61,3.67,.93,.26,gold)
box(0,4.91,-8.447,3.51,.806,.12,ink)
for i in [-1,0,1]:flower(i*.78,4.91,-8.366,.315)
roof(0,5.61,-12.35,10.41,5.28,2.1)
box(0,7.18,-12.35,11.92,1.8,4.05,red)
for i in range(-3,4):lattice(i*1.69,6.72,-10.231,1.49,1.51,'!ec671c')
roof(0,8.18,-12.35,7.9,3.41,2.03)
b.save('TuPhuc')
for sign in [-1,1]:
    name='LeftGate' if sign<0 else 'RightGate'
    x=-sign*.745
    box(x,1.78,0,1.5,3.56,.137,red)
    for i in range(6):box(-sign*(.125+.246*i),1.78,.073,.218,3.51,.034,lac)
    for j in range(5):
        box(x,.31+j*.75,.096,1.495,.085,.036,brass)
        for i in range(5):
            beam((-sign*(.18+i*.27),.57+j*.72,.096),(-sign*(.18+i*.27),.57+j*.72,.155),.042,gold)
    flower(-sign*1.184,1.66,.122,.231)
    b.save(name,(sign*1.5,1.1,-10.53))
# Tower and side galleries
for x,z in [(14,-6),(-14,-6)]:
    box(x,.25,z,6.15,.5,5.47,rock)
    for sign in [-1,1]:
        for u in [-1,1]:column(x+2.48*sign,.50,z+u*1.85,2.77)
    box(x,3.29,z,6.33,.3,4.91,lac)
    roof(x,3.53,z,3.98,3.25,1.66)
    for f in [-1,1]:lantern(x+f*2.12,2.56,z+2.31,.82)
    steps(x,z+3.73,3.18,3,.167,.424)
for x,z,levels in [(14.5,-15.5,5),(-23,-23,4)]:
    for i in range(levels):
        w=6.1-.71*i
        y=i*3.04-.35
        box(x,y+1.47,z,w,3.12,w,red)
        for j in [-1,0,1]:lattice(x+w*.28*j,y+.45,z+w*.5,w*.22,2.01)
        for f in [-1,1]:box(x+w*.5*f,y+1.56,z,.044,1.31,w*.56,warm)
        roof(x,y+2.79,z,w*.70,w*.70,1.05,.47)
    lathe(x,levels*3.04+.28,z,[(0,.33),(.38,.28),(1.5,.014)],gold,9)
b.save('Tower')
def bridgeHeight(z):
    return .16+.95*(1-((z-13)/5.32)**2)
for j in range(32):
    z=7.68+(j+.5)*10.64/32
    h=bridgeHeight(z)
    box(0,h-.089,z,4.76,.161,.315,rng.choice(['783e29','884129','a55630','98482f']))
    for f in [-1,1]:box(f*2.198,h-.102,z,.27,.39,.335,red)
for s in [-1,1]:
    for j in range(9):
        z=7.68+j*1.33
        h=bridgeHeight(z)
        x=s*2.16
        box(x,h+.45,z,.173,1.04,.175,red)
        lathe(x,h+.94,z,[(0,.143),(.09,.103),(.171,.133),(.3,.026)],gold,8)
        if j<8:
            for off,r,c in [(.79,.081,red),(.29,.063,lac),(.412,.029,gold)]:
                beam((x,h+off,z),(x,bridgeHeight(z+1.33)+off,z+1.33),r,c,8)
    for z in [7.43,18.57]:
        x=s*2.59
        column(x,.01,z,2.63,.094)
        lantern(x,2.046,z+(.29 if z>13 else -.29),.85)
b.save('RedBridge')
for x in [-15,15]:
    box(x,-.14,13,3.61,.43,10.84,'9a917c')
    for f in [-1,1]:
        box(x+f*1.7,.36,13,.21,.17,10.63,rock)
        for j in range(8):box(x+f*1.7,.3,7.86+j*1.47,.25,.63,.26,'aa9881')
b.save('StoneBridges')


# Perimeter wall, lantern posts, archives and prisoner's room.
for k in [-1,1]:
    x=k*20.51
    for j in range(11):
        z=-16+j*4
        box(x,1.36,z,.52,2.84,4.11,wall)
        box(x,2.85,z,.96,.31,4.11,tile)
        box(x,3.058,z,.42,.12,4.11,ridge)
        box(x,1.43,z+2,.73,3,.35,lac)
        if j%2==0:lantern(x-k*.57,2.04,z+.92,.78)
for z in [-18.41,26]:
    for i in range(-5,6):
        box(i*4,1.35,z,4.1,2.8,.5,wall)
        box(i*4,2.87,z,4.06,.31,.98,tile)
        box(i*4+2,1.43,z,.4,3,.73,lac)
        box(i*4,3.09,z,4,.19,.42,ridge)
for k in [-1,1]:
    for z in [-4,1.4,6.55,20.26]:
        x=k*(4.91 if z<8 else 6.63)
        lathe(x,0,z,[(0,.49),(.19,.41),(.28,.26),(.46,.17),(.83,.147),(.96,.34),(1.12,.33),(1.23,.23),(1.63,.22),(1.87,.49),(2.14,.111),(2.22,.09),(2.37,.012)],[rock,ridge,rock,ridge,rock,ridge,rock,flame,ridge,tile,brass,gold],8)
        for a in [-1,1]:
            for u in [-1,1]:box(x+a*.17,1.42,z+u*.17,.05,.53,.05,dark)
for x,z in [(-14,-6),(14,-6),(0,-13.68)]:
    g=1.1 if x==0 else .5
    box(x,g+.57,z,2.38,.19,.92,lac)
    box(x,g+.66,z,2.33,.04,.94,brass)
    for u in [-1,1]:
        for v in [-1,1]:box(x+u*.87,g+.26,z+.32*v,.135,.52,.156,deep)
        cyl(x+u*.88,g+.83,z,.11,.35,gold)
        cyl(x+u*.88,g+1.12,z,.046,.29,silk)
        lathe(x+u*.88,g+1.26,z,[(0,.055),(.09,.032),(.17,.002)],flame,6)
    box(x-.19,g+.711,z+.11,.61,.039,.62,white)
# seated minister
b.save('Compound')
lathe(0,1.1,-14.77,[(0,.46),(.15,.49),(.34,.273),(.76,.287),(.86,.145)],'e7dcc2')
cyl(0,2.06,-14.77,.167,.36,'b47959')
lathe(0,2.13,-14.79,[(0,.174),(.13,.165),(.184,.073),(.26,.08)],dark)
lathe(0,1.86,-14.59,[(-.121,.015),(.12,.08)],'423831',9,.52)
for s in [-1,1]:
    beam((s*.25,1.85,-14.77),(s*.36,1.45,-14.54),.132,'dccda9')
    beam((s*.36,1.46,-14.54),(s*.05,1.54,-14.31),.121,'efdfba')
    box(.076*s,2.086,-14.618,.046,.015,.012,dark)
b.save('QuocChan',(.65,.11,0))
# South gate and guard barricade for the return route
for side in [-1,1]:
    for x in [2.34,5.15]:
        column(x*side,0,24.71,4.45,.21)
        lantern(x*side,3.32,24.21,1.06)
        cyl(x*side,4.02,24.21,.034,.68,brass)
    box(3.76*side,2.12,25.57,2.83,4.24,.35,red)
    for i in range(7):
        box((2.65+i*.37)*side,2.14,25.36,.211,3.95,.12,lac)
    for i in range(4):
        box(3.79*side,.73+i*.82,25.26,2.42,.075,.06,gold)
box(0,1.96,25.68,4.7,4.06,.125,deep)
for i in range(18):
    box((i-8.5)*.244,1.94,25.586,.222,3.85,.1,lac)
    for j in range(5):
        x=(i-8.5)*.244
        beam((x,.35+.717*j,25.55),(x,.35+.717*j,25.472),.034,brass)
for h in [.48,3.53,3.75]:
    box(0,h,25.46,4.6,.076,.05,brass)
for s in [-1,1]:
    beam((.44*s,1.92,25.44),(.44*s,1.92,25.38),.255,gold,12)
    beam((.44*s,1.92,25.38),(.44*s,1.92,25.34),.177,deep,12)
box(0,4.13,25.42,11.47,.39,2.32,lac)
box(0,4.44,25.42,11.85,.17,2.36,gold)
roof(0,4.84,26,6.9,3.4,2.2)
b.save('SouthGate')
for j in range(13):
    x=(j-6)*.333
    beam((x,-.1,-.44),(x,1.25,.18),.107,lac)
    beam((x,1.21,.17),(x,1.43,.24),.118,'c98342',6,.002)
for h in [.28,.87]:box(0,h,-.315+.38*h,4.33,.136,.141,dark)
for x in [-1.84,1.84]:
    cyl(x,1.01,0,.055,2.14,red)
    lantern(x,1.83,-.25,.67)
b.save('Barricade',(0,.25,8.61))
# Embedded view and lighting for Blender users. Environment extensions live in Three.js.
bpy.ops.object.camera_add(location=(0,-25.20,2.18))
camera=bpy.context.object
camera.rotation_euler=(Vector((0,6,-2.26))-camera.location).to_track_quat('-Z','Y').to_euler()
camera.data.lens=24
scene.camera=camera
bpy.ops.object.light_add(type='SUN',location=(5,-8,15))
bpy.context.object.data.energy=3
bpy.context.object.rotation_euler=(.45,-.5,.3)
scene.world=bpy.data.worlds.new('Lam')
scene.world.color=(.37,.45,.63)
for ar in bpy.context.screen.areas:
    if ar.type=='VIEW_3D':
        ar.spaces.active.region_3d.view_perspective='CAMERA'
        ar.spaces.active.shading.color_type='VERTEX'
scene.render.resolution_x=1280
scene.render.resolution_y=720
bpy.context.preferences.filepaths.save_version=0
bpy.ops.export_scene.gltf(filepath=os.path.join(root,'public','models','TuPhuc.glb'),export_format='GLB',export_yup=True,export_vertex_color='ACTIVE',export_cameras=False,export_lights=False,export_animations=False)


# Blender-only set dressing, after GLB export. The web runtime handles its own
# instancing, indexed paving, vegetation and planar reflection.
barrier=bpy.data.objects['Barricade']
barrier.hide_render=True
barrier.hide_set(True)
for i in range(42):
    for j in range(44):
        z=j-18
        if 8<=z<=18:continue
        box(i-20.5,-.093,z,.989,.175,.979,rng.choice(['88776a','7c756f','8f867d','9e9286']))
box(0,-.33,13,41,.15,11,'377176')
b.save('Set_Paving')
for side in [-1,1]:
    for j in range(40):
        x=rng.uniform(3,19)*side
        if abs(abs(x)-15)<2:continue
        cyl(x,-.241,rng.uniform(8,18),.24,.02,'4f7938',8)
b.save('Set_Lotus')
for x,z,s in [(-6.5,21,1.07),(7.33,20,1.35),(-11,23,1.45),(12.6,21.3,1.24),(-8.7,6.9,1.26),(9,6.6,1.01),(-17.7,3.1,1.12),(18.2,1,1.57),(-10,-5.09,.94),(10,-5,1.15)]:
    beam((x,0,z),(x,3.25*s,z),.32*s,'462615',8,.195*s)
    for j in range(9):
        a=2.39*j
        tx=x+s*cos(a)*(2.42-.2*j)
        tz=z+s*sin(a)*(2.42-.2*j)
        ty=s*(3.5+j*.27)
        beam((x,s*2.55,z),(tx,ty,tz),.134*s,'48251c',6,.081)
        for n in range(3):
            c=rng.choice(['bd3c12','a8260a','dd5c13'] if x<0 else ['35542b','4a7535','627c37'])
            lathe(tx+rng.uniform(-.93,.93),ty+rng.uniform(-.6,.57),tz+rng.uniform(-.95,.95),[(-.69*s,.35*s),(0,1.34*s),(.68*s,.59*s)],c,7)
b.save('Set_Garden')
scene.render.engine='BLENDER_WORKBENCH'
scene.display.shading.color_type='VERTEX'
scene.display.shading.light='STUDIO'
scene.display.shading.show_cavity=True
scene.display.shading.cavity_type='WORLD'
scene.display.shading.show_shadows=True
scene.view_settings.view_transform='Standard'
scene.render.filepath='//../media/3d/Blender-####.png'
bpy.ops.object.select_all(action='DESELECT')
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(root,'art','TuPhuc.blend'),compress=True)
