"""
Generator model 3D Mesin Frais Vertikal (knee-type vertical milling machine).

Jalankan:
    blender -b -P blender/frais_vertikal.py
    python blender/frais_vertikal.py      # bila modul bpy terpasang

Output: site/assets/models/frais_vertikal.glb dan blender/frais_vertikal.blend
Klip animasi: Spindle_Rotation, Axis_XYZ, Quill_Feed, Slot_Milling
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from common import TAU, Animator, Mats, Part, export, parent, reset_scene  # noqa: E402
from frais_common import (WP, WP_CY, anim_axis_xyz, anim_feed_cut,  # noqa: E402
                          build_frame, build_knee_assembly, emergency_stop)

reset_scene(frame_end=240)
m = Mats()

COLUMN_TOP = 1.55
TIP_Z = 1.10           # ujung end mill saat diam
R_EM = 0.008           # radius end mill (Ø16)
SLOT_D = 0.008         # kedalaman alur

build_frame(m, COLUMN_TOP)
o = build_knee_assembly(m)

# ---------------------------------------------------------------------------
# Benda kerja dengan alur (slot) + lapisan bahan yang akan dibuang
# ---------------------------------------------------------------------------
x0, x1, y0, y1, z0, z1 = (WP[k] for k in ("x0", "x1", "y0", "y1", "z0", "z1"))
sy0, sy1, sz = WP_CY - R_EM, WP_CY + R_EM, z1 - SLOT_D
p = Part("Workpiece", m)
p.box(x0, x1, y0, y1, z0, sz, m.RAW)
p.box(x0, x1, y0, sy0, sz, z1, m.RAW)
p.box(x0, x1, sy1, y1, sz, z1, m.RAW)
p.box(x0, x1, sy0, sy1, sz, sz + 0.0002, m.MACHINED)        # dasar alur
p.box(x0, x1, sy0, sy0 + 0.0002, sz, z1, m.MACHINED)        # dinding alur
p.box(x0, x1, sy1 - 0.0002, sy1, sz, z1, m.MACHINED)
wp = p.build(origin=(0, WP_CY, (z0 + z1) / 2))

p = Part("Slot_Layer", m)
p.box(x0, x1, sy0, sy1, sz, z1, m.RAW)
slot_layer = p.build(origin=(x0, WP_CY, (sz + z1) / 2))
parent(wp, o["vise"])
parent(slot_layer, wp)

# ---------------------------------------------------------------------------
# Ram, head, motor, quill, spindle, end mill
# ---------------------------------------------------------------------------
p = Part("Ram", m)
p.cyl((0, 0.36, COLUMN_TOP), (0, 0.36, COLUMN_TOP + 0.03), 0.20, m.PAINT_DARK, seg=48)
p.box(-0.14, 0.14, -0.08, 0.62, COLUMN_TOP + 0.03, 1.74, m.PAINT)
p.build()

p = Part("Head", m)
p.box(-0.13, 0.13, -0.23, 0.02, 1.30, 1.64, m.PAINT)
p.cyl((0, WP_CY, 1.27), (0, WP_CY, 1.30), 0.07, m.PAINT_DARK)          # rumah quill
p.box(-0.125, 0.125, -0.25, 0.04, 1.64, 1.72, m.PAINT_DARK)            # rumah belt
p.box(-0.10, -0.02, -0.234, -0.23, 1.50, 1.60, m.PANEL)                # pelat kecepatan
head = p.build(origin=(0, WP_CY, 1.45))

p = Part("Motor", m)
p.cyl((0, WP_CY + 0.02, 1.72), (0, WP_CY + 0.02, 1.92), 0.09, m.PAINT_DARK, seg=48)
p.cyl((0, WP_CY + 0.02, 1.92), (0, WP_CY + 0.02, 1.94), 0.07, m.STEEL_DARK, seg=48)
p.build()

p = Part("Speed_Levers", m)
p.lever((-0.13, -0.15, 1.56), (-0.19, -0.15, 1.60), base_axis=(-1, 0, 0))
p.lever((-0.13, -0.06, 1.42), (-0.19, -0.08, 1.38), base_axis=(-1, 0, 0))
p.build()

p = Part("Quill", m)
p.cyl((0, WP_CY, 1.18), (0, WP_CY, 1.29), 0.042, m.STEEL, seg=48)
quill = p.build(origin=(0, WP_CY, 1.235))

p = Part("Spindle", m)
p.cyl((0, WP_CY, 1.165), (0, WP_CY, 1.18), 0.034, m.STEEL_DARK, seg=48)
p.cyl((0, WP_CY, 1.150), (0, WP_CY, 1.165), 0.026, m.STEEL_DARK, seg=6)   # collet nut
for a in (0, 120, 240):   # tanda putar pada nut
    import math
    ar = math.radians(a)
    p.box(0.024 * math.cos(ar) - 0.003, 0.024 * math.cos(ar) + 0.003,
          WP_CY + 0.024 * math.sin(ar) - 0.003, WP_CY + 0.024 * math.sin(ar) + 0.003,
          1.166, 1.18, m.YELLOW)
spindle = p.build(origin=(0, WP_CY, 1.165))

p = Part("End_Mill", m)
p.cyl((0, WP_CY, 1.13), (0, WP_CY, 1.152), R_EM, m.HSS, seg=24)
p.cyl((0, WP_CY, TIP_Z), (0, WP_CY, 1.13), R_EM * 0.6, m.CARBIDE, seg=24)
from mathutils import Matrix, Vector  # noqa: E402
for a in (0, 45, 90, 135):  # 4 flute
    M = (Matrix.Translation((0, WP_CY, (TIP_Z + 1.13) / 2)) @ Matrix.Rotation(math.radians(a), 4, "Z")
         @ Matrix.Diagonal(Vector((2 * R_EM, 0.0028, 1.13 - TIP_Z, 1))))
    p.box_m(M, m.CARBIDE)
end_mill = p.build(origin=(0, WP_CY, 1.125))

p = Part("Quill_Feed_Handle", m)
c = Vector((0.13, WP_CY, 1.42))
p.cyl(c, c + Vector((0.04, 0, 0)), 0.025, m.STEEL)
for a in (90, 210, 330):
    ar = math.radians(a)
    d = Vector((0, math.cos(ar), math.sin(ar)))
    hc = c + Vector((0.035, 0, 0))
    p.cyl(hc, hc + d * 0.12, 0.0065, m.STEEL, seg=12)
    p.sphere(hc + d * 0.12, 0.014, m.BLACK)
quill_handle = p.build(origin=(0.165, WP_CY, 1.42))

p = Part("Coolant_Nozzle", m)
pts = [Vector(v) for v in ((-0.11, -0.20, 1.30), (-0.11, -0.20, 1.24), (-0.07, -0.16, 1.17),
                           (-0.03, -0.12, 1.12))]
for a, b in zip(pts, pts[1:]):
    p.cyl(a, b, 0.007, m.HOSE, seg=12)
    p.sphere(b, 0.0075, m.HOSE)
p.cyl(pts[-1], pts[-1] + (pts[-1] - pts[-2]).normalized() * 0.02, 0.004, m.YELLOW, seg=12)
p.build()

emergency_stop(m, (-0.20, 0.13, 1.25), (0, -1, 0))

parent(quill, head)
parent(spindle, quill)
parent(end_mill, spindle)
parent(quill_handle, head)

# ---------------------------------------------------------------------------
# Animasi
# ---------------------------------------------------------------------------
an = Animator([o["knee"], o["knee_crank"], o["saddle"], o["saddle_hw"], o["table"], o["table_hw"],
               quill, quill_handle, spindle, slot_layer])

# 1) Spindle berputar searah jarum jam dilihat dari atas (M03), 2 putaran/detik
an.keys(spindle, "rotation_euler", 2, [(0, 0.0), (24, -2 * TAU)])
an.push("Spindle_Rotation", [spindle])

# 2) Gerak sumbu X, Y, Z
anim_axis_xyz(an, o)

# 3) Quill turun-naik (table digeser dulu agar benda kerja tidak terkena)
an.offset(o["table"], "location", 0, [(0, 0), (24, 0.18), (108, 0.18), (132, 0)])
an.offset(quill, "location", 2, [(0, 0), (24, 0), (60, -0.06), (72, -0.06), (108, 0), (132, 0)])
an.offset(quill_handle, "rotation_euler", 0, [(0, 0), (24, 0), (60, 1.2), (72, 1.2), (108, 0)])
an.push("Quill_Feed", [o["table"], quill, quill_handle])

# 4) Slot milling: table maju (feed X), end mill membuat alur Ø16 x 8 mm
#    Lapisan penuh hingga ujung cutter mencapai ujung benda kerja.
x_start, x_end = -0.07, 0.07
f = lambda rel: 48 + 144 * ((-rel) - x_start) / (x_end - x_start)  # frame saat posisi relatif cutter = rel
f_full = f(x1 + R_EM)          # cutter mulai masuk benda kerja
f_zero = f(x0 + R_EM)          # cutter keluar dari benda kerja
anim_feed_cut(an, o, slot_layer, "Slot_Milling", SLOT_D + (TIP_Z - z1), x_start, x_end, f_full, f_zero)

export("frais_vertikal.glb", "frais_vertikal.blend")
