"""Build original Hoi An shophouses. Run in Blender 4.5 from the repository root."""
import bpy
import sys
film = '--film' in sys.argv
from math import cos, sin, pi, atan, sqrt
from pathlib import Path
from collections import defaultdict
from mathutils import Vector
from random import Random

ROOT = Path(__file__).resolve().parents[1]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version = 0
scene = bpy.context.scene
rng = Random(203)
layers = defaultdict(list)
materials = {}
wood, ink, brick, ivory = 0x864D32, 0x36261F, 0xAD5741, 0xF2DCA5
# Coordinates are cross-street, elevation, distance toward the river.
def face(layer, color, points, shade=1):
    rgb = tuple(((color >> k & 255) / 255)**2.2 * shade for k in (16, 8, 0))
    layers[layer].append(([(x, -z, h) for x, h, z in points], rgb))


def block(x, h, z, w, height, depth, color, layer='Trim', angle=0, tilt=0):
    verts = []
    for i in range(8):
        a, b, c = [v * (.5 if i & (1 << j) else -.5) for j, v in enumerate((w,height,depth))]
        b, c = b*cos(tilt)-c*sin(tilt), c*cos(tilt)+b*sin(tilt)
        verts.append((x+a*cos(angle)-c*sin(angle), h+b, z+a*sin(angle)+c*cos(angle)))
    for order, dim in [((4,5,7,6),1),((1,0,2,3),.88),((5,1,3,7),.91),
                       ((0,4,6,2),.9),((2,6,7,3),1),((0,1,5,4),.61)]:
        face(layer, color, [verts[i] for i in order], dim)


def spindle(x, h, z, profile, color, count=8):
    for j in range(count):
        def point(a, r, y):
            return (x+r*cos(a*2*pi/count), h+y, z+r*sin(a*2*pi/count))
        for (r,y),(r2,y2) in zip(profile,profile[1:]):
            face('Trim', color, [point(j,r,y),point(j,r2,y2),point(j+1,r2,y2),point(j+1,r,y)])


def gable(h, slope, width):
    # The roof has solid gable ends, semicircular ridge caps and individual eave rolls.
    angle = atan(slope)
    for side in (-1,1):
        z = 2.19*side
        top = h+4.38*slope
        block(0,h+2.19*slope,z,width,.115,4.44*sqrt(1+slope*slope),0xF9D8C0,'Tile',tilt=side*angle)
        block(0,h-.065,side*4.33,width,.11,.1,wood,'Wood')
        for k in range(29):
            x = (k-14)*(width-.2)/28
            c = rng.choice([brick,0x914735,0xB96646,0x754036])
            arc = [(x+.094*cos(a*pi/5),h+.098*sin(a*pi/5)+.026) for a in range(6)]
            for (a,b),(u,v) in zip(arc,arc[1:]):
                face('Trim',c,[(a,b,4.42*side),(u,v,4.42*side),(u,v+.47*slope,3.95*side),(a,b+.47*slope,3.95*side)][::side])
            face('Trim',ink,[(a,b,side*4.408) for a,b in arc][::side])
        face('Wall',wall,[(side*2.986,h-.1,-3.86),(side*2.986,top,0),(side*2.986,h-.1,3.86)][::side])
        for sign in (-1,1):
            block(side*2.99,h+slope*2.2,sign*2.19,.1,.204,4.45*sqrt(1+slope*slope),0xAE8460,tilt=angle*sign)
    block(0,top+.081,0,width+.13,.18,.207,0x723D30)
    block(0,top+.194,0,width+.18,.065,.166,0xBF8961)


def shutter(x, h, sign, opening, color):
    # Rotate each shutter around the outside hinge, including all louvres.
    a = opening*sign
    def slat(dx,dy,dz,w,y,t,c,tilt=0):
        block(x+dx*cos(a)-dz*sin(a),h+dy,3.975+dx*sin(a)+dz*cos(a),w,y,t,c,angle=a,tilt=tilt)
    dx = .267*sign
    slat(dx,0,0,.513,1.41,.049,ink)
    for s in (-1,1):
        slat(dx+s*.231,0,.037,.049,1.43,.085,color)
        slat(dx,s*.674,.04,.49,.08,.08,color)
    for k in range(-6,7):
        slat(dx,k*.095,.052,.422,.099,.034,color,-.41)


def window(x, h, opened):
    block(x,h,3.891,1.23,1.62,.103,ink,'Wood')
    block(x,h,3.95,1.04,1.43,.019,0x463832 if opened else 0xF2CE8A)
    for k in (-1,0,1):
        block(x+k*.257,h,3.97,.026,1.39,.024,0xC9A87A)
    for k in (-1,1):
        block(x,h+k*.811,3.948,1.38,.089,.21,ivory if k<0 else wood)
        shutter(x+k*.532,h,-k,opened,paint)


def doorway(x, width):
    block(x,1.39,3.915,width,2.65,.13,ink,'Wood')
    for side in (-1,1):
        xx = x+side*width*.226
        block(xx,1.23,3.986,width*.428,2.14,.048,paint,'Wood')
        for h,size in ((.596,.69),(1.614,1.147)):
            block(xx,h,4.016,width*.342,size,.04,ink)
            block(xx,h,4.043,width*.305,size-.075,.038,paint,'Wood')
        spindle(x+side*.074,1.056,4.093,[(.034,0),(.044,.066),(.03,.09)],0xD29A41)
    for k in range(-5,6):
        block(x+k*width*.079,2.501,4,.034,.312,.04,wood)
    block(x,.096,4.022,width+.18,.186,.35,0x947D64)
    block(x,2.716,3.976,width+.149,.09,.22,wood,'Wood')


def balcony():
    block(0,3.076,4.278,5.66,.15,1.069,wood,'Wood')
    for x in (-2.7,-.89,.89,2.7):
        block(x,2.853,4.26,.114,.158,1.11,ink)
        block(x,2.611,4.238,.115,.11,.87,wood,tilt=-.78)
        spindle(x,3.119,4.748,[(.063,0),(.063,.91),(.092,.96),(.045,1.044)],paint)
    for y in (3.235,3.987):
        block(0,y,4.755,5.55,.088,.102,paint)
        for side in (-1,1):
            block(side*2.703,y,4.317,.096,.088,.851,paint)
    for j in range(-13,14):
        if j in (-4,4):
            continue
        spindle(j*.193,3.264,4.756,[(.038,0),(.032,.243),(.052,.327),(.026,.41),(.032,.701)],rail,6)
    for x in (-2.66,2.66):
        for k in range(4):
            block(x,3.61,4.075+k*.171,.05,.74,.052,rail)


def medallion(x):
    # Paired carved door eyes. Eight petals on a vermilion lacquer base.
    def ring(r,h,z,color,n=16):
        points=[(x+r*cos(2*pi*j/n),h+r*sin(2*pi*j/n),z) for j in range(n)]
        for j,p in enumerate(points):
            a=points[j-1]
            face('Trim',color,[(x,h,z+.013),a,p])
            face('Trim',0x61391C,[a,p,(p[0],p[1],z-.04),(a[0],a[1],z-.04)])
    ring(.124,2.354,4.173,0x9A3223,8)
    for j in range(8):
        a=j*pi/4
        face('Trim',0xDEA947,[(x+r*cos(a+k),2.354+r*sin(a+k),4.195)
             for r,k in [(.034,0),(.073,-.28),(.108,0),(.073,.28)]])
    ring(.038,2.354,4.204,0xF1C26B)
    ring(.019,2.354,4.221,ink)


def leaf(x, side, opened, lattice):
    # All joinery follows the hinge, including the handle and inset rails.
    hinge=side*opened
    def plank(dx,y,dz,w,h,t,c,layer='Wood'):
        u=-side*dx
        block(x+u*cos(hinge)-dz*sin(hinge),y,3.98+u*sin(hinge)+dz*cos(hinge),w,h,t,c,layer,angle=hinge)
    stain=0x97604A if lattice else 0x81513B
    for dx in (.044,.746):
        plank(dx,1.202,.01,.088,2.03,.11,stain)
    for y in (.248,.968,2.162):
        plank(.395,y,.012,.62,.101,.098,stain)
    for y,h in [(.608,.62),(1.563,1.079)]:
        if lattice and y>1:
            for j in range(7):
                plank(.132+j*.088,y,0,.026,h,.045,wood)
            for s in (-1,1):
                plank(.395,y+.32*s,0,.621,.032,.062,stain)
        else:
            plank(.395,y,-.02,.626,h,.051,ink)
            plank(.395,y,.002,.567,h-.052,.044,stain)
            plank(.395,y,.029,.511,h-.111,.032,0x895238)
            for k in (-1,1):
                plank(.395+k*.259,y,.049,.016,h-.098,.015,0xB37953)
                plank(.395,y+k*(h/2-.056),.049,.522,.016,.015,0xAD6A46)
            if y>1:
                for j in range(-3,4):
                    plank(.395+j*.065,y,.063,.018,h-.215,.043,0x623825)
    if not opened:
        plank(.737,1.125,.09,.091,.15,.042,0xBC8442,'Trim')
        cx=x-side*.737
        def point(t,p):
            r=.053+.009*cos(p)
            return (cx+r*cos(t),1.099+r*sin(t),4.124+.009*sin(p))
        for j in range(20):
            a=j*pi/10
            for k in range(6):
                b=k*pi/3
                face('Trim',0xC7924C,[point(a,b),point(a+pi/10,b),point(a+pi/10,b+pi/3),point(a,b+pi/3)])
        plank(.737,1.151,.111,.034,.038,.076,0xAE8148,'Trim')
        for dy in (-.073,.073):
            plank(.737,1.125+dy,.081,.067,.037,.053,0xAE8148,'Trim')


def storefront(i,h):
    # Set the ground floor back to form a real, shadowed shop behind the doors.
    block(0,(h+2.69)/2,0,5.974,h-2.69,7.72,wall,'Wall')
    block(0,1.348,-1.466,5.974,2.701,4.788,0x563727,'Wood')
    block(0,.079,2.42,5.914,.15,3.02,0x8E6245,'Stone')
    block(0,2.704,2.47,5.82,.101,3.14,ink,'Wood')
    for side in (-1,1):
        block(side*2.87,1.337,2.39,.232,2.682,2.94,wall,'Wall')
        block(side*2.883,.238,2.44,.225,.476,3.09,0x766651,'Stone')
    for j in range(-6,7):
        block(j*.432,2.592,2.46,.086,.127,3.292,wood,'Wood')
    for k in (-1,0,1):
        x=k*1.8
        if i==1 and k:
            block(x,1.375,3.712,1.801,2.749,.296,wall,'Wall')
            block(x,.259,3.853,1.781,.518,.065,0x847460,'Stone')
            window(x,1.584,1.06)
            continue
        opened=1.32 if k==0 and i!=1 else .39 if i==0 else 0
        if i==2 and k:
            # Open counters beneath small timber grilles.
            block(x,.56,3.83,1.626,.84,.098,0x724432,'Wood')
            for j in range(-4,5):
                block(x+.177*j,.559,3.909,.022,.836,.049,wood)
            block(x,.998,3.846,1.677,.067,.43,0x926142,'Wood')
        else:
            for side in (-1,1):
                leaf(x+side*.795,side,opened,i!=1)
        block(x,.104,4.015,1.77,.199,.41,0xB4A28C,'Stone')
        block(x,.21,3.956,1.678,.072,.181,wood,'Wood')
        block(x,2.35,4.003,1.777,.194,.235,0x7F4733,'Wood')
        block(x,2.589,3.885,1.727,.301,.084,ink)
        for j in range(-7,8):
            block(x+.107*j,2.572,3.979,.032,.269,.066,wood)
        block(x,2.718,4,1.777,.092,.205,wood,'Wood')
    for sign in (-1,1):
        medallion(.601*sign)
        for k in (.894,2.682):
            x=k*sign
            block(x,1.411,3.982,.158,2.649,.236,0x70412F,'Wood')
            for y in (.226,2.198,2.484,2.664):
                block(x,y,4,.208,.074,.276,0x976546,'Wood')
            block(x,.136,4,.23,.269,.324,0x897865,'Stone')
    if i==1:
        for k in (-1,1):
            block(k*.806,1.217,4.119,.02,1.94,.014,0xAE7442)
            for y in (.37,.923,1.983):
                block(k*.74,y,4.091,.176,.064,.033,0x614934)
                for t in (-.061,.053):
                    block(k*.74+t,y,4.112,.015,.016,.009,0xC09054)
        return
    # Recessed shelving, bolts of silk or glazed tea caddies.
    for k in (-1,0,1):
        x=k*1.59
        for s in (-1,1):
            block(x+s*.776,1.237,1.463,.049,2.121,.378,0x8B4930,'Wood')
        for tier in range(4):
            y=.432+tier*.479
            block(x,y,1.45,1.571,.047,.47,0x9A6243,'Wood')
            for j in range(6):
                xx=x+(j-2.5)*.239
                if i==0:
                    tint=rng.choice([0x54807F,0xCC8146,0xA23929,0x344755,0xD9AA73,0x802345])
                    spindle(xx,y,1.459,[(.107,.02),(.107,.413),(.045,.419),(.039,.381)],tint)
                else:
                    tint=rng.choice([0x8D4639,0x8B9B87,0xDAC6AA,0x426678])
                    height=rng.uniform(.72,1.28)
                    spindle(xx,y,1.503,[(r,t*height) for r,t in [(.073,.02),(.106,.118),(.097,.226),(.049,.251),(.06,.289),(.024,.299)]],tint,12)
    block(0,.581,2.225,4.21,.887,.569,wood,'Wood')
    block(0,1.036,2.26,4.328,.074,.686,0xB27C54,'Wood')
    for k in range(-6,7):
        block(k*.323,.607,2.514,.035,.813,.059,0xAB7045,'Wood')
    for x in (-1.72,0,1.72):
        block(x,2.382,2.056,.017,.434,.017,ink)
        spindle(x,2.02,2.056,[(.044,0),(.145,.047),(.177,.159),(.132,.277),(.049,.336)],0xF4AE58,16)


def build(i):
    global wall, paint, rail
    wall = [0xFFE4A0,0xFFF9CB,0xFFE7BA][i]
    paint = [0x266465,0x794333,0x355558][i]
    rail = [0xD2B480,0x764029,0x564634][i]
    h = [6.07,5.73,3.618][i]
    if film:
        storefront(i,h)
    else:
        block(0,h/2,0,5.974,h,7.72,wall,'Wall')
        block(0,.267,0,5.995,.534,7.768,0x897355,'Stone')
        block(0,.574,0,6.001,.075,7.828,0xC4A781)
    gable(h,[.478,.533,.449][i],6)
    for sign in (-1,1):
        x = 2.861*sign
        block(x,h/2,3.884,.217,h,.129,wall,'Wall')
        for k in (.58,h-.245):
            block(x,k,3.896,.264,.132,.173,ivory)
        for z in (-2.025,1.931):
            for level in ([1.81,4.49] if i!=2 else [1.81]):
                xs=sign*3.007
                block(xs,level,z,.117,1.616,1.424,ink)
                block(xs,level,z,.141,1.43,1.256,paint)
                for j in range(-5,6):
                    block(xs+sign*.082,level+j*.118,z,.063,.045,1.223,wood)
                block(xs,level-.814,z,.235,.095,1.59,ivory)
    block(0,h-.174,3.883,5.975,.073,.173,0xE7CE91)
    if i==2 and not film:
        for x in (-1.781,0,1.781):
            doorway(x,1.736)
    elif i!=2:
        if not film:
            doorway(0,1.781)
        if not film:
            for sign in (-1,1):
                window(sign*1.87,1.652,.291 if i==1 else 1.062)
        for k in (-1,0,1):
            window(k*1.858,4.528,[.31,1.79,1.093][k+1] if i==0 else [.89,.29,1.23][k+1])
        if i==0:
            balcony()
        else:
            block(0,3.135,3.906,5.998,.138,.161,ivory)
            block(0,3.006,3.91,5.986,.054,.178,wood)
    if i!=0:
        block(0,3.083,4.297,5.734,.103,1.108,0xE1B096,'Tile',tilt=.326)
        for k in range(-6,7):
            block(.438*k,2.977,4.304,.066,.109,1.155,wood,tilt=.326)
        block(0,2.848,4.781,5.758,.151,.125,wood,'Wood')
    # A shallow reverse facade backs onto the next lane.
    for x in (-1.879,0,1.879):
        block(x,1.386,-3.911,1.526,2.671,.118,ink)
        for j in (-1,1):
            block(x+j*.356,1.32,-3.996,.668,2.45,.078,paint,'Wood')
            if i!=2:
                block(x+j*.33,4.42,-3.898,.6,1.439,.137,paint,'Wood')
        if i!=2:
            block(x,3.671,-3.918,1.467,.097,.231,ivory)
    block(0,2.893,-4.096,5.971,.096,.982,0xE4AC94,'Tile',tilt=-.278)

def finish(name, offset):
    for key, polys in layers.items():
        mesh = bpy.data.meshes.new(name+'_'+key)
        verts, faces, colors = [], [], []
        for points, rgb in polys:
            if film:
                # Bake the falloff from the street into the covered bays.
                h=sum(p[2] for p in points)/len(points)
                z=-sum(p[1] for p in points)/len(points)
                if .9<z<3.79 and h<2.68:
                    light=.165+.16*(z-.9)
                    if key=='Trim' and h>2.01 and abs(z-2.056)<.24:
                        light=1.65
                    rgb=tuple(min(1,c*light) for c in rgb)
                elif h<.55 and z>3.8:
                    rgb=tuple(c*.77 for c in rgb)
            start = len(verts)
            faces.append(tuple(range(start,start+len(points))))
            verts.extend(points)
            colors.extend([(*rgb,1)]*len(points))
        mesh.from_pydata(verts,[],faces)
        mesh.update()
        color = mesh.color_attributes.new(name='Tint', type='BYTE_COLOR', domain='POINT')
        color.data.foreach_set('color', [c for tint in colors for c in tint])
        mesh.color_attributes.active_color = color
        uv = mesh.uv_layers.new()
        for p in mesh.polygons:
            nx,ny,nz=map(abs,p.normal)
            for j in p.loop_indices:
                x,y,z=verts[mesh.loops[j].vertex_index]
                u,v = (x,y) if nz>=max(nx,ny) else (y,z) if nx>ny else (x,z)
                uv.data[j].uv=(u/3.1,v/3.1)
        if key not in materials:
            m=bpy.data.materials.new(key)
            m.use_nodes=True
            nodes = m.node_tree.nodes
            shader = nodes.get('Principled BSDF')
            shader.inputs['Roughness'].default_value=.87
            tint = nodes.new('ShaderNodeVertexColor')
            tint.layer_name='Tint'
            m.node_tree.links.new(tint.outputs['Color'],shader.inputs['Base Color'])
            materials[key]=m
        mesh.materials.append(materials[key])
        obj=bpy.data.objects.new(mesh.name,mesh)
        scene.collection.objects.link(obj)
        obj.location.x=offset
    layers.clear()


for i,name in enumerate(('Silk','Tea','Kiln')):
    build(i)
    finish(name,(i-1)*6)

bpy.ops.object.light_add(type='SUN',location=(2,-6,13))
sun = bpy.context.object
sun.rotation_euler=(.73,-.51,.1)
sun.data.energy=3
sun.data.angle=.083
scene.world=bpy.data.worlds.new("Harbour sky")
scene.world.color=(.58,.68,.75)
bpy.ops.object.camera_add(location=(11,-25,8.7))
cam=bpy.context.object
cam.rotation_euler=(Vector((0,-1,3.275))-cam.location).to_track_quat('-Z','Y').to_euler()
cam.data.lens=46
scene.camera=cam
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        area.spaces.active.shading.color_type='VERTEX'
        area.spaces.active.region_3d.view_perspective='CAMERA'
asset='Shopfronts' if film else 'HoiAn'
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'art'/f'{asset}.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(ROOT/'public/models'/f'{asset}.glb'),export_format='GLB',
    export_vertex_color='ACTIVE',export_animations=False,export_cameras=False,export_lights=False)
