"""Sala 3D com luz de cinema (Blender/Cycles), renderizada como fundo. Uso: python3 sala3d.py saida.png [w h amostras]"""
import math
import sys

import bpy

saida = sys.argv[1]
w, h = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (540, 960)
amostras = int(sys.argv[4]) if len(sys.argv) > 4 else 48
bpy.ops.wm.read_factory_settings(use_empty=True)
cena = bpy.context.scene


def mat(nome, cor, rug=0.6, emis=None, forca=0.0):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = rug
    if emis:
        b.inputs["Emission Color"].default_value = (*emis, 1)
        b.inputs["Emission Strength"].default_value = forca
    return m


def caixa(nome, loc, esc, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.object
    o.name = nome
    o.scale = esc
    o.data.materials.append(m)
    bpy.ops.object.modifier_add(type="BEVEL")
    o.modifiers["Bevel"].width = 0.02
    o.modifiers["Bevel"].segments = 3
    return o


parede = mat("parede", (0.09, 0.11, 0.17), 0.9)
piso = mat("piso", (0.16, 0.09, 0.05), 0.45)
madeira = mat("madeira", (0.35, 0.22, 0.12), 0.4)
papel = mat("papel", (0.85, 0.82, 0.74), 0.8)
ceram = mat("ceramica", (0.8, 0.78, 0.72), 0.25)
metal = mat("metal", (0.05, 0.05, 0.06), 0.3)
ceu = mat("janela", (0.0, 0.0, 0.0), 1.0, emis=(1.0, 0.55, 0.3), forca=3.0)

caixa("piso", (0, 0, -0.05), (6, 6, 0.05), piso)
caixa("parede_fundo", (0, 3, 2.5), (6, 0.05, 2.6), parede)
caixa("parede_esq", (-3, 0, 2.5), (0.05, 6, 2.6), parede)
caixa("rodape", (0, 2.93, 0.08), (6, 0.03, 0.08), metal)
# janela com luz do amanhecer
caixa("janela", (1.6, 2.94, 2.2), (0.8, 0.02, 0.9), ceu)
for x in (0.8, 1.6, 2.4):
    caixa("caixilho", (x, 2.92, 2.2), (0.04, 0.03, 0.95), metal)
caixa("caixilho_h", (1.6, 2.92, 2.2), (0.85, 0.03, 0.04), metal)
# mesa, carta, xicara
caixa("tampo", (0, 0.6, 0.78), (1.1, 0.6, 0.04), madeira)
for (x, y) in ((-1.0, 0.1), (1.0, 0.1), (-1.0, 1.1), (1.0, 1.1)):
    caixa("perna", (x, y, 0.38), (0.04, 0.04, 0.38), madeira)
caixa("carta", (-0.15, 0.45, 0.825), (0.21, 0.29, 0.003), papel, rot=(0, 0, math.radians(-12)))
bpy.ops.mesh.primitive_cylinder_add(radius=0.07, depth=0.1, location=(0.55, 0.7, 0.87))
bpy.context.object.data.materials.append(ceram)
# luminaria pendente
bpy.ops.mesh.primitive_cone_add(radius1=0.32, radius2=0.08, depth=0.28, location=(0, 0.6, 2.05))
bpy.context.object.data.materials.append(metal)
caixa("fio", (0, 0.6, 3.6), (0.008, 0.008, 1.4), metal)
bpy.ops.object.light_add(type="SPOT", location=(0, 0.6, 1.9))
spot = bpy.context.object
spot.data.energy = 900
spot.data.color = (1.0, 0.78, 0.5)
spot.data.spot_size = math.radians(75)
spot.data.spot_blend = 0.5
spot.data.shadow_soft_size = 0.15
bpy.ops.object.light_add(type="AREA", location=(1.6, 2.6, 2.2), rotation=(math.radians(-90), 0, 0))
area = bpy.context.object
area.data.energy = 120
area.data.color = (1.0, 0.6, 0.35)
area.data.size = 1.6
# luz ambiente azulada fraca
mundo = bpy.data.worlds.new("mundo")
cena.world = mundo
mundo.use_nodes = True
mundo.node_tree.nodes["Background"].inputs[0].default_value = (0.02, 0.025, 0.05, 1)
mundo.node_tree.nodes["Background"].inputs[1].default_value = 1.0
# camera
bpy.ops.object.camera_add(location=(-0.4, -3.2, 1.75), rotation=(math.radians(78), 0, math.radians(-6)))
cam = bpy.context.object
cam.data.lens = 28
cam.data.dof.use_dof = True
cam.data.dof.focus_distance = 3.6
cam.data.dof.aperture_fstop = 2.8
cena.camera = cam
cena.render.engine = "CYCLES"
cena.cycles.device = "CPU"
cena.cycles.samples = amostras
cena.cycles.use_denoising = True
cena.render.resolution_x, cena.render.resolution_y = w, h
cena.render.film_transparent = False
cena.view_settings.view_transform = "AgX"
cena.view_settings.look = "AgX - Medium High Contrast"
cena.render.filepath = saida
bpy.ops.render.render(write_still=True)
print("ok", saida)
