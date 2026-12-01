"""
Bagian yang sama pada mesin frais tipe knee (vertikal & horizontal):
base, column, knee, saddle, table, power feed, vise, dan gerak sumbu X-Y-Z.

Konvensi: Z ke atas, sumbu X = gerak memanjang table, sumbu Y = gerak
melintang saddle (operator berdiri di sisi -Y), sumbu Z = gerak naik-turun knee.
"""
from common import TAU, Part, empty, parent  # noqa: F401

# Posisi benda kerja (saat diam)
WP = dict(x0=-0.05, x1=0.05, y0=-0.13, y1=-0.07, z0=1.04, z1=1.08)
WP_CY = -0.10      # garis tengah benda kerja pada sumbu Y (= sumbu cutter)


def build_frame(m, column_top):
    p = Part("Base", m)
    p.box(-0.38, 0.38, -0.60, 0.62, 0.0, 0.10, m.PAINT_DARK)
    p.box(-0.34, 0.34, -0.58, -0.40, 0.10, 0.115, m.TRAY)  # bak coolant
    p.build()

    p = Part("Column", m)
    p.box(-0.26, 0.26, 0.15, 0.58, 0.10, column_top, m.PAINT)
    p.box(-0.16, 0.16, 0.13, 0.15, 0.12, column_top - 0.04, m.STEEL)  # dovetail way
    p.box(0.26, 0.264, 0.25, 0.50, 0.30, 0.90, m.PAINT_DARK)          # pintu samping
    p.cyl((0.264, 0.46, 0.60), (0.28, 0.46, 0.60), 0.012, m.STEEL, seg=16)
    p.build()

    p = Part("Elevating_Screw", m)
    p.cyl((0, -0.15, 0.10), (0, -0.15, 0.115), 0.05, m.STEEL_DARK)
    p.cyl((0, -0.15, 0.115), (0, -0.15, 0.48), 0.022, m.STEEL_DARK, seg=24)
    p.build()


def build_knee_assembly(m):
    """Knee + saddle + table + vise. Mengembalikan dict objek."""
    o = {}
    p = Part("Knee", m)
    p.box(-0.22, 0.22, -0.36, 0.13, 0.47, 0.85, m.PAINT)
    for x in (-0.15, 0.15):
        p.box(x - 0.025, x + 0.025, -0.36, 0.13, 0.85, 0.86, m.STEEL)
    p.box(-0.18, 0.18, -0.364, -0.36, 0.52, 0.80, m.PANEL)
    o["knee"] = p.build(origin=(0, -0.10, 0.66))

    p = Part("Knee_Crank", m)
    p.crank((0.15, -0.38, 0.58), (0, -1, 0), 0.07, handle_len=0.05)
    o["knee_crank"] = p.build(origin=(0.15, -0.38, 0.58))

    p = Part("Saddle_Handwheel", m)
    p.cyl((0, -0.364, 0.73), (0, -0.385, 0.73), 0.01, m.STEEL, seg=16)
    p.cyl((0, -0.37, 0.73), (0, -0.39, 0.73), 0.024, m.STEEL, seg=32)  # dial
    p.handwheel((0, -0.395, 0.73), (0, -1, 0), 0.065)
    o["saddle_hw"] = p.build(origin=(0, -0.395, 0.73))

    p = Part("Saddle", m)
    p.box(-0.20, 0.20, -0.34, 0.11, 0.86, 0.93, m.PAINT)
    p.box(-0.18, 0.18, -0.21, -0.03, 0.928, 0.932, m.STEEL)
    o["saddle"] = p.build(origin=(0, -0.10, 0.895))

    p = Part("Table", m)
    p.box(-0.56, 0.56, -0.25, 0.01, 0.93, 0.97, m.PAINT)
    p.box(-0.56, 0.56, -0.25, 0.01, 0.97, 0.99, m.STEEL)
    for y in (-0.20, -0.12, -0.04):  # T-slot
        p.box(-0.56, 0.56, y - 0.008, y + 0.008, 0.9895, 0.9905, m.STEEL_DARK)
    for x0, x1 in ((0.56, 0.59), (-0.59, -0.56)):
        p.box(x0, x1, -0.20, -0.04, 0.93, 0.99, m.PAINT)
    o["table"] = p.build(origin=(0, -0.12, 0.96))

    p = Part("Table_Handwheel", m)
    p.cyl((0.59, -0.12, 0.96), (0.625, -0.12, 0.96), 0.01, m.STEEL, seg=16)
    p.cyl((0.60, -0.12, 0.96), (0.62, -0.12, 0.96), 0.024, m.STEEL, seg=32)
    p.handwheel((0.63, -0.12, 0.96), (1, 0, 0), 0.07)
    o["table_hw"] = p.build(origin=(0.63, -0.12, 0.96))

    p = Part("Power_Feed", m)
    p.box(-0.71, -0.59, -0.22, -0.02, 0.90, 1.02, m.PAINT_DARK)
    p.box(-0.70, -0.60, -0.224, -0.22, 0.92, 1.00, m.PANEL)
    p.lever((-0.65, -0.224, 0.96), (-0.65, -0.27, 0.99), knob_r=0.012, base_r=0.016,
            base_axis=(0, -1, 0))
    o["power_feed"] = p.build(origin=(-0.65, -0.12, 0.96))

    p = Part("Vise", m)
    p.box(-0.13, 0.13, -0.21, -0.02, 0.99, 1.03, m.BLUE)
    p.box(-0.11, 0.11, -0.07, -0.03, 1.03, 1.058, m.BLUE)           # fixed jaw
    p.box(-0.10, 0.10, -0.0702, -0.07, 1.034, 1.056, m.STEEL)
    p.box(-0.11, 0.11, -0.17, -0.13, 1.03, 1.058, m.BLUE)           # movable jaw
    p.box(-0.10, 0.10, -0.13, -0.1298, 1.034, 1.056, m.STEEL)
    for y in (-0.122, -0.078):                                     # parallels
        p.box(-0.07, 0.07, y - 0.004, y + 0.004, 1.03, 1.04, m.STEEL)
    p.cyl((0, -0.17, 1.012), (0, -0.226, 1.012), 0.01, m.STEEL, seg=16)
    p.cyl((-0.07, -0.226, 1.012), (0.07, -0.226, 1.012), 0.0065, m.STEEL, seg=12)
    p.sphere((-0.07, -0.226, 1.012), 0.011, m.BLACK)
    p.sphere((0.07, -0.226, 1.012), 0.011, m.BLACK)
    o["vise"] = p.build(origin=(0, -0.10, 1.03))

    parent(o["knee_crank"], o["knee"])
    parent(o["saddle_hw"], o["knee"])
    parent(o["saddle"], o["knee"])
    parent(o["table"], o["saddle"])
    parent(o["table_hw"], o["table"])
    parent(o["power_feed"], o["table"])
    parent(o["vise"], o["table"])
    return o


def emergency_stop(m, c, normal):
    p = Part("Emergency_Stop", m)
    p.estop(c, normal)
    return p.build(origin=c)


def anim_axis_xyz(an, o):
    """Klip Axis_XYZ: gerak table (X), saddle (Y), knee (Z) bergantian."""
    an.offset(o["table"], "location", 0, [(0, 0), (24, 0.12), (36, 0.12), (60, 0), (192, 0)])
    an.offset(o["table_hw"], "rotation_euler", 0, [(0, 0), (24, 3 * TAU), (36, 3 * TAU), (60, 0)])
    an.offset(o["saddle"], "location", 1, [(0, 0), (60, 0), (84, -0.08), (96, -0.08), (120, 0)])
    an.offset(o["saddle_hw"], "rotation_euler", 1, [(0, 0), (60, 0), (84, -2 * TAU), (96, -2 * TAU), (120, 0)])
    an.offset(o["knee"], "location", 2, [(0, 0), (120, 0), (144, -0.08), (156, -0.08), (180, 0)])
    an.offset(o["knee_crank"], "rotation_euler", 1, [(0, 0), (120, 0), (144, 4 * TAU), (156, 4 * TAU), (180, 0)])
    an.push("Axis_XYZ", [o["table"], o["table_hw"], o["saddle"], o["saddle_hw"], o["knee"], o["knee_crank"]])


def anim_feed_cut(an, o, layer, name, raise_z, x_start, x_end, f_full, f_zero):
    """Klip pemotongan: table ke posisi awal, knee naik, feed X, knee turun, kembali.

    Lapisan bahan (layer) diskalakan sumbu X dari 1 ke ~0 antara frame f_full..f_zero.
    """
    an.offset(o["table"], "location", 0, [(0, 0), (24, x_start), (48, x_start), (192, x_end),
                                          (204, x_end), (240, 0)])
    an.offset(o["table_hw"], "rotation_euler", 0, [(0, 0), (24, -1 * TAU), (48, -1 * TAU),
                                                   (192, 5 * TAU), (204, 5 * TAU), (240, 0)])
    an.offset(o["knee"], "location", 2, [(0, 0), (24, 0), (48, raise_z), (192, raise_z), (204, 0)])
    an.offset(o["knee_crank"], "rotation_euler", 1, [(0, 0), (24, 0), (48, -2 * TAU),
                                                     (192, -2 * TAU), (204, 0)])
    an.keys(layer, "scale", 0, [(0, 1.0), (f_full, 1.0), (f_zero, 0.001), (240, 0.001)])
    an.push(name, [o["table"], o["table_hw"], o["knee"], o["knee_crank"], layer])
