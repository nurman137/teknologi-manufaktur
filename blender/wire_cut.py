"""
Generator model 3D Mesin Wire Cut (Wire EDM, generik).

Jalankan:
    blender -b -P blender/wire_cut.py
    python blender/wire_cut.py            # bila modul bpy terpasang

Output: site/assets/models/wire_cut.glb dan blender/wire_cut.blend
Klip animasi: Spindle_Rotation (+ Spindle_Rotation_Wire), Tank_Fill, Wire_Cutting
(frame 0 = posisi diam).

Konvensi: Z ke atas, operator di sisi -Y. Kawat tegak di (0, 0) antara guide atas dan
bawah. Meja (X/Y) menggerakkan benda kerja. Titik awal program = lubang start di (0, 0).
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from common import TAU, Animator, Mats, Part, export, glass, material, parent, reset_scene  # noqa: E402

reset_scene(frame_end=240)
m = Mats(paint="#DCE1E5", paint_dark="#34495E")
BRASS = material("Kawat_Kuningan", "#D4A83A", 0.9, 0.3)
WATER = glass("Air_Deionisasi", "#5DADE2", 0.28)
SCREEN = material("Layar", "#1D3B5C", 0.2, 0.2)
ACCENT = material("Aksen", "#16A085", 0.1, 0.4)

WZ0, WZ1 = 1.06, 1.09          # pelat benda kerja (tebal 30 mm)
LOW_Z, UP_Z = 1.04, 1.14        # ujung guide bawah & atas
G = 0.003                       # lebar alur potong (diperbesar)
# kontur (koordinat pelat; lubang start di 0,0): pendekatan ke (0.02, 0) lalu persegi 120 x 80
A0 = (0.0, 0.0)
C = [(0.02, 0.0), (0.14, 0.0), (0.14, 0.08), (0.02, 0.08)]
TANK_Z0, TANK_Z1 = 0.82, 1.13

# ---------------------------------------------------------------------------
# Rangka, kolom, lengan atas & bawah
# ---------------------------------------------------------------------------
p = Part("Base", m)
p.box(-0.70, 0.70, -0.50, 0.65, 0.0, 0.80, m.PAINT_DARK)
p.build()

p = Part("Column", m)
p.box(-0.25, 0.25, 0.40, 0.65, 0.80, 1.90, m.PAINT)
p.box(-0.25, 0.25, 0.398, 0.40, 1.70, 1.74, ACCENT)
p.build()

p = Part("Upper_Arm", m)
p.box(-0.12, 0.12, -0.06, 0.42, 1.45, 1.62, m.PAINT)                       # lengan atas (sumbu U/V)
p.box(-0.05, 0.05, -0.05, 0.05, UP_Z + 0.03, 1.45, m.PAINT_DARK)           # kepala guide atas
p.cyl((0, 0, UP_Z), (0, 0, UP_Z + 0.03), 0.012, m.STEEL, r2=0.03, seg=32)  # nozzle flushing atas
p.build()

p = Part("Lower_Arm", m)
p.box(-0.05, 0.05, 0.0, 0.42, 0.96, 1.01, m.PAINT_DARK)
p.cyl((0, 0, 1.01), (0, 0, LOW_Z), 0.03, m.STEEL, r2=0.012, seg=32)        # nozzle flushing bawah
p.build()

p = Part("Wire", m)
p.cyl((0, 0, LOW_Z - 0.01), (0, 0, UP_Z + 0.01), 0.0013, BRASS, seg=12)
p.cyl((0, 0, 1.45), (0, 0, 1.62), 0.0013, BRASS, seg=8)                    # jalur kawat di dalam kepala
p.cyl((0, 0, 1.62), (-0.32, 0.40, 1.66), 0.0013, BRASS, seg=8)
p.cyl((0, 0.0, 0.96), (0, 0.42, 0.96), 0.0013, BRASS, seg=8)              # kawat bekas ke belakang
p.build()

p = Part("Wire_Marks", m)
z = LOW_Z
while z < UP_Z - 0.004:
    p.box(-0.0016, 0.0016, -0.0016, 0.0016, z, z + 0.002, m.STEEL_DARK)
    z += 0.008
marks = p.build(origin=(0, 0, LOW_Z))

p = Part("Wire_Spool", m)
p.box(-0.26, -0.25, 0.42, 0.50, 1.55, 1.75, m.PAINT_DARK)
p.cyl((-0.40, 0.45, 1.66), (-0.26, 0.45, 1.66), 0.008, m.STEEL, seg=16)
p.cyl((-0.38, 0.45, 1.66), (-0.29, 0.45, 1.66), 0.06, BRASS, seg=48)
for x in (-0.385, -0.29):
    p.cyl((x, 0.45, 1.66), (x + 0.005, 0.45, 1.66), 0.085, m.STEEL_DARK, seg=48)
p.box(-0.338, -0.332, 0.45, 0.455, 1.70, 1.74, m.RED)                        # penanda putaran
spool = p.build(origin=(-0.335, 0.45, 1.66))

p = Part("Waste_Bin", m)
p.box(0.30, 0.60, 0.45, 0.65, 0.0, 0.45, m.STEEL_DARK)
p.build()

# ---------------------------------------------------------------------------
# Tangki kerja, meja XY, benda kerja
# ---------------------------------------------------------------------------
p = Part("Work_Tank", m)
p.box(-0.56, 0.56, -0.40, 0.34, TANK_Z0 - 0.02, TANK_Z0, m.STEEL_DARK)
for (x0, x1, y0, y1) in ((-0.56, -0.54, -0.40, 0.34), (0.54, 0.56, -0.40, 0.34), (-0.56, 0.56, 0.32, 0.34)):
    p.box(x0, x1, y0, y1, TANK_Z0, TANK_Z1 + 0.02, m.STEEL_DARK)
p.box(-0.56, 0.56, -0.40, -0.38, TANK_Z0, TANK_Z1 + 0.02, m.GLASS)          # dinding depan transparan
p.build()

p = Part("Dielectric", m)
p.box(-0.539, 0.539, -0.379, 0.319, TANK_Z0, TANK_Z1, WATER)
water = p.build(origin=(0, -0.03, TANK_Z0))

p = Part("XY_Table", m)
for x in (-0.30, 0.26):
    p.box(x, x + 0.04, -0.28, 0.26, 1.02, WZ0, m.STEEL)                    # bilah penyangga
p.box(-0.30, 0.30, -0.30, -0.26, 1.02, WZ0, m.STEEL)
p.box(-0.30, 0.30, 0.22, 0.26, 1.04, WZ0, m.STEEL)
for x in (-0.31, 0.29):                                                      # kaki ke rangka
    p.box(x, x + 0.02, -0.30, 0.26, TANK_Z0, 1.02, m.STEEL_DARK)
table = p.build(origin=(0, 0, 1.04))

# benda kerja: pelat dengan lubang start, alur, dan potongan
x_lo, x_hi, y_lo, y_hi = -0.24, 0.28, -0.10, 0.18
cx0, cx1, cy0, cy1 = C[0][0], C[1][0], C[0][1], C[2][1]
h = G / 2
p = Part("Workpiece", m)
p.box(x_lo, x_hi, y_lo, cy0 - h, WZ0, WZ1, m.RAW)
p.box(x_lo, x_hi, cy1 + h, y_hi, WZ0, WZ1, m.RAW)
p.box(cx1 + h, x_hi, cy0 - h, cy1 + h, WZ0, WZ1, m.RAW)
p.box(x_lo, -0.004, cy0 - h, cy0 + h, WZ0, WZ1, m.RAW)                       # kiri lubang start
p.box(x_lo, cx0 - h, cy0 + h, cy1 + h, WZ0, WZ1, m.RAW)
p.cyl((0, 0, WZ0), (0, 0, WZ1), 0.004, m.BLACK, seg=16)                     # lubang start (gelap)
wp = p.build(origin=(0.02, 0.04, (WZ0 + WZ1) / 2))

p = Part("Cut_Part", m)
p.box(cx0 + h, cx1 - h, cy0 + h, cy1 - h, WZ0, WZ1, m.RAW)
for x in (cx0 + h, cx1 - h - 0.0003):
    p.box(x, x + 0.0003, cy0 + h, cy1 - h, WZ0, WZ1, m.STEEL_DARK)
part = p.build(origin=((cx0 + cx1) / 2, (cy0 + cy1) / 2, (WZ0 + WZ1) / 2))

PATH = [(A0, C[0]), (C[0], C[1]), (C[1], C[2]), (C[2], C[3]), (C[3], C[0])]
kerfs = []
for i, ((ax, ay), (bx, by)) in enumerate(PATH):
    p = Part(f"Kerf_{i + 1}", m)
    x0, x1 = min(ax, bx), max(ax, bx)
    y0, y1 = min(ay, by), max(ay, by)
    if i == 0:
        x0 += 0.004
    p.box(x0 - (0 if i == 0 else h), x1 + h, y0 - h, y1 + h, WZ0, WZ1, m.RAW)
    ox = bx + (h if bx > ax else -h if bx < ax else 0)
    oy = by + (h if by > ay else -h if by < ay else 0)
    kerfs.append(p.build(origin=(ox, oy, (WZ0 + WZ1) / 2)))

parent(wp, table)
parent(part, wp)
for kf in kerfs:
    parent(kf, wp)

# ---------------------------------------------------------------------------
# Unit dielektrik, generator & panel
# ---------------------------------------------------------------------------
p = Part("Dielectric_Unit", m)
p.box(0.80, 1.25, -0.30, 0.50, 0.0, 0.75, m.PAINT)
p.cyl((0.92, 0.0, 0.75), (0.92, 0.0, 1.10), 0.07, m.STEEL, seg=32)          # filter
p.cyl((1.12, 0.0, 0.75), (1.12, 0.0, 1.15), 0.08, m.BLUE, seg=32)           # resin deionisasi
p.build()

p = Part("Generator_Cabinet", m)
p.box(-1.25, -0.85, -0.30, 0.50, 0.0, 1.60, m.PAINT)
p.box(-1.25, -0.85, -0.302, -0.30, 1.40, 1.45, ACCENT)
p.build()

p = Part("Control_Panel", m)
p.box(-1.20, -0.90, -0.36, -0.30, 0.95, 1.35, m.PAINT_DARK)
p.box(-1.17, -0.93, -0.362, -0.36, 1.10, 1.32, SCREEN)
p.cyl((-1.12, -0.36, 1.00), (-1.12, -0.375, 1.00), 0.016, material("Hijau", "#2E9E4F", 0, 0.4), seg=24)
p.build()

p = Part("Emergency_Stop", m)
p.estop((-0.97, -0.36, 1.00), (0, -1, 0))
p.build(origin=(-0.97, -0.36, 1.00))

# ---------------------------------------------------------------------------
# Animasi
# ---------------------------------------------------------------------------
an = Animator([spool, marks, water, table, part] + kerfs)

# 1) Kawat berjalan: spool berputar, tanda pada kawat bergerak turun
an.keys(spool, "rotation_euler", 0, [(0, 0.0), (24, TAU / 2)])
an.push("Spindle_Rotation", [spool])
an.offset(marks, "location", 2, [(0, 0.0), (3, -0.008)])
an.push("Spindle_Rotation_Wire", [marks])

# 2) Tangki diisi air deionisasi
an.keys(water, "scale", 2, [(0, 1.0), (1, 0.001), (60, 1.0)])
an.push("Tank_Fill", [water])

# 3) Memotong: meja bergerak sehingga kawat mengikuti kontur
lens = [abs(b[0] - a[0]) + abs(b[1] - a[1]) for a, b in PATH]
f = 12
FR = 170
an.offset(table, "location", 0, [(0, 0.0), (f, 0.0)])
an.offset(table, "location", 1, [(0, 0.0), (f, 0.0)])
for i, ((ax, ay), (bx, by)) in enumerate(PATH):
    df = round(FR * lens[i] / sum(lens))
    axis = 0 if ay == by else 1
    an.keys(kerfs[i], "scale", axis, [(0, 1.0), (f, 1.0), (f + df, 0.001)])
    f += df
    an.offset(table, "location", 0, [(f, -bx)])
    an.offset(table, "location", 1, [(f, -by)])
f_cut = f
an.offset(part, "location", 2, [(0, 0.0), (f_cut, 0.0), (f_cut + 10, -0.012)])   # potongan terlepas dari pelat
an.offset(part, "rotation_euler", 0, [(0, 0.0), (f_cut, 0.0), (f_cut + 10, 0.15)])
an.offset(table, "location", 0, [(f_cut + 12, -C[0][0]), (f_cut + 30, 0.0)])
an.offset(table, "location", 1, [(f_cut + 12, -C[0][1]), (f_cut + 30, 0.0)])
an.push("Wire_Cutting", [table, part] + kerfs)
print("Cutting frames:", f_cut, f_cut + 30)

export("wire_cut.glb", "wire_cut.blend")
