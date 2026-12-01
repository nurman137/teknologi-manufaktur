"""
Generator model 3D Mesin Injection Molding (horizontal, unit penjepit hidrolik, generik).

Jalankan:
    blender -b -P blender/injection_molding.py
    python blender/injection_molding.py   # bila modul bpy terpasang

Output: site/assets/models/injection_molding.glb dan blender/injection_molding.blend
Klip animasi: Injection_Cycle, Safety_Gate (frame 0 = posisi diam = cetakan terbuka).

Konvensi: Z ke atas, operator di sisi -Y, sumbu mesin sejajar sumbu X.
Unit injeksi di kanan (+X), unit penjepit (clamping) di kiri (-X).
Barrel dibuat transparan agar screw di dalamnya terlihat.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from common import TAU, Animator, Mats, Part, export, glass, material, parent, reset_scene  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402

reset_scene(frame_end=240)
m = Mats(paint="#2F6FA8", paint_dark="#22384D")
HEATER = material("Pita_Pemanas", "#B23A2A", 0.4, 0.5)
MELT = material("Plastik_Leleh", "#F2A33A", 0.0, 0.3)
PART = material("Produk_Plastik", "#E94B3C", 0.0, 0.35)
PELLET = material("Pelet_Plastik", "#F4D35E", 0.0, 0.6)
BARREL_GLASS = glass("Barrel_Transparan", "#C9D3DC", 0.28)
SCREEN = material("Layar", "#1D3B5C", 0.2, 0.2)
MOLD_GLASS = glass("Cetakan_Transparan", "#8E9AA6", 0.4)   # cutaway agar pengisian terlihat

AZ = 1.10                      # tinggi sumbu mesin
OPEN = 0.24                    # langkah buka cetakan
FIXED_FACE = -0.18             # bidang pisah (parting line) cetakan
STROKE = 0.08                  # langkah injeksi screw

# ---------------------------------------------------------------------------
# Rangka & unit penjepit
# ---------------------------------------------------------------------------
p = Part("Machine_Base", m)
p.box(-1.45, 1.20, -0.36, 0.36, 0.0, 0.50, m.PAINT_DARK)
p.box(-1.45, -0.46, -0.36, 0.36, 0.50, 0.85, m.PAINT)
p.box(-0.10, 1.20, -0.36, 0.36, 0.50, 0.85, m.PAINT)
p.box(-0.46, -0.10, -0.36, -0.30, 0.50, 0.85, m.PAINT)                  # dinding depan saluran produk
p.box(-0.46, -0.10, 0.30, 0.36, 0.50, 0.85, m.PAINT)
p.box(-0.44, -0.12, -0.30, 0.30, 0.50, 0.52, m.TRAY)                    # dasar saluran produk
p.build()

p = Part("Fixed_Platen", m)
p.box(-0.10, 0.0, -0.34, 0.34, 0.85, 1.42, m.PAINT)
p.build()

p = Part("Rear_Platen", m)
p.box(-1.05, -0.95, -0.34, 0.34, 0.85, 1.42, m.PAINT)
p.build()

p = Part("Tie_Bars", m)
for y in (-0.26, 0.26):
    for z in (0.93, 1.34):
        p.cyl((-1.08, y, z), (0.03, y, z), 0.03, m.STEEL, seg=24)
        p.cyl((0.0, y, z), (0.04, y, z), 0.045, m.STEEL_DARK, seg=6)
p.build()

p = Part("Clamp_Cylinder", m)
p.cyl((-1.40, 0, AZ), (-1.05, 0, AZ), 0.13, m.PAINT_DARK, seg=48)
p.build()

MP_X1 = FIXED_FACE - 0.08 - OPEN               # muka depan moving platen saat terbuka
p = Part("Moving_Platen", m)
p.box(MP_X1 - 0.10, MP_X1, -0.34, 0.34, 0.86, 1.41, m.PAINT)
for y in (-0.26, 0.26):
    for z in (0.93, 1.34):
        p.tube((MP_X1 - 0.10, y, z), (MP_X1, y, z), 0.031, 0.05, m.PAINT_DARK, m.STEEL, m.PAINT_DARK, seg=24)
p.cyl((-1.30, 0, AZ), (MP_X1 - 0.10, 0, AZ), 0.06, m.STEEL, seg=32)      # ram
platen = p.build(origin=(MP_X1 - 0.05, 0, AZ))

# ---------------------------------------------------------------------------
# Cetakan (mold), produk, pin ejektor
# ---------------------------------------------------------------------------
p = Part("Fixed_Mold", m)
p.box(FIXED_FACE, -0.10, -0.16, 0.16, 0.94, 1.26, MOLD_GLASS)
p.cyl((-0.10, 0, AZ), (-0.10 - 0.06, 0, AZ), 0.01, m.STEEL_DARK, seg=16)        # sprue
p.build()

MM_X0 = FIXED_FACE - 0.08 - OPEN               # moving mold saat terbuka
p = Part("Moving_Mold", m)
p.box(MM_X0, MM_X0 + 0.08, -0.16, 0.16, 0.94, 1.26, m.STEEL)
for y in (-0.13, 0.13):
    for z in (0.97, 1.23):
        p.cyl((MM_X0 + 0.08, y, z), (MM_X0 + 0.11, y, z), 0.008, m.STEEL_DARK, seg=16)   # guide pin
mold = p.build(origin=(MM_X0 + 0.04, 0, AZ))

PX0, PX1 = MM_X0 + 0.08, MM_X0 + 0.10           # produk di muka moving mold (tebal 20 mm)
p = Part("Molded_Part", m)
p.box(PX0, PX1, -0.085, 0.085, 1.025, 1.175, PART)
p.box(PX0 + 0.005, PX1, -0.07, 0.07, 1.04, 1.16, PART)                   # dinding dalam (wadah)
p.box(PX0 + 0.012, PX1 + 0.012, -0.004, 0.004, 1.165, 1.19, PART)         # sisa gate/runner
part = p.build(origin=((PX0 + PX1) / 2, 0, 1.175))
part.scale = (1, 1, 0.001)

p = Part("Ejector_Pins", m)
for y in (-0.05, 0.05):
    for z in (1.06, 1.14):
        p.cyl((MM_X0 + 0.02, y, z), (PX0, y, z), 0.005, m.STEEL, seg=12)
p.box(MM_X0 - 0.01, MM_X0 + 0.02, -0.07, 0.07, 1.04, 1.16, m.STEEL_DARK)  # pelat ejektor
ejector = p.build(origin=(MM_X0 + 0.01, 0, AZ))

parent(mold, platen)
parent(part, mold)
parent(ejector, mold)

# ---------------------------------------------------------------------------
# Unit injeksi: nozzle, barrel transparan, pita pemanas, screw, hopper
# ---------------------------------------------------------------------------
p = Part("Nozzle", m)
p.cyl((-0.01, 0, AZ), (0.04, 0, AZ), 0.008, m.STEEL, r2=0.03, seg=24)
p.build()

p = Part("Barrel", m)
p.tube((0.04, 0, AZ), (0.78, 0, AZ), 0.056, 0.07, BARREL_GLASS, BARREL_GLASS, BARREL_GLASS, seg=48)
p.build()

p = Part("Heater_Bands", m)
for k in range(5):
    x = 0.08 + k * 0.12
    p.tube((x, 0, AZ), (x + 0.07, 0, AZ), 0.0705, 0.082, HEATER, HEATER, HEATER, seg=48)
    p.box(x + 0.03, x + 0.04, -0.01, 0.01, AZ + 0.082, AZ + 0.10, m.BLACK)       # kabel/termokopel
p.build()

SCREW_X0 = 0.14                                  # ujung screw saat mundur (siap injeksi)
p = Part("Screw", m)
p.cyl((SCREW_X0 - 0.02, 0, AZ), (SCREW_X0, 0, AZ), 0.0, m.STEEL, r2=0.03, seg=24)   # ujung (check ring)
p.cyl((SCREW_X0, 0, AZ), (0.86, 0, AZ), 0.028, m.STEEL, seg=24)
for k in range(26):   # flight heliks (disederhanakan: cincin miring)
    x = SCREW_X0 + 0.015 + k * 0.025
    M = (Matrix.Translation((x, 0, AZ)) @ Matrix.Rotation(math.radians(18), 4, "Z")
         @ Matrix.Rotation(k * 0.9, 4, "X") @ Matrix.Rotation(math.pi / 2, 4, "Y")
         @ Matrix.Diagonal(Vector((0.104, 0.104, 0.004, 1))))
    r = __import__("bmesh").ops.create_cone(p.bm, cap_ends=True, cap_tris=False, segments=32,
                                            radius1=0.5, radius2=0.5, depth=1.0, matrix=M)
    p.finish(r["verts"], m.STEEL, False)
screw = p.build(origin=(0.50, 0, AZ))

p = Part("Melt", m)
p.cyl((0.045, 0, AZ), (SCREW_X0 - 0.02, 0, AZ), 0.055, MELT, seg=32)
melt = p.build(origin=(0.045, 0, AZ))

p = Part("Hopper", m)
p.cyl((0.66, 0, AZ + 0.07), (0.66, 0, AZ + 0.16), 0.03, m.PAINT_DARK, seg=24)
p.tube((0.66, 0, AZ + 0.16), (0.66, 0, AZ + 0.36), 0.10, 0.11, m.STEEL, m.STEEL_DARK, m.STEEL, seg=40)
p.cyl((0.66, 0, AZ + 0.16), (0.66, 0, AZ + 0.30), 0.0, PELLET, r2=0.10, seg=40)   # pelet plastik
p.build()

p = Part("Injection_Unit", m)
p.box(0.78, 1.15, -0.20, 0.20, 0.85, 1.30, m.PAINT)                       # silinder injeksi & motor
p.cyl((1.15, 0, AZ), (1.22, 0, AZ), 0.10, m.PAINT_DARK, seg=40)
p.box(0.05, 0.78, -0.12, 0.12, 0.85, 0.95, m.PAINT_DARK)                  # dudukan barrel
p.build()

# ---------------------------------------------------------------------------
# Pintu pengaman, panel kontrol, unit hidrolik
# ---------------------------------------------------------------------------
p = Part("Safety_Gate", m)
x0, x1 = -0.62, 0.02
p.box(x0, x1, -0.42, -0.40, 0.85, 0.88, m.PAINT_DARK)
p.box(x0, x1, -0.42, -0.40, 1.48, 1.51, m.PAINT_DARK)
p.box(x0, x0 + 0.03, -0.42, -0.40, 0.88, 1.48, m.PAINT_DARK)
p.box(x1 - 0.03, x1, -0.42, -0.40, 0.88, 1.48, m.PAINT_DARK)
p.box(x0 + 0.03, x1 - 0.03, -0.415, -0.405, 0.88, 1.48, m.GLASS)
p.box(x1 - 0.08, x1 - 0.06, -0.45, -0.42, 1.10, 1.30, m.STEEL)
gate = p.build(origin=((x0 + x1) / 2, -0.41, 1.18))

p = Part("Control_Panel", m)
p.box(0.20, 0.55, -0.44, -0.37, 0.95, 1.40, m.PAINT_DARK)
p.box(0.23, 0.52, -0.442, -0.44, 1.15, 1.37, SCREEN)
p.cyl((0.27, -0.44, 1.02), (0.27, -0.455, 1.02), 0.016, material("Hijau", "#2E9E4F", 0, 0.4), seg=24)
p.build()

p = Part("Emergency_Stop", m)
p.estop((0.47, -0.44, 1.04), (0, -1, 0))
p.build(origin=(0.47, -0.44, 1.04))

p = Part("Hydraulic_Unit", m)
p.box(0.30, 1.10, 0.36, 0.60, 0.0, 0.55, m.PAINT_DARK)
p.cyl((0.50, 0.48, 0.55), (0.50, 0.48, 0.80), 0.09, m.PAINT, seg=32)    # motor pompa
p.build()

# ---------------------------------------------------------------------------
# Animasi: satu siklus injeksi
# ---------------------------------------------------------------------------
an = Animator([platen, part, ejector, screw, melt, gate])
F_CLOSE, F_INJ0, F_INJ1, F_HOLD, F_REC, F_OPEN, F_EJ, F_DROP, F_END = 24, 32, 56, 80, 150, 174, 186, 204, 216

an.offset(platen, "location", 0, [(0, 0.0), (F_CLOSE, OPEN), (F_REC, OPEN), (F_OPEN, 0.0)])
# injeksi: screw maju; holding: maju sedikit lagi; recovery: berputar sambil mundur
an.offset(screw, "location", 0, [(0, 0.0), (F_INJ0, 0.0), (F_INJ1, -STROKE), (F_HOLD, -STROKE - 0.004), (F_REC, 0.0)])
an.offset(screw, "rotation_euler", 0, [(0, 0.0), (F_HOLD, 0.0), (F_REC, 3 * TAU)])
an.keys(melt, "scale", 0, [(0, 1.0), (F_INJ0, 1.0), (F_INJ1, 0.001), (F_HOLD, 0.001), (F_REC, 1.0)])
an.keys(part, "scale", 2, [(0, 0.001), (F_INJ0, 0.001), (F_INJ1, 0.97), (F_HOLD, 1.0)])
# ejeksi lalu produk jatuh ke saluran
an.offset(ejector, "location", 0, [(0, 0.0), (F_OPEN, 0.0), (F_EJ, 0.03), (F_DROP, 0.03), (F_END, 0.0)])
an.offset(part, "location", 0, [(0, 0.0), (F_OPEN, 0.0), (F_EJ, 0.03), (F_DROP, 0.05)])
an.offset(part, "location", 2, [(0, 0.0), (F_EJ, 0.0), (F_EJ + 6, -0.05), (F_DROP, -0.52)])
an.offset(part, "rotation_euler", 1, [(0, 0.0), (F_EJ, 0.0), (F_DROP, 1.3)])
an.push("Injection_Cycle", [platen, screw, melt, part, ejector])

# Pintu pengaman dibuka lalu ditutup
an.offset(gate, "location", 0, [(0, 0.0), (24, 0.62), (48, 0.62), (72, 0.0)])
an.push("Safety_Gate", [gate])

export("injection_molding.glb", "injection_molding.blend")
