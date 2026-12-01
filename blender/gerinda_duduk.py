"""
Generator model 3D Mesin Gerinda Duduk (pedestal / bench grinder).

Jalankan:
    blender -b -P blender/gerinda_duduk.py
    python blender/gerinda_duduk.py       # bila modul bpy terpasang

Output: site/assets/models/gerinda_duduk.glb dan blender/gerinda_duduk.blend
Klip animasi: Spindle_Rotation, Tool_Sharpening (frame 0 = posisi diam).

Konvensi: Z ke atas, operator di sisi -Y, poros roda sejajar sumbu X.
Roda kiri = kasar (coarse), roda kanan = halus (fine).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from common import TAU, Animator, Mats, Part, export, material, parent, reset_scene  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402

reset_scene(frame_end=150)
m = Mats(paint="#5C6F86", paint_dark="#3F4E61")
COARSE = material("Roda_Kasar", "#7D7468", 0.0, 0.95)
FINE = material("Roda_Halus", "#D7D2C4", 0.0, 0.9)
SHIELD = material("Pelindung_Mata", "#BFD9F2", 0.0, 0.1)
try:  # pelindung mata transparan
    bsdf = SHIELD.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Alpha"].default_value = 0.35
    SHIELD.surface_render_method = "BLENDED"
except Exception:  # noqa: BLE001
    pass

AXZ = 1.05                 # tinggi sumbu roda
WR = 0.10                  # radius roda (Ø200)
WW = 0.025
WX = 0.24                  # jarak roda dari tengah
REST_Z = AXZ - 0.012       # tinggi permukaan tool rest
REST_GAP = 0.003

# ---------------------------------------------------------------------------
# Pedestal & motor
# ---------------------------------------------------------------------------
p = Part("Pedestal", m)
p.box(-0.22, 0.22, -0.22, 0.22, 0.0, 0.03, m.PAINT_DARK)
p.cyl((0, 0, 0.03), (0, 0, 0.85), 0.065, m.PAINT, seg=40)
p.box(-0.14, 0.14, -0.12, 0.12, 0.85, 0.90, m.PAINT_DARK)
p.build()

p = Part("Motor", m)
p.cyl((-0.15, 0, AXZ), (0.15, 0, AXZ), 0.10, m.PAINT, seg=48)
p.box(-0.10, 0.10, -0.09, 0.09, 0.90, AXZ - 0.06, m.PAINT)
for x in (-0.15, 0.15):
    p.cyl((x, 0, AXZ), (x + (0.012 if x > 0 else -0.012), 0, AXZ), 0.085, m.PAINT_DARK, seg=48)
p.build()

p = Part("Switch", m)
p.box(-0.04, 0.04, -0.11, -0.09, 0.93, 0.98, m.PANEL)
p.cyl((-0.015, -0.11, 0.955), (-0.015, -0.12, 0.955), 0.009, material("Hijau", "#2E9E4F", 0, 0.4), seg=20)
p.cyl((0.015, -0.11, 0.955), (0.015, -0.12, 0.955), 0.009, m.RED, seg=20)
p.build()

# ---------------------------------------------------------------------------
# Poros, roda, pelindung, tool rest, eye shield
# ---------------------------------------------------------------------------
p = Part("Spindle", m)
p.cyl((-WX - WW / 2 - 0.02, 0, AXZ), (WX + WW / 2 + 0.02, 0, AXZ), 0.012, m.STEEL, seg=24)
for s in (-1, 1):
    for dx in (-WW / 2 - 0.006, WW / 2):
        x0 = s * WX + dx
        p.cyl((x0, 0, AXZ), (x0 + 0.006, 0, AXZ), 0.04, m.STEEL_DARK, seg=32)
spindle = p.build(origin=(0, 0, AXZ))

for name, s, mat in (("Coarse_Wheel", -1, COARSE), ("Fine_Wheel", 1, FINE)):
    p = Part(name, m)
    p.tube((s * WX - WW / 2, 0, AXZ), (s * WX + WW / 2, 0, AXZ), 0.016, WR, mat, mat, mat, seg=64)
    face = s * WX + s * (WW / 2 + 0.0008)
    p.box(min(face, face - s * 0.0008), max(face, face - s * 0.0008), -0.006, 0.006, AXZ + 0.05, AXZ + 0.09, m.RED)
    w = p.build(origin=(s * WX, 0, AXZ))
    parent(w, spindle)
    if s < 0:
        coarse = w
    else:
        fine = w

p = Part("Wheel_Guards", m)
for s in (-1, 1):
    cx = s * WX
    inner = cx - s * (WW / 2 + 0.015)
    outer = cx + s * (WW / 2 + 0.015)
    # sisi dalam (penutup menyeluruh) dan tudung melingkar (terbuka di depan-bawah)
    p.cyl((inner, 0, AXZ), (inner - s * 0.006, 0, AXZ), WR + 0.02, m.PAINT_DARK, seg=48)
    p.cyl((outer, 0, AXZ), (outer + s * 0.006, 0, AXZ), WR + 0.02, SHIELD, seg=48)   # tutup luar (dibuat transparan)
    N = 30
    for k in range(N):
        a0 = math.radians(-60) + k * math.radians(270) / N        # dari depan-atas memutar ke belakang
        a1 = a0 + math.radians(270) / N
        c0 = Vector((0, -math.cos(a0), math.sin(a0))) * (WR + 0.02)
        c1 = Vector((0, -math.cos(a1), math.sin(a1))) * (WR + 0.02)
        mid, d = (c0 + c1) / 2, c1 - c0
        ang = math.atan2(d.z, d.y)
        M = (Matrix.Translation(Vector((cx, 0, AXZ)) + mid) @ Matrix.Rotation(ang, 4, "X")
             @ Matrix.Diagonal(Vector((abs(outer - inner) + 0.012, d.length + 0.002, 0.006, 1))))
        p.box_m(M, m.PAINT_DARK)
guards = p.build(origin=(0, 0, AXZ))

p = Part("Tool_Rests", m)
for s in (-1, 1):
    cx = s * WX
    y_front = -WR - REST_GAP
    p.box(cx - 0.04, cx + 0.04, y_front - 0.07, y_front, REST_Z - 0.012, REST_Z, m.STEEL_DARK)
    p.box(cx - 0.008, cx + 0.008, y_front - 0.07, y_front - 0.05, AXZ - 0.09, REST_Z - 0.012, m.STEEL_DARK)
    p.box(cx - 0.008, cx + 0.008, -0.06, y_front - 0.05, AXZ - 0.10, AXZ - 0.085, m.STEEL_DARK)
rests = p.build(origin=(0, -0.14, REST_Z))

p = Part("Spark_Guards", m)
for s in (-1, 1):
    cx = s * WX
    p.box(cx - 0.03, cx + 0.03, -0.06, -0.05, AXZ + 0.09, AXZ + 0.115, m.STEEL)    # tongue guard atas
sparks = p.build(origin=(0, -0.055, AXZ + 0.10))

p = Part("Eye_Shields", m)
for s in (-1, 1):
    cx = s * WX
    p.box(cx - 0.06, cx + 0.06, -0.16, -0.155, AXZ + 0.05, AXZ + 0.14, SHIELD)
    p.cyl((cx, -0.155, AXZ + 0.13), (cx, -0.05, AXZ + 0.13), 0.004, m.STEEL, seg=12)
shields = p.build(origin=(0, -0.15, AXZ + 0.10))

# ---------------------------------------------------------------------------
# Pahat HSS yang diasah (di atas tool rest roda halus)
# ---------------------------------------------------------------------------
TX, TY = WX, -WR - REST_GAP - 0.05       # posisi tengah pahat saat mengasah
p = Part("Tool_Bit", m)
p.box(-0.005, 0.005, -0.08, -0.004, 0.0, 0.010, m.HSS)
p.box(-0.005, 0.005, -0.004, -0.0038, 0.0, 0.010, m.MACHINED)            # muka hasil asah
tool = p.build(origin=(0, 0, 0))
tool.location = Vector((TX, -0.135, REST_Z))       # posisi diam: di atas tool rest, belum menyentuh roda
tool.rotation_euler = (0, 0, 0)

p = Part("Tip_Layer", m)
p.box(-0.005, 0.005, -0.004, 0.0, 0.0, 0.010, m.HSS)
tip = p.build(origin=(0, -0.004, 0.005))
tip.parent = tool
tip.location = Vector((0, -0.004, 0.005))

# ---------------------------------------------------------------------------
# Animasi
# ---------------------------------------------------------------------------
an = Animator([spindle, tool, tip])

# 1) Roda berputar: permukaan depan bergerak ke bawah (ke arah tool rest)
an.keys(spindle, "rotation_euler", 0, [(0, 0.0), (24, 4 * TAU)])
an.push("Spindle_Rotation", [spindle])

# 2) Mengasah pahat HSS di roda halus: diletakkan di tool rest, digeser kiri-kanan
Y_TOUCH = -math.sqrt(WR ** 2 - (REST_Z + 0.005 - AXZ) ** 2)   # permukaan roda setinggi pahat
WORK = Vector((TX, Y_TOUCH, REST_Z))


def tool_at(f, loc):
    for i in range(3):
        an.keys(tool, "location", i, [(f, loc[i])])


bind_loc = an.bind[tool.name][0].copy()
tool_at(0, bind_loc)
tool_at(24, WORK + Vector((0, -0.02, 0)))
tool_at(32, WORK)
for k in range(1, 7):   # digeser kiri-kanan, makin maju mengikuti bahan yang terasah (4 mm)
    tool_at(32 + k * 10, WORK + Vector((0.012 if k % 2 else -0.012, 0.004 * min(1.0, k / 6), 0)))
tool_at(102, WORK + Vector((0, -0.026, 0)))
tool_at(126, bind_loc)
an.keys(tip, "scale", 1, [(0, 1.0), (32, 1.0), (92, 0.001)])
an.push("Tool_Sharpening", [tool, tip])

export("gerinda_duduk.glb", "gerinda_duduk.blend")
