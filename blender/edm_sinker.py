"""
Generator model 3D Mesin EDM Sinker (die-sinking EDM, generik).

Jalankan:
    blender -b -P blender/edm_sinker.py
    python blender/edm_sinker.py          # bila modul bpy terpasang

Output: site/assets/models/edm_sinker.glb dan blender/edm_sinker.blend
Klip animasi: Tank_Fill, EDM_Sinking (frame 0 = posisi diam).

Konvensi: Z ke atas, operator di sisi -Y. Elektroda tembaga berbentuk silang
turun (sumbu Z) dan mengikis rongga berbentuk sama pada benda kerja.
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from common import Animator, Mats, Part, export, glass, material, parent, reset_scene  # noqa: E402

reset_scene(frame_end=240)
m = Mats(paint="#DCE1E5", paint_dark="#34495E")
COPPER = material("Tembaga", "#C46A3A", 0.9, 0.35)
OIL = glass("Oli_Dielektrik", "#E0B44A", 0.3)
SPARK = material("Percikan", "#FFF3B0", 0.0, 0.1)
SCREEN = material("Layar", "#1D3B5C", 0.2, 0.2)
ACCENT = material("Aksen", "#C0392B", 0.1, 0.4)
EDM_SURF = material("Permukaan_EDM", "#6B7178", 0.6, 0.85)

CY = -0.05                    # garis tengah Y elektroda & benda kerja
TABLE = 0.86
WZ1 = 0.91                    # permukaan atas benda kerja
DEPTH = 0.015
FLOOR = WZ1 - DEPTH
EL0 = 0.97                    # sisi bawah elektroda saat diam
TANK_Z0, TANK_Z1 = 0.82, 1.06
# bentuk silang (koordinat X, Y)
ARM_A = (-0.02, 0.02, CY - 0.006, CY + 0.006)
ARM_B = (-0.006, 0.006, CY - 0.02, CY + 0.02)

# ---------------------------------------------------------------------------
# Rangka, kolom, kepala & ram
# ---------------------------------------------------------------------------
p = Part("Base", m)
p.box(-0.60, 0.60, -0.50, 0.60, 0.0, 0.80, m.PAINT_DARK)
p.build()

p = Part("Column", m)
p.box(-0.22, 0.22, 0.35, 0.60, 0.80, 2.00, m.PAINT)
p.box(-0.22, 0.22, 0.348, 0.35, 1.80, 1.84, ACCENT)
p.build()

p = Part("Head", m)
p.box(-0.15, 0.15, -0.20, 0.40, 1.55, 1.82, m.PAINT)
p.build()

p = Part("Ram", m)
p.box(-0.06, 0.06, CY - 0.06, CY + 0.06, 1.24, 1.60, m.STEEL)
p.box(-0.05, 0.05, CY - 0.05, CY + 0.05, 1.20, 1.24, m.STEEL_DARK)        # electrode holder
ram = p.build(origin=(0, CY, 1.40))

p = Part("Electrode", m)
p.cyl((0, CY, 1.03), (0, CY, 1.20), 0.008, m.STEEL, seg=16)              # shank
p.box(-0.03, 0.03, CY - 0.03, CY + 0.03, 1.02, 1.03, m.STEEL)             # pelat adaptor
for (x0, x1, y0, y1) in (ARM_A, ARM_B):
    p.box(x0, x1, y0, y1, EL0, 1.02, COPPER)
electrode = p.build(origin=(0, CY, EL0))

p = Part("Spark", m)
for (x0, x1, y0, y1) in (ARM_A, ARM_B):
    p.box(x0 + 0.001, x1 - 0.001, y0 + 0.001, y1 - 0.001, EL0 - 0.0025, EL0 - 0.0005, SPARK)
spark = p.build(origin=(0, CY, EL0 - 0.0015))
spark.scale = (0.001, 0.001, 0.001)
parent(electrode, ram)
parent(spark, electrode)

p = Part("Fire_Extinguisher", m)
p.cyl((0.25, 0.30, 1.10), (0.25, 0.30, 1.45), 0.05, m.RED, seg=32)
p.cyl((0.25, 0.30, 1.45), (0.25, 0.30, 1.50), 0.015, m.BLACK, seg=16)
p.cyl((0.25, 0.30, 1.48), (0.10, 0.10, 1.25), 0.006, m.BLACK, seg=8)      # nosel otomatis ke tangki
p.build()

# ---------------------------------------------------------------------------
# Tangki, meja, benda kerja dengan rongga
# ---------------------------------------------------------------------------
p = Part("Work_Tank", m)
p.box(-0.46, 0.46, -0.40, 0.30, TANK_Z0 - 0.02, TANK_Z0, m.STEEL_DARK)
for (x0, x1, y0, y1) in ((-0.46, -0.44, -0.40, 0.30), (0.44, 0.46, -0.40, 0.30), (-0.46, 0.46, 0.28, 0.30)):
    p.box(x0, x1, y0, y1, TANK_Z0, TANK_Z1 + 0.02, m.STEEL_DARK)
p.build()

p = Part("Tank_Door", m)
p.box(-0.46, 0.46, -0.42, -0.40, TANK_Z0, TANK_Z1 + 0.02, m.GLASS)
p.box(-0.46, 0.46, -0.42, -0.40, TANK_Z1 + 0.02, TANK_Z1 + 0.04, m.STEEL_DARK)
p.build()

p = Part("Dielectric_Oil", m)
p.box(-0.439, 0.439, -0.399, 0.279, TANK_Z0, TANK_Z1, OIL)
oil = p.build(origin=(0, -0.06, TANK_Z0))

p = Part("Table", m)
p.box(-0.30, 0.30, -0.28, 0.18, TANK_Z0, TABLE, m.STEEL)
for x in (-0.20, -0.10, 0.10, 0.20):
    p.box(x - 0.008, x + 0.008, -0.28, 0.18, TABLE - 0.0005, TABLE + 0.0004, m.STEEL_DARK)
p.build()

X0, X1, Y0, Y1 = -0.06, 0.06, CY - 0.05, CY + 0.05
p = Part("Workpiece", m)
p.box(X0, X1, Y0, Y1, TABLE, FLOOR, m.RAW)
a0, a1, ay0, ay1 = ARM_A
b0, b1, by0, by1 = ARM_B
for (x0, x1, y0, y1) in ((X0, X1, Y0, by0), (X0, X1, by1, Y1),                 # atas & bawah silang
                         (X0, b0, by0, ay0), (b1, X1, by0, ay0),
                         (X0, b0, ay1, by1), (b1, X1, ay1, by1),
                         (X0, a0, ay0, ay1), (a1, X1, ay0, ay1)):
    p.box(x0, x1, y0, y1, FLOOR, WZ1, m.RAW)
for (x0, x1, y0, y1) in (ARM_A, ARM_B):
    p.box(x0, x1, y0, y1, FLOOR, FLOOR + 0.0002, EDM_SURF)                      # dasar rongga
wp = p.build(origin=(0, CY, (TABLE + WZ1) / 2))

plugs = []
for i, (x0, x1, y0, y1) in enumerate((ARM_A, ARM_B)):
    p = Part(f"Cavity_Plug_{i + 1}", m)
    p.box(x0, x1, y0, y1, FLOOR, WZ1, m.RAW)
    ob = p.build(origin=(0, CY, FLOOR))
    parent(ob, wp)
    plugs.append(ob)

p = Part("Clamps", m)
for x in (-0.09, 0.09):
    p.box(x - 0.015, x + 0.015, CY - 0.02, CY + 0.02, TABLE, TABLE + 0.035, m.STEEL_DARK)
    p.box(x - 0.035 if x < 0 else x - 0.005, x + 0.005 if x < 0 else x + 0.035, CY - 0.012, CY + 0.012, TABLE + 0.035, TABLE + 0.045, m.STEEL_DARK)
p.build()

# ---------------------------------------------------------------------------
# Generator, panel, unit dielektrik
# ---------------------------------------------------------------------------
p = Part("Generator_Cabinet", m)
p.box(-1.15, -0.75, -0.30, 0.50, 0.0, 1.60, m.PAINT)
p.box(-1.15, -0.75, -0.302, -0.30, 1.40, 1.45, ACCENT)
p.build()

p = Part("Control_Panel", m)
p.box(-1.10, -0.80, -0.36, -0.30, 0.95, 1.35, m.PAINT_DARK)
p.box(-1.07, -0.83, -0.362, -0.36, 1.10, 1.32, SCREEN)
p.cyl((-1.02, -0.36, 1.00), (-1.02, -0.375, 1.00), 0.016, material("Hijau", "#2E9E4F", 0, 0.4), seg=24)
p.build()

p = Part("Emergency_Stop", m)
p.estop((-0.87, -0.36, 1.00), (0, -1, 0))
p.build(origin=(-0.87, -0.36, 1.00))

p = Part("Dielectric_Unit", m)
p.box(0.70, 1.10, -0.30, 0.50, 0.0, 0.70, m.PAINT)
p.cyl((0.82, 0.10, 0.70), (0.82, 0.10, 1.00), 0.07, m.STEEL, seg=32)
p.cyl((0.70, 0.10, 0.60), (0.46, 0.10, 0.95), 0.015, m.HOSE, seg=12)
p.build()

# ---------------------------------------------------------------------------
# Animasi
# ---------------------------------------------------------------------------
an = Animator([oil, ram, spark] + plugs)

# 1) Tangki diisi oli dielektrik
an.keys(oil, "scale", 2, [(0, 1.0), (1, 0.001), (60, 1.0)])
an.push("Tank_Fill", [oil])

# 2) Sinking: turun, touch, roughing (dengan jump), finishing, naik
GAP = 0.0005
ram_keys = [(0, 0.0), (24, (WZ1 + 0.002) - EL0), (36, (WZ1 + GAP) - EL0)]
bottom = WZ1
plug_keys = [(0, 1.0), (36, 1.0)]
f = 36
rough_end, finish_end = FLOOR + 0.0015, FLOOR
while f < 156:
    f += 10
    bottom = WZ1 + (rough_end - WZ1) * min(1.0, (f - 36) / 120)
    ram_keys.append((f - 3, bottom + GAP - EL0))
    ram_keys.append((f - 1, bottom + GAP + 0.006 - EL0))     # jump (membuang geram)
    ram_keys.append((f, bottom + GAP - EL0))
    plug_keys.append((f, max(0.001, (bottom - FLOOR) / DEPTH)))
ram_keys.append((196, finish_end + GAP - EL0))
plug_keys.append((196, 0.001))
ram_keys += [(206, finish_end + GAP - EL0), (232, 0.0)]
an.offset(ram, "location", 2, ram_keys)
for pl in plugs:
    an.keys(pl, "scale", 2, plug_keys)
    for i in (0, 1):   # sisa tipis di dasar rongga ikut hilang di akhir
        an.keys(pl, "scale", i, [(0, 1.0), (195, 1.0), (196, 0.001)])
flick = [(0, 0.001), (36, 0.001)]
for k, fr in enumerate(range(37, 196, 2)):
    flick.append((fr, 1.0 if k % 2 == 0 else 0.45))
flick += [(197, 0.001)]
for i in range(3):
    an.keys(spark, "scale", i, flick)
an.push("EDM_Sinking", [ram, spark] + plugs)

export("edm_sinker.glb", "edm_sinker.blend")
