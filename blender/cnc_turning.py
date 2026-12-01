"""
Generator model 3D Mesin CNC Turning (CNC lathe slant bed dengan turret, generik).

Jalankan:
    blender -b -P blender/cnc_turning.py
    python blender/cnc_turning.py         # bila modul bpy terpasang

Output: site/assets/models/cnc_turning.glb dan blender/cnc_turning.blend
Klip animasi: Spindle_Rotation, Door, Chuck_Clamp, Turret_Index, Turning_Program
(frame 0 = posisi diam).

Konvensi: Z ke atas, operator di sisi -Y, sumbu spindle sejajar sumbu X dunia
(= sumbu Z mesin). Sumbu X mesin (radial) mengikuti kemiringan bed 45° ke arah
belakang-atas: D = (0, cos45, sin45). Titik nol program (G54) di muka ujung benda
kerja pada sumbu spindle; nilai X program = diameter.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from common import TAU, Animator, Mats, Part, export, material, parent, reset_scene  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402

reset_scene(frame_end=260)
m = Mats(paint="#D8DCDF", paint_dark="#3B4A5A")
SCREEN = material("Layar", "#1D3B5C", 0.2, 0.2)
GREEN = material("Hijau", "#2E9E4F", 0.0, 0.4)
ACCENT = material("Aksen", "#E36C1F", 0.1, 0.4)

AX = Vector((0, 0, 1.10))                      # titik pada sumbu spindle
D = Vector((0, math.cos(math.pi / 4), math.sin(math.pi / 4)))     # arah X mesin (radial)
N = Vector((0, -math.sin(math.pi / 4), math.cos(math.pi / 4)))    # normal permukaan bed
ROT45 = Matrix.Rotation(math.pi / 4, 4, "X")   # sumbu lokal: X, D, N
R0 = 0.10                                      # radius ujung pahat saat diam (X200)
L_T = 0.17                                     # jarak pusat turret ke ujung pahat
TIP_DX = -0.05                                 # ujung pahat terhadap pusat turret (arah X dunia)

CHUCK_FACE = -0.21
Z0 = -0.10                                     # muka ujung benda kerja setelah facing (Z0 program)
FACE_T = 0.002
R_RAW, R_CUT = 0.025, 0.023                    # Ø50 -> Ø46
TURN_END = Z0 - 0.04                           # Z-40


def slab(p, center, sx, sd, sn, mat):
    """Kotak yang sumbunya mengikuti bed miring."""
    M = Matrix.Translation(center) @ ROT45 @ Matrix.Diagonal(Vector((sx, sd, sn, 1)))
    p.box_m(M, mat)


# ---------------------------------------------------------------------------
# Base, bed miring, headstock, chuck, benda kerja
# ---------------------------------------------------------------------------
p = Part("Base", m)
p.box(-0.90, 0.80, -0.45, 0.55, 0.0, 0.70, m.PAINT_DARK)
p.box(-0.60, 0.50, -0.40, -0.10, 0.66, 0.70, m.TRAY)
p.build()

BED_TOP = AX + D * (R0 + L_T) - N * 0.115        # titik pada permukaan bed
p = Part("Slant_Bed", m)
slab(p, BED_TOP + D * 0.02 - N * 0.10, 1.55, 0.62, 0.20, m.PAINT_DARK)
for off in (-0.16, 0.20):                                                   # linear guide sumbu Z
    slab(p, BED_TOP + D * off + N * 0.008, 1.50, 0.04, 0.016, m.STEEL)
p.box(-0.85, 0.75, 0.10, 0.50, 0.70, 0.95, m.PAINT_DARK)                    # penyangga bed
p.build()

p = Part("Headstock", m)
p.box(-0.88, -0.30, -0.25, 0.28, 0.75, 1.42, m.PAINT)
p.box(-0.88, -0.30, -0.252, -0.25, 1.18, 1.26, ACCENT)
p.cyl((-0.30, 0, AX.z), (-0.29, 0, AX.z), 0.12, m.PAINT_DARK, seg=48)
p.build()

p = Part("Chuck", m)
p.cyl((-0.29, 0, AX.z), (-0.255, 0, AX.z), 0.105, m.STEEL_DARK, seg=64)
p.cyl((-0.255, 0, AX.z), (CHUCK_FACE, 0, AX.z), 0.10, m.STEEL, seg=64)
for a in (60, 180, 300):   # lubang baut pada muka chuck (penanda putaran)
    ar = math.radians(a)
    c = Vector((CHUCK_FACE, -math.sin(ar) * 0.085, AX.z + math.cos(ar) * 0.085))
    p.cyl(c, c + Vector((0.002, 0, 0)), 0.008, m.BLACK, seg=12)
chuck = p.build(origin=(-0.24, 0, AX.z))

jaws = []
for a in (0, 120, 240):
    p = Part(f"Chuck_Jaw_{a // 120 + 1}", m)
    M = (Matrix.Translation((CHUCK_FACE + 0.015, 0, AX.z)) @ Matrix.Rotation(math.radians(a), 4, "X")
         @ Matrix.Translation((0, 0, 0.05)) @ Matrix.Diagonal(Vector((0.03, 0.03, 0.05, 1))))
    p.box_m(M, m.STEEL_DARK)
    ar = math.radians(a)
    radial = Vector((0, -math.sin(ar), math.cos(ar)))
    jaws.append((p.build(origin=Vector((CHUCK_FACE + 0.015, 0, AX.z)) + radial * 0.05), radial))

AXP = lambda x: Vector((x, 0, AX.z))
p = Part("Workpiece", m)
p.cyl(AXP(CHUCK_FACE), AXP(TURN_END), R_RAW, m.RAW, seg=48)
p.cyl(AXP(TURN_END), AXP(Z0), R_CUT, m.MACHINED, seg=48)
wp = p.build(origin=AXP(CHUCK_FACE))

p = Part("Turning_Layer", m)
p.tube(AXP(TURN_END), AXP(Z0), R_CUT, R_RAW, m.RAW, m.RAW, m.MACHINED, seg=48)
turn_layer = p.build(origin=AXP(TURN_END))

p = Part("Facing_Layer", m)
p.cyl(AXP(Z0), AXP(Z0 + FACE_T), R_RAW, m.RAW, seg=48)
face_layer = p.build(origin=AXP(Z0 + FACE_T / 2))

for j, _ in jaws:
    parent(j, chuck)
parent(wp, chuck)
parent(turn_layer, wp)
parent(face_layer, wp)

# ---------------------------------------------------------------------------
# Carriage (sumbu Z mesin), cross slide (sumbu X mesin), turret
# ---------------------------------------------------------------------------
TC = AX + D * (R0 + L_T) + Vector((-TIP_DX, 0, 0))     # pusat turret saat diam (ujung pahat di x = 0)
p = Part("Carriage", m)
slab(p, BED_TOP + Vector((TC.x, 0, 0)) + D * 0.02 + N * 0.035, 0.34, 0.50, 0.054, m.PAINT)
carriage = p.build(origin=BED_TOP + Vector((TC.x, 0, 0)))

p = Part("Cross_Slide", m)
slab(p, TC - N * 0.075, 0.28, 0.24, 0.05, m.PAINT_DARK)
xslide = p.build(origin=TC - N * 0.075)

p = Part("Turret", m)
slab(p, TC - N * 0.035 + Vector((0.09, 0, 0)), 0.10, 0.22, 0.08, m.PAINT)           # rumah turret
p.cyl(TC + Vector((0.04, 0, 0)), TC + Vector((0.10, 0, 0)), 0.09, m.PAINT, seg=48)
turret_house = p.build(origin=TC)

p = Part("Turret_Disc", m)
p.cyl(TC + Vector((-0.06, 0, 0)), TC + Vector((0.04, 0, 0)), 0.13, m.STEEL_DARK, seg=8)
for k in range(8):
    a = math.pi / 4 * k
    d = (Matrix.Rotation(a, 3, "X") @ (-D)).normalized()            # arah stasiun ke-k
    base = TC + d * 0.115
    if k == 0:   # pahat bubut luar (aktif) - insert ke arah sumbu spindle
        p.box_m(Matrix.Translation(base + d * 0.02 + Vector((-0.02, 0, 0))) @ ROT45
                @ Matrix.Diagonal(Vector((0.04, 0.05, 0.03, 1))), m.STEEL)
        tip = TC + d * L_T + Vector((TIP_DX, 0, 0))
        p.cyl(tip - d * 0.012, tip, 0.0, m.CARBIDE, r2=0.008, seg=4)
        p.cyl(tip - d * 0.03, tip - d * 0.012, 0.008, m.CARBIDE, seg=4)
    elif k % 2 == 0:   # pemegang bor / pahat dalam (sejajar sumbu spindle)
        c = base + d * 0.015
        p.cyl(c + Vector((-0.06, 0, 0)), c + Vector((-0.02, 0, 0)), 0.022, m.STEEL, seg=24)
        p.cyl(c + Vector((-0.11, 0, 0)), c + Vector((-0.06, 0, 0)), 0.006 + 0.002 * (k // 2), m.CARBIDE, seg=16)
    else:              # pahat luar lain
        p.box_m(Matrix.Translation(base + d * 0.02 + Vector((-0.02, 0, 0))) @ Matrix.Rotation(a, 4, "X") @ ROT45
                @ Matrix.Diagonal(Vector((0.04, 0.04, 0.025, 1))), m.STEEL)
turret = p.build(origin=TC)

p = Part("Coolant_Nozzle", m)
pts = [TC + Vector((0.08, 0, 0)) + N * 0.09, TC + Vector((0.0, 0, 0)) + N * 0.12 - D * 0.10,
       AX + D * (R0 + 0.03) + N * 0.04 + Vector((-0.02, 0, 0))]
for a, b in zip(pts, pts[1:]):
    p.cyl(a, b, 0.006, m.HOSE, seg=12)
    p.sphere(b, 0.0065, m.HOSE)
p.cyl(pts[-1], pts[-1] + (pts[-1] - pts[-2]).normalized() * 0.015, 0.0035, m.YELLOW, seg=12)
nozzle = p.build(origin=pts[0])

parent(xslide, carriage)
parent(turret_house, xslide)
parent(turret, xslide)
parent(nozzle, xslide)

# ---------------------------------------------------------------------------
# Tailstock (statis), enclosure, pintu, panel kontrol, dll.
# ---------------------------------------------------------------------------
p = Part("Tailstock", m)
slab(p, BED_TOP + Vector((0.60, 0, 0)) - D * 0.22 + N * 0.06, 0.20, 0.16, 0.12, m.PAINT)
p.cyl((0.50, 0, AX.z), (0.70, 0, AX.z), 0.06, m.PAINT, seg=40)
p.cyl((0.42, 0, AX.z), (0.50, 0, AX.z), 0.035, m.STEEL, seg=32)
p.cyl((0.38, 0, AX.z), (0.42, 0, AX.z), 0.0, m.STEEL, r2=0.022, seg=32)
p.build()

p = Part("Enclosure", m)
p.box(-1.0, 0.95, 0.63, 0.65, 0.0, 2.0, m.PAINT)
for x0, x1 in ((-1.0, -0.98), (0.93, 0.95)):
    p.box(x0, x1, -0.65, 0.65, 0.0, 1.0, m.PAINT)
    p.box(x0, x1, -0.65, 0.65, 1.0, 1.85, m.GLASS)
    p.box(x0, x1, -0.65, 0.65, 1.85, 2.0, m.PAINT)
p.box(-1.0, -0.55, -0.66, -0.64, 0.0, 2.0, m.PAINT)
p.box(0.35, 0.95, -0.66, -0.64, 0.0, 2.0, m.PAINT)
p.box(-0.55, 0.35, -0.66, -0.64, 0.0, 0.80, m.PAINT)
p.box(-0.55, 0.35, -0.66, -0.64, 1.85, 2.0, m.PAINT_DARK)
p.box(-0.55, 0.35, -0.66, -0.64, 1.91, 1.95, ACCENT)
p.build()

p = Part("Door", m)
x0, x1 = -0.55, 0.35
p.box(x0, x1, -0.70, -0.68, 0.80, 0.85, m.PAINT)
p.box(x0, x1, -0.70, -0.68, 1.80, 1.85, m.PAINT)
p.box(x0, x0 + 0.04, -0.70, -0.68, 0.85, 1.80, m.PAINT)
p.box(x1 - 0.04, x1, -0.70, -0.68, 0.85, 1.80, m.PAINT)
p.box(x0 + 0.04, x1 - 0.04, -0.695, -0.685, 0.85, 1.80, m.GLASS)
p.box(x0 + 0.05, x0 + 0.075, -0.73, -0.70, 1.15, 1.45, m.STEEL)
door = p.build(origin=((x0 + x1) / 2, -0.69, 1.3))

p = Part("Control_Panel", m)
p.box(0.55, 0.92, -0.78, -0.71, 1.00, 1.70, m.PAINT_DARK)
p.box(0.58, 0.89, -0.782, -0.78, 1.40, 1.65, SCREEN)
for r in range(4):
    for c in range(8):
        x = 0.585 + c * 0.037
        z = 1.35 - r * 0.03
        p.box(x, x + 0.028, -0.786, -0.78, z - 0.02, z, m.PANEL)
p.cyl((0.61, -0.78, 1.08), (0.61, -0.795, 1.08), 0.02, GREEN, seg=24)
p.cyl((0.67, -0.78, 1.08), (0.67, -0.795, 1.08), 0.02, m.YELLOW, seg=24)
p.build()

p = Part("Emergency_Stop", m)
p.estop((0.86, -0.78, 1.10), (0, -1, 0))
p.build(origin=(0.86, -0.78, 1.10))

p = Part("Foot_Switch", m)
p.box(-0.45, -0.25, -0.95, -0.80, 0.0, 0.06, m.YELLOW)
p.box(-0.43, -0.27, -0.94, -0.84, 0.06, 0.075, m.BLACK)
p.build()

p = Part("Signal_Tower", m)
p.cyl((0.80, 0.50, 2.0), (0.80, 0.50, 2.05), 0.012, m.STEEL, seg=16)
for i, mat in enumerate((GREEN, m.YELLOW, m.RED)):
    p.cyl((0.80, 0.50, 2.05 + i * 0.045), (0.80, 0.50, 2.09 + i * 0.045), 0.03, mat, seg=24)
p.build()

p = Part("Chip_Conveyor", m)
p.box(0.95, 1.20, -0.10, 0.50, 0.25, 0.80, m.PAINT_DARK)
p.box(1.00, 1.40, -0.05, 0.25, 0.0, 0.25, m.TRAY)
p.build()

# ---------------------------------------------------------------------------
# Animasi
# ---------------------------------------------------------------------------
jaw_objs = [j for j, _ in jaws]
an = Animator([chuck, carriage, xslide, turret, door, turn_layer, face_layer] + jaw_objs)

# 1) Spindle berputar
an.keys(chuck, "rotation_euler", 0, [(0, 0.0), (12, 2 * TAU)])
an.push("Spindle_Rotation", [chuck])

# 2) Pintu geser dibuka lalu ditutup
an.offset(door, "location", 0, [(0, 0.0), (24, 0.72), (48, 0.72), (72, 0.0)])
an.push("Door", [door])

# 3) Chuck hidrolik membuka lalu menjepit (pedal kaki)
for j, radial in jaws:
    for i in (1, 2):
        an.offset(j, "location", i, [(0, 0.0), (1, radial[i] * 0.012), (18, radial[i] * 0.012), (30, 0.0)])
an.push("Chuck_Clamp", jaw_objs)

# 4) Turret berputar satu stasiun (pergantian pahat) lalu kembali
an.offset(turret, "rotation_euler", 0, [(0, 0.0), (18, math.pi / 4), (30, math.pi / 4), (48, 0.0)])
an.push("Turret_Index", [turret])

# 5) Program facing + turning (koordinat program: X = diameter, Z sepanjang sumbu)
mm = 0.001
P = []


def at(f, X, Z):
    P.append((f, X, Z))


at(0, 200, 100)
at(24, 52, 3)      # N40 G00 X52 Z3
at(30, 52, 0)      # N50 G01 Z0 F0.2
at(90, -1, 0)      # N60 X-1 F0.15  (facing)
at(102, 46, 2)     # N70 G00 X46 Z2
at(198, 46, -40)   # N80 G01 Z-40 F0.2 (turning)
at(210, 52, -40)   # N90 X52
at(234, 200, 100)  # N100 G00 X200 Z100
for f, X, Z in P:
    x_tip = Z0 + Z * mm
    dr = X * mm / 2 - R0
    an.offset(carriage, "location", 0, [(f, x_tip)])
    an.offset(xslide, "location", 1, [(f, D.y * dr)])
    an.offset(xslide, "location", 2, [(f, D.z * dr)])
for i in (1, 2):
    an.keys(face_layer, "scale", i, [(0, 1.0), (30, 1.0), (90, 0.001)])
an.keys(turn_layer, "scale", 0, [(0, 1.0), (102, 1.0), (108, 1.0), (198, 0.001)])
an.push("Turning_Program", [carriage, xslide, face_layer, turn_layer])

export("cnc_turning.glb", "cnc_turning.blend")
