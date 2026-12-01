"""
Generator model 3D Mesin CNC Milling (vertical machining center, generik).

Jalankan:
    blender -b -P blender/cnc_milling.py
    python blender/cnc_milling.py         # bila modul bpy terpasang

Output: site/assets/models/cnc_milling.glb dan blender/cnc_milling.blend
Klip animasi: Spindle_Rotation, Door, Tool_Change, Slot_Program (frame 0 = posisi diam).

Konvensi: Z ke atas, operator di sisi -Y. Meja bergerak sumbu X, saddle sumbu Y,
spindle head sumbu Z. Program memakai titik nol benda kerja (G54) di tengah
permukaan atas benda kerja.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from common import TAU, Animator, Mats, Part, export, material, parent, reset_scene  # noqa: E402
from mathutils import Vector  # noqa: E402

reset_scene(frame_end=260)
m = Mats(paint="#D8DCDF", paint_dark="#3B4A5A")
SCREEN = material("Layar", "#1D3B5C", 0.2, 0.2)
GREEN = material("Hijau", "#2E9E4F", 0.0, 0.4)
ACCENT = material("Aksen", "#E36C1F", 0.1, 0.4)

SY = -0.20                    # sumbu spindle (Y) = garis tengah benda kerja
TOP = 1.02                    # permukaan atas benda kerja
TIP0 = TOP + 0.10             # ujung end mill saat diam (Z100 mm)
EM_R = 0.005                  # end mill Ø10
SLOT_D = 0.005

# ---------------------------------------------------------------------------
# Rangka mesin
# ---------------------------------------------------------------------------
p = Part("Base", m)
p.box(-0.80, 0.80, -0.55, 0.60, 0.0, 0.75, m.PAINT_DARK)
p.box(-0.60, 0.60, -0.50, -0.45, 0.70, 0.75, m.TRAY)                      # talang geram
p.build()

p = Part("Column", m)
p.box(-0.30, 0.30, 0.25, 0.60, 0.75, 2.10, m.PAINT_DARK)
for x in (-0.20, 0.20):
    p.box(x - 0.03, x + 0.03, 0.23, 0.25, 0.80, 2.05, m.STEEL)             # linear guide Z
p.build()

p = Part("Saddle", m)
p.box(-0.40, 0.40, -0.42, 0.22, 0.75, 0.85, m.PAINT_DARK)
saddle = p.build(origin=(0, -0.10, 0.80))

p = Part("Table", m)
p.box(-0.62, 0.62, -0.36, -0.04, 0.85, 0.92, m.STEEL_DARK)
for y in (-0.31, -0.20, -0.09):
    p.box(-0.62, 0.62, y - 0.008, y + 0.008, 0.9195, 0.9205, m.BLACK)
table = p.build(origin=(0, -0.20, 0.885))

p = Part("Vise", m)
p.box(-0.12, 0.12, -0.32, -0.08, 0.92, 0.98, m.BLUE)
p.box(-0.10, 0.10, -0.16, -0.12, 0.98, 1.01, m.BLUE)                      # rahang tetap
p.box(-0.10, 0.10, -0.28, -0.24, 0.98, 1.01, m.BLUE)                      # rahang gerak
for y in (-0.232, -0.168):
    p.box(-0.07, 0.07, y - 0.004, y + 0.004, 0.98, 0.99, m.STEEL)         # parallel
p.cyl((0, -0.32, 0.95), (0, -0.36, 0.95), 0.01, m.STEEL, seg=6)
vise = p.build(origin=(0, -0.20, 0.96))

# Benda kerja 120 x 80 x 30 dengan alur L (Ø10 x 5 mm)
WX0, WX1, WY0, WY1, WZ0 = -0.06, 0.06, -0.24, -0.16, 0.99
SZ = TOP - SLOT_D
p = Part("Workpiece", m)
p.box(WX0, WX1, WY0, WY1, WZ0, SZ, m.RAW)
for b in ((WX0, WX1, WY0, -0.225), (WX0, -0.045, -0.225, -0.215), (0.045, WX1, -0.225, WY1),
          (WX0, 0.035, -0.215, WY1), (0.035, 0.045, -0.175, WY1)):
    p.box(b[0], b[1], b[2], b[3], SZ, TOP, m.RAW)
p.box(-0.045, 0.045, -0.225, -0.215, SZ, SZ + 0.0002, m.MACHINED)           # dasar alur
p.box(0.035, 0.045, -0.215, -0.175, SZ, SZ + 0.0002, m.MACHINED)
wp = p.build(origin=(0, SY, (WZ0 + TOP) / 2))

p = Part("Slot_X_Layer", m)
p.box(-0.045, 0.045, -0.225, -0.215, SZ, TOP, m.RAW)
slot_x = p.build(origin=(0.045, -0.22, SZ))

p = Part("Slot_Y_Layer", m)
p.box(0.035, 0.045, -0.215, -0.175, SZ, TOP, m.RAW)
slot_y = p.build(origin=(0.04, -0.175, SZ))

parent(table, saddle)
parent(vise, table)
parent(wp, vise)
parent(slot_x, wp)
parent(slot_y, wp)

# ---------------------------------------------------------------------------
# Spindle head, spindle, tool holder, end mill
# ---------------------------------------------------------------------------
p = Part("Spindle_Head", m)
p.box(-0.20, 0.20, -0.30, 0.23, 1.30, 1.85, m.PAINT)
p.box(-0.20, 0.20, -0.302, -0.30, 1.60, 1.70, ACCENT)                      # garis aksen
p.cyl((0, SY, 1.28), (0, SY, 1.30), 0.08, m.PAINT_DARK)
head = p.build(origin=(0, 0, 1.55))

p = Part("Spindle_Motor", m)
p.cyl((0, 0.0, 1.85), (0, 0.0, 2.08), 0.11, m.PAINT_DARK, seg=48)
smotor = p.build(origin=(0, 0, 1.95))

p = Part("Spindle", m)
p.cyl((0, SY, 1.25), (0, SY, 1.28), 0.065, m.STEEL_DARK, seg=48)
for a in (0, 180):  # drive key
    ar = math.radians(a)
    c = Vector((0.045 * math.cos(ar), SY + 0.045 * math.sin(ar), 1.245))
    p.box(c.x - 0.008, c.x + 0.008, c.y - 0.008, c.y + 0.008, 1.24, 1.25, m.YELLOW)
spindle = p.build(origin=(0, SY, 1.26))

p = Part("Tool_Holder", m)
p.cyl((0, SY, 1.215), (0, SY, 1.25), 0.045, m.STEEL, seg=48)               # flens BT
p.cyl((0, SY, 1.17), (0, SY, 1.215), 0.018, m.STEEL, r2=0.03, seg=48)       # badan collet chuck
p.cyl((0, SY, 1.16), (0, SY, 1.17), 0.02, m.STEEL_DARK, seg=6)              # mur collet
holder = p.build(origin=(0, SY, 1.20))

p = Part("End_Mill", m)
p.cyl((0, SY, TIP0 + 0.02), (0, SY, 1.16), EM_R, m.HSS, seg=24)
p.cyl((0, SY, TIP0), (0, SY, TIP0 + 0.02), EM_R * 0.6, m.CARBIDE, seg=24)
from mathutils import Matrix  # noqa: E402
for a in (0, 45, 90, 135):
    M = (Matrix.Translation((0, SY, TIP0 + 0.01)) @ Matrix.Rotation(math.radians(a), 4, "Z")
         @ Matrix.Diagonal(Vector((2 * EM_R, 0.0022, 0.02, 1))))
    p.box_m(M, m.CARBIDE)
endmill = p.build(origin=(0, SY, TIP0 + 0.02))

p = Part("Coolant_Nozzles", m)
for sx in (-1, 1):
    pts = [Vector(v) for v in ((sx * 0.12, -0.25, 1.30), (sx * 0.12, -0.25, 1.22), (sx * 0.05, -0.23, 1.15))]
    for a, b in zip(pts, pts[1:]):
        p.cyl(a, b, 0.006, m.HOSE, seg=12)
        p.sphere(b, 0.0065, m.HOSE)
    p.cyl(pts[-1], pts[-1] + (pts[-1] - pts[-2]).normalized() * 0.015, 0.0035, m.YELLOW, seg=12)
nozzles = p.build(origin=(0, -0.24, 1.25))

for ch in (smotor, spindle, nozzles):
    parent(ch, head)
parent(holder, spindle)
parent(endmill, holder)

# ---------------------------------------------------------------------------
# Tool magazine (tipe carousel/umbrella) di sisi kiri kolom
# ---------------------------------------------------------------------------
MC = Vector((-0.52, -0.02, 1.78))
p = Part("Tool_Magazine", m)
p.cyl(MC + Vector((0, 0, -0.03)), MC + Vector((0, 0, 0.03)), 0.24, m.PAINT_DARK, seg=64)
p.cyl(MC + Vector((0, 0, 0.03)), MC + Vector((0, 0, 0.12)), 0.06, m.PAINT_DARK, seg=32)
for k in range(16):
    a = TAU * k / 16
    c = MC + Vector((math.cos(a), math.sin(a), 0)) * 0.205
    p.cyl(c + Vector((0, 0, -0.03)), c + Vector((0, 0, -0.07)), 0.03, m.STEEL, seg=24)
    p.cyl(c + Vector((0, 0, -0.07)), c + Vector((0, 0, -0.12)), 0.012, m.STEEL, seg=16)
    p.cyl(c + Vector((0, 0, -0.12)), c + Vector((0, 0, -0.16)), 0.004 + 0.002 * (k % 3), m.CARBIDE, seg=12)
mag = p.build(origin=MC)

p = Part("Magazine_Bracket", m)
p.box(-0.32, -0.29, -0.05, 0.05, 1.70, 1.95, m.PAINT_DARK)
p.box(-0.55, -0.30, -0.04, 0.02, 1.90, 1.95, m.PAINT_DARK)
p.build()

# ---------------------------------------------------------------------------
# Enclosure, pintu, panel kontrol, lampu sinyal, chip conveyor
# ---------------------------------------------------------------------------
p = Part("Enclosure", m)
p.box(-1.0, 1.0, 0.63, 0.65, 0.0, 2.2, m.PAINT)                            # dinding belakang
for sx in (-1, 1):
    x0, x1 = sorted((sx * 0.98, sx * 1.0))
    p.box(x0, x1, -0.75, 0.65, 0.0, 1.0, m.PAINT)                          # dinding samping bawah
    p.box(x0, x1, -0.75, 0.65, 1.0, 2.05, m.GLASS)                         # jendela samping
    p.box(x0, x1, -0.75, 0.65, 2.05, 2.2, m.PAINT)
    p.box(*sorted((sx * 0.65, sx * 1.0)), -0.76, -0.74, 0.0, 2.2, m.PAINT)  # panel depan tetap
p.box(-0.65, 0.65, -0.76, -0.74, 0.0, 0.85, m.PAINT)                       # panel depan bawah
p.box(-0.65, 0.65, -0.76, -0.74, 2.05, 2.2, m.PAINT_DARK)                   # header
p.box(-0.65, 0.65, -0.76, -0.74, 2.12, 2.17, ACCENT)
p.build()

doors = []
for name, x0, x1 in (("Door_Left", -0.65, 0.0), ("Door_Right", 0.0, 0.65)):
    p = Part(name, m)
    p.box(x0, x1, -0.80, -0.78, 0.85, 0.90, m.PAINT)
    p.box(x0, x1, -0.80, -0.78, 2.00, 2.05, m.PAINT)
    p.box(x0, x0 + 0.04, -0.80, -0.78, 0.90, 2.00, m.PAINT)
    p.box(x1 - 0.04, x1, -0.80, -0.78, 0.90, 2.00, m.PAINT)
    p.box(x0 + 0.04, x1 - 0.04, -0.795, -0.785, 0.90, 2.00, m.GLASS)
    hx = x1 - 0.07 if x0 < 0 else x0 + 0.07
    p.box(hx - 0.012, hx + 0.012, -0.83, -0.80, 1.25, 1.55, m.STEEL)        # pegangan
    doors.append(p.build(origin=((x0 + x1) / 2, -0.79, 1.45)))
door_l, door_r = doors

p = Part("Control_Panel", m)
p.box(0.68, 1.05, -0.88, -0.81, 1.05, 1.75, m.PAINT_DARK)
p.box(0.71, 1.02, -0.882, -0.88, 1.45, 1.70, SCREEN)                        # layar
for r in range(4):                                                         # tombol keyboard
    for c in range(8):
        x = 0.715 + c * 0.037
        z = 1.40 - r * 0.03
        p.box(x, x + 0.028, -0.886, -0.88, z - 0.02, z, m.PANEL)
p.cyl((0.74, -0.88, 1.13), (0.74, -0.895, 1.13), 0.02, GREEN, seg=24)       # cycle start
p.cyl((0.80, -0.88, 1.13), (0.80, -0.895, 1.13), 0.02, m.YELLOW, seg=24)    # feed hold
p.cyl((0.93, -0.88, 1.15), (0.93, -0.90, 1.15), 0.04, m.STEEL_DARK, seg=48)   # MPG
p.cyl((0.93, -0.90, 1.15), (0.93, -0.905, 1.15), 0.025, m.STEEL, seg=48)
p.cyl((0.95, -0.905, 1.165), (0.95, -0.925, 1.165), 0.005, m.BLACK, seg=12)
p.build()

p = Part("Emergency_Stop", m)
p.estop((1.00, -0.88, 1.20), (0, -1, 0))
p.build(origin=(1.00, -0.88, 1.20))

p = Part("Signal_Tower", m)
p.cyl((0.88, 0.50, 2.2), (0.88, 0.50, 2.25), 0.012, m.STEEL, seg=16)
for i, mat in enumerate((GREEN, m.YELLOW, m.RED)):
    p.cyl((0.88, 0.50, 2.25 + i * 0.045), (0.88, 0.50, 2.29 + i * 0.045), 0.03, mat, seg=24)
p.build()

p = Part("Chip_Conveyor", m)
p.box(1.0, 1.25, -0.10, 0.50, 0.25, 0.80, m.PAINT_DARK)
p.box(1.05, 1.45, -0.05, 0.25, 0.0, 0.25, m.TRAY)                           # bak geram
p.build()

# ---------------------------------------------------------------------------
# Animasi
# ---------------------------------------------------------------------------
an = Animator([spindle, saddle, table, head, slot_x, slot_y, door_l, door_r, mag])

# 1) Spindle berputar searah jarum jam dilihat dari atas (M03)
an.keys(spindle, "rotation_euler", 2, [(0, 0.0), (12, -2 * TAU)])
an.push("Spindle_Rotation", [spindle])

# 2) Pintu dibuka (memasang benda kerja) lalu ditutup
an.offset(door_l, "location", 0, [(0, 0.0), (24, -0.60), (48, -0.60), (72, 0.0)])
an.offset(door_r, "location", 0, [(0, 0.0), (24, 0.60), (48, 0.60), (72, 0.0)])
an.push("Door", [door_l, door_r])

# 3) Tool magazine berputar satu kantong (pemilihan pahat untuk ATC)
an.offset(mag, "rotation_euler", 2, [(0, 0.0), (24, TAU / 16), (36, TAU / 16), (60, 0.0)])
an.push("Tool_Change", [mag])

# 4) Program alur L: X-40 Y-20 -> Z-5 -> X40 -> Y20 (koordinat program dalam mm)
mm = 0.001
W = []          # (frame, X, Y, Z) posisi ujung pahat dalam koordinat program


def at(f, X, Y, Z):
    W.append((f, X, Y, Z))


at(0, 0, 0, 100)
at(24, -40, -20, 100)      # N40 G00 X-40 Y-20
at(36, -40, -20, 5)        # N50 G43 H01 Z5
at(60, -40, -20, -5)       # N70 G01 Z-5 F100
at(156, 40, -20, -5)       # N80 X40 F200
at(204, 40, 20, -5)        # N90 Y20
at(216, 40, 20, 100)       # N100 G00 Z100
at(240, 0, 0, 100)         # N110 X0 Y0
for f, X, Y, Z in W:
    an.offset(table, "location", 0, [(f, -X * mm)])
    an.offset(saddle, "location", 1, [(f, -Y * mm)])
    an.offset(head, "location", 2, [(f, (Z - 100) * mm)])
sx = lambda X: max(0.001, min(1.0, (45 - (X + 5)) / 90))
an.keys(slot_x, "scale", 0, [(0, 1.0), (36, 1.0), (60, sx(-40)), (156, 0.001)])
an.keys(slot_y, "scale", 1, [(0, 1.0), (156, 1.0), (204, 0.001)])
an.push("Slot_Program", [table, saddle, head, slot_x, slot_y])

export("cnc_milling.glb", "cnc_milling.blend")
