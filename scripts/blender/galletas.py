"""Par ficticio de galletas para landing y pruebas del escáner de Rinde.

Entrada: blender -b -P scripts/blender/galletas.py -- <salida> <ancho> [variantes]
Proceso: modela dos cajas (200 g y 500 g), cartel de percha con precio y 3x2, luces y cámaras.
Salida: galletas.blend editable y PNG por variante (landing, control, oblicua, reflejo, luz).
Marca, textos y precios 100 % ficticios.
"""
import math
import sys

import bpy

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
SALIDA = args[0] if args else '//render'
ANCHO = int(args[1]) if len(args) > 1 else 1024
VARIANTES = args[2].split(',') if len(args) > 2 else ['landing', 'control', 'oblicua', 'reflejo', 'luz']

bpy.ops.wm.read_factory_settings(use_empty=True)
esc = bpy.context.scene
esc.render.engine = 'BLENDER_EEVEE'
esc.render.resolution_x = ANCHO
esc.render.resolution_y = int(ANCHO * 0.75)
esc.view_settings.view_transform = 'AgX'
esc.view_settings.look = 'AgX - Medium High Contrast'
mundo = bpy.data.worlds.new('Estudio')
mundo.use_nodes = True
mundo.node_tree.nodes['Background'].inputs[0].default_value = (0.93, 0.92, 0.89, 1)
mundo.node_tree.nodes['Background'].inputs[1].default_value = 0.12
esc.world = mundo


def material(nombre, color, rugosidad=0.6, emision=0.0):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    p = m.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (*color, 1)
    p.inputs['Roughness'].default_value = rugosidad
    if emision:
        p.inputs['Emission Color'].default_value = (*color, 1)
        p.inputs['Emission Strength'].default_value = emision
    return m


def caja(nombre, ancho, alto, fondo, x, color):
    bpy.ops.mesh.primitive_cube_add(location=(x, 0, alto / 2))
    o = bpy.context.object
    o.name = nombre
    o.scale = (ancho / 2, fondo / 2, alto / 2)
    bpy.ops.object.transform_apply(scale=True)
    bisel = o.modifiers.new('Bisel', 'BEVEL')
    bisel.width, bisel.segments = 0.004, 3
    o.data.materials.append(material(f'Carton {nombre}', color, 0.75))
    return o


def texto(cuerpo, x, y, z, tam, color, negrita=True, nombre=None):
    bpy.ops.object.text_add(location=(x, y, z), rotation=(math.pi / 2, 0, 0))
    t = bpy.context.object
    t.data.body = cuerpo
    t.data.size = tam
    t.data.align_x = 'CENTER'
    t.data.extrude = 0.0004
    t.name = nombre or f'Texto {cuerpo[:12]}'
    t.data.materials.append(material(f'Tinta {t.name}', color, 0.4))
    return t


CREMA, TINTA, VERDE, AMBAR = (0.96, 0.93, 0.84), (0.08, 0.09, 0.1), (0.05, 0.45, 0.3), (0.95, 0.62, 0.1)
# Producto A: 200 g. Producto B: 500 g. Escala real aproximada en metros.
productos = [('A', 0.11, 0.16, 0.045, -0.11, (0.78, 0.36, 0.16), '200 g'),
             ('B', 0.16, 0.24, 0.06, 0.1, (0.2, 0.36, 0.62), '500 g')]
for letra, an, al, fo, x, color, peso in productos:
    caja(f'Caja {letra}', an, al, fo, x, color)
    frente = -fo / 2 - 0.0008
    bpy.ops.mesh.primitive_plane_add(size=1, location=(x, frente, al * 0.42), rotation=(math.pi / 2, 0, 0))
    etiqueta = bpy.context.object
    etiqueta.name = f'Etiqueta {letra}'
    etiqueta.scale = (an * 0.86, al * 0.24, 1)
    etiqueta.data.materials.append(material(f'Papel {letra}', CREMA, 0.5))
    texto('Lumbre', x, frente - 0.0005, al * 0.8, an * 0.2, CREMA, nombre=f'Marca {letra}')
    texto('Avena y miel', x, frente - 0.0005, al * 0.66, an * 0.11, CREMA, nombre=f'Variedad {letra}')
    texto(peso, x, frente - 0.001, al * 0.36, an * 0.3, TINTA, nombre=f'Peso {letra}')

# Percha y cartel separado con precio y promo (datos de prueba del manifiesto).
bpy.ops.mesh.primitive_cube_add(location=(0, 0.02, -0.01))
repisa = bpy.context.object
repisa.name = 'Repisa'
repisa.scale = (0.45, 0.14, 0.01)
repisa.data.materials.append(material('Madera', (0.55, 0.4, 0.26), 0.55))
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, -0.1205, -0.045), rotation=(math.pi / 2, 0, 0))
cartel = bpy.context.object
cartel.name = 'Cartel percha'
cartel.scale = (0.44, 0.06, 1)
cartel.data.materials.append(material('Cartel', (0.99, 0.99, 0.97), 0.35))
texto('A  $1,20', -0.14, -0.121, -0.05, 0.028, TINTA, nombre='Precio A')
texto('3x2', -0.06, -0.121, -0.05, 0.024, (0.75, 0.12, 0.1), nombre='Promo A')
texto('B  $2,70', 0.1, -0.121, -0.05, 0.028, TINTA, nombre='Precio B')

# Luces: principal amplia, borde y relleno (estudio editorial).
def luz(nombre, tipo, pos, energia, tam=0.5):
    d = bpy.data.lights.new(nombre, tipo)
    d.energy = energia
    if tipo == 'AREA':
        d.size = tam
    o = bpy.data.objects.new(nombre, d)
    o.location = pos
    esc.collection.objects.link(o)
    c = o.constraints.new('TRACK_TO')
    c.target = repisa
    return o


principal = luz('Principal', 'AREA', (-0.5, -0.7, 0.6), 14, 0.8)
borde = luz('Borde', 'AREA', (0.4, 0.5, 0.5), 8, 0.4)
relleno = luz('Relleno', 'AREA', (0.6, -0.6, 0.2), 4, 0.6)

camara_d = bpy.data.cameras.new('Camara')
camara_d.lens = 50
camara = bpy.data.objects.new('Camara', camara_d)
esc.collection.objects.link(camara)
esc.camera = camara
mira = camara.constraints.new('TRACK_TO')
objetivo = bpy.data.objects.new('Objetivo', None)
objetivo.location = (0, 0, 0.07)
esc.collection.objects.link(objetivo)
mira.target = objetivo

# Lámina brillante para el caso "reflejo parcial" (solo visible en esa variante).
bpy.ops.mesh.primitive_plane_add(size=1, location=(-0.11, -0.13, -0.04), rotation=(math.pi / 2, 0, 0))
lamina = bpy.context.object
lamina.name = 'Lamina reflejo'
lamina.scale = (0.13, 0.05, 1)
lamina.data.materials.append(material('Brillo', (1, 1, 1), 0.05, emision=1.2))

VAR = {  # una sola variable cambia respecto al control
    'landing': dict(cam=(0.0, -0.95, 0.32)),
    'control': dict(cam=(0.0, -0.75, 0.12)),
    'oblicua': dict(cam=(-0.5, -0.58, 0.16)),
    'reflejo': dict(cam=(0.0, -0.75, 0.12), lamina=True),
    'luz': dict(cam=(0.0, -0.75, 0.12), luz_irregular=True),
}
for nombre in VARIANTES:
    v = VAR[nombre]
    camara.location = v['cam']
    lamina.hide_render = not v.get('lamina', False)
    irregular = v.get('luz_irregular', False)
    principal.data.energy = 40 if irregular else 14
    principal.location = (-0.9, -0.2, 0.25) if irregular else (-0.5, -0.7, 0.6)
    relleno.hide_render = borde.hide_render = irregular
    mundo.node_tree.nodes['Background'].inputs[1].default_value = 0.03 if irregular else 0.12
    esc.render.filepath = f'{SALIDA}/{nombre}.png'
    bpy.ops.render.render(write_still=True)

lamina.hide_render = True
camara.location = VAR['landing']['cam']
bpy.ops.wm.save_as_mainfile(filepath=bpy.path.abspath(f'{SALIDA}/galletas.blend'))
