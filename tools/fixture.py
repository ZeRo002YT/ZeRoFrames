import bpy
from pathlib import Path
bpy.ops.wm.read_factory_settings(use_empty=True)
s=bpy.context.scene
s.world=bpy.data.worlds.new('Studio');s.world.color=(.12,.16,.22)
bpy.ops.object.camera_add(location=(0,-7,2))
s.camera=bpy.context.object
bpy.ops.mesh.primitive_plane_add(size=20)
bpy.context.object.name='Floor'
bpy.ops.mesh.primitive_uv_sphere_add(radius=.5,location=(0,0,1.7))
ball=bpy.context.object
ball.name='Ball'
m=bpy.data.materials.new('Rubber');m.use_nodes=True
m.node_tree.nodes.get('Principled BSDF').inputs['Base Color'].default_value=(.9,.12,.03,1)
ball.data.materials.append(m)
bpy.ops.object.shade_smooth()
bpy.ops.object.light_add(type='AREA',location=(-2,-1,5))
bpy.context.object.data.energy=600
bpy.context.object.data.size=3
bpy.ops.wm.save_as_mainfile(filepath=str(Path('library/demo.blend').resolve()))
