"""
Generator model 3D Printer FDM (kartesian, bed bergerak sumbu Y, generik).

Jalankan:
    blender -b -P blender/printer_3d.py
    python blender/printer_3d.py          # bila modul bpy terpasang

Output: site/assets/models/printer_3d.glb dan blender/printer_3d.blend
Klip animasi: Homing, Printing (frame 0 = posisi diam).

Konvensi: Z ke atas, operator di sisi -Y. Print head bergerak sumbu X pada
gantry, bed bergerak sumbu Y, gantry bergerak sumbu Z. Benda yang dicetak:
kotak berdinding 40 x 40 mm, 10 lapisan (tinggi lapisan diperbesar agar terlihat).
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from common import TAU, Animator, Mats, Part, export, material, parent, reset_scene  # noqa: E402
from mathutils import Vector  # noqa: E402

reset_scene(frame_end=260)
m = Mats(paint="#2F3338", paint_dark="#1F2226")
ORANGE = material("Filamen_Oranye", "#F07A1A", 0.0, 0.45)
PEI = material("Lembar_PEI", "#C9A24A", 0.4, 0.35)
BRASS = material("Kuningan", "#C9A33A", 0.9, 0.3)
ALU = material("Aluminium", "#AEB6BF", 0.8, 0.35)
SCREEN = material("Layar", "#1D3B5C", 0.2, 0.2)

BED_TOP = 0.087               # permukaan build plate
NOZ_Y = -0.02                 # posisi Y nozzle (tetap)
NOZ_Z0 = BED_TOP + 0.05       # tinggi ujung nozzle saat diam
GANTRY_Z0 = NOZ_Z0 + 0.06
LAYERS = 10
LH = 0.002                    # tinggi lapisan (diperbesar)
HALF = 0.02                   # setengah sisi kotak (40 mm)
WALL = 0.003                  # tebal dinding (diperbesar)

# ---------------------------------------------------------------------------
# Rangka, sumbu Y, bed
# ---------------------------------------------------------------------------
p = Part("Frame", m)
p.box(-0.22, 0.22, -0.24, 0.22, 0.0, 0.05, m.PAINT_DARK)                  # rangka bawah
for x in (-0.21, 0.19):
    p.box(x, x + 0.02, -0.01, 0.01, 0.05, 0.46, m.PAINT_DARK)             # tiang kiri-kanan
p.box(-0.21, 0.21, -0.01, 0.01, 0.44, 0.46, m.PAINT_DARK)                 # balok atas
for x in (-0.06, 0.06):
    p.cyl((x, -0.22, 0.062), (x, 0.20, 0.062), 0.004, m.STEEL, seg=16)    # rod sumbu Y
p.build()

p = Part("Heated_Bed", m)
p.box(-0.08, 0.08, -0.08, 0.08, 0.066, 0.072, ALU)                        # carriage Y
p.box(-0.12, 0.12, -0.12, 0.12, 0.078, 0.085, ALU)                        # bed pemanas
for x in (-0.11, 0.11):
    for y in (-0.11, 0.11):
        p.cyl((x, y, 0.072), (x, y, 0.078), 0.006, m.YELLOW, seg=16)       # pegas leveling
bed = p.build(origin=(0, 0, 0.08))

p = Part("Build_Plate", m)
p.box(-0.12, 0.12, -0.12, 0.12, 0.085, BED_TOP, PEI)
plate = p.build(origin=(0, 0, BED_TOP))
parent(plate, bed)

# ---------------------------------------------------------------------------
# Sumbu Z, gantry X, print head
# ---------------------------------------------------------------------------
p = Part("Z_Axis", m)
for x in (-0.18, 0.18):
    p.box(x - 0.021, x + 0.021, 0.0, 0.042, 0.05, 0.092, m.BLACK)          # motor Z
    p.cyl((x, 0.021, 0.092), (x, 0.021, 0.42), 0.004, m.STEEL, seg=12)     # lead screw
    p.cyl((x + 0.02, 0.0, 0.05), (x + 0.02, 0.0, 0.44), 0.004, m.STEEL, seg=12)
p.build()

p = Part("X_Gantry", m)
p.box(-0.20, 0.20, -0.004, 0.012, GANTRY_Z0 - 0.02, GANTRY_Z0 + 0.02, m.PAINT_DARK)
for z in (GANTRY_Z0 - 0.012, GANTRY_Z0 + 0.012):
    p.cyl((-0.19, -0.008, z), (0.19, -0.008, z), 0.004, m.STEEL, seg=12)   # rod sumbu X
p.box(-0.21, -0.17, -0.02, 0.03, GANTRY_Z0 - 0.025, GANTRY_Z0 + 0.025, m.PAINT)
p.box(-0.20, -0.158, -0.042, 0.0, GANTRY_Z0 - 0.021, GANTRY_Z0 + 0.021, m.BLACK)   # motor X
p.box(-0.18, 0.18, -0.0145, -0.0135, GANTRY_Z0 + 0.016, GANTRY_Z0 + 0.022, m.BLACK)  # belt
gantry = p.build(origin=(0, 0, GANTRY_Z0))

p = Part("Print_Head", m)
hz = NOZ_Z0
p.box(-0.03, 0.03, -0.045, -0.012, hz + 0.045, hz + 0.095, m.PAINT)        # extruder
p.cyl((0.03, -0.03, hz + 0.075), (0.036, -0.03, hz + 0.075), 0.014, ORANGE, seg=24)  # roda ekstruder
p.cyl((0, NOZ_Y, hz + 0.02), (0, NOZ_Y, hz + 0.045), 0.011, ALU, seg=24)  # heatsink
for k in range(5):
    z = hz + 0.022 + k * 0.005
    p.cyl((0, NOZ_Y, z), (0, NOZ_Y, z + 0.002), 0.013, ALU, seg=24)
p.box(-0.009, 0.009, NOZ_Y - 0.008, NOZ_Y + 0.008, hz + 0.008, hz + 0.02, ALU)   # heater block
p.cyl((0, NOZ_Y, hz), (0, NOZ_Y, hz + 0.008), 0.0005, BRASS, r2=0.004, seg=16)    # nozzle
p.box(0.012, 0.03, -0.05, 0.0, hz + 0.01, hz + 0.04, m.BLACK)              # fan pendingin part
p.box(0.004, 0.016, -0.03, -0.01, hz + 0.002, hz + 0.012, m.BLACK)         # duct
p.cyl((0, -0.03, hz + 0.095), (0, -0.03, hz + 0.15), 0.0009, ORANGE, seg=8)  # filamen masuk
head = p.build(origin=(0, NOZ_Y, hz))
parent(head, gantry)

# ---------------------------------------------------------------------------
# Spool, panel, PSU
# ---------------------------------------------------------------------------
p = Part("Filament_Spool", m)
p.box(-0.006, 0.006, -0.01, 0.01, 0.46, 0.50, m.PAINT_DARK)
p.cyl((-0.05, 0, 0.55), (0.05, 0, 0.55), 0.008, m.STEEL, seg=16)
p.cyl((-0.035, 0, 0.55), (0.035, 0, 0.55), 0.07, ORANGE, seg=48)
for x in (-0.037, 0.035):
    p.cyl((x, 0, 0.55), (x + 0.002, 0, 0.55), 0.10, m.BLACK, seg=48)
p.build()

p = Part("Control_Panel", m)
p.box(0.04, 0.20, -0.255, -0.24, 0.008, 0.045, m.PAINT_DARK)
p.box(0.05, 0.15, -0.2565, -0.255, 0.015, 0.04, SCREEN)
p.cyl((0.175, -0.255, 0.027), (0.175, -0.268, 0.027), 0.01, ALU, seg=24)
p.build()

p = Part("Power_Supply", m)
p.box(0.08, 0.20, 0.10, 0.20, 0.05, 0.09, ALU)
p.build()

p = Part("Emergency_Stop", m)
p.estop((-0.14, -0.24, 0.028), (0, -1, 0))
p.build(origin=(-0.14, -0.24, 0.028))

# ---------------------------------------------------------------------------
# Benda cetak: 10 lapisan x 4 sisi, tiap sisi tumbuh mengikuti nozzle
# ---------------------------------------------------------------------------
SEGS = [((-HALF, -HALF), (HALF, -HALF)), ((HALF, -HALF), (HALF, HALF)),
        ((HALF, HALF), (-HALF, HALF)), ((-HALF, HALF), (-HALF, -HALF))]
seg_objs = []
for L in range(LAYERS):
    z0, z1 = BED_TOP + L * LH, BED_TOP + (L + 1) * LH
    for s, ((ax, ay), (bx, by)) in enumerate(SEGS):
        p = Part(f"Print_L{L + 1:02d}_{s + 1}", m)
        w = WALL / 2
        p.box(min(ax, bx) - w, max(ax, bx) + w, min(ay, by) - w, max(ay, by) + w, z0, z1, ORANGE)
        ob = p.build(origin=(ax, ay, (z0 + z1) / 2))
        parent(ob, plate)
        ob.scale = (0.001, 0.001, 0.001)
        seg_objs.append((ob, L, s))

# Objek induk agar semua lapisan dapat diklik sebagai satu komponen
from common import empty  # noqa: E402
printed = empty("Printed_Part", (0, 0, BED_TOP))
parent(printed, plate)
for ob, _, _ in seg_objs:
    parent(ob, printed)

# ---------------------------------------------------------------------------
# Animasi
# ---------------------------------------------------------------------------
an = Animator([bed, gantry, head] + [o for o, _, _ in seg_objs])


def nozzle_at(f, px, py, pz):
    """Posisi ujung nozzle dalam koordinat bed (px, py) dan tinggi dunia pz."""
    an.offset(head, "location", 0, [(f, px)])
    an.offset(bed, "location", 1, [(f, NOZ_Y - py)])
    an.offset(gantry, "location", 2, [(f, pz - NOZ_Z0)])


# 1) Homing (G28): X ke kiri, Y ke depan, Z turun sampai menyentuh bed, lalu kembali
an.offset(head, "location", 0, [(0, 0.0), (24, -0.15), (84, -0.15), (108, 0.0)])
an.offset(bed, "location", 1, [(0, 0.0), (24, 0.0), (48, 0.10), (84, 0.10), (108, 0.0)])
an.offset(gantry, "location", 2, [(0, 0.0), (48, 0.0), (72, -(NOZ_Z0 - BED_TOP)), (84, -(NOZ_Z0 - BED_TOP)), (108, 0.0)])
an.push("Homing", [head, bed, gantry])

# 2) Mencetak: tiap sisi 5 frame, lapisan naik setelah 4 sisi
SEG_F = 5
F0 = 24
nozzle_at(0, 0, NOZ_Y, NOZ_Z0)
nozzle_at(F0, -HALF, -HALF, BED_TOP + LH)
f = F0
for L in range(LAYERS):
    zl = BED_TOP + (L + 1) * LH
    if L > 0:
        nozzle_at(f, -HALF, -HALF, zl)
    for s, (a, b) in enumerate(SEGS):
        ob = next(o for o, l, ss in seg_objs if l == L and ss == s)
        axis = 0 if a[1] == b[1] else 1
        for i in range(3):   # penampang muncul saat nozzle mulai, panjang tumbuh sepanjang sisi
            if i == axis:
                an.keys(ob, "scale", i, [(0, 0.001), (f, 0.001), (f + SEG_F, 1.0)])
            else:
                an.keys(ob, "scale", i, [(0, 0.001), (f, 0.001), (f + 1, 1.0)])
        f += SEG_F
        nozzle_at(f, b[0], b[1], zl)
nozzle_at(f + 24, 0, -0.10, BED_TOP + LAYERS * LH + 0.03)
nozzle_at(f + 30, 0, -0.10, BED_TOP + LAYERS * LH + 0.03)
an.push("Printing", [bed, gantry, head] + [o for o, _, _ in seg_objs])
print("Printing frames:", f + 30)

export("printer_3d.glb", "printer_3d.blend")
