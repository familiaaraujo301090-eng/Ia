"""Cenarios 3D por codigo (Blender/Cycles) para o estilo 'historia': salas com textura, moveis, luz de cinema.
Uso: python3 mundo3d.py <plano> <saida.png> [largura altura amostras]
Planos: sala, sala_manha, mesa, relogio, celular, canto, janela_rua, porta, rua, quarto"""
import math
import sys

import bpy

PLANO, SAIDA = sys.argv[1], sys.argv[2]
W, H = (int(sys.argv[3]), int(sys.argv[4])) if len(sys.argv) > 4 else (1080, 1920)
AMOSTRAS = int(sys.argv[5]) if len(sys.argv) > 5 else 64
bpy.ops.wm.read_factory_settings(use_empty=True)
cena = bpy.context.scene
R = math.radians


# ---------------------------------------------------------------- materiais procedurais
def _mat(nome):
    m = bpy.data.materials.new(nome)
    m.use_nodes = True
    nt = m.node_tree
    return m, nt, nt.nodes["Principled BSDF"]


def liso(nome, cor, rug=0.6, metal=0.0, emis=None, forca=0.0):
    m, nt, b = _mat(nome)
    b.inputs["Base Color"].default_value = (*cor, 1)
    b.inputs["Roughness"].default_value = rug
    b.inputs["Metallic"].default_value = metal
    if emis:
        b.inputs["Emission Color"].default_value = (*emis, 1)
        b.inputs["Emission Strength"].default_value = forca
    return m


def rampa(nt, fator, c1, c2):
    cr = nt.nodes.new("ShaderNodeValToRGB")
    cr.color_ramp.elements[0].color = (*c1, 1)
    cr.color_ramp.elements[1].color = (*c2, 1)
    nt.links.new(fator, cr.inputs["Fac"])
    return cr.outputs["Color"]


def madeira(nome, c1, c2, escala=6.0, tabuas=False, rug=0.45):
    m, nt, b = _mat(nome)
    coord = nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]
    onda = nt.nodes.new("ShaderNodeTexWave")
    onda.wave_type = "BANDS"
    onda.bands_direction = "X"
    onda.inputs["Scale"].default_value = escala * 3
    onda.inputs["Distortion"].default_value = 1.5
    onda.inputs["Detail"].default_value = 2
    nt.links.new(coord, onda.inputs["Vector"])
    cor = rampa(nt, onda.outputs["Fac"], c1, c2)
    if tabuas:
        tij = nt.nodes.new("ShaderNodeTexBrick")
        tij.inputs["Scale"].default_value = 2.5
        tij.inputs["Mortar Size"].default_value = 0.006
        tij.inputs["Color1"].default_value = (1, 1, 1, 1)
        tij.inputs["Color2"].default_value = (0.82, 0.82, 0.82, 1)
        tij.inputs["Mortar"].default_value = (0.2, 0.2, 0.2, 1)
        tij.offset = 0.5
        tij.squash = 6.0
        nt.links.new(coord, tij.inputs["Vector"])
        mix = nt.nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1.0
        nt.links.new(cor, mix.inputs[6])
        nt.links.new(tij.outputs["Color"], mix.inputs[7])
        cor = mix.outputs[2]
    nt.links.new(cor, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = rug
    return m


def papel_parede(nome, c1, c2):
    m, nt, b = _mat(nome)
    coord = nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]
    onda = nt.nodes.new("ShaderNodeTexWave")
    onda.wave_type = "BANDS"
    onda.bands_direction = "X"
    onda.inputs["Scale"].default_value = 9
    nt.links.new(coord, onda.inputs["Vector"])
    ruido = nt.nodes.new("ShaderNodeTexNoise")
    ruido.inputs["Scale"].default_value = 40
    nt.links.new(coord, ruido.inputs["Vector"])
    mix = nt.nodes.new("ShaderNodeMix")
    mix.inputs["Factor"].default_value = 0.15
    nt.links.new(onda.outputs["Fac"], mix.inputs[2])
    nt.links.new(ruido.outputs["Fac"], mix.inputs[3])
    cor = rampa(nt, mix.outputs[0], c1, c2)
    nt.links.new(cor, b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.9
    return m


def tecido(nome, cor, escala=120):
    m, nt, b = _mat(nome)
    ruido = nt.nodes.new("ShaderNodeTexNoise")
    ruido.inputs["Scale"].default_value = escala
    c2 = tuple(x * 0.75 for x in cor)
    nt.links.new(rampa(nt, ruido.outputs["Fac"], c2, cor), b.inputs["Base Color"])
    b.inputs["Roughness"].default_value = 0.95
    return m


def predio_mat(nome, base, luz, chance=0.5):
    """Fachada com janelas acesas (tijolos = janelas)."""
    m, nt, b = _mat(nome)
    coord = nt.nodes.new("ShaderNodeTexCoord").outputs["Object"]
    tij = nt.nodes.new("ShaderNodeTexBrick")
    tij.inputs["Scale"].default_value = 3.0
    tij.inputs["Mortar Size"].default_value = 0.12
    tij.inputs["Color1"].default_value = (*luz, 1)
    tij.inputs["Color2"].default_value = (0.02, 0.02, 0.03, 1)
    tij.inputs["Mortar"].default_value = (*base, 1)
    tij.inputs["Bias"].default_value = chance - 0.5
    tij.offset = 0.0
    nt.links.new(coord, tij.inputs["Vector"])
    nt.links.new(tij.outputs["Color"], b.inputs["Base Color"])
    nt.links.new(tij.outputs["Color"], b.inputs["Emission Color"])
    sep = nt.nodes.new("ShaderNodeMath")
    sep.operation = "MULTIPLY"
    sep.inputs[1].default_value = 6.0
    nt.links.new(tij.outputs["Fac"], sep.inputs[0])
    b.inputs["Emission Strength"].default_value = 1.6
    b.inputs["Roughness"].default_value = 0.9
    b.inputs["Base Color"].default_value = (0.02, 0.02, 0.03, 1)
    return m


# ---------------------------------------------------------------- geometria
def caixa(loc, esc, m, rot=(0, 0, 0), chanfro=0.015):
    bpy.ops.mesh.primitive_cube_add(location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = esc
    o.data.materials.append(m)
    if chanfro:
        md = o.modifiers.new("b", "BEVEL")
        md.width = chanfro
        md.segments = 3
    return o


def cilindro(loc, raio, alt, m, rot=(0, 0, 0), v=32):
    bpy.ops.mesh.primitive_cylinder_add(radius=raio, depth=alt, location=loc, rotation=rot, vertices=v)
    o = bpy.context.object
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return o


def esfera(loc, raio, m, esc=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=raio, location=loc)
    o = bpy.context.object
    o.scale = esc
    o.data.materials.append(m)
    bpy.ops.object.shade_smooth()
    return o


def luz(tipo, loc, energia, cor, rot=(0, 0, 0), tam=0.5, cone=60):
    bpy.ops.object.light_add(type=tipo, location=loc, rotation=rot)
    L = bpy.context.object.data
    L.energy = energia
    L.color = cor
    if tipo == "SPOT":
        L.spot_size = R(cone)
        L.spot_blend = 0.6
        L.shadow_soft_size = 0.2
    elif tipo == "AREA":
        L.size = tam
    else:
        L.shadow_soft_size = tam
    return bpy.context.object


def camera(loc, alvo, lente=30, foco=None, f=2.8):
    bpy.ops.object.camera_add(location=loc)
    cam = bpy.context.object
    d = [alvo[i] - loc[i] for i in range(3)]
    cam.rotation_euler = (math.atan2(math.hypot(d[0], d[1]), -d[2]), 0, math.atan2(d[1], d[0]) - math.pi / 2)
    cam.data.lens = lente
    if foco:
        cam.data.dof.use_dof = True
        cam.data.dof.focus_distance = foco
        cam.data.dof.aperture_fstop = f
    cena.camera = cam


M = {}


def materiais():
    M["parede"] = papel_parede("parede", (0.13, 0.17, 0.27), (0.17, 0.21, 0.33))
    M["parede_quente"] = papel_parede("parede_q", (0.32, 0.22, 0.16), (0.38, 0.27, 0.2))
    M["lambri"] = madeira("lambri", (0.07, 0.07, 0.1), (0.1, 0.1, 0.14), 3)
    M["piso"] = madeira("piso", (0.14, 0.07, 0.035), (0.24, 0.13, 0.06), 4, tabuas=True)
    M["mesa"] = madeira("mesa", (0.3, 0.17, 0.08), (0.45, 0.27, 0.13), 7, rug=0.35)
    M["escuro"] = liso("escuro", (0.03, 0.03, 0.035), 0.4)
    M["metal"] = liso("metal", (0.6, 0.55, 0.45), 0.3, 1.0)
    M["papel"] = liso("papel", (0.86, 0.83, 0.75), 0.85)
    M["ceramica"] = liso("ceramica", (0.85, 0.83, 0.78), 0.2)
    M["sofa"] = tecido("sofa", (0.12, 0.2, 0.32))
    M["tapete"] = tecido("tapete", (0.18, 0.07, 0.05), 60)
    M["planta"] = liso("planta", (0.06, 0.18, 0.07), 0.6)
    M["vaso"] = liso("vaso", (0.5, 0.25, 0.15), 0.5)
    M["livros"] = [liso(f"l{i}", c, 0.7) for i, c in enumerate(
        [(0.4, 0.08, 0.06), (0.08, 0.2, 0.35), (0.35, 0.3, 0.1), (0.1, 0.25, 0.12), (0.3, 0.3, 0.3)])]
    M["quadro"] = liso("quadro", (0.25, 0.3, 0.4), 0.4)
    M["abajur"] = liso("abajur", (0.9, 0.8, 0.6), 0.9, emis=(1, 0.75, 0.45), forca=4.0)
    M["vidro"] = liso("vidro", (0.08, 0.1, 0.13), 0.08)


def sala(quente=False):
    p = M["parede_quente"] if quente else M["parede"]
    caixa((0, 0, -0.05), (7, 7, 0.05), M["piso"], chanfro=0)
    caixa((0, 3.5, 2.6), (7, 0.05, 2.7), p, chanfro=0)
    caixa((-3.5, 0, 2.6), (0.05, 7, 2.7), p, chanfro=0)
    caixa((3.5, 0, 2.6), (0.05, 7, 2.7), p, chanfro=0)
    caixa((0, 3.44, 0.5), (7, 0.02, 0.5), M["lambri"], chanfro=0)  # lambri
    caixa((0, 3.42, 1.02), (7, 0.04, 0.03), M["escuro"])  # friso
    caixa((-3.44, 0, 0.5), (0.02, 7, 0.5), M["lambri"], chanfro=0)
    caixa((0, 0, 5.3), (7, 7, 0.05), liso("teto", (0.05, 0.05, 0.07), 0.9), chanfro=0)


def janela(x, z, ceu=(1.0, 0.55, 0.3), forca=1.2, larg=0.9, alt=1.0, parede_y=3.44, cidade=True):
    ceu_m = liso("ceu", (0, 0, 0), 1, emis=ceu, forca=forca)
    caixa((x, parede_y + 1.6, z), (larg * 3, 0.02, alt * 3), ceu_m, chanfro=0)
    if cidade:  # predios do lado de fora
        for i, (dx, h) in enumerate(((-1.6, 2.4), (-0.6, 3.4), (0.5, 2.0), (1.5, 3.0))):
            predio(x + dx, parede_y + 1.2, 0.9, 0.6, h, sem=i)
    # abertura: moldura e caixilhos
    for sx in (-1, 1):
        caixa((x + sx * (larg + 0.04), parede_y - 0.02, z), (0.05, 0.08, alt + 0.06), M["escuro"])
    for sz in (-1, 1):
        caixa((x, parede_y - 0.02, z + sz * (alt + 0.04)), (larg + 0.08, 0.08, 0.05), M["escuro"])
    caixa((x, parede_y - 0.02, z), (0.025, 0.04, alt), M["escuro"])
    caixa((x, parede_y - 0.02, z), (larg, 0.04, 0.025), M["escuro"])
    # recorta a parede: parede em 4 pedacos em volta da janela (simples: esconde atras com buraco)
    for o in list(bpy.data.objects):
        if o.location.y > 3.4 and o.location.y < 3.6 and abs(o.scale.x - 7) < 0.01:
            bool_ = o.modifiers.new("furo", "BOOLEAN")
            corta = caixa((x, parede_y + 0.05, z), (larg, 0.5, alt), M["escuro"], chanfro=0)
            corta.hide_render = True
            bool_.object = corta


def predio(x, y, larg, prof, alt, sem=0, base=(0.025, 0.027, 0.04)):
    """Predio escuro com janelas acesas/apagadas na fachada virada para a camera (-Y)."""
    import random
    rnd = random.Random(sem)
    caixa((x, y, alt / 2), (larg / 2, prof / 2, alt / 2), liso(f"pb{sem}", base, 0.9), chanfro=0)
    acesa = liso("jan_acesa", (0, 0, 0), 1, emis=(1.0, 0.72, 0.4), forca=3.0)
    apagada = liso("jan_apagada", (0.04, 0.05, 0.07), 0.2)
    nx, nz = max(2, int(larg / 0.45)), max(3, int(alt / 0.55))
    for i in range(nx):
        for k in range(1, nz):
            m = acesa if rnd.random() < 0.35 else apagada
            caixa((x - larg / 2 + (i + 0.5) * larg / nx, y - prof / 2 - 0.01, k * alt / nz), (larg / nx * 0.3, 0.01, alt / nz * 0.28),
                  m, chanfro=0)


def sofa(loc, rot=0):
    x, y, z = loc
    g = []
    g.append(caixa((x, y, 0.25), (1.1, 0.45, 0.22), M["sofa"], chanfro=0.06))
    g.append(caixa((x, y + 0.38, 0.65), (1.1, 0.12, 0.42), M["sofa"], chanfro=0.08))
    for sx in (-1, 1):
        g.append(caixa((x + sx * 1.05, y, 0.45), (0.12, 0.45, 0.32), M["sofa"], chanfro=0.06))
    for sx in (-0.5, 0.5):
        g.append(caixa((x + sx, y - 0.02, 0.52), (0.48, 0.4, 0.08), M["sofa"], chanfro=0.06))
    return g


def estante(loc):
    x, y, _ = loc
    caixa((x, y, 1.1), (0.5, 0.18, 1.1), M["mesa"], chanfro=0.01)
    import random
    rnd = random.Random(3)
    for k in range(4):
        z = 0.35 + k * 0.5
        caixa((x, y - 0.01, z - 0.2), (0.47, 0.16, 0.015), M["escuro"], chanfro=0)
        xx = x - 0.42
        while xx < x + 0.4:
            w = rnd.uniform(0.025, 0.05)
            h = rnd.uniform(0.14, 0.2)
            caixa((xx + w, y - 0.02, z - 0.18 + h), (w, 0.12, h), rnd.choice(M["livros"]), chanfro=0.004)
            xx += 2 * w + 0.005


def quadro(loc, esc=(0.35, 0.45), rot_z=0):
    x, y, z = loc
    caixa((x, y, z), (esc[0], 0.02, esc[1]), M["escuro"], rot=(0, 0, rot_z))
    caixa((x, y - 0.015, z), (esc[0] - 0.04, 0.01, esc[1] - 0.04), M["quadro"], rot=(0, 0, rot_z), chanfro=0)


def planta(loc):
    x, y, _ = loc
    cilindro((x, y, 0.2), 0.16, 0.4, M["vaso"])
    import random
    rnd = random.Random(1)
    for k in range(9):
        esfera((x + rnd.uniform(-0.2, 0.2), y + rnd.uniform(-0.2, 0.2), 0.55 + rnd.uniform(0, 0.5)), 0.17, M["planta"],
               (1, 1, rnd.uniform(1.2, 1.8)))


def pendente(loc, energia=600, cone=80):
    x, y, z = loc
    caixa((x, y, (z + 5.3) / 2), (0.006, 0.006, (5.3 - z) / 2), M["escuro"], chanfro=0)
    bpy.ops.mesh.primitive_cone_add(radius1=0.3, radius2=0.07, depth=0.26, location=(x, y, z), vertices=48)
    bpy.context.object.data.materials.append(M["escuro"])
    bpy.ops.object.shade_smooth()
    esfera((x, y, z - 0.1), 0.06, liso("lampada", (1, 1, 1), 0.5, emis=(1, 0.85, 0.6), forca=30))
    luz("SPOT", (x, y, z - 0.12), energia, (1.0, 0.76, 0.48), cone=cone)


def abajur_mesa(loc):
    x, y, z = loc
    cilindro((x, y, z + 0.2), 0.02, 0.4, M["metal"])
    bpy.ops.mesh.primitive_cone_add(radius1=0.18, radius2=0.11, depth=0.22, location=(x, y, z + 0.48), vertices=40)
    bpy.context.object.data.materials.append(M["abajur"])
    luz("POINT", (x, y, z + 0.45), 60, (1, 0.72, 0.42), tam=0.1)


def mesa(loc, comp=1.1, larg=0.6, alt=0.78):
    x, y, _ = loc
    caixa((x, y, alt), (comp, larg, 0.035), M["mesa"])
    for (sx, sy) in ((-1, -1), (1, -1), (-1, 1), (1, 1)):
        caixa((x + sx * (comp - 0.08), y + sy * (larg - 0.08), alt / 2), (0.035, 0.035, alt / 2), M["mesa"])


def xicara(loc):
    x, y, z = loc
    cilindro((x, y, z + 0.05), 0.055, 0.1, M["ceramica"])
    cilindro((x, y, z + 0.098), 0.048, 0.005, liso("cafe", (0.08, 0.04, 0.02), 0.1))
    cilindro((x, y, z + 0.005), 0.09, 0.01, M["ceramica"])
    bpy.ops.mesh.primitive_torus_add(location=(x + 0.065, y, z + 0.055), rotation=(R(90), 0, 0),
                                     major_radius=0.03, minor_radius=0.009)
    bpy.context.object.data.materials.append(M["ceramica"])


def porta(loc, luz_baixo=True):
    x, y, _ = loc
    caixa((x, y, 1.05), (0.5, 0.05, 1.05), madeira("porta", (0.22, 0.12, 0.06), (0.33, 0.19, 0.1), 5))
    for (dx, dz, h) in ((-0.22, 1.5, 0.35), (0.22, 1.5, 0.35), (-0.22, 0.55, 0.42), (0.22, 0.55, 0.42)):
        caixa((x + dx, y - 0.06, dz), (0.17, 0.01, h), madeira("almof", (0.18, 0.1, 0.05), (0.28, 0.16, 0.08), 5))
    esfera((x + 0.4, y - 0.09, 1.0), 0.035, M["metal"])
    for sx in (-1, 1):
        caixa((x + sx * 0.56, y - 0.02, 1.1), (0.06, 0.08, 1.12), M["escuro"])
    caixa((x, y - 0.02, 2.2), (0.62, 0.08, 0.06), M["escuro"])
    if luz_baixo:  # luz do corredor vazando por baixo
        caixa((x, y + 0.2, 0.01), (0.5, 0.15, 0.01), liso("fresta", (0, 0, 0), 1, emis=(1, 0.8, 0.5), forca=25), chanfro=0)
        luz("AREA", (x, y + 0.3, 0.05), 40, (1, 0.8, 0.5), rot=(R(90), 0, 0), tam=0.8)


def relogio(loc, raio=0.32):
    x, y, z = loc
    cilindro((x, y, z), raio, 0.06, M["escuro"], rot=(R(90), 0, 0), v=64)
    cilindro((x, y - 0.035, z), raio - 0.03, 0.01, liso("mostrador", (0.88, 0.84, 0.74), 0.5), rot=(R(90), 0, 0), v=64)
    for k in range(12):
        a = k / 12 * 2 * math.pi
        caixa((x + math.cos(a) * (raio - 0.07), y - 0.045, z + math.sin(a) * (raio - 0.07)), (0.008, 0.005, 0.025),
              M["escuro"], rot=(0, -a + math.pi / 2, 0), chanfro=0)


def carro(loc, rot=0):
    x, y, _ = loc
    preto = liso("carro", (0.015, 0.015, 0.02), 0.15, metal=0.6)
    caixa((x, y, 0.45), (1.1, 0.45, 0.22), preto, chanfro=0.12)
    caixa((x - 0.1, y, 0.82), (0.6, 0.42, 0.18), preto, chanfro=0.12)
    caixa((x - 0.1, y - 0.43, 0.82), (0.55, 0.01, 0.13), liso("vidro_c", (0.05, 0.06, 0.08), 0.05), chanfro=0)
    for (sx, sy) in ((-0.7, -0.45), (0.7, -0.45), (-0.7, 0.45), (0.7, 0.45)):
        cilindro((x + sx, y + sy, 0.24), 0.22, 0.12, M["escuro"], rot=(R(90), 0, 0))
    for sy in (-0.3, 0.3):
        esfera((x + 1.1, y + sy, 0.5), 0.07, liso("farol", (1, 1, 1), 0.2, emis=(1, 0.95, 0.8), forca=20))
    luz("SPOT", (x + 1.2, y, 0.5), 300, (1, 0.95, 0.8), rot=(0, R(95), 0), cone=50)


def rua_exterior(ceu=(1.0, 0.55, 0.3), amanhecer=True):
    asfalto = madeira("asfalto", (0.04, 0.04, 0.045), (0.06, 0.06, 0.065), 40, rug=0.7)
    caixa((0, 6, -0.05), (20, 14, 0.05), asfalto, chanfro=0)
    caixa((0, -1.2, 0.08), (20, 1.0, 0.08), liso("calcada", (0.25, 0.24, 0.23), 0.8), chanfro=0.01)
    for k in range(-6, 7):
        caixa((k * 2.5, 2.0, 0.005), (0.6, 0.06, 0.005), liso("faixa", (0.8, 0.8, 0.75), 0.6), chanfro=0)
    import random
    rnd = random.Random(7)
    for i in range(9):
        h = rnd.uniform(4, 9)
        predio(-12 + i * 3.1, 7.5 + rnd.uniform(0, 2), 2.8, 2.4, h, sem=10 + i)
    mundo_escuro((0.16, 0.12, 0.16) if amanhecer else (0.01, 0.012, 0.03), 0.5 if amanhecer else 1.0)
    if amanhecer:
        luz("SUN", (0, 0, 10), 1.2, (1.0, 0.6, 0.35), rot=(R(80), 0, R(140)))
    # ceu de fundo: placa emissiva com degrade (horizonte claro, alto escuro)
    m, nt, b = _mat("ceu_rua")
    coord = nt.nodes.new("ShaderNodeTexCoord").outputs["Generated"]
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(coord, sep.inputs[0])
    cor = rampa(nt, sep.outputs["Z"], (1.0, 0.55, 0.3) if amanhecer else (0.05, 0.06, 0.15),
                (0.12, 0.16, 0.38) if amanhecer else (0.005, 0.008, 0.03))
    nt.links.new(cor, b.inputs["Emission Color"])
    b.inputs["Base Color"].default_value = (0, 0, 0, 1)
    b.inputs["Emission Strength"].default_value = 1.0
    caixa((0, 14, 6), (30, 0.1, 8), m, chanfro=0)


def mundo_escuro(cor=(0.02, 0.025, 0.05), forca=1.0):
    mundo = bpy.data.worlds.new("mundo")
    cena.world = mundo
    mundo.use_nodes = True
    mundo.node_tree.nodes["Background"].inputs[0].default_value = (*cor, 1)
    mundo.node_tree.nodes["Background"].inputs[1].default_value = forca


def preencher(energia=40, cor=(0.45, 0.55, 1.0), loc=(-2.5, -2.5, 3.5)):
    luz("AREA", loc, energia, cor, rot=(R(50), 0, R(-45)), tam=3)


# ---------------------------------------------------------------- planos
def montar_sala(hora="noite"):
    sala()
    janela(1.7, 2.1, ceu=(0.1, 0.14, 0.35) if hora == "noite" else (1.0, 0.55, 0.3), forca=0.6 if hora == "noite" else 1.4)
    sofa((-1.2, 2.7, 0))
    estante((2.6, 3.2, 0))
    quadro((-1.2, 3.42, 2.0), (0.5, 0.35))
    quadro((-2.2, 3.42, 1.9), (0.22, 0.3))
    planta((-2.9, 2.9, 0))
    caixa((0, 1.0, 0.01), (1.6, 1.1, 0.008), M["tapete"], chanfro=0)
    abajur_mesa((-2.6, 2.6, 0.0))
    caixa((-2.6, 2.6, 0.25), (0.25, 0.25, 0.25), M["mesa"])
    pendente((0.2, 1.0, 2.6), 700, 85)
    relogio((0.9, 3.43, 2.4), 0.22)
    if hora == "noite":
        mundo_escuro()
        preencher(60)
    else:
        mundo_escuro((0.08, 0.05, 0.04), 1.0)
        luz("AREA", (1.7, 3.2, 2.1), 220, (1.0, 0.62, 0.38), rot=(R(-90), 0, 0), tam=1.8)
        preencher(40, (0.6, 0.6, 0.9))


materiais()
if PLANO in ("sala", "sala_manha"):
    montar_sala("noite" if PLANO == "sala" else "manha")
    camera((0.2, -3.1, 1.75), (0.2, 3.4, 1.25), 26, foco=4.0, f=4)
elif PLANO == "mesa":
    sala()
    mesa((0, 0.4, 0))
    xicara((0.55, 0.55, 0.815))
    pendente((0, 0.4, 1.9), 500, 70)
    mundo_escuro()
    preencher(25)
    camera((0, -0.9, 1.95), (0, 0.45, 0.8), 28, foco=1.75, f=2.8)
elif PLANO == "celular":
    sala()
    mesa((0, 0.4, 0))
    xicara((-0.45, 0.65, 0.815))
    caixa((0.05, 0.35, 0.82), (0.07, 0.14, 0.008), M["escuro"], rot=(0, 0, R(8)))
    luz("POINT", (0.05, 0.35, 0.95), 4, (0.5, 0.6, 1.0), tam=0.05)
    pendente((0, 0.5, 1.9), 350, 70)
    mundo_escuro((0.04, 0.035, 0.03))
    preencher(20)
    camera((0.05, -0.6, 1.6), (0.05, 0.4, 0.8), 32, foco=1.3, f=2.4)
elif PLANO == "relogio":
    sala()
    relogio((0, 3.43, 2.0), 0.32)
    quadro((-0.9, 3.42, 1.8), (0.25, 0.32))
    luz("POINT", (0.35, 2.85, 2.45), 25, (1.0, 0.75, 0.5), tam=0.1)
    mundo_escuro()
    preencher(25)
    camera((0, 1.95, 2.0), (0, 3.43, 2.0), 40, foco=1.48, f=2.8)
elif PLANO == "canto":
    sala()
    caixa((0, 3.0, 1.6), (0.9, 0.3, 1.6), M["escuro"])
    luz("POINT", (0, 3.35, 2.6), 120, (0.5, 0.55, 1.0), tam=0.5)
    luz("POINT", (1.6, 1.5, 2.8), 30, (1.0, 0.7, 0.45), tam=0.3)
    mundo_escuro((0.015, 0.018, 0.035))
    preencher(15)
    camera((0, -2.0, 1.6), (0, 3.0, 1.5), 32, foco=4.0, f=2.8)
elif PLANO in ("janela_rua", "janela_vazia"):
    rua_exterior()
    if PLANO == "janela_rua":
        carro((0.5, 1.0, 0))
    # moldura interna da janela (estamos dentro de casa)
    for sx in (-1, 1):
        caixa((sx * 1.1, -2.6, 1.6), (0.1, 0.1, 1.6), M["escuro"])
    caixa((0, -2.6, 3.1), (1.2, 0.1, 0.1), M["escuro"])
    caixa((0, -2.6, 0.5), (1.2, 0.2, 0.08), M["escuro"])
    caixa((0, -2.6, 1.8), (1.2, 0.04, 0.03), M["escuro"])
    caixa((0, -2.6, 1.8), (0.03, 0.04, 1.3), M["escuro"])
    camera((0, -4.2, 1.7), (0.3, 3.0, 0.9), 26, foco=5.5, f=4)
elif PLANO == "porta":
    sala()
    porta((0, 3.42, 0))
    quadro((1.1, 3.42, 1.6), (0.25, 0.32))
    luz("POINT", (0.7, 2.3, 2.3), 45, (1.0, 0.75, 0.5), tam=0.2)
    mundo_escuro()
    preencher(20)
    camera((0, 0.6, 1.25), (0, 3.4, 1.2), 30, foco=2.8, f=2.8)
elif PLANO == "rua":
    rua_exterior()
    abrigo = liso("abrigo", (0.12, 0.25, 0.5), 0.4)
    caixa((1.2, -1.4, 1.2), (0.04, 0.04, 1.2), M["metal"])
    caixa((1.2, -1.4, 2.42), (1.0, 0.45, 0.04), abrigo)
    caixa((1.2, -1.75, 1.2), (1.0, 0.02, 0.9), M["vidro"], chanfro=0)
    caixa((1.2, -1.5, 0.5), (0.8, 0.18, 0.04), M["mesa"])
    luz("POINT", (1.2, -1.4, 2.3), 80, (1.0, 0.8, 0.5), tam=0.2)
    camera((-1.5, -5.5, 1.6), (0.8, 2.0, 1.2), 26, foco=5.0, f=5.6)
elif PLANO == "quarto":
    sala(quente=True)
    caixa((0.6, 2.6, 0.3), (1.0, 0.9, 0.3), tecido("cama", (0.55, 0.5, 0.42)), chanfro=0.06)
    caixa((0.6, 3.35, 0.8), (1.05, 0.08, 0.5), M["mesa"])
    caixa((0.25, 2.2, 0.68), (0.3, 0.18, 0.08), tecido("trav", (0.8, 0.78, 0.7)), chanfro=0.05)
    caixa((-0.9, 3.0, 0.3), (0.3, 0.3, 0.3), M["mesa"])
    abajur_mesa((-0.9, 3.0, 0.6))
    quadro((0.6, 3.42, 2.0), (0.4, 0.3))
    janela(-2.2, 2.0, ceu=(0.1, 0.12, 0.3), forca=0.5, cidade=False)
    mundo_escuro((0.04, 0.03, 0.025))
    preencher(25, (0.6, 0.55, 0.8))
    camera((0.1, -2.6, 1.45), (0.1, 3.4, 1.2), 28, foco=4.5, f=4)

cena.render.engine = "CYCLES"
cena.cycles.device = "CPU"
cena.cycles.samples = AMOSTRAS
cena.cycles.use_denoising = True
cena.cycles.max_bounces = 6
cena.render.resolution_x, cena.render.resolution_y = W, H
cena.view_settings.view_transform = "AgX"
cena.view_settings.look = "AgX - Medium High Contrast"
cena.view_settings.exposure = 0.4
cena.render.filepath = SAIDA
bpy.ops.render.render(write_still=True)
print("ok", SAIDA)
