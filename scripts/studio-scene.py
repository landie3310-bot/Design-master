"""Isolated procedural studio fixture. Never use an existing blend file."""
import bpy
import sys
import math
import json
from pathlib import Path
from mathutils import Vector

if not bpy.app.background or bpy.data.filepath or '--factory-startup' not in sys.argv:
    raise RuntimeError('Run in an empty background process with factory settings')
target = Path(sys.argv[sys.argv.index('--') + 1]).resolve()
target.mkdir()
scene = bpy.context.scene
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene.render.engine = 'CYCLES'
scene.cycles.samples = 64
scene.cycles.use_denoising = False
scene.cycles.sample_clamp_indirect = 2
scene.render.resolution_x = 720
scene.render.resolution_y = 600
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.frame_end = 96
scene.render.fps = 24
scene.world.color = (.055, .045, .032)

def finish(name, rgb, rough, metallic):
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    node = next(n for n in mat.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    node.inputs['Base Color'].default_value = (*rgb, 1)
    node.inputs['Roughness'].default_value = rough
    node.inputs['Metallic'].default_value = metallic
    return mat

clay = finish('Iron red stoneware', (.44, .078, .036), .37, .08)
bronze = finish('Brushed bronze', (.4, .24, .085), .28, .82)
floor = finish('Warm paper', (.37, .30, .24), .9, 0)
bpy.ops.mesh.primitive_plane_add(size=200)
bpy.context.object.data.materials.append(floor)

def aim(obj):
    obj.rotation_euler = (Vector((0, 0, 1.17)) - obj.location).to_track_quat('-Z', 'Y').to_euler()

for name, point, size, power, color in [
        ('Key', (-3,-3,5), 3.5, 550, (1,.87,.7)), ('Fill', (4,-2,3), 4, 225, (.72,.85,1)),
        ('Edge', (1,3,4), 2, 620, (1,.9,.72))]:
    bpy.ops.object.light_add(type='AREA', location=point)
    light = bpy.context.object
    light.name = name
    light.data.size = size
    light.data.energy = power
    light.data.color = color
    aim(light)
bpy.ops.object.camera_add()
cam = scene.camera = bpy.context.object
cam.data.lens = 60
for frame, angle in [(1,-1.25),(48,-.64),(96,.04)]:
    cam.location = (6.2*math.cos(angle),6.2*math.sin(angle),3.24-.006*frame)
    aim(cam)
    cam.keyframe_insert(data_path='location',frame=frame)
    cam.keyframe_insert(data_path='rotation_euler',frame=frame)
scene.frame_set(1)
profile = [(.02,.015),(.57,.015),(.62,.07),(.63,.14),(.76,.38),(.85,.76),
           (.84,1.05),(.78,1.32),(.62,1.54),(.35,1.78),(.32,1.93),(.34,2.14),
           (.41,2.21),(.41,2.28),(.345,2.28),(.27,2.1),(.26,1.91),(.30,1.74),
           (.57,1.49),(.71,1.3),(.77,1.02),(.78,.76),(.69,.39),(.53,.12),(.02,.12)]
report = []
for lod, count in enumerate((192,64,24)):
    verts, faces = [], []
    for r,z in profile:
        for i in range(count):
            angle = i*math.tau/count
            radius = r*(1+.024*math.cos(8*angle+z)) if .2<z<1.6 else r
            verts.append((radius*math.cos(angle),radius*math.sin(angle),z))
    for j in range(len(profile)):
        next_ring = (j+1)%len(profile)
        for i in range(count):
            k = (i+1)%count
            faces.append((j*count+i,j*count+k,next_ring*count+k,next_ring*count+i))
    mesh = bpy.data.meshes.new('Fluted vessel')
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    obj = bpy.data.objects.new('Vessel_LOD'+str(lod),mesh)
    scene.collection.objects.link(obj)
    mesh.materials.append(clay)
    mesh.materials.append(bronze)
    for poly in mesh.polygons:
        ring = poly.index//count
        poly.use_smooth = ring not in (0,12,13,23,24)
        poly.material_index = int(ring in (2,12,13))
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    path = target / ('vessel-'+str(lod)+'.glb')
    bpy.ops.export_scene.gltf(filepath=str(path),export_format='GLB',use_selection=True,export_animations=False)
    report.append(dict(name=obj.name,triangles=2*len(faces),bytes=path.stat().st_size))
    if lod==0:
        scene.render.filepath = str(target / 'poster.png')
        bpy.ops.render.render(write_still=True)
        bpy.ops.wm.save_as_mainfile(filepath=str(target / 'studio.blend'))
    obj.hide_render = True
(target/'scene.json').write_text(json.dumps(report,indent=2))
