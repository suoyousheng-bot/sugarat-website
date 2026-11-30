"""Cycles studio cutout using Three.js mesh geometry and original wordmark."""
import bpy
import json
from mathutils import Vector, Matrix
from pathlib import Path
import sys

args = sys.argv[sys.argv.index('--') + 1:]
work, output = map(Path, args[:2])
size, samples = map(int, args[2:4])
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.samples = samples
scene.cycles.use_denoising = False
scene.cycles.max_bounces = 8
scene.cycles.transparent_max_bounces = 8
scene.render.film_transparent = True
scene.render.resolution_x = scene.render.resolution_y = size
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'PNG'
scene.render.image_settings.color_mode = 'RGBA'
scene.render.image_settings.color_depth = '8'
scene.render.filepath = str(output)
scene.view_settings.view_transform = 'AgX'
scene.view_settings.look = 'AgX - Medium High Contrast'
scene.world.use_nodes = True
scene.world.node_tree.nodes['Background'].inputs['Color'].default_value = (.73, .77, .82, 1)
scene.world.node_tree.nodes['Background'].inputs['Strength'].default_value = .16

branding = bpy.data.images.load(str(work / 'branding.png'))
materials = {}
def material_for(source):
    key = json.dumps(source, sort_keys=True)
    if key in materials: return materials[key]
    mat = bpy.data.materials.new('Brand ink' if source['texture'] == 'branding' else 'Screen glass' if source['texture'] == 'screen' else 'Satin silver' if source['bump'] else 'Metal detail')
    mat.use_nodes = True
    nodes, links = mat.node_tree.nodes, mat.node_tree.links
    bsdf = nodes.get('Principled BSDF')
    bsdf.inputs['Base Color'].default_value = (*source['color'], 1)
    bsdf.inputs['Metallic'].default_value = source['metalness']
    bsdf.inputs['Roughness'].default_value = source['roughness']
    bsdf.inputs['Coat Weight'].default_value = source['clearcoat']
    bsdf.inputs['Coat Roughness'].default_value = source['clearcoatRoughness']
    if source['texture'] == 'branding':
        tex = nodes.new('ShaderNodeTexImage'); tex.image = branding
        emission = nodes.new('ShaderNodeEmission')
        emission.inputs['Strength'].default_value = 1
        links.new(tex.outputs['Color'], emission.inputs['Color'])
        transparent = nodes.new('ShaderNodeBsdfTransparent')
        mix = nodes.new('ShaderNodeMixShader')
        links.new(tex.outputs['Alpha'], mix.inputs[0])
        links.new(transparent.outputs[0], mix.inputs[1])
        links.new(emission.outputs[0], mix.inputs[2])
        links.new(mix.outputs[0], nodes.get('Material Output').inputs['Surface'])
        mat.surface_render_method = 'DITHERED'
    elif source['texture'] == 'screen':
        bsdf.inputs['Base Color'].default_value = (.004, .007, .011, 1)
    elif source['bump']:
        noise = nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value = 850
        noise.inputs['Detail'].default_value = 2
        bump = nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = .075
        bump.inputs['Distance'].default_value = .000007
        links.new(noise.outputs['Fac'], bump.inputs['Height'])
        links.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    materials[key] = mat
    return mat

# Coordinate conversion: Three Y-up to Blender Z-up, mm to metres.
axis = Matrix(((.001,0,0,0),(0,0,-.001,0),(0,.001,0,0),(0,0,0,1)))
for part in json.loads((work / 'geometry.json').read_text()):
    raw = part['matrix']
    matrix = Matrix([[raw[c*4+r] for c in range(4)] for r in range(4)])
    transform = axis @ matrix
    position = part['position']
    vertices = [transform @ Vector(position[i:i+3]) for i in range(0,len(position),3)]
    indices = part['index'] or list(range(len(vertices)))
    triangles = [indices[i:i+3] for i in range(0,len(indices),3)]
    mesh = bpy.data.meshes.new(part['name'])
    mesh.from_pydata(vertices, [], triangles)
    mesh.update()
    obj = bpy.data.objects.new(part['name'], mesh)
    scene.collection.objects.link(obj)
    mesh.materials.append(material_for(part['material']))
    if part['uv']:
        uv = mesh.uv_layers.new(name='Web UV')
        for loop in mesh.loops:
            idx = loop.vertex_index * 2
            uv.data[loop.index].uv = part['uv'][idx:idx+2]
    if part['normal']:
        nt = (axis @ matrix).to_3x3().inverted().transposed()
        normals = [(nt @ Vector(part['normal'][i:i+3])).normalized() for i in range(0,len(part['normal']),3)]
        for face in mesh.polygons: face.use_smooth = True
        mesh.normals_split_custom_set_from_vertices(normals)

camera_data = bpy.data.cameras.new('Product camera')
camera = bpy.data.objects.new('Product camera', camera_data)
scene.collection.objects.link(camera)
camera.location = (-.030, .115, .015)
camera.rotation_euler = (-camera.location).to_track_quat('-Z','Y').to_euler()
camera_data.type = 'PERSP'
camera_data.ortho_scale = .073
camera_data.lens = 58
scene.camera = camera

def area(name, location, power, width, height, color):
    data = bpy.data.lights.new(name, 'AREA')
    data.energy = power; data.shape = 'RECTANGLE'; data.size = width; data.size_y = height; data.color = color
    obj = bpy.data.objects.new(name, data); scene.collection.objects.link(obj)
    obj.location = location
    obj.rotation_euler = (-obj.location).to_track_quat('-Z','Y').to_euler()
    return obj
# Large softboxes and narrow reflected strips give the same satin metal language.
area('Left softbox', (.045,.115,-.015), .12, .035, .13, (1,.98,.96))
area('Right silver strip', (.075,.04,.015), .27, .025, .12, (.84,.91,1))
area('Upper edge softbox', (.005,-.02,.09), .37, .085, .035, (1,1,1))
area('Lower fill strip', (-.04,.08,-.07), .13, .08, .025, (.91,.95,1))
output.parent.mkdir(parents=True, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=str(work / 'studio.blend'))
bpy.ops.render.render(write_still=True)
