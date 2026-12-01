"""
Generator model 3D Mesin Frais Horizontal (knee-type horizontal milling machine).

Jalankan:
    blender -b -P blender/frais_horizontal.py
    python blender/frais_horizontal.py    # bila modul bpy terpasang

Output: site/assets/models/frais_horizontal.glb dan blender/frais_horizontal.blend
Klip animasi: Spindle_Rotation, Axis_XYZ, Slab_Milling
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from common import TAU, Animator, Mats, Part, export, parent, reset_scene  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402  (setelah bpy dimuat oleh common)
from frais_common import (WP, WP_CY, anim_axis_xyz, anim_feed_cut,  # noqa: E402
                          build_frame, build_knee_assembly, emergency_stop)

reset_scene(frame_end=240)
m = Mats()

COLUMN_TOP = 1.40
AX_Z = 1.14            # tinggi sumbu arbor
R_CUT = 0.04           # radius plain milling cutter (Ø80)
CUT_W = 0.08           # lebar cutter
DOC = 0.003            # depth of cut (3 mm)

build_frame(m, COLUMN_TOP)
o = build_knee_assembly(m)

# ---------------------------------------------------------------------------
# Benda kerja + lapisan atas yang akan dibuang
# ---------------------------------------------------------------------------
x0, x1, y0, y1, z0, z1 = (WP[k] for k in ("x0", "x1", "y0", "y1", "z0", "z1"))
zc = z1 - DOC
p = Part("Workpiece", m)
p.box(x0, x1, y0, y1, z0, zc, m.RAW)
p.box(x0, x1, y0, y1, zc, zc + 0.0002, m.MACHINED)
wp = p.build(origin=(0, WP_CY, (z0 + z1) / 2))

p = Part("Top_Layer", m)
p.box(x0, x1, y0, y1, zc, z1, m.RAW)
layer = p.build(origin=(x0, WP_CY, (zc + z1) / 2))
parent(wp, o["vise"])
parent(layer, wp)

# ---------------------------------------------------------------------------
# Overarm, arbor support, spindle, arbor, cutter, motor
# ---------------------------------------------------------------------------
p = Part("Overarm", m)
p.box(-0.09, 0.09, -0.48, 0.58, COLUMN_TOP, COLUMN_TOP + 0.12, m.PAINT_DARK)
for x in (-0.06, 0.06):  # baut pengunci
    p.cyl((x, 0.30, COLUMN_TOP + 0.12), (x, 0.30, COLUMN_TOP + 0.14), 0.012, m.STEEL, seg=6)
p.build()

p = Part("Arbor_Support", m)
p.box(-0.07, 0.07, -0.45, -0.38, AX_Z, COLUMN_TOP, m.PAINT)
p.cyl((0, -0.455, AX_Z), (0, -0.375, AX_Z), 0.045, m.PAINT_DARK, seg=48)
p.cyl((0.07, -0.415, 1.33), (0.11, -0.415, 1.33), 0.012, m.STEEL, seg=6)
p.build()

p = Part("Spindle", m)
p.cyl((0, 0.15, AX_Z), (0, 0.105, AX_Z), 0.065, m.STEEL_DARK, seg=48)
for a in (0, 180):  # drive key
    ar = math.radians(a)
    c = Vector((0.05 * math.cos(ar), 0.10, AX_Z + 0.05 * math.sin(ar)))
    p.box(c.x - 0.008, c.x + 0.008, 0.095, 0.105, c.z - 0.008, c.z + 0.008, m.YELLOW)
spindle = p.build(origin=(0, 0.13, AX_Z))

p = Part("Arbor", m)
p.cyl((0, 0.105, AX_Z), (0, -0.44, AX_Z), 0.0127, m.STEEL, seg=24)
p.cyl((0, 0.105, AX_Z), (0, -0.059, AX_Z), 0.022, m.STEEL, seg=32)    # spacing collar
p.cyl((0, -0.141, AX_Z), (0, -0.36, AX_Z), 0.022, m.STEEL, seg=32)
p.cyl((0, -0.36, AX_Z), (0, -0.375, AX_Z), 0.026, m.STEEL_DARK, seg=6)  # arbor nut
arbor = p.build(origin=(0, -0.17, AX_Z))

p = Part("Milling_Cutter", m)
cy0, cy1 = WP_CY - CUT_W / 2, WP_CY + CUT_W / 2
p.cyl((0, cy0, AX_Z), (0, cy1, AX_Z), R_CUT - 0.006, m.HSS, seg=48)
N = 14
for k in range(N):  # gigi lurus sepanjang lebar cutter
    a = TAU * k / N
    M = (Matrix.Translation((0, WP_CY, AX_Z)) @ Matrix.Rotation(a, 4, "Y")
         @ Matrix.Translation((0, 0, R_CUT - 0.004)) @ Matrix.Rotation(math.radians(20), 4, "Y")
         @ Matrix.Diagonal(Vector((0.006, CUT_W, 0.008, 1))))
    p.box_m(M, m.HSS)
cutter = p.build(origin=(0, WP_CY, AX_Z))

p = Part("Motor", m)
p.cyl((0, 0.58, 1.05), (0, 0.80, 1.05), 0.12, m.PAINT_DARK, seg=48)
p.cyl((0, 0.80, 1.05), (0, 0.82, 1.05), 0.09, m.STEEL_DARK, seg=48)
p.build()

p = Part("Speed_Levers", m)
p.lever((-0.26, 0.30, 1.20), (-0.32, 0.27, 1.24), base_axis=(-1, 0, 0))
p.lever((-0.26, 0.42, 1.20), (-0.32, 0.45, 1.24), base_axis=(-1, 0, 0))
p.lever((-0.26, 0.36, 1.05), (-0.32, 0.36, 1.01), base_axis=(-1, 0, 0))
p.build()

p = Part("Coolant_Nozzle", m)
pts = [Vector(v) for v in ((0.09, -0.24, 1.47), (0.12, -0.24, 1.47), (0.12, -0.20, 1.30),
                           (0.07, -0.12, 1.21))]
for a, b in zip(pts, pts[1:]):
    p.cyl(a, b, 0.007, m.HOSE, seg=12)
    p.sphere(b, 0.0075, m.HOSE)
p.cyl(pts[-1], pts[-1] + (pts[-1] - pts[-2]).normalized() * 0.02, 0.004, m.YELLOW, seg=12)
p.build()

emergency_stop(m, (0.20, 0.13, 1.25), (0, -1, 0))

parent(arbor, spindle)
parent(cutter, arbor)

# ---------------------------------------------------------------------------
# Animasi
# ---------------------------------------------------------------------------
an = Animator([o["knee"], o["knee_crank"], o["saddle"], o["saddle_hw"], o["table"], o["table_hw"],
               spindle, layer])

# 1) Spindle + arbor + cutter berputar (arah up milling terhadap feed +X)
an.keys(spindle, "rotation_euler", 1, [(0, 0.0), (24, 1.5 * TAU)])
an.push("Spindle_Rotation", [spindle])

# 2) Gerak sumbu X, Y, Z
anim_axis_xyz(an, o)

# 3) Slab (plain) milling: meratakan permukaan atas sedalam 3 mm
half_chord = math.sqrt(R_CUT ** 2 - (R_CUT - DOC) ** 2)
x_start, x_end = -0.09, 0.09
f = lambda rel: 48 + 144 * ((-rel) - x_start) / (x_end - x_start)
f_full = f(x1 + half_chord)
f_zero = f(x0 + half_chord)
raise_z = (AX_Z - R_CUT - z1) + DOC
anim_feed_cut(an, o, layer, "Slab_Milling", raise_z, x_start, x_end, f_full, f_zero)

export("frais_horizontal.glb", "frais_horizontal.blend")
