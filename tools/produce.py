"""Animate in Blender source time. Output time, events and audio remain at 30 fps."""
import shutil
import bpy,sys,json,math,tempfile,subprocess
from pathlib import Path
from mathutils import Vector
plan,mode,ff=sys.argv[sys.argv.index('--')+1:]
data=json.loads(Path(plan).read_text(encoding='utf-8-sig'))
final=mode=='final'

def speed(keys,t):
    for (a,v),(b,w) in zip(keys,keys[1:]):
        if a<=t<b:return v+(w-v)*(t-a)/(b-a)
    return keys[-1][1]

def obj(name):
    o=bpy.context.scene.objects.get(name)
    if not o:raise ValueError('Missing object: '+name)
    return o

def setup(scene,a):
    r=scene.render
    r.engine='CYCLES' if final else 'BLENDER_EEVEE'
    if final:
        scene.cycles.device='CPU'
        try:
            prefs=bpy.context.preferences.addons['cycles'].preferences
            prefs.compute_device_type='OPTIX'
            prefs.refresh_devices()
            for d in prefs.devices:d.use=d.type=='OPTIX'
            if any(d.use for d in prefs.devices):scene.cycles.device='GPU'
        except (TypeError, RuntimeError, KeyError):
            print('OptiX unavailable, using CPU')
        scene.cycles.samples=a.get('samples',24)
        scene.cycles.use_adaptive_sampling=True
        scene.cycles.adaptive_threshold=a.get('adaptive_threshold',0.10)
        scene.cycles.use_denoising=True
        scene.cycles.denoiser='OPENIMAGEDENOISE'
        r.use_persistent_data=a.get('persistent_data',True)
    elif hasattr(scene.eevee,'taa_render_samples'):scene.eevee.taa_render_samples=8
    r.resolution_x,r.resolution_y=(1080,1920) if final else (540,960)
    r.resolution_percentage=100
    r.image_settings.file_format='PNG'
    r.fps=30
    r.fps_base=1
    r.use_motion_blur=a.get('blur',0)>0
    if r.use_motion_blur:r.motion_blur_shutter=a['blur']
    scene.camera=obj(a['camera'])
    if scene.camera.type!='CAMERA':raise ValueError(a['camera'])
    for item in a.get('physics',[]):
        o=obj(item['object'])
        bpy.context.view_layer.objects.active=o
        if not o.rigid_body:bpy.ops.rigidbody.object_add()
        rb=o.rigid_body
        rb.type=item.get('type','ACTIVE')
        rb.mass=item.get('mass',1)
        rb.friction=item.get('friction',.5)
        rb.restitution=item.get('bounce',.1)
        rb.collision_shape=item.get('shape','CONVEX_HULL')
    for p in a.get('materials',[]):
        m=bpy.data.materials[p['name']]
        m.use_nodes=True
        nodes=m.node_tree.nodes
        shader=next(n for n in nodes if n.type=='BSDF_PRINCIPLED')
        link=m.node_tree.links.new
        for k in ('Base Color','Roughness','Normal','Height'):
            if k not in p:continue
            tex=nodes.new('ShaderNodeTexImage')
            tex.image=bpy.data.images.load(str(Path(p[k]).resolve()))
            if k!='Base Color':tex.image.colorspace_settings.name='Non-Color'
            out=tex.outputs[0]
            if k in ('Normal','Height'):
                n=nodes.new('ShaderNodeNormalMap' if k=='Normal' else 'ShaderNodeBump')
                link(out,n.inputs['Color' if k=='Normal' else 'Height'])
                if k=='Height' and shader.inputs['Normal'].is_linked:link(shader.inputs['Normal'].links[0].from_socket,n.inputs['Normal'])
                out=n.outputs[0]
            link(out,shader.inputs['Normal' if k=='Height' else k])
        if 'sss' in p:shader.inputs['Subsurface Weight'].default_value=p['sss']

def camera_path(scene,a,times):
    move=a.get('move')
    if not move:return
    c=scene.camera
    if c.parent or c.constraints:raise ValueError('Use an unparented free camera for generated moves')
    c.animation_data_clear()
    c.data=c.data.copy()
    c.data.animation_data_clear()
    c.rotation_mode='QUATERNION'
    previous=None
    for i,f in enumerate(times):
        t=i/max(1,len(times)-1)
        u=t*t*(3-2*t)
        if move['kind']=='whip':u=(math.tanh((t-.5)*10)+1)/2
        start,end=Vector(move['from']),Vector(move['to'])
        c.location=start.lerp(end,u)
        target=Vector(move['target']).lerp(Vector(move.get('endTarget',move['target'])),u)
        if move['kind']=='orbit':
            angle=math.radians(move.get('degrees',90))*u
            d=start-target
            c.location=target+Vector((d.x*math.cos(angle)-d.y*math.sin(angle),d.x*math.sin(angle)+d.y*math.cos(angle),d.z))
        if 'via' in move:c.location=start.lerp(Vector(move['via']),u).lerp(Vector(move['via']).lerp(end,u),u)
        if (target-c.location).length<.001:raise ValueError('Camera crossed aim point')
        q=(target-c.location).to_track_quat('-Z','Y')
        if previous and previous.dot(q)<0:q.negate()
        previous=q.copy()
        c.rotation_quaternion=q
        for k in ('location','rotation_quaternion'):c.keyframe_insert(k,frame=f)
        c.data.lens=move.get('lens',50)
        c.data.dof.use_dof=move.get('dof',False)
        c.data.dof.focus_distance=(target-c.location).length
        c.data.dof.keyframe_insert('focus_distance',frame=f)

def review(scene,a,i):
    from bpy_extras.object_utils import world_to_camera_view
    from itertools import combinations
    boxes={}
    for name in a.get('subjects',[]):
        ob=obj(name).evaluated_get(bpy.context.evaluated_depsgraph_get())
        points=[world_to_camera_view(scene,scene.camera,ob.matrix_world@Vector(c)) for c in ob.bound_box]
        xs=[p.x for p in points];ys=[p.y for p in points]
        rect=(min(xs),min(ys),max(xs),max(ys))
        boxes[name]=rect
        if ob.hide_render or max(p.z for p in points)<=0 or min(xs)>1 or min(ys)>1 or max(xs)<0 or max(ys)<0:
            findings.append([a['start']+i,name,'subject outside camera'])
        elif data.get('subtitles')!='off' and min(xs)<.78 and max(xs)>.10 and any(
            beat['startFrame']<=a['start']+i<beat['endFrame'] and
            (min(ys)<.73 and max(ys)>.58 if beat.get('zone')=='upper' else min(ys)<.52 and max(ys)>.35)
            for beat in data.get('beats',[])):
            findings.append([a['start']+i,name,'review caption overlap'])
    for (n,r),(m,q) in combinations(boxes.items(),2):
        if min(r[2],q[2])>max(r[0],q[0]) and min(r[3],q[3])>max(r[1],q[1]):
            findings.append([a['start']+i,n+' / '+m,'projected bounds overlap'])
findings=[]
for index,a in enumerate(data['shots']):
    bpy.ops.wm.open_mainfile(filepath=str(Path(a['blend']).resolve()),use_scripts=False)
    scene=bpy.context.scene
    scene.render.use_compositing=False  # Prevent File Output nodes writing outside this job
    scene.render.use_sequencer=False
    setup(scene,a)
    times=[a.get('first',1)]
    for i in range(1,a['length']):times.append(times[-1]+speed(a.get('speed',[[0,1]]),(i-.5)/30))
    camera_path(scene,a,times)

    for e in a.get('events',[]):
        if 'object' in e:
            o=obj(e['object'])
            f=times[min(len(times)-1,round(e['at']*30))]
            for k in ('location','rotation_euler','scale'):
                if k in e:
                    setattr(o,k,e[k])
                    o.keyframe_insert(k,frame=f)
    with tempfile.TemporaryDirectory(dir=Path(plan).parent) as tmp:
        prev=0
        for i,f in enumerate(times):
            if abs(f)>1048574: raise ValueError('Source frame out of range')
            if scene.rigidbody_world:
                for fr in range(prev+1,int(f)):scene.frame_set(fr)
            prev=int(f)
            scene.frame_set(int(f),subframe=f-int(f))
            if i%6==0 or i==len(times)-1:review(scene,a,i)
            scene.render.filepath=str(Path(tmp)/('%06d.png'%i))
            bpy.ops.render.render(write_still=True)
            print('Rendered %d/%d' % (a['start']+i+1,data['frames']),flush=True)
        poster=Path(plan).parent / ('shot-%d.png' % a['start'])
        shutil.copyfile(scene.render.filepath,poster)
        print("Saved: '%s'" % poster,flush=True)
        subprocess.run([ff,'-v','error','-n','-framerate','30','-i',str(Path(tmp)/'%06d.png'),'-c:v','libx264','-pix_fmt','yuv420p','-crf','15' if final else '19',str(Path(plan).parent/'media'/f'{index}.mp4')],check=True)
Path(plan).with_name('staging.json').write_text(json.dumps(findings,indent=2))
