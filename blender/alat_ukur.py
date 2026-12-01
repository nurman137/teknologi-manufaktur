"""
Generator model 3D Alat Ukur & Finishing: surface plate, V-block, poros hasil bubut,
jangka sorong, mikrometer luar, dial indicator dengan magnetic stand, dan alat finishing.

Jalankan:
    blender -b -P blender/alat_ukur.py
    python blender/alat_ukur.py           # bila modul bpy terpasang

Output: site/assets/models/alat_ukur.glb dan blender/alat_ukur.blend
Klip animasi: Caliper_Measure, Micrometer_Measure, Runout_Check (frame 0 = posisi diam).

Konvensi: Z ke atas, operator di sisi -Y. Poros Ø30 berbaring sejajar sumbu X di atas
dua V-block. Alat ukur dipasang mengapit poros (diameter diukur pada arah Y).
"""
import math
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from common import TAU, Animator, Mats, Part, export, material, parent, reset_scene  # noqa: E402
from mathutils import Vector  # noqa: E402

reset_scene(frame_end=200)
m = Mats(paint="#3E6E8E", paint_dark="#2C4F66")
GRANITE = material("Granit", "#2B2D31", 0.1, 0.35)
WOOD = material("Kayu", "#B98A5A", 0.0, 0.7)
DIAL = material("Muka_Dial", "#F4F4F0", 0.0, 0.4)
HANDLE = material("Gagang", "#C0392B", 0.1, 0.45)

PLATE = 0.86                    # permukaan surface plate
R = 0.015                       # poros Ø30
AXZ = PLATE + 0.055             # sumbu poros
SX0, SX1 = -0.13, 0.13          # panjang poros

# ---------------------------------------------------------------------------
# Meja, surface plate, V-block, poros
# ---------------------------------------------------------------------------
p = Part("Workbench", m)
p.box(-0.60, 0.60, -0.35, 0.35, 0.74, 0.79, WOOD)
for x in (-0.55, 0.55):
    for y in (-0.30, 0.30):
        p.box(x - 0.025, x + 0.025, y - 0.025, y + 0.025, 0.0, 0.74, m.PAINT)
p.build()

p = Part("Surface_Plate", m)
p.box(-0.32, 0.32, -0.22, 0.22, 0.79, PLATE, GRANITE)
p.build()

p = Part("V_Blocks", m)
EDGE = math.sqrt(R ** 2 - 0.011 ** 2)          # tinggi tepi alur yang menyentuh poros
for x in (-0.085, 0.085):
    p.box(x - 0.02, x + 0.02, -0.035, 0.035, PLATE, AXZ - 0.016, m.STEEL)
    for y0, y1 in ((-0.035, -0.011), (0.011, 0.035)):
        p.box(x - 0.02, x + 0.02, y0, y1, AXZ - 0.016, AXZ - EDGE, m.STEEL)
p.build()

p = Part("Shaft", m)
p.cyl((SX0, 0, AXZ), (SX1, 0, AXZ), R, m.MACHINED, seg=48)
p.cyl((SX0 - 0.001, 0, AXZ), (SX0, 0, AXZ), R - 0.0015, m.MACHINED, seg=48)     # chamfer
p.cyl((SX1, 0, AXZ), (SX1 + 0.001, 0, AXZ), R - 0.0015, m.MACHINED, seg=48)
p.box(0.0, 0.03, -0.0012, 0.0012, AXZ + R - 0.0004, AXZ + R + 0.0002, m.RED)       # penanda putaran
shaft = p.build(origin=(0, 0, AXZ))

# ---------------------------------------------------------------------------
# Jangka sorong (balok sepanjang Y, rahang ke bawah mengapit poros)
# ---------------------------------------------------------------------------
CX = -0.035                      # posisi X jangka sorong
BZ = AXZ + R + 0.025             # tinggi balok utama
OPEN = 0.015                     # bukaan tambahan saat diam
p = Part("Vernier_Caliper", m)
p.box(CX - 0.0015, CX + 0.0015, -0.16, R + 0.012, BZ, BZ + 0.016, m.STEEL)      # balok utama (main scale)
for i in range(0, 160, 2):                                                          # garis skala utama
    y = R - i * 0.001
    p.box(CX - 0.0018, CX - 0.0015, y, y + 0.0002, BZ + 0.010 - (0.003 if i % 10 == 0 else 0), BZ + 0.016, m.BLACK)
p.box(CX - 0.0015, CX + 0.0015, R, R + 0.012, AXZ - 0.012, BZ, m.STEEL)          # rahang tetap (bawah)
p.box(CX - 0.0015, CX + 0.0015, R, R + 0.008, BZ + 0.016, BZ + 0.032, m.STEEL)   # rahang dalam (atas)
caliper = p.build(origin=(CX, -0.06, BZ))

p = Part("Caliper_Slider", m)
y0 = -R - OPEN
p.box(CX - 0.0015, CX + 0.0015, y0 - 0.012, y0, AXZ - 0.012, BZ, m.STEEL)         # rahang geser
p.box(CX - 0.0015, CX + 0.0015, y0 - 0.008, y0, BZ + 0.016, BZ + 0.032, m.STEEL)
p.box(CX - 0.004, CX + 0.004, y0 - 0.05, y0, BZ - 0.004, BZ + 0.020, m.STEEL)     # badan nonius
p.box(CX - 0.0042, CX - 0.004, y0 - 0.046, y0 - 0.004, BZ + 0.002, BZ + 0.014, m.PANEL)   # pelat nonius
p.cyl((CX, y0 - 0.03, BZ + 0.020), (CX, y0 - 0.03, BZ + 0.025), 0.004, m.STEEL_DARK, seg=12)   # sekrup pengunci
p.box(CX - 0.003, CX + 0.003, y0 - 0.058, y0 - 0.05, BZ - 0.006, BZ - 0.001, m.STEEL_DARK)     # roda ibu jari
slider = p.build(origin=(CX, y0 - 0.025, BZ))
parent(slider, caliper)

# ---------------------------------------------------------------------------
# Mikrometer luar (sumbu ukur sepanjang Y, rangka C di bawah poros)
# ---------------------------------------------------------------------------
MX = 0.035
GAP = 0.010                      # celah spindle saat diam
p = Part("Micrometer", m)
fz = AXZ - R - 0.010             # dasar rangka C
p.box(MX - 0.004, MX + 0.004, R, R + 0.012, fz, AXZ + 0.004, HANDLE)              # sisi anvil
p.box(MX - 0.004, MX + 0.004, -0.075, R + 0.012, fz - 0.006, fz, HANDLE)          # lengkung bawah
p.box(MX - 0.004, MX + 0.004, -0.075, -0.035, fz, AXZ - 0.006, HANDLE)            # sisi spindle
p.cyl((MX, R, AXZ), (MX, R + 0.002, AXZ), 0.004, m.CARBIDE, seg=16)               # anvil (ujung carbide)
p.cyl((MX, -0.035, AXZ), (MX, -0.075, AXZ), 0.0065, m.STEEL, seg=32)              # sleeve (barrel)
for i in range(0, 26):
    y = -0.036 - i * 0.0015
    p.box(MX - 0.0003, MX + 0.0003, y, y + 0.0002, AXZ + 0.0065, AXZ + (0.0075 if i % 5 else 0.0085), m.BLACK)
p.box(MX - 0.004, MX + 0.004, -0.045, -0.040, AXZ + 0.007, AXZ + 0.010, m.STEEL_DARK)   # lock
micro = p.build(origin=(MX, -0.03, AXZ))

p = Part("Micrometer_Thimble", m)
sy = -R - GAP                    # muka spindle saat diam
p.cyl((MX, sy, AXZ), (MX, -0.035, AXZ), 0.0035, m.STEEL, seg=24)                 # spindle
p.cyl((MX, -0.05 - GAP, AXZ), (MX, -0.085 - GAP, AXZ), 0.009, m.STEEL, seg=40)   # thimble
for k in range(10):
    a = TAU * k / 10
    p.box(MX + 0.0093 * math.cos(a) - 0.0004, MX + 0.0093 * math.cos(a) + 0.0004, -0.053 - GAP, -0.050 - GAP,
          AXZ + 0.0093 * math.sin(a) - 0.0004, AXZ + 0.0093 * math.sin(a) + 0.0004, m.BLACK)
p.cyl((MX, -0.085 - GAP, AXZ), (MX, -0.097 - GAP, AXZ), 0.006, m.STEEL_DARK, seg=24)   # ratchet
thimble = p.build(origin=(MX, -0.06, AXZ))
parent(thimble, micro)

# ---------------------------------------------------------------------------
# Dial indicator dengan magnetic stand
# ---------------------------------------------------------------------------
TIPX = 0.115
DZ = AXZ + R + 0.045             # pusat dial
p = Part("Magnetic_Stand", m)
p.box(0.20, 0.27, -0.05, 0.02, PLATE, PLATE + 0.05, m.BLACK)
p.cyl((0.235, -0.015, PLATE + 0.05), (0.235, -0.015, PLATE + 0.055), 0.008, m.RED, seg=16)    # tombol magnet
p.cyl((0.235, 0.0, PLATE + 0.05), (0.235, 0.0, PLATE + 0.22), 0.006, m.STEEL, seg=16)
p.cyl((0.235, 0.0, PLATE + 0.20), (TIPX + 0.012, 0.0, DZ + 0.040), 0.005, m.STEEL, seg=16)
p.sphere((TIPX + 0.012, 0.0, DZ + 0.040), 0.008, m.STEEL_DARK)                     # klem ke stem dial
p.cyl((TIPX + 0.012, 0.0, DZ + 0.040), (TIPX, 0.0, DZ + 0.034), 0.004, m.STEEL, seg=12)
p.sphere((0.235, 0.0, PLATE + 0.20), 0.012, m.STEEL_DARK)
p.build()

p = Part("Dial_Indicator", m)
p.cyl((TIPX, 0.005, DZ), (TIPX, -0.012, DZ), 0.028, m.STEEL, seg=48)            # badan
p.cyl((TIPX, -0.012, DZ), (TIPX, -0.013, DZ), 0.025, DIAL, seg=48)               # muka dial
for k in range(50):
    a = TAU * k / 50
    r0, r1 = (0.019, 0.024) if k % 5 == 0 else (0.021, 0.024)
    c0 = Vector((TIPX + r0 * math.sin(a), -0.0133, DZ + r0 * math.cos(a)))
    c1 = Vector((TIPX + r1 * math.sin(a), -0.0133, DZ + r1 * math.cos(a)))
    p.cyl(c0, c1, 0.0003, m.BLACK, seg=4)
p.cyl((TIPX, 0, DZ - 0.028), (TIPX, 0, AXZ + R + 0.002), 0.003, m.STEEL, seg=12)  # stem
p.sphere((TIPX, 0, AXZ + R + 0.002), 0.0022, m.CARBIDE)                           # contact point
p.cyl((TIPX, 0, DZ + 0.028), (TIPX, 0, DZ + 0.034), 0.004, m.STEEL, seg=12)
dial = p.build(origin=(TIPX, 0, DZ))

p = Part("Dial_Needle", m)
p.box(TIPX - 0.0006, TIPX + 0.0006, -0.0142, -0.0136, DZ - 0.004, DZ + 0.021, m.RED)
p.cyl((TIPX, -0.0136, DZ), (TIPX, -0.0145, DZ), 0.002, m.BLACK, seg=12)
needle = p.build(origin=(TIPX, -0.014, DZ))
parent(needle, dial)

# ---------------------------------------------------------------------------
# Alat finishing & pengukur kekasaran
# ---------------------------------------------------------------------------
p = Part("Deburring_Tool", m)
p.cyl((-0.27, -0.16, PLATE + 0.008), (-0.17, -0.16, PLATE + 0.008), 0.008, m.BLUE, seg=16)
p.cyl((-0.17, -0.16, PLATE + 0.008), (-0.14, -0.16, PLATE + 0.008), 0.0018, m.STEEL, seg=8)
p.cyl((-0.14, -0.16, PLATE + 0.008), (-0.135, -0.162, PLATE + 0.003), 0.0018, m.STEEL, seg=8)
p.build()

p = Part("Needle_Files", m)
for i, y in enumerate((-0.12, -0.105, -0.09)):
    p.cyl((-0.28, y, PLATE + 0.004), (-0.20, y, PLATE + 0.004), 0.004, HANDLE if i == 0 else m.BLUE, seg=12)
    p.box(-0.20, -0.12, y - 0.002, y + 0.002, PLATE + 0.002, PLATE + 0.005, m.STEEL_DARK)
p.build()

p = Part("Abrasive_Paper", m)
p.box(-0.29, -0.17, 0.05, 0.19, PLATE, PLATE + 0.0006, material("Amplas", "#9C7A4B", 0.0, 0.95))
p.build()

p = Part("Roughness_Tester", m)
p.box(0.16, 0.30, 0.08, 0.19, PLATE, PLATE + 0.04, m.PAINT_DARK)
p.box(0.18, 0.28, 0.079, 0.08, PLATE + 0.012, PLATE + 0.034, material("Layar_LCD", "#9FC5A8", 0.0, 0.3))
p.cyl((0.16, 0.135, PLATE + 0.02), (0.12, 0.135, PLATE + 0.02), 0.004, m.STEEL, seg=12)   # probe
p.build()

# ---------------------------------------------------------------------------
# Animasi
# ---------------------------------------------------------------------------
an = Animator([slider, thimble, shaft, needle])

# 1) Jangka sorong: rahang geser menutup sampai menyentuh poros, ditahan, lalu dibuka
an.offset(slider, "location", 1, [(0, 0.0), (36, OPEN), (84, OPEN), (110, 0.0)])
an.push("Caliper_Measure", [slider])

# 2) Mikrometer: thimble diputar (spindle maju), ratchet, ditahan, lalu dibuka
an.offset(thimble, "location", 1, [(0, 0.0), (60, GAP), (96, GAP), (130, 0.0)])
an.offset(thimble, "rotation_euler", 1, [(0, 0.0), (60, -GAP / 0.0005 * TAU), (66, -GAP / 0.0005 * TAU - 0.4),
                                         (96, -GAP / 0.0005 * TAU - 0.4), (130, 0.0)])
an.push("Micrometer_Measure", [thimble])

# 3) Run-out: poros diputar 2 kali, jarum dial bergoyang (eksentrisitas)
keys_shaft = [(0, 0.0), (24, 0.0), (120, 2 * TAU), (132, 2 * TAU)]
an.offset(shaft, "rotation_euler", 0, keys_shaft)
needle_keys = [(0, 0.0)]
for k in range(0, 97, 4):
    a = 2 * TAU * k / 96
    needle_keys.append((24 + k, 0.9 * math.sin(a)))
needle_keys.append((132, 0.0))
an.offset(needle, "rotation_euler", 1, needle_keys)
an.push("Runout_Check", [shaft, needle])

export("alat_ukur.glb", "alat_ukur.blend")
