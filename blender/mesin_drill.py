"""
Generator model 3D Mesin Drill Duduk (pillar / pedestal drilling machine).

Jalankan:
    blender -b -P blender/mesin_drill.py
    python blender/mesin_drill.py         # bila modul bpy terpasang

Output: site/assets/models/mesin_drill.glb dan blender/mesin_drill.blend
Klip animasi: Spindle_Rotation, Drilling, Table_Height
(frame 0 setiap klip = posisi diam).

Konvensi: Z ke atas, operator di sisi -Y, sumbu spindle vertikal di (0, SY).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from common import TAU, Animator, Mats, Part, export, material, parent, reset_scene  # noqa: E402
from mathutils import Vector  # noqa: E402

reset_scene(frame_end=150)
m = Mats(paint="#4C7A63", paint_dark="#35574A")

SY = -0.12                 # posisi Y sumbu spindle
COL = Vector((0, 0.10))    # posisi kolom (x, y)
COL_R = 0.045
TABLE_TOP = 0.79
# Benda kerja (dijepit ragum bor)
WZ0, WZ1 = 0.83, 0.855
HOLE_R = 0.005             # mata bor Ø10
TIP0 = 0.90                # ujung mata bor saat diam
TRAVEL = 0.077             # langkah quill saat mengebor (tembus)
PINION = 0.02              # jari-jari pinion quill (untuk sudut tuas)

# ---------------------------------------------------------------------------
# Base, kolom, rack
# ---------------------------------------------------------------------------
p = Part("Base", m)
p.box(-0.22, 0.22, -0.36, 0.22, 0.0, 0.07, m.PAINT_DARK)
p.box(-0.14, 0.14, -0.30, 0.02, 0.07, 0.075, m.STEEL)       # meja dasar (T-slot)
for x in (-0.06, 0.06):
    p.box(x - 0.007, x + 0.007, -0.30, 0.02, 0.0745, 0.0752, m.STEEL_DARK)
p.cyl((COL.x, COL.y, 0.07), (COL.x, COL.y, 0.11), 0.075, m.PAINT_DARK)
p.build()

p = Part("Column", m)
p.cyl((COL.x, COL.y, 0.11), (COL.x, COL.y, 1.42), COL_R, m.STEEL, seg=48)
p.build()

p = Part("Rack", m)
p.box(COL_R - 0.004, COL_R + 0.008, COL.y - 0.012, COL.y + 0.012, 0.14, 1.28, m.STEEL_DARK)
for i in range(57):
    z = 0.15 + i * 0.02
    p.box(COL_R + 0.008, COL_R + 0.012, COL.y - 0.012, COL.y + 0.012, z, z + 0.008, m.STEEL_DARK)
p.build()

# ---------------------------------------------------------------------------
# Meja (naik-turun di kolom) + ragum + benda kerja
# ---------------------------------------------------------------------------
p = Part("Table", m)
p.tube((COL.x, COL.y, 0.69), (COL.x, COL.y, 0.79), COL_R + 0.001, 0.068, m.PAINT, m.PAINT_DARK, m.PAINT)
p.box(-0.05, 0.05, -0.02, 0.05, 0.71, 0.77, m.PAINT)                      # lengan
p.box(-0.18, 0.18, -0.30, 0.03, 0.76, TABLE_TOP, m.STEEL)                  # pelat meja
for y in (-0.22, -0.12, -0.02):                                            # slot
    p.box(-0.17, 0.17, y - 0.007, y + 0.007, TABLE_TOP - 0.0005, TABLE_TOP + 0.0004, m.STEEL_DARK)
p.box(-0.10, 0.10, -0.25, 0.0, 0.72, 0.76, m.PAINT)                         # rusuk bawah
table = p.build(origin=(0, -0.05, 0.75))

p = Part("Table_Crank", m)
p.crank((0.09, COL.y, 0.74), (1, 0, 0), 0.07, handle_len=0.05)
crank = p.build(origin=(0.09, COL.y, 0.74))

p = Part("Table_Lock", m)
p.lever((-0.068, COL.y, 0.75), (-0.14, COL.y - 0.03, 0.75), knob_r=0.013, base_r=0.018, base_axis=(-1, 0, 0))
tlock = p.build(origin=(-0.068, COL.y, 0.75))

p = Part("Drill_Vise", m)
p.box(-0.09, 0.09, -0.21, -0.03, TABLE_TOP, 0.82, m.BLUE)
p.box(-0.08, 0.08, -0.07, -0.04, 0.82, 0.85, m.BLUE)                      # rahang tetap
p.box(-0.08, 0.08, -0.20, -0.17, 0.82, 0.85, m.BLUE)                      # rahang gerak
for x in (-0.03, 0.03):                                                    # parallel
    p.box(x - 0.005, x + 0.005, -0.165, -0.075, 0.82, WZ0, m.STEEL)
p.cyl((0, -0.20, 0.805), (0, -0.25, 0.805), 0.008, m.STEEL, seg=16)
p.cyl((-0.05, -0.25, 0.805), (0.05, -0.25, 0.805), 0.006, m.STEEL, seg=12)
p.sphere((-0.05, -0.25, 0.805), 0.01, m.BLACK)
p.sphere((0.05, -0.25, 0.805), 0.01, m.BLACK)
vise = p.build(origin=(0, -0.12, 0.81))

p = Part("Workpiece", m)
q = 0.0062                                                                 # setengah lubang persegi bingkai
x0, x1, y0, y1 = -0.04, 0.04, -0.17, -0.07
p.box(x0, x1, y0, SY - q, WZ0, WZ1, m.RAW)
p.box(x0, x1, SY + q, y1, WZ0, WZ1, m.RAW)
p.box(x0, -q, SY - q, SY + q, WZ0, WZ1, m.RAW)
p.box(q, x1, SY - q, SY + q, WZ0, WZ1, m.RAW)
p.tube((0, SY, WZ0), (0, SY, WZ1), HOLE_R, 0.0089, m.RAW, m.MACHINED, m.RAW, seg=32)
wp = p.build(origin=(0, SY, (WZ0 + WZ1) / 2))

p = Part("Hole_Plug", m)
p.cyl((0, SY, WZ0), (0, SY, WZ1), HOLE_R + 0.0002, m.RAW, seg=32)
plug = p.build(origin=(0, SY, WZ0))

parent(crank, table)
parent(tlock, table)
parent(vise, table)
parent(wp, vise)
parent(plug, wp)

# ---------------------------------------------------------------------------
# Head, motor, pelindung belt, quill, spindle, chuck, mata bor
# ---------------------------------------------------------------------------
p = Part("Head", m)
p.box(-0.14, 0.14, -0.22, 0.16, 1.30, 1.58, m.PAINT)
p.tube((COL.x, COL.y, 1.28), (COL.x, COL.y, 1.42), COL_R + 0.001, 0.07, m.PAINT, m.PAINT_DARK, m.PAINT)
p.cyl((0, SY, 1.27), (0, SY, 1.30), 0.06, m.PAINT_DARK)                     # rumah quill
p.box(-0.12, -0.04, -0.224, -0.22, 1.45, 1.55, m.PANEL)                    # pelat kecepatan
# depth stop (batang berulir + mur)
p.cyl((-0.07, SY, 1.10), (-0.07, SY, 1.30), 0.006, m.STEEL, seg=12)
p.cyl((-0.07, SY, 1.20), (-0.07, SY, 1.215), 0.012, m.STEEL_DARK, seg=6)
p.cyl((-0.07, SY, 1.217), (-0.07, SY, 1.232), 0.012, m.STEEL_DARK, seg=6)
head = p.build(origin=(0, SY, 1.45))

p = Part("Depth_Stop", m)
p.cyl((-0.07, SY, 1.24), (-0.07, SY, 1.28), 0.006, m.YELLOW, seg=12)       # penanda skala
p.box(-0.12, -0.075, -0.224, -0.22, 1.24, 1.29, m.PANEL)
dstop = p.build(origin=(-0.07, SY, 1.26))

p = Part("Belt_Guard", m)
p.box(-0.15, 0.15, -0.23, 0.36, 1.58, 1.69, m.PAINT_DARK)
p.cyl((0.15, 0.06, 1.635), (0.17, 0.06, 1.635), 0.012, m.BLACK, seg=16)    # kenop pembuka
p.build()

p = Part("Motor", m)
p.cyl((0, 0.27, 1.30), (0, 0.27, 1.575), 0.085, m.PAINT_DARK, seg=48)
p.box(-0.04, 0.04, 0.16, 0.20, 1.40, 1.50, m.PAINT_DARK)
p.build()

p = Part("Control_Switch", m)
p.box(0.14, 0.15, -0.20, -0.12, 1.47, 1.56, m.PANEL)
p.cyl((0.15, -0.18, 1.535), (0.162, -0.18, 1.535), 0.011, material("Hijau", "#2E9E4F", 0.0, 0.4), seg=24)
p.build()

p = Part("Emergency_Stop", m)
p.estop((0.15, -0.15, 1.495), (1, 0, 0))
p.build(origin=(0.15, -0.15, 1.495))

p = Part("Quill", m)
p.cyl((0, SY, 1.14), (0, SY, 1.40), 0.035, m.STEEL, seg=48)
quill = p.build(origin=(0, SY, 1.27))

p = Part("Spindle", m)
p.cyl((0, SY, 1.10), (0, SY, 1.14), 0.018, m.STEEL_DARK, seg=32)
spindle = p.build(origin=(0, SY, 1.12))

p = Part("Drill_Chuck", m)
p.cyl((0, SY, 1.045), (0, SY, 1.10), 0.03, m.STEEL, seg=48)
p.cyl((0, SY, 1.06), (0, SY, 1.085), 0.032, m.STEEL_DARK, seg=24)          # ring berulir
p.cyl((0, SY, 1.025), (0, SY, 1.045), 0.012, m.STEEL, r2=0.03, seg=48)      # ujung kerucut
for a in (0, 120, 240):
    ar = math.radians(a)
    c = Vector((0.0322 * math.cos(ar), SY + 0.0322 * math.sin(ar), 1.07))
    p.box(c.x - 0.003, c.x + 0.003, c.y - 0.003, c.y + 0.003, 1.062, 1.08, m.BLACK)  # lubang kunci
chuck = p.build(origin=(0, SY, 1.07))

p = Part("Drill_Bit", m)
p.cyl((0, SY, TIP0 + 0.006), (0, SY, 1.03), HOLE_R, m.HSS, seg=24)
p.cyl((0, SY, TIP0), (0, SY, TIP0 + 0.006), 0.0, m.HSS, r2=HOLE_R, seg=24)  # ujung 118°
for k in range(8):   # kesan alur heliks
    z = TIP0 + 0.01 + k * 0.012
    p.box(-HOLE_R * 1.02, HOLE_R * 1.02, SY - 0.0012, SY + 0.0012, z, z + 0.004, m.CARBIDE)
bit = p.build(origin=(0, SY, 0.96))

p = Part("Feed_Handle", m)
hc = Vector((0.14, SY, 1.42))
p.cyl(hc, hc + Vector((0.045, 0, 0)), 0.03, m.STEEL)
for a in (90, 210, 330):
    ar = math.radians(a)
    d = Vector((0, math.cos(ar), math.sin(ar)))
    base = hc + Vector((0.04, 0, 0))
    p.cyl(base, base + d * 0.19, 0.0065, m.STEEL, seg=12)
    p.sphere(base + d * 0.19, 0.016, m.BLACK)
handle = p.build(origin=(0.165, SY, 1.42))

p = Part("Chuck_Key", m)
p.box(-0.144, -0.14, 0.02, 0.08, 1.36, 1.40, m.PAINT_DARK)                 # dudukan di sisi head
p.cyl((-0.15, 0.05, 1.33), (-0.15, 0.05, 1.395), 0.005, m.STEEL, seg=12)
p.cyl((-0.15, 0.02, 1.395), (-0.15, 0.08, 1.395), 0.005, m.STEEL, seg=12)
p.build()

parent(quill, head)
parent(dstop, head)
parent(handle, head)
parent(spindle, quill)
parent(chuck, spindle)
parent(bit, chuck)

# ---------------------------------------------------------------------------
# Animasi
# ---------------------------------------------------------------------------
an = Animator([spindle, quill, handle, plug, table, crank, dstop])

# 1) Spindle berputar searah jarum jam dilihat dari atas
an.keys(spindle, "rotation_euler", 2, [(0, 0.0), (24, -2 * TAU)])
an.push("Spindle_Rotation", [spindle])

# 2) Mengebor tembus: mendekat, menembus, keluar, kembali
touch = TIP0 - WZ1
f_touch, f_end = 36, 96
tip_at = lambda f: TIP0 - touch - (TRAVEL - touch) * (f - f_touch) / (f_end - f_touch)
quill_keys = [(0, 0.0), (12, 0.0), (f_touch, -touch), (f_end, -TRAVEL), (106, -TRAVEL), (130, 0.0)]
an.offset(quill, "location", 2, quill_keys)
an.offset(handle, "rotation_euler", 0, [(f, -dz / PINION) for f, dz in quill_keys])
an.offset(dstop, "location", 2, quill_keys)
f_through = f_touch + (f_end - f_touch) * (WZ1 - WZ0) / (TRAVEL - touch)
an.keys(plug, "scale", 2, [(0, 1.0), (f_touch, 1.0), (f_through, 0.001)])
for i in (0, 1):  # setelah tembus, sisa tipis di dasar lubang ikut hilang
    an.keys(plug, "scale", i, [(0, 1.0), (f_through - 1, 1.0), (f_through, 0.001)])
an.push("Drilling", [quill, handle, dstop, plug])

# 3) Mengatur tinggi meja dengan engkol (rack & pinion)
an.offset(table, "location", 2, [(0, 0.0), (36, -0.12), (48, -0.12), (84, 0.0)])
an.offset(crank, "rotation_euler", 0, [(0, 0.0), (36, 3 * TAU), (48, 3 * TAU), (84, 0.0)])
an.push("Table_Height", [table, crank])

export("mesin_drill.glb", "mesin_drill.blend")
