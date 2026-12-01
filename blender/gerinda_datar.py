"""
Generator model 3D Mesin Gerinda Datar (surface grinder, spindle horizontal, meja bolak-balik).

Jalankan:
    blender -b -P blender/gerinda_datar.py
    python blender/gerinda_datar.py       # bila modul bpy terpasang

Output: site/assets/models/gerinda_datar.glb dan blender/gerinda_datar.blend
Klip animasi: Spindle_Rotation, Chuck_On, Surface_Grinding (frame 0 = posisi diam).

Konvensi: Z ke atas, operator di sisi -Y. Meja bolak-balik pada sumbu X,
saddle (cross feed) pada sumbu Y, wheel head (down feed) pada sumbu Z.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from common import TAU, Animator, Mats, Part, export, material, parent, reset_scene  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402

reset_scene(frame_end=220)
m = Mats(paint="#7A8C99", paint_dark="#55656F")
WHEEL = material("Batu_Gerinda", "#D8D2C2", 0.0, 0.9)

WY = -0.12                 # garis tengah roda gerinda (Y)
WR = 0.10                  # radius roda (Ø200)
WW = 0.025                 # lebar roda
CHUCK_TOP = 1.04
WP = dict(x0=-0.10, x1=0.10, y0=-0.17, y1=-0.07, z0=CHUCK_TOP, z1=1.07)
DOC = 0.0015               # tebal lapisan digerinda (diperbesar agar terlihat)
GAP = 0.005                # celah roda - benda kerja saat diam
WZ = WP["z1"] + GAP + WR   # tinggi sumbu roda

# ---------------------------------------------------------------------------
# Rangka
# ---------------------------------------------------------------------------
p = Part("Base", m)
p.box(-0.52, 0.52, -0.45, 0.45, 0.0, 0.85, m.PAINT)
p.box(-0.50, 0.50, -0.452, -0.45, 0.10, 0.80, m.PAINT_DARK)
p.box(-0.53, 0.53, -0.46, 0.46, 0.0, 0.06, m.PAINT_DARK)
p.build()

p = Part("Column", m)
p.box(-0.18, 0.18, 0.25, 0.55, 0.85, 1.75, m.PAINT)
p.box(-0.12, 0.12, 0.23, 0.25, 0.90, 1.70, m.STEEL)        # jalur luncur wheel head
p.build()

p = Part("Splash_Guard", m)
p.box(-0.58, 0.58, 0.17, 0.19, 0.92, 1.08, m.PANEL)
p.build()

p = Part("Control_Panel", m)
p.box(0.30, 0.50, -0.46, -0.45, 0.55, 0.78, m.PANEL)
G = material("Hijau", "#2E9E4F", 0.0, 0.4)
for i, (mat, z) in enumerate(((G, 0.74), (m.RED, 0.74), (G, 0.66), (m.RED, 0.66))):
    x = 0.34 + (i % 2) * 0.05
    p.cyl((x, -0.46, z), (x, -0.472, z), 0.011, mat, seg=20)
p.build()

p = Part("Emergency_Stop", m)
p.estop((0.45, -0.46, 0.63), (0, -1, 0))
p.build(origin=(0.45, -0.46, 0.63))

# ---------------------------------------------------------------------------
# Saddle, meja, magnetic chuck, benda kerja
# ---------------------------------------------------------------------------
p = Part("Saddle", m)
p.box(-0.32, 0.32, -0.36, 0.20, 0.85, 0.92, m.PAINT_DARK)
saddle = p.build(origin=(0, -0.08, 0.885))

p = Part("Table", m)
p.box(-0.58, 0.58, -0.31, 0.06, 0.92, 0.98, m.PAINT)
p.box(-0.58, 0.58, -0.315, -0.31, 0.93, 0.97, m.STEEL_DARK)              # alur dog
table = p.build(origin=(0, -0.12, 0.95))

p = Part("Table_Stops", m)
for x in (-0.36, 0.36):
    p.box(x - 0.025, x + 0.025, -0.335, -0.315, 0.93, 0.975, m.YELLOW)
    p.cyl((x, -0.335, 0.955), (x, -0.345, 0.955), 0.008, m.BLACK, seg=6)
stops = p.build(origin=(0, -0.325, 0.955))

p = Part("Magnetic_Chuck", m)
p.box(-0.30, 0.30, -0.28, 0.03, 0.98, CHUCK_TOP, m.STEEL_DARK)
for i in range(25):  # garis kutub magnet
    x = -0.288 + i * 0.024
    p.box(x, x + 0.004, -0.27, 0.02, CHUCK_TOP - 0.0004, CHUCK_TOP + 0.0002, m.YELLOW)
chuck = p.build(origin=(0, -0.125, 1.01))

p = Part("Chuck_Lever", m)
p.cyl((0.20, -0.28, 1.01), (0.20, -0.295, 1.01), 0.018, m.STEEL)
p.cyl((0.20, -0.295, 1.01), (0.20, -0.295, 1.08), 0.007, m.STEEL, seg=12)
p.sphere((0.20, -0.295, 1.08), 0.013, m.RED)
lever = p.build(origin=(0.20, -0.29, 1.01))

x0, x1, y0, y1, z0, z1 = (WP[k] for k in ("x0", "x1", "y0", "y1", "z0", "z1"))
p = Part("Workpiece", m)
p.box(x0, x1, y0, y1, z0, z1 - DOC, m.RAW)
p.box(x0, x1, y0, y1, z1 - DOC, z1 - DOC + 0.0002, m.MACHINED)
wp = p.build(origin=(0, (y0 + y1) / 2, (z0 + z1) / 2))

p = Part("Ground_Layer", m)
p.box(x0, x1, y0, y1, z1 - DOC, z1, m.RAW)
layer = p.build(origin=(0, y0, z1 - DOC / 2))

parent(table, saddle)
parent(stops, table)
parent(chuck, table)
parent(lever, chuck)
parent(wp, chuck)
parent(layer, wp)

# ---------------------------------------------------------------------------
# Wheel head, spindle, roda gerinda, pelindung
# ---------------------------------------------------------------------------
p = Part("Wheel_Head", m)
p.box(-0.15, 0.15, -0.06, 0.25, WZ - 0.06, WZ + 0.20, m.PAINT)
p.cyl((0, -0.06, WZ), (0, -0.085, WZ), 0.05, m.PAINT_DARK)               # rumah bearing
head = p.build(origin=(0, 0.10, WZ + 0.07))

p = Part("Motor", m)
p.cyl((0, -0.02, WZ + 0.20), (0, 0.24, WZ + 0.20), 0.09, m.PAINT_DARK, seg=48)
motor = p.build(origin=(0, 0.11, WZ + 0.20))

p = Part("Wheel_Guard", m)
gy0, gy1 = WY - WW / 2 - 0.012, WY + WW / 2 + 0.012
p.box(-0.12, 0.12, gy1, gy1 + 0.006, WZ - 0.02, WZ + 0.12, m.PAINT_DARK)   # pelat belakang
N = 24
for k in range(N + 1):   # tudung setengah lingkaran atas
    a0 = math.pi * k / N
    a1 = math.pi * (k + 1) / N
    if k == N:
        break
    c0 = Vector((math.cos(a0), 0, math.sin(a0))) * (WR + 0.012)
    c1 = Vector((math.cos(a1), 0, math.sin(a1))) * (WR + 0.012)
    mid = (c0 + c1) / 2
    d = c1 - c0
    ang = math.atan2(d.z, d.x)
    M = (Matrix.Translation(Vector((0, WY, WZ)) + mid) @ Matrix.Rotation(-ang, 4, "Y")
         @ Matrix.Diagonal(Vector((d.length + 0.002, gy1 - gy0, 0.008, 1))))
    p.box_m(M, m.PAINT_DARK)
guard = p.build(origin=(0, WY, WZ + 0.06))

p = Part("Spindle", m)
p.cyl((0, -0.085, WZ), (0, WY + WW / 2 + 0.006, WZ), 0.02, m.STEEL, seg=24)
p.cyl((0, WY + WW / 2, WZ), (0, WY + WW / 2 + 0.006, WZ), 0.04, m.STEEL_DARK, seg=32)   # flens
p.cyl((0, WY - WW / 2 - 0.006, WZ), (0, WY - WW / 2, WZ), 0.04, m.STEEL_DARK, seg=32)
spindle = p.build(origin=(0, WY, WZ))

p = Part("Grinding_Wheel", m)
p.tube((0, WY - WW / 2, WZ), (0, WY + WW / 2, WZ), 0.02, WR, WHEEL, WHEEL, WHEEL, seg=64)
p.box(-0.006, 0.006, WY - WW / 2 - 0.0008, WY - WW / 2, WZ + 0.045, WZ + 0.09, m.RED)   # label/penanda
wheel = p.build(origin=(0, WY, WZ))

p = Part("Coolant_Nozzle", m)
pts = [Vector(v) for v in ((-0.15, -0.02, WZ + 0.10), (-0.17, -0.06, WZ + 0.06), (-0.14, WY, WZ - 0.05), (-0.11, WY, WZ - 0.085))]
for a, b in zip(pts, pts[1:]):
    p.cyl(a, b, 0.007, m.HOSE, seg=12)
    p.sphere(b, 0.0075, m.HOSE)
p.cyl(pts[-1], pts[-1] + (pts[-1] - pts[-2]).normalized() * 0.02, 0.004, m.YELLOW, seg=12)
nozzle = p.build(origin=pts[0])

for ch in (motor, guard, spindle, nozzle):
    parent(ch, head)
parent(wheel, spindle)

# ---------------------------------------------------------------------------
# Handwheel
# ---------------------------------------------------------------------------
p = Part("Table_Handwheel", m)
p.cyl((-0.30, -0.452, 0.62), (-0.30, -0.47, 0.62), 0.015, m.STEEL, seg=16)
p.handwheel((-0.30, -0.48, 0.62), (0, -1, 0), 0.10, handle_len=0.05)
table_hw = p.build(origin=(-0.30, -0.48, 0.62))

p = Part("Cross_Feed_Handwheel", m)
p.cyl((0.05, -0.452, 0.62), (0.05, -0.47, 0.62), 0.012, m.STEEL, seg=16)
p.cyl((0.05, -0.465, 0.62), (0.05, -0.48, 0.62), 0.026, m.STEEL, seg=32)
p.handwheel((0.05, -0.485, 0.62), (0, -1, 0), 0.07, handle_len=0.04)
cross_hw = p.build(origin=(0.05, -0.485, 0.62))

p = Part("Downfeed_Handwheel", m)
p.cyl((0.18, 0.40, 1.55), (0.20, 0.40, 1.55), 0.012, m.STEEL, seg=16)
p.cyl((0.195, 0.40, 1.55), (0.21, 0.40, 1.55), 0.03, m.STEEL, seg=32)
p.handwheel((0.215, 0.40, 1.55), (1, 0, 0), 0.09, handle_len=0.04)
down_hw = p.build(origin=(0.215, 0.40, 1.55))

# ---------------------------------------------------------------------------
# Animasi
# ---------------------------------------------------------------------------
an = Animator([spindle, saddle, table, head, layer, lever, table_hw, cross_hw, down_hw])

# 1) Roda gerinda berputar (arah: bagian bawah roda bergerak ke -X)
an.keys(spindle, "rotation_euler", 1, [(0, 0.0), (24, 4 * TAU)])
an.push("Spindle_Rotation", [spindle])

# 2) Magnetic chuck dinyalakan (tuas diputar ke posisi ON)
an.offset(lever, "rotation_euler", 1, [(0, 0.0), (1, -1.6), (12, -1.6), (36, 0.0)])
an.push("Chuck_On", [lever])

# 3) Surface grinding: down feed, meja bolak-balik, cross feed bertahap
STROKE = 0.17
DOWN = GAP + DOC
dy_start, dy_end = -0.0625, 0.0625
PASSES = 6
PASS_F = 24
f_ap = 24
tbl, sad, lay = [(0, 0.0), (f_ap, -STROKE)], [(0, 0.0), (f_ap, dy_start)], [(0, 1.0), (f_ap, 1.0)]
x = -STROKE
for i in range(PASSES):
    f_end = f_ap + (i + 1) * PASS_F
    x = -x
    tbl.append((f_end - 4, x))
    tbl.append((f_end, x))
    dy = dy_start + (dy_end - dy_start) * (i + 1) / PASSES
    sad.append((f_end - 4, dy_start + (dy_end - dy_start) * i / PASSES))
    sad.append((f_end, dy))
    rel_c = WY - (dy_start + (dy_end - dy_start) * i / PASSES)       # posisi roda pada pass ini
    s = max(0.001, min(1.0, (rel_c - WW / 2 - y0) / (y1 - y0)))
    lay.append((f_end - 4, s))
f_done = f_ap + PASSES * PASS_F
tbl += [(f_done + 24, 0.0)]
sad += [(f_done + 24, 0.0)]
lay += [(f_done + 24, 0.001)]
an.offset(table, "location", 0, tbl)
an.offset(table_hw, "rotation_euler", 1, [(f, v / 0.05) for f, v in tbl])
an.offset(saddle, "location", 1, sad)
an.offset(cross_hw, "rotation_euler", 1, [(f, -v / 0.01) for f, v in sad])
an.offset(head, "location", 2, [(0, 0.0), (f_ap, -DOWN), (f_done, -DOWN), (f_done + 12, 0.0)])
an.offset(down_hw, "rotation_euler", 0, [(0, 0.0), (f_ap, DOWN / 0.002), (f_done, DOWN / 0.002), (f_done + 12, 0.0)])
an.keys(layer, "scale", 1, lay)
an.push("Surface_Grinding", [table, table_hw, saddle, cross_hw, head, down_hw, layer])

export("gerinda_datar.glb", "gerinda_datar.blend")
