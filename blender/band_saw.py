"""
Generator model 3D Mesin Gergaji Pita Horizontal (horizontal band saw, tipe pivot).

Jalankan:
    blender -b -P blender/band_saw.py
    python blender/band_saw.py            # bila modul bpy terpasang

Output: site/assets/models/band_saw.glb dan blender/band_saw.blend
Klip animasi:
    Spindle_Rotation        roda pita berputar (loop)
    Spindle_Rotation_Teeth  gigi gergaji bergerak sepanjang pita (loop, diputar bersama)
    Stock_Setup             benda kerja didorong ke stock stop lalu dijepit ragum
    Cutting                 saw frame turun memotong benda kerja lalu naik kembali

Konvensi: Z ke atas. Pita gergaji pada bagian potong berjalan sepanjang sumbu X
di bidang y = 0. Benda kerja (batang bulat) sejajar sumbu Y. Saw frame berengsel
(hinge) di sisi kanan dan berputar terhadap sumbu Y.
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from common import TAU, Animator, Mats, Part, export, material, parent, reset_scene  # noqa: E402
from mathutils import Matrix, Vector  # noqa: E402

reset_scene(frame_end=220)
m = Mats(paint="#4F7A9A", paint_dark="#36566E")

TABLE_Z = 0.77          # permukaan meja
R_BAR = 0.025           # batang Ø50
BAR_Z = TABLE_Z + R_BAR
KERF = 0.004            # lebar alur potong (diperbesar agar terlihat)
EDGE_Z = 0.86           # sisi gigi pita saat frame di atas
HINGE = Vector((0.40, 0.25, 0.80))
WHEEL_R = 0.17
WL = Vector((-0.50, 0.0, EDGE_Z + WHEEL_R))   # idler wheel (kiri)
WR = Vector((0.42, 0.0, EDGE_Z + WHEEL_R))    # drive wheel (kanan)
JAW_OPEN = 0.03
STOCK_BACK = 0.12

# ---------------------------------------------------------------------------
# Rangka bawah
# ---------------------------------------------------------------------------
p = Part("Stand", m)
p.box(-0.27, 0.47, -0.32, 0.32, 0.0, 0.05, m.PAINT_DARK)
p.box(-0.25, 0.45, -0.30, 0.30, 0.05, 0.65, m.PAINT)
p.box(-0.21, 0.41, -0.302, -0.30, 0.12, 0.58, m.PAINT_DARK)          # pintu
p.cyl((0.35, -0.302, 0.35), (0.35, -0.32, 0.35), 0.012, m.STEEL, seg=16)
p.build()

p = Part("Bed", m)
p.box(-0.26, 0.55, -0.36, 0.36, 0.65, 0.70, m.PAINT_DARK)
p.box(-0.26, 0.55, -0.36, -0.02, 0.70, 0.75, m.PAINT_DARK)          # kanal geram
p.box(-0.26, 0.55, 0.02, 0.36, 0.70, 0.75, m.PAINT_DARK)
p.box(-0.25, 0.35, -0.30, -0.004, 0.75, TABLE_Z, m.STEEL)            # meja kerja (bercelah)
p.box(-0.25, 0.35, 0.004, 0.30, 0.75, TABLE_Z, m.STEEL)
p.build()

p = Part("Chip_Tray", m)
p.box(-0.24, 0.54, -0.019, 0.019, 0.70, 0.702, m.TRAY)
p.build()

p = Part("Hinge", m)
for y0, y1 in ((0.10, 0.14), (0.30, 0.34)):
    p.box(0.33, 0.47, y0, y1, 0.75, 0.84, m.PAINT_DARK)
p.cyl((HINGE.x, 0.09, HINGE.z), (HINGE.x, 0.35, HINGE.z), 0.02, m.STEEL, seg=24)
p.build()

GREEN = material("Hijau", "#2E9E4F", 0.0, 0.4)
p = Part("Control_Panel", m)
p.box(0.28, 0.50, -0.40, -0.36, 0.56, 0.74, m.PANEL)
p.cyl((0.33, -0.40, 0.70), (0.33, -0.414, 0.70), 0.014, GREEN, seg=24)       # start
p.cyl((0.37, -0.40, 0.70), (0.37, -0.414, 0.70), 0.014, m.RED, seg=24)       # stop
p.cyl((0.35, -0.40, 0.61), (0.35, -0.41, 0.61), 0.02, m.BLACK, seg=24)       # saklar coolant
p.box(0.345, 0.355, -0.416, -0.41, 0.60, 0.62, m.STEEL)
p.build()

p = Part("Emergency_Stop", m)
p.estop((0.44, -0.40, 0.66), (0, -1, 0))
p.build(origin=(0.44, -0.40, 0.66))

# ---------------------------------------------------------------------------
# Ragum (vise), stock stop, benda kerja
# ---------------------------------------------------------------------------
p = Part("Vise", m)
p.box(-0.10, 0.27, 0.05, 0.13, TABLE_Z, TABLE_Z + 0.012, m.STEEL_DARK)    # rel ragum
p.box(-0.075, -0.025, 0.015, 0.17, TABLE_Z, 0.84, m.PAINT_DARK)           # fixed jaw
p.box(-0.0255, -0.025, 0.02, 0.165, TABLE_Z + 0.005, 0.835, m.STEEL)
p.build()

p = Part("Movable_Jaw", m)
p.box(0.025, 0.075, 0.015, 0.17, TABLE_Z + 0.012, 0.84, m.PAINT_DARK)
p.box(0.025, 0.0255, 0.02, 0.165, TABLE_Z + 0.017, 0.835, m.STEEL)
p.cyl((0.075, 0.09, 0.80), (0.26, 0.09, 0.80), 0.011, m.STEEL, seg=16)    # vise screw
jaw = p.build(origin=(0.05, 0.09, 0.80))

p = Part("Vise_Handwheel", m)
p.handwheel((0.29, 0.09, 0.80), (1, 0, 0), 0.06, handle_len=0.04)
vise_hw = p.build(origin=(0.29, 0.09, 0.80))

p = Part("Stock_Stop", m)
p.box(-0.24, -0.16, -0.36, -0.32, 0.70, 0.78, m.PAINT_DARK)               # dudukan
p.cyl((-0.20, -0.34, 0.80), (-0.20, -0.09, 0.80), 0.009, m.STEEL, seg=16)
p.cyl((-0.20, -0.104, 0.80), (-0.02, -0.104, 0.80), 0.007, m.STEEL, seg=12)
p.box(-0.02, 0.02, -0.108, -0.100, TABLE_Z + 0.002, 0.83, m.STEEL_DARK)
p.build()

AX_Y = lambda y: Vector((0, y, BAR_Z))
p = Part("Workpiece", m)
p.cyl(AX_Y(KERF / 2), AX_Y(0.40), R_BAR, m.RAW, seg=48)
p.cyl(AX_Y(KERF / 2), AX_Y(KERF / 2 + 0.0003), R_BAR * 0.995, m.MACHINED, seg=48)
wp = p.build(origin=(0, 0.20, BAR_Z))

p = Part("Cut_Piece", m)
p.cyl(AX_Y(-0.10), AX_Y(-KERF / 2), R_BAR, m.RAW, seg=48)
p.cyl(AX_Y(-KERF / 2 - 0.0003), AX_Y(-KERF / 2), R_BAR * 0.995, m.MACHINED, seg=48)
cut_piece = p.build(origin=(0, -0.05, BAR_Z))

p = Part("Kerf_Layer", m)
p.cyl(AX_Y(-KERF / 2), AX_Y(KERF / 2), R_BAR, m.RAW, seg=48)
kerf = p.build(origin=(0, 0, TABLE_Z))
parent(cut_piece, wp)
parent(kerf, wp)

# ---------------------------------------------------------------------------
# Saw frame (berputar terhadap engsel) dan bagian-bagiannya
# ---------------------------------------------------------------------------
p = Part("Saw_Frame", m)
p.box(-0.56, 0.46, 0.04, 0.10, 1.12, 1.24, m.PAINT)                     # balok atas
p.box(0.30, 0.56, 0.04, 0.16, 0.92, 1.14, m.PAINT)                      # rumah gearbox
p.box(0.36, 0.44, 0.16, 0.28, 0.78, 0.96, m.PAINT)                      # lengan engsel
p.cyl((HINGE.x, 0.16, HINGE.z), (HINGE.x, 0.28, HINGE.z), 0.035, m.PAINT_DARK)
for w in (WL, WR):
    p.cyl(w + Vector((0, 0.03, 0)), w + Vector((0, 0.10, 0)), 0.03, m.STEEL_DARK)   # poros roda
for x in (-0.15, 0.15):                                                # lengan pemandu
    p.box(x - 0.02, x + 0.02, 0.03, 0.06, 0.92, 1.12, m.PAINT)
p.box(-0.22, -0.18, 0.10, 0.22, 1.10, 1.13, m.PAINT)                   # dudukan silinder
frame = p.build(origin=HINGE)

p = Part("Wheel_Guards", m)
for w in (WL, WR):
    p.cyl(w + Vector((0, 0.03, 0)), w + Vector((0, 0.04, 0)), 0.205, m.PAINT_DARK, seg=64)
    for k in range(48):  # cincin tepi (terbuka di depan agar roda terlihat)
        a0, a1 = TAU * k / 48, TAU * (k + 1) / 48
        pa = w + Vector((math.cos(a0) * 0.2, 0, math.sin(a0) * 0.2))
        pb = w + Vector((math.cos(a1) * 0.2, 0, math.sin(a1) * 0.2))
        mid = (pa + pb) / 2
        if mid.z < EDGE_Z + 0.01:
            continue
        d = (pb - pa)
        ang = math.atan2(d.z, d.x)
        M = (Matrix.Translation(mid + Vector((0, 0.005, 0))) @ Matrix.Rotation(-ang, 4, "Y")
             @ Matrix.Diagonal(Vector((d.length + 0.002, 0.07, 0.008, 1))))
        p.box_m(M, m.PAINT_DARK)
guards = p.build(origin=HINGE)


def wheel(name, c):
    p = Part(name, m)
    p.torus(c, (0, 1, 0), WHEEL_R - 0.012, 0.012, m.STEEL_DARK)
    p.cyl(c + Vector((0, -0.015, 0)), c + Vector((0, 0.03, 0)), 0.035, m.STEEL)
    for k in range(5):
        a = TAU * k / 5
        d = Vector((math.cos(a), 0, math.sin(a)))
        p.cyl(c + d * 0.03, c + d * (WHEEL_R - 0.015), 0.009, m.STEEL, seg=12)
    p.box(c.x - 0.01, c.x + 0.01, -0.016, -0.014, c.z + 0.05, c.z + 0.14, m.YELLOW)  # penanda putaran
    return p.build(origin=c)


wl = wheel("Idler_Wheel", WL)
wr = wheel("Drive_Wheel", WR)

p = Part("Saw_Blade", m)
p.box(WL.x, WR.x, -0.01, 0.01, WL.z + WHEEL_R, WL.z + WHEEL_R + 0.0015, m.STEEL)   # bentang atas
for w in (WL, WR):  # lingkar pada roda
    for k in range(40):
        a0, a1 = TAU * k / 40, TAU * (k + 1) / 40
        if (w is WL and math.cos((a0 + a1) / 2) > 0.05) or (w is WR and math.cos((a0 + a1) / 2) < -0.05):
            continue
        pa = w + Vector((math.cos(a0), 0, math.sin(a0))) * (WHEEL_R + 0.0008)
        pb = w + Vector((math.cos(a1), 0, math.sin(a1))) * (WHEEL_R + 0.0008)
        mid, d = (pa + pb) / 2, pb - pa
        ang = math.atan2(d.z, d.x)
        M = (Matrix.Translation(mid) @ Matrix.Rotation(-ang, 4, "Y")
             @ Matrix.Diagonal(Vector((d.length + 0.001, 0.02, 0.0015, 1))))
        p.box_m(M, m.STEEL)
p.box(WL.x, -0.17, -0.01, 0.01, EDGE_Z - 0.0015, EDGE_Z, m.STEEL)      # bentang bawah (datar)
p.box(0.17, WR.x, -0.01, 0.01, EDGE_Z - 0.0015, EDGE_Z, m.STEEL)
p.box(-0.17, 0.17, -0.001, 0.001, EDGE_Z, EDGE_Z + 0.02, m.STEEL)      # bagian potong (tegak)
blade = p.build(origin=Vector((0, 0, EDGE_Z)))

BLADE_SPEED = (TAU / 5) * WHEEL_R            # m/s: roda berputar 1/5 putaran per detik
TOOTH = BLADE_SPEED * 3 / 24                 # jarak penanda gigi = gerak pita dalam 3 frame
p = Part("Blade_Teeth", m)
x = WL.x + 0.03
while x < WR.x - 0.03:
    p.box(x - 0.003, x + 0.003, -0.0012, 0.0012, EDGE_Z - 0.004, EDGE_Z + 0.001, m.BLACK)
    x += TOOTH
teeth = p.build(origin=Vector((0, 0, EDGE_Z)))

p = Part("Blade_Guides", m)
for x in (-0.15, 0.15):
    p.box(x - 0.022, x + 0.022, -0.016, 0.03, 0.885, 0.925, m.STEEL_DARK)
    for y in (-0.008, 0.008):
        p.cyl((x, y, 0.89), (x, y, 0.92), 0.006, m.STEEL, seg=16)
guides = p.build(origin=HINGE)

p = Part("Blade_Tension_Handle", m)
c = WL + Vector((-0.20, 0.07, 0))
p.cyl(c, c + Vector((0.08, 0, 0)), 0.01, m.STEEL, seg=16)
p.cyl(c + Vector((0, -0.05, 0)), c + Vector((0, 0.05, 0)), 0.009, m.STEEL, seg=12)
p.sphere(c + Vector((0, -0.05, 0)), 0.014, m.BLACK)
p.sphere(c + Vector((0, 0.05, 0)), 0.014, m.BLACK)
tension = p.build(origin=c)

p = Part("Frame_Handle", m)
for x in (-0.42, -0.30):
    p.cyl((x, 0.06, 1.24), (x, 0.06, 1.31), 0.01, m.STEEL, seg=12)
p.cyl((-0.44, 0.06, 1.31), (-0.28, 0.06, 1.31), 0.016, m.BLACK, seg=16)
handle = p.build(origin=(-0.36, 0.06, 1.28))

p = Part("Gearbox", m)
p.box(0.31, 0.55, 0.16, 0.20, 0.94, 1.12, m.PAINT_DARK)
p.cyl((0.43, 0.20, 1.03), (0.43, 0.215, 1.03), 0.05, m.STEEL_DARK)
gearbox = p.build(origin=(0.43, 0.18, 1.03))

p = Part("Motor", m)
p.cyl((0.43, 0.215, 1.03), (0.43, 0.42, 1.03), 0.085, m.PAINT_DARK, seg=48)
p.cyl((0.43, 0.42, 1.03), (0.43, 0.435, 1.03), 0.07, m.STEEL_DARK, seg=48)
motor = p.build(origin=(0.43, 0.32, 1.03))

p = Part("Coolant_Nozzle", m)
pts = [Vector(v) for v in ((-0.15, 0.06, 1.05), (-0.11, 0.0, 1.0), (-0.08, -0.025, 0.93), (-0.055, -0.02, 0.895))]
for a, b in zip(pts, pts[1:]):
    p.cyl(a, b, 0.006, m.HOSE, seg=12)
    p.sphere(b, 0.0065, m.HOSE)
p.cyl(pts[-1], pts[-1] + (pts[-1] - pts[-2]).normalized() * 0.015, 0.0035, m.YELLOW, seg=12)
nozzle = p.build(origin=pts[0])

for ch in (guards, wl, wr, blade, guides, tension, handle, gearbox, motor, nozzle):
    parent(ch, frame)
parent(teeth, blade)

# ---------------------------------------------------------------------------
# Silinder hidrolik (pengatur kecepatan turun frame)
# ---------------------------------------------------------------------------
CYL_BASE = Vector((-0.20, 0.16, 0.75))
ATTACH = Vector((-0.20, 0.16, 1.10))         # titik kait pada frame (saat diam)
p = Part("Hydraulic_Cylinder", m)
p.cyl(CYL_BASE, CYL_BASE + Vector((0, 0, 0.19)), 0.026, m.PAINT_DARK, seg=32)
p.cyl(CYL_BASE + Vector((0, -0.026, 0.12)), CYL_BASE + Vector((0, -0.05, 0.12)), 0.012, m.YELLOW, seg=16)  # feed valve
cyl_body = p.build(origin=CYL_BASE)

p = Part("Hydraulic_Rod", m)
p.cyl(ATTACH - Vector((0, 0, 0.26)), ATTACH, 0.01, m.STEEL, seg=16)
p.sphere(ATTACH, 0.016, m.STEEL_DARK)
rod = p.build(origin=ATTACH)
parent(rod, cyl_body)

# ---------------------------------------------------------------------------
# Animasi
# ---------------------------------------------------------------------------
an = Animator([frame, wl, wr, teeth, jaw, vise_hw, wp, kerf, cyl_body, rod])


def rot_y(v, phi):
    """Rotasi vektor (relatif engsel) terhadap sumbu Y."""
    return Vector((v.x * math.cos(phi) + v.z * math.sin(phi), v.y,
                   -v.x * math.sin(phi) + v.z * math.cos(phi)))


def edge_height(phi):
    """Tinggi (dunia) sisi gigi pita di x = 0 untuk sudut frame phi."""
    zr = EDGE_Z - HINGE.z
    xr = (-HINGE.x - zr * math.sin(phi)) / math.cos(phi)
    return HINGE.z + rot_y(Vector((xr, 0, zr)), phi).z


lo, hi = -0.6, 0.0                                   # cari sudut akhir: sisi gigi di bawah meja
target = TABLE_Z - 0.006
for _ in range(60):
    mid = (lo + hi) / 2
    if edge_height(mid) > target:
        hi = mid
    else:
        lo = mid
PHI_END = (lo + hi) / 2

# 1) Roda berputar (1/5 putaran per detik, pola jari-jari berulang sempurna)
for w in (wl, wr):
    an.keys(w, "rotation_euler", 1, [(0, 0.0), (24, -TAU / 5)])
an.push("Spindle_Rotation", [wl, wr])
an.offset(teeth, "location", 0, [(0, 0.0), (3, TOOTH)])
an.push("Spindle_Rotation_Teeth", [teeth])

# 2) Stock setup: benda kerja maju ke stock stop, lalu ragum menjepit
# Frame 0 = posisi diam (exporter glTF memakai frame 0 sebagai rest pose),
# frame 1 langsung melompat ke posisi awal (bahan mundur, ragum terbuka).
an.offset(wp, "location", 1, [(0, 0.0), (1, STOCK_BACK), (12, STOCK_BACK), (48, 0.0)])
an.offset(jaw, "location", 0, [(0, 0.0), (1, JAW_OPEN), (56, JAW_OPEN), (92, 0.0)])
an.offset(vise_hw, "rotation_euler", 0, [(0, 0.0), (56, 0.0), (92, 3 * TAU)])
an.push("Stock_Setup", [wp, jaw, vise_hw])

# 3) Cutting: frame turun perlahan (dikendalikan silinder hidrolik), lalu naik
F0, F1, F2, F3 = 12, 168, 180, 216


def cut_keys(frame_no, phi):
    an.keys(frame, "rotation_euler", 1, [(frame_no, phi)])
    att = HINGE + rot_y(ATTACH - HINGE, phi)
    d = att - CYL_BASE
    an.keys(cyl_body, "rotation_euler", 1, [(frame_no, math.atan2(d.x, d.z))])
    an.offset(rod, "location", 2, [(frame_no, d.length - (ATTACH - CYL_BASE).length)])
    h = edge_height(phi)
    s = max(0.001, min(1.0, (h - TABLE_Z) / (2 * R_BAR)))
    an.keys(kerf, "scale", 2, [(frame_no, s)])


cut_keys(0, 0.0)
cut_keys(F0, 0.0)
N = 26
for i in range(1, N + 1):
    cut_keys(F0 + (F1 - F0) * i / N, PHI_END * i / N)
cut_keys(F2, PHI_END)
for i in range(1, 7):
    fr = F2 + (F3 - F2) * i / 6
    phi = PHI_END * (1 - i / 6)
    an.keys(frame, "rotation_euler", 1, [(fr, phi)])
    att = HINGE + rot_y(ATTACH - HINGE, phi)
    d = att - CYL_BASE
    an.keys(cyl_body, "rotation_euler", 1, [(fr, math.atan2(d.x, d.z))])
    an.offset(rod, "location", 2, [(fr, d.length - (ATTACH - CYL_BASE).length)])
an.keys(kerf, "scale", 2, [(F3, 0.001)])
an.push("Cutting", [frame, cyl_body, rod, kerf])

print("PHI_END (deg):", math.degrees(PHI_END))
export("band_saw.glb", "band_saw.blend")
