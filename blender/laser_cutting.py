"""
Generator model 3D Mesin Laser Cutting Metal (fiber laser flatbed, generik).

Jalankan:
    blender -b -P blender/laser_cutting.py
    python blender/laser_cutting.py       # bila modul bpy terpasang

Output: site/assets/models/laser_cutting.glb dan blender/laser_cutting.blend
Klip animasi: Load_Sheet, Cutting, Part_Removal (frame 0 = posisi diam).

Konvensi: Z ke atas, operator di sisi -Y. Gantry bergerak sumbu X, cutting head
sumbu Y (pada gantry) dan sumbu Z. Kontur yang dipotong: persegi panjang
240 x 160 mm di tengah pelat (lebar kerf diperbesar agar terlihat).
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from common import Animator, Mats, Part, export, glass, material, parent, reset_scene  # noqa: E402

reset_scene(frame_end=240)
m = Mats(paint="#E9ECEF", paint_dark="#2E3A46")
LASER = material("Sinar_Laser", "#FF2D55", 0.0, 0.2)
SAFETY = glass("Kaca_Pengaman_Laser", "#3FA34D", 0.3)
SCREEN = material("Layar", "#1D3B5C", 0.2, 0.2)
ACCENT = material("Aksen", "#1F6FEB", 0.1, 0.4)
GAS_O2 = material("Tabung_O2", "#2E7D4F", 0.2, 0.4)
GAS_N2 = material("Tabung_N2", "#2B2B2B", 0.2, 0.4)

SLAT_TOP = 0.76
T = 0.003                    # tebal pelat
SHEET_TOP = SLAT_TOP + T
HX, HY = 0.12, 0.08          # setengah ukuran kontur
G = 0.003                    # lebar kerf (diperbesar)
NOZ_UP = SHEET_TOP + 0.04    # ujung nozzle saat diam
NOZ_CUT = SHEET_TOP + 0.008  # jarak nozzle saat memotong (diperbesar)

# ---------------------------------------------------------------------------
# Rangka, meja slat, rel
# ---------------------------------------------------------------------------
p = Part("Machine_Bed", m)
p.box(-0.78, 0.78, -0.48, 0.48, 0.0, 0.62, m.PAINT_DARK)
p.box(-0.78, 0.78, -0.48, 0.48, 0.62, 0.70, m.PAINT)
for y in (-0.52, 0.52):
    p.box(-0.80, 0.80, y - 0.04, y + 0.04, 0.0, 0.86, m.PAINT)              # dinding rel gantry
    p.box(-0.78, 0.78, y - 0.015, y + 0.015, 0.86, 0.875, m.STEEL)          # linear guide X
p.build()

p = Part("Slat_Table", m)
for i in range(29):
    x = -0.70 + i * 0.05
    p.box(x - 0.002, x + 0.002, -0.44, 0.44, 0.70, SLAT_TOP - 0.006, m.STEEL_DARK)
    for k in range(22):   # puncak gerigi slat
        y = -0.43 + k * 0.04
        p.box(x - 0.002, x + 0.002, y - 0.004, y + 0.004, SLAT_TOP - 0.006, SLAT_TOP, m.STEEL_DARK)
p.build()

# ---------------------------------------------------------------------------
# Pelat, potongan, dan kerf
# ---------------------------------------------------------------------------
z0, z1 = SLAT_TOP, SHEET_TOP
p = Part("Sheet_Metal", m)
ox, oy = HX + G / 2, HY + G / 2
p.box(-0.40, 0.40, -0.30, -oy, z0, z1, m.STEEL)
p.box(-0.40, 0.40, oy, 0.30, z0, z1, m.STEEL)
p.box(-0.40, -ox, -oy, oy, z0, z1, m.STEEL)
p.box(ox, 0.40, -oy, oy, z0, z1, m.STEEL)
sheet = p.build(origin=(0, 0, (z0 + z1) / 2))

ix, iy = HX - G / 2, HY - G / 2
p = Part("Cut_Part", m)
p.box(-ix, ix, -iy, iy, z0, z1, m.STEEL)
for x in (-ix, ix - 0.0003):   # tepi potong lebih gelap (oksidasi)
    p.box(x, x + 0.0003, -iy, iy, z0, z1, m.STEEL_DARK)
part = p.build(origin=(0, 0, (z0 + z1) / 2))

# kerf: [titik awal, titik akhir] tiap sisi kontur, searah lintasan
PATH = [((-HX, -HY), (HX, -HY)), ((HX, -HY), (HX, HY)), ((HX, HY), (-HX, HY)), ((-HX, HY), (-HX, -HY))]
kerfs = []
for i, ((ax, ay), (bx, by)) in enumerate(PATH):
    p = Part(f"Kerf_{i + 1}", m)
    w = G / 2
    p.box(min(ax, bx) - w, max(ax, bx) + w, min(ay, by) - w, max(ay, by) + w, z0, z1, m.STEEL)
    kerfs.append(p.build(origin=(bx + (w if bx > ax else -w if bx < ax else 0),
                                 by + (w if by > ay else -w if by < ay else 0), (z0 + z1) / 2)))
parent(part, sheet)
for k in kerfs:
    parent(k, sheet)

# ---------------------------------------------------------------------------
# Gantry, cutting head, sinar laser
# ---------------------------------------------------------------------------
GZ = 1.00
p = Part("Gantry", m)
p.box(-0.06, 0.06, -0.56, 0.56, GZ, GZ + 0.09, m.PAINT)
p.box(-0.06, 0.06, -0.56, 0.56, GZ + 0.03, GZ + 0.04, ACCENT)
for y in (-0.52, 0.52):
    p.box(-0.08, 0.08, y - 0.04, y + 0.04, 0.875, GZ, m.PAINT_DARK)
p.box(-0.062, -0.06, -0.50, 0.50, GZ + 0.01, GZ + 0.025, m.STEEL)        # rel sumbu Y
gantry = p.build(origin=(0, 0, GZ + 0.045))

p = Part("Cutting_Head", m)
p.box(-0.11, -0.06, -0.05, 0.05, GZ - 0.02, GZ + 0.10, m.PAINT_DARK)     # carriage Y/Z
p.cyl((-0.085, 0, GZ - 0.02), (-0.085, 0, NOZ_UP + 0.06), 0.03, m.PAINT, seg=32)    # badan optik
p.cyl((-0.085, 0, NOZ_UP + 0.06), (-0.085, 0, NOZ_UP + 0.012), 0.022, m.STEEL, r2=0.012, seg=32)
p.cyl((-0.085, 0, NOZ_UP), (-0.085, 0, NOZ_UP + 0.012), 0.004, m.CARBIDE, r2=0.009, seg=32)   # nozzle
p.cyl((-0.085, 0, GZ + 0.10), (-0.085, 0, GZ + 0.13), 0.012, m.YELLOW, seg=16)       # konektor fiber
head = p.build(origin=(-0.085, 0, NOZ_UP))

p = Part("Laser_Beam", m)
p.cyl((-0.085, 0, z0 - 0.004), (-0.085, 0, NOZ_UP), 0.0016, LASER, seg=12)
beam = p.build(origin=(-0.085, 0, NOZ_UP))
beam.scale = (0.001, 0.001, 0.001)
parent(head, gantry)
parent(beam, head)

# ---------------------------------------------------------------------------
# Kabin pengaman, sumber laser, chiller, gas, panel, ekstraksi asap
# ---------------------------------------------------------------------------
p = Part("Enclosure", m)
p.box(-0.86, 0.86, 0.60, 0.62, 0.0, 1.30, m.PAINT)
for x0, x1 in ((-0.86, -0.84), (0.84, 0.86)):
    p.box(x0, x1, -0.62, 0.62, 0.86, 1.30, SAFETY)
p.box(-0.86, 0.86, -0.62, 0.62, 1.28, 1.30, SAFETY)                       # atap
p.box(-0.86, 0.86, -0.62, -0.60, 1.18, 1.30, m.PAINT)
p.box(-0.86, 0.86, -0.62, -0.60, 1.22, 1.25, ACCENT)
p.build()

p = Part("Front_Door", m)
p.box(-0.84, 0.84, -0.66, -0.64, 0.86, 0.89, m.PAINT)
p.box(-0.84, 0.84, -0.66, -0.64, 1.15, 1.18, m.PAINT)
p.box(-0.82, 0.82, -0.655, -0.645, 0.89, 1.15, SAFETY)
p.box(-0.20, 0.20, -0.69, -0.66, 1.12, 1.14, m.STEEL)
door = p.build(origin=(0, -0.65, 1.02))

p = Part("Laser_Source", m)
p.box(0.95, 1.30, -0.30, 0.30, 0.0, 1.00, m.PAINT)
p.box(0.95, 1.30, -0.302, -0.30, 0.70, 0.95, ACCENT)
p.cyl((1.12, 0.30, 1.00), (1.12, 0.60, 1.40), 0.012, m.YELLOW, seg=12)    # kabel fiber
p.cyl((1.12, 0.60, 1.40), (0.10, 0.60, 1.40), 0.012, m.YELLOW, seg=12)
p.build()

p = Part("Chiller", m)
p.box(0.95, 1.30, 0.40, 0.80, 0.0, 0.80, m.PAINT)
p.box(0.97, 1.28, 0.398, 0.40, 0.55, 0.75, m.STEEL_DARK)
p.build()

p = Part("Assist_Gas", m)
for x, mat in ((-0.95, GAS_O2), (-0.80, GAS_N2)):
    p.cyl((x, 0.80, 0.0), (x, 0.80, 1.25), 0.09, mat, seg=32)
    p.sphere((x, 0.80, 1.25), 0.09, mat)
    p.cyl((x, 0.80, 1.34), (x, 0.80, 1.40), 0.02, m.STEEL, seg=16)
p.build()

p = Part("Fume_Extraction", m)
p.box(-0.78, -0.60, 0.48, 0.62, 0.10, 0.60, m.STEEL_DARK)
p.cyl((-0.69, 0.62, 0.40), (-0.69, 0.95, 0.40), 0.08, m.STEEL, seg=32)
p.build()

p = Part("Control_Panel", m)
p.box(0.55, 0.85, -0.80, -0.72, 0.95, 1.40, m.PAINT_DARK)
p.box(0.58, 0.82, -0.802, -0.80, 1.15, 1.37, SCREEN)
p.cyl((0.62, -0.80, 1.02), (0.62, -0.815, 1.02), 0.018, material("Hijau", "#2E9E4F", 0, 0.4), seg=24)
p.box(0.70, 0.71, -0.80, -0.72, 0.0, 0.95, m.STEEL)
p.build()

p = Part("Emergency_Stop", m)
p.estop((0.78, -0.80, 1.04), (0, -1, 0))
p.build(origin=(0.78, -0.80, 1.04))

# ---------------------------------------------------------------------------
# Animasi
# ---------------------------------------------------------------------------
an = Animator([sheet, part, gantry, head, beam] + kerfs)
HX0 = -0.085                       # posisi X nozzle saat gantry diam


def nozzle(f, x, y, z):
    an.offset(gantry, "location", 0, [(f, x - HX0)])
    an.offset(head, "location", 1, [(f, y)])
    an.offset(head, "location", 2, [(f, z - NOZ_UP)])


def beam_on(f0, f1):
    for i in range(3):
        an.keys(beam, "scale", i, [(0, 0.001), (f0, 0.001), (f0 + 1, 1.0), (f1, 1.0), (f1 + 1, 0.001)])


# 1) Memasukkan pelat baru ke meja
an.offset(sheet, "location", 0, [(0, 0.0), (1, 0.95), (40, 0.0)])
an.push("Load_Sheet", [sheet])

# 2) Memotong kontur persegi panjang (pierce di sudut, lalu 4 sisi)
nozzle(0, HX0, 0, NOZ_UP)
nozzle(24, -HX, -HY, NOZ_UP)
nozzle(32, -HX, -HY, NOZ_CUT)
nozzle(44, -HX, -HY, NOZ_CUT)          # pierce
f = 44
lens = [abs(b[0] - a[0]) + abs(b[1] - a[1]) for a, b in PATH]
for i, ((ax, ay), (bx, by)) in enumerate(PATH):
    df = round(160 * lens[i] / sum(lens))
    k = kerfs[i]
    axis = 0 if ay == by else 1
    an.keys(k, "scale", axis, [(0, 1.0), (f, 1.0), (f + df, 0.001)])
    f += df
    nozzle(f, bx, by, NOZ_CUT)
beam_on(32, f)
nozzle(f + 8, -HX, -HY, NOZ_UP)
nozzle(f + 30, HX0, 0, NOZ_UP)
an.push("Cutting", [gantry, head, beam] + kerfs)
print("Cutting frames:", f + 30)

# 3) Mengambil potongan
an.offset(part, "location", 2, [(0, 0.0), (24, 0.08), (36, 0.08)])
an.offset(part, "location", 1, [(0, 0.0), (24, 0.0), (48, -0.22)])
an.offset(part, "location", 2, [(48, 0.12)])
an.push("Part_Removal", [part])

export("laser_cutting.glb", "laser_cutting.blend")
