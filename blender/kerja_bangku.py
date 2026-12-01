"""
Generator model 3D Kerja Bangku (bench work): meja kerja, ragum, dan perkakas tangan.

Jalankan:
    blender -b -P blender/kerja_bangku.py
    python blender/kerja_bangku.py        # bila modul bpy terpasang

Output: site/assets/models/kerja_bangku.glb dan blender/kerja_bangku.blend
Klip animasi: Vise_Clamp, Marking, Sawing, Filing, Punching
(frame 0 setiap klip = posisi diam; perkakas mulai dari tempatnya di meja).

Konvensi: Z ke atas, operator di sisi -Y. Benda kerja (pelat 240 x 15 x 60 mm)
dijepit ragum dengan panjang sejajar sumbu X.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from common import TAU, Animator, Mats, Part, export, material, parent, reset_scene  # noqa: E402
from mathutils import Vector  # noqa: E402

reset_scene(frame_end=170)
m = Mats(paint="#3E6E8E", paint_dark="#2C4F66")
WOOD = material("Kayu", "#B98A5A", 0.0, 0.7)
GRANITE = material("Granit", "#2B2D31", 0.1, 0.35)
HANDLE = material("Gagang_Kayu", "#8A5A33", 0.0, 0.6)
FRAME_RED = material("Rangka_Gergaji", "#C0392B", 0.2, 0.4)

BENCH_Z = 0.85
# Benda kerja
WX0, WX1 = -0.52, -0.28
WY0, WY1 = -0.395, -0.38
WZ0, WZ1 = 0.97, 1.03
WYC = (WY0 + WY1) / 2
CUT_X = -0.31
KERF = 0.004
FILE_D = 0.002
PUNCH_X = -0.45

# ---------------------------------------------------------------------------
# Meja kerja
# ---------------------------------------------------------------------------
p = Part("Workbench", m)
p.box(-0.90, 0.90, -0.40, 0.40, 0.80, BENCH_Z, WOOD)
for x in (-0.84, 0.84):
    for y in (-0.34, 0.34):
        p.box(x - 0.03, x + 0.03, y - 0.03, y + 0.03, 0.0, 0.80, m.PAINT)
p.box(-0.86, 0.86, -0.36, 0.36, 0.14, 0.17, m.PAINT_DARK)                # rak bawah
p.box(-0.86, 0.86, -0.37, -0.31, 0.72, 0.80, m.PAINT)                    # apron depan
p.box(0.20, 0.80, -0.372, -0.37, 0.735, 0.79, m.PAINT_DARK)               # laci
p.box(0.45, 0.55, -0.385, -0.372, 0.755, 0.77, m.STEEL)
p.build()

# ---------------------------------------------------------------------------
# Ragum meja (bench vise)
# ---------------------------------------------------------------------------
p = Part("Bench_Vise", m)
p.box(-0.53, -0.37, -0.36, -0.22, BENCH_Z, 0.87, m.PAINT_DARK)           # dudukan
p.box(-0.51, -0.39, -0.60, -0.30, BENCH_Z, 0.90, m.PAINT)                # badan / pemandu
p.box(-0.56, -0.34, -0.37, -0.30, 0.90, 1.00, m.PAINT)                   # rahang tetap
p.box(-0.55, -0.35, -0.38, -0.37, 0.95, 1.00, m.STEEL)                   # pelat rahang
p.box(-0.40, -0.34, -0.30, -0.24, 0.90, 0.96, m.PAINT)                   # landasan kecil
p.build()

p = Part("Vise_Movable_Jaw", m)
p.box(-0.56, -0.34, -0.46, -0.395, 0.90, 1.00, m.PAINT)
p.box(-0.55, -0.35, -0.395, -0.385, 0.95, 1.00, m.STEEL)
p.box(-0.49, -0.41, -0.62, -0.46, 0.90, 0.95, m.PAINT)                   # batang luncur
p.cyl((-0.45, -0.62, 0.925), (-0.45, -0.64, 0.925), 0.02, m.STEEL)
jaw = p.build(origin=(-0.45, -0.43, 0.95))

p = Part("Vise_Handle", m)
p.cyl((-0.45, -0.64, 0.925), (-0.45, -0.66, 0.925), 0.014, m.STEEL)
p.cyl((-0.56, -0.655, 0.925), (-0.34, -0.655, 0.925), 0.007, m.STEEL, seg=12)
p.sphere((-0.56, -0.655, 0.925), 0.012, m.STEEL)
p.sphere((-0.34, -0.655, 0.925), 0.012, m.STEEL)
vhandle = p.build(origin=(-0.45, -0.655, 0.925))
parent(vhandle, jaw)

# ---------------------------------------------------------------------------
# Benda kerja dan lapisan hasil kerja
# ---------------------------------------------------------------------------
p = Part("Workpiece", m)
p.box(WX0, CUT_X - KERF / 2, WY0, WY1, WZ0, WZ1 - FILE_D, m.RAW)
p.box(WX0, CUT_X - KERF / 2, WY0, WY1, WZ1 - FILE_D, WZ1 - FILE_D + 0.0002, m.MACHINED)
p.box(CUT_X - KERF / 2 - 0.0002, CUT_X - KERF / 2, WY0 + 0.0002, WY1 - 0.0002, WZ0, WZ1 - FILE_D, m.MACHINED)
wp = p.build(origin=(-0.40, WYC, (WZ0 + WZ1) / 2))

p = Part("File_Layer", m)
p.box(WX0, CUT_X - KERF / 2, WY0, WY1, WZ1 - FILE_D, WZ1, m.RAW)
file_layer = p.build(origin=((WX0 + CUT_X) / 2, WYC, WZ1 - FILE_D))

p = Part("Kerf_Layer", m)
p.box(CUT_X - KERF / 2, CUT_X + KERF / 2, WY0, WY1, WZ0, WZ1, m.RAW)
kerf = p.build(origin=(CUT_X, WYC, WZ0))

p = Part("Offcut", m)
p.box(CUT_X + KERF / 2, WX1, WY0, WY1, WZ0, WZ1, m.RAW)
p.box(CUT_X + KERF / 2, CUT_X + KERF / 2 + 0.0002, WY0 + 0.0002, WY1 - 0.0002, WZ0, WZ1, m.MACHINED)
offcut = p.build(origin=((CUT_X + WX1) / 2, WYC, (WZ0 + WZ1) / 2))

p = Part("Scribed_Line", m)
p.box(CUT_X - 0.0005, CUT_X + 0.0005, WY0 - 0.0006, WY0, WZ0, WZ1, m.BLACK)
line = p.build(origin=(CUT_X, WY0, WZ1))

p = Part("Punch_Mark", m)
p.cyl((PUNCH_X, WYC, WZ1), (PUNCH_X, WYC, WZ1 + 0.0004), 0.0018, m.BLACK, seg=16)
mark = p.build(origin=(PUNCH_X, WYC, WZ1))

for ch in (file_layer, kerf, offcut, line, mark):
    parent(ch, wp)
line.scale = (1, 1, 0.001)        # belum digores
mark.scale = (0.001, 0.001, 0.001)

# ---------------------------------------------------------------------------
# Perkakas tangan (geometri dibuat dalam posisi kerja, lalu diletakkan di meja)
# ---------------------------------------------------------------------------
def place(ob, loc, rot):
    ob.location = Vector(loc)
    ob.rotation_euler = rot
    return ob


# Gergaji tangan: pita sepanjang sumbu Y lokal, gigi menghadap bawah (z = 0)
p = Part("Hacksaw", m)
p.box(-0.0006, 0.0006, -0.15, 0.15, 0.0, 0.012, m.STEEL)
p.box(-0.006, 0.006, -0.17, 0.17, 0.095, 0.11, FRAME_RED)
for y0, y1 in ((-0.17, -0.155), (0.155, 0.17)):
    p.box(-0.006, 0.006, y0, y1, 0.0, 0.11, FRAME_RED)
p.box(-0.013, 0.013, -0.24, -0.17, 0.0, 0.07, m.BLACK)                   # pegangan
p.cyl((0, 0.17, 0.006), (0, 0.19, 0.006), 0.008, m.STEEL, seg=12)       # mur penegang
p.box(-0.02, 0.02, 0.188, 0.193, 0.0, 0.012, m.STEEL)
saw = place(p.build(), (0.32, -0.08, BENCH_Z + 0.013), (0, math.pi / 2, 0))

# Kikir: datar, panjang sepanjang X lokal, gagang di +X
p = Part("Flat_File", m)
p.box(-0.15, 0.10, -0.012, 0.012, -0.003, 0.003, m.STEEL_DARK)
for i in range(40):   # kesan alur gigi kikir
    x = -0.145 + i * 0.006
    p.box(x, x + 0.0015, -0.0122, 0.0122, 0.003, 0.0034, m.STEEL)
p.cyl((0.10, 0, 0), (0.12, 0, 0), 0.006, m.STEEL, seg=12)
p.cyl((0.12, 0, 0), (0.22, 0, 0), 0.014, HANDLE, seg=24)
ffile = place(p.build(), (-0.05, -0.25, BENCH_Z + 0.0035), (0, 0, 0))

# Penggores: batang tegak, ujung runcing di z = 0
p = Part("Scriber", m)
p.cyl((0, 0, 0), (0, 0, 0.02), 0.0, m.STEEL, r2=0.0035, seg=16)
p.cyl((0, 0, 0.02), (0, 0, 0.15), 0.0035, m.STEEL, seg=16)
p.cyl((0, 0, 0.06), (0, 0, 0.11), 0.005, m.STEEL_DARK, seg=16)
scriber = place(p.build(), (0.05, -0.33, BENCH_Z + 0.0055), (0, math.pi / 2, 0))

# Penitik (center punch): tegak, ujung di z = 0
p = Part("Center_Punch", m)
p.cyl((0, 0, 0), (0, 0, 0.012), 0.0, m.STEEL, r2=0.004, seg=16)
p.cyl((0, 0, 0.012), (0, 0, 0.03), 0.004, m.STEEL, r2=0.006, seg=16)
p.cyl((0, 0, 0.03), (0, 0, 0.12), 0.006, m.STEEL_DARK, seg=16)
punch = place(p.build(), (0.05, -0.37, BENCH_Z + 0.0065), (0, math.pi / 2, 0))

# Palu (ball peen): kepala tegak (muka datar di bawah), gagang ke +X
p = Part("Hammer", m)
p.cyl((0, 0, -0.05), (0, 0, 0.035), 0.014, m.STEEL_DARK, seg=24)
p.sphere((0, 0, 0.042), 0.013, m.STEEL_DARK)
p.cyl((0.0, 0, 0), (0.30, 0, 0), 0.011, HANDLE, seg=16)
hammer = place(p.build(), (0.52, -0.28, BENCH_Z + 0.015), (math.pi / 2, 0, 0))

# Perkakas ukur & tanda (statis)
p = Part("Steel_Rule", m)
p.box(0.50, 0.80, -0.16, -0.135, BENCH_Z, BENCH_Z + 0.001, m.STEEL)
for i in range(31):
    x = 0.505 + i * 0.0095
    p.box(x, x + 0.0006, -0.16, -0.153 if i % 5 else -0.148, BENCH_Z + 0.001, BENCH_Z + 0.0012, m.BLACK)
p.build()

p = Part("Try_Square", m)
p.box(0.50, 0.66, 0.0, 0.02, BENCH_Z, BENCH_Z + 0.002, m.STEEL)            # blade
p.box(0.50, 0.52, -0.10, 0.02, BENCH_Z, BENCH_Z + 0.012, m.STEEL_DARK)     # stock
p.build()

p = Part("Vernier_Caliper", m)
p.box(0.30, 0.52, -0.33, -0.315, BENCH_Z, BENCH_Z + 0.004, m.STEEL)        # batang
p.box(0.30, 0.312, -0.38, -0.315, BENCH_Z, BENCH_Z + 0.004, m.STEEL)       # rahang tetap
p.box(0.34, 0.37, -0.375, -0.31, BENCH_Z + 0.004, BENCH_Z + 0.008, m.STEEL) # rahang geser
p.build()

p = Part("Surface_Plate", m)
p.box(0.15, 0.60, 0.08, 0.36, BENCH_Z, BENCH_Z + 0.05, GRANITE)
p.build()

p = Part("Height_Gauge", m)
gz = BENCH_Z + 0.05
p.box(0.40, 0.48, 0.20, 0.28, gz, gz + 0.025, m.STEEL_DARK)              # alas
p.box(0.435, 0.455, 0.25, 0.27, gz + 0.025, gz + 0.32, m.STEEL)          # tiang berskala
p.box(0.425, 0.465, 0.235, 0.275, gz + 0.14, gz + 0.17, m.STEEL_DARK)    # slider
p.box(0.38, 0.43, 0.245, 0.255, gz + 0.150, gz + 0.156, m.CARBIDE)       # penggores
p.build()

# ---------------------------------------------------------------------------
# Animasi
# ---------------------------------------------------------------------------
an = Animator([jaw, vhandle, saw, ffile, scriber, punch, hammer, kerf, offcut, file_layer, line, mark])


def pose(ob, f, loc=None, rot=None):
    if loc is not None:
        for i in range(3):
            an.keys(ob, "location", i, [(f, loc[i])])
    if rot is not None:
        for i in range(3):
            an.keys(ob, "rotation_euler", i, [(f, rot[i])])


def rest(ob, f):
    loc, rot, _ = an.bind[ob.name]
    pose(ob, f, loc, rot)


# 1) Menjepit benda kerja dengan ragum
an.offset(jaw, "location", 1, [(0, 0.0), (1, -0.04), (12, -0.04), (48, 0.0)])
an.offset(vhandle, "rotation_euler", 1, [(0, 0.0), (12, 0.0), (48, 3 * TAU)])
an.push("Vise_Clamp", [jaw, vhandle])

# 2) Menggores garis potong (scriber) pada muka depan benda kerja
TILT = (0.3, 0, 0)
rest(scriber, 0)
pose(scriber, 24, (CUT_X, WY0 - 0.001, WZ1 + 0.006), TILT)
pose(scriber, 30, (CUT_X, WY0 - 0.001, WZ1), TILT)
pose(scriber, 78, (CUT_X, WY0 - 0.001, WZ0), TILT)
pose(scriber, 90, (CUT_X, WY0 - 0.06, WZ0 + 0.03), TILT)
rest(scriber, 114)
an.keys(line, "scale", 2, [(0, 0.001), (30, 0.001), (78, 1.0)])
an.push("Marking", [scriber, line])

# 3) Menggergaji: 6 langkah maju-mundur sambil turun, lalu potongan jatuh
UP = (0, 0, 0)
rest(saw, 0)
pose(saw, 24, (CUT_X, WYC, WZ1 + 0.008), UP)
z_top, z_end = WZ1, WZ0 - 0.005
f_start, f_end = 30, 126
pose(saw, f_start, (CUT_X, WYC, z_top), UP)
n_half = 12
for k in range(1, n_half + 1):
    f = f_start + (f_end - f_start) * k / n_half
    y = WYC + (0.06 if k % 2 else -0.04)
    z = z_top + (z_end - z_top) * k / n_half
    pose(saw, f, (CUT_X, y, z), UP)
pose(saw, 140, (CUT_X, WYC, WZ1 + 0.08), UP)
rest(saw, 164)
f_through = f_start + (f_end - f_start) * (WZ1 - WZ0) / (z_top - z_end)
an.keys(kerf, "scale", 2, [(0, 1.0), (f_start, 1.0), (f_through, 0.001)])
# potongan jatuh ke meja dan rebah
drop = (BENCH_Z + (CUT_X + KERF / 2 - WX1) * -0.5) - (WZ0 + WZ1) / 2
an.offset(offcut, "location", 2, [(0, 0.0), (f_through, 0.0), (f_through + 8, drop + 0.012), (f_through + 12, drop)])
an.offset(offcut, "location", 1, [(0, 0.0), (f_through, 0.0), (f_through + 12, 0.03)])
an.offset(offcut, "rotation_euler", 1, [(0, 0.0), (f_through, 0.0), (f_through + 12, -math.pi / 2)])
an.push("Sawing", [saw, kerf, offcut])

# 4) Mengikir permukaan atas: 5 langkah, lapisan 2 mm terbuang
FX = (WX0 + CUT_X) / 2
FZ = WZ1 + 0.003
rest(ffile, 0)
pose(ffile, 24, (FX + 0.05, WYC, FZ + 0.01), (0, 0, 0))
for k in range(0, 11):
    f = 28 + k * 8
    x = FX + (0.05 if k % 2 == 0 else -0.06)
    z = FZ - FILE_D * min(1.0, k / 10)
    pose(ffile, f, (x, WYC, z), (0, 0, 0))
pose(ffile, 118, (FX, WYC, FZ + 0.04), (0, 0, 0))
rest(ffile, 142)
an.keys(file_layer, "scale", 2, [(0, 1.0), (28, 1.0), (108, 0.001)])
an.push("Filing", [ffile, file_layer])

# 5) Menitik: penitik diletakkan, palu dipukulkan dua kali
PT = WZ1 + 0.12                       # tinggi ujung atas penitik
rest(punch, 0)
rest(hammer, 0)
pose(punch, 24, (PUNCH_X, WYC, WZ1 + 0.002), (0, 0, 0))
pose(punch, 30, (PUNCH_X, WYC, WZ1), (0, 0, 0))
pose(punch, 74, (PUNCH_X, WYC, WZ1), (0, 0, 0))
rest(punch, 98)
RAISED = (PUNCH_X, WYC, PT + 0.05 + 0.12)
STRIKE = (PUNCH_X, WYC, PT + 0.05)
pose(hammer, 24, RAISED, (0, -0.5, 0))
pose(hammer, 36, RAISED, (0, -0.5, 0))
pose(hammer, 42, STRIKE, (0, 0, 0))
pose(hammer, 52, RAISED, (0, -0.5, 0))
pose(hammer, 58, STRIKE, (0, 0, 0))
pose(hammer, 68, RAISED, (0, -0.5, 0))
rest(hammer, 92)
for i in range(3):
    an.keys(mark, "scale", i, [(0, 0.001), (42, 0.001), (43, 0.7), (58, 0.7), (59, 1.0)])
an.push("Punching", [punch, hammer, mark])

export("kerja_bangku.glb", "kerja_bangku.blend")
