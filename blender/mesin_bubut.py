"""
Generator model 3D Mesin Bubut Konvensional (engine lathe) untuk web pembelajaran
Teknologi Manufaktur.

Cara menjalankan (pilih salah satu):
    blender -b -P blender/mesin_bubut.py
    python blender/mesin_bubut.py          # bila modul `bpy` terpasang (pip install bpy)

Output:
    site/assets/models/mesin_bubut.glb   -> dipakai oleh web
    blender/mesin_bubut.blend            -> bisa dibuka & diedit di Blender

Konvensi:
    - Satuan meter, sumbu Z ke atas, sumbu spindle sejajar sumbu X.
    - Operator berdiri di sisi -Y (depan mesin).
    - Setiap komponen adalah objek terpisah dengan nama bahasa Inggris
      (nama ini dipakai web untuk menampilkan info komponen).
    - Animasi disimpan sebagai NLA track; setiap nama track menjadi satu
      klip animasi di file GLB.
"""
import math
import os

import bpy  # noqa: I001  (bpy harus diimpor sebelum bmesh)
import bmesh
from mathutils import Matrix, Vector

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_GLB = os.path.join(ROOT, "site", "assets", "models", "mesin_bubut.glb")
OUT_BLEND = os.path.join(ROOT, "blender", "mesin_bubut.blend")

# ---------------------------------------------------------------------------
# Reset scene
# ---------------------------------------------------------------------------
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 24
scene.frame_start = 0
scene.frame_end = 200
bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"

TAU = 2 * math.pi

# ---------------------------------------------------------------------------
# Material
# ---------------------------------------------------------------------------
def _srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def material(name, hex_color, metallic=0.0, roughness=0.5):
    m = bpy.data.materials.new(name)
    if m.node_tree is None:
        m.use_nodes = True
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    h = hex_color.lstrip("#")
    rgb = [_srgb_to_linear(int(h[i:i + 2], 16) / 255) for i in (0, 2, 4)]
    bsdf.inputs["Base Color"].default_value = (*rgb, 1.0)
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    m.diffuse_color = (*rgb, 1.0)
    return m


M_PAINT = material("Cat_Mesin", "#5E8478", 0.0, 0.55)
M_PAINT_DARK = material("Cat_Mesin_Gelap", "#3F5B53", 0.0, 0.6)
M_PANEL = material("Panel_Terang", "#C9D2CF", 0.0, 0.5)
M_STEEL = material("Baja", "#B9BFC6", 0.85, 0.32)
M_STEEL_DARK = material("Baja_Gelap", "#5C6168", 0.75, 0.45)
M_MACHINED = material("Permukaan_Dibubut", "#E4E8EC", 1.0, 0.15)
M_RAW = material("Bahan_Mentah", "#8F969D", 0.6, 0.7)
M_CARBIDE = material("Mata_Pahat", "#D9A520", 0.8, 0.3)
M_BLACK = material("Hitam", "#1E1E1E", 0.0, 0.4)
M_RED = material("Merah", "#D32F2F", 0.0, 0.35)
M_YELLOW = material("Kuning", "#F2C200", 0.0, 0.45)
M_TRAY = material("Bak_Geram", "#43474C", 0.4, 0.6)


# ---------------------------------------------------------------------------
# Geometry builder
# ---------------------------------------------------------------------------
def _rot_z_to(direction):
    d = Vector(direction).normalized()
    return Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4()


class Part:
    """Kumpulan geometri (bmesh) yang akan menjadi satu objek Blender."""

    def __init__(self, name):
        self.name = name
        self.bm = bmesh.new()
        self.mats = []

    def _mi(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def _finish(self, verts, mat, smooth, axis=None):
        mi = self._mi(mat)
        faces = {f for v in verts for f in v.link_faces}
        for f in faces:
            f.material_index = mi
            f.normal_update()
            if smooth and axis is not None:
                f.smooth = abs(f.normal.dot(axis)) < 0.99
            else:
                f.smooth = smooth
        return faces

    # --- primitives -------------------------------------------------------
    def box(self, x0, x1, y0, y1, z0, z1, mat):
        c = Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
        M = Matrix.Translation(c) @ Matrix.Diagonal(Vector((x1 - x0, y1 - y0, z1 - z0, 1)))
        r = bmesh.ops.create_cube(self.bm, size=1.0, matrix=M)
        self._finish(r["verts"], mat, False)

    def box_m(self, M, mat):
        r = bmesh.ops.create_cube(self.bm, size=1.0, matrix=M)
        self._finish(r["verts"], mat, False)

    def cyl(self, p0, p1, r, mat, seg=40, r2=None, smooth=True):
        p0, p1 = Vector(p0), Vector(p1)
        d = p1 - p0
        M = Matrix.Translation((p0 + p1) / 2) @ _rot_z_to(d)
        res = bmesh.ops.create_cone(
            self.bm, cap_ends=True, cap_tris=False, segments=seg,
            radius1=r, radius2=r if r2 is None else r2, depth=d.length, matrix=M)
        self._finish(res["verts"], mat, smooth, d.normalized())

    def sphere(self, c, r, mat):
        res = bmesh.ops.create_uvsphere(self.bm, u_segments=20, v_segments=12,
                                        radius=r, matrix=Matrix.Translation(c))
        self._finish(res["verts"], mat, True)

    def torus(self, c, axis, R, r, mat, seg=48, seg2=12):
        M = Matrix.Translation(c) @ _rot_z_to(axis)
        rows = []
        for i in range(seg):
            a = TAU * i / seg
            row = []
            for j in range(seg2):
                b = TAU * j / seg2
                p = Vector(((R + r * math.cos(b)) * math.cos(a),
                            (R + r * math.cos(b)) * math.sin(a),
                            r * math.sin(b)))
                row.append(self.bm.verts.new(M @ p))
            rows.append(row)
        faces = []
        for i in range(seg):
            for j in range(seg2):
                faces.append(self.bm.faces.new((
                    rows[i][j], rows[(i + 1) % seg][j],
                    rows[(i + 1) % seg][(j + 1) % seg2], rows[i][(j + 1) % seg2])))
        bmesh.ops.recalc_face_normals(self.bm, faces=faces)
        mi = self._mi(mat)
        for f in faces:
            f.material_index = mi
            f.smooth = True

    def tube_x(self, x0, x1, r_in, r_out, cy, cz, mat_side, mat_cap0, mat_cap1, seg=48):
        """Tabung berongga sepanjang sumbu X (untuk lapisan bahan yang dibubut)."""
        def ring(x, r):
            return [self.bm.verts.new((x, cy + r * math.cos(TAU * i / seg),
                                       cz + r * math.sin(TAU * i / seg))) for i in range(seg)]
        o0, o1, i0, i1 = ring(x0, r_out), ring(x1, r_out), ring(x0, r_in), ring(x1, r_in)
        groups = {"side": [], "cap0": [], "cap1": []}
        for k in range(seg):
            n = (k + 1) % seg
            groups["side"].append(self.bm.faces.new((o0[k], o0[n], o1[n], o1[k])))
            groups["side"].append(self.bm.faces.new((i0[k], i1[k], i1[n], i0[n])))
            groups["cap0"].append(self.bm.faces.new((o0[k], i0[k], i0[n], o0[n])))
            groups["cap1"].append(self.bm.faces.new((o1[k], o1[n], i1[n], i1[k])))
        allf = groups["side"] + groups["cap0"] + groups["cap1"]
        bmesh.ops.recalc_face_normals(self.bm, faces=allf)
        for key, mat, smooth in (("side", mat_side, True), ("cap0", mat_cap0, False),
                                 ("cap1", mat_cap1, False)):
            mi = self._mi(mat)
            for f in groups[key]:
                f.material_index = mi
                f.smooth = smooth

    def handwheel(self, c, axis, R, handle_len=0.05, spokes=3, rim_r=0.007):
        """Handwheel: rim (torus), hub, jari-jari, dan pegangan."""
        c = Vector(c)
        ax = Vector(axis).normalized()
        self.torus(c, ax, R, rim_r, M_STEEL)
        self.cyl(c - ax * 0.012, c + ax * 0.012, R * 0.22, M_STEEL)
        # vektor tegak lurus sumbu
        ref = Vector((0, 0, 1)) if abs(ax.z) < 0.9 else Vector((1, 0, 0))
        u = ax.cross(ref).normalized()
        v = ax.cross(u).normalized()
        for k in range(spokes):
            a = TAU * k / spokes + math.pi / 2
            d = u * math.cos(a) + v * math.sin(a)
            self.cyl(c + d * R * 0.2, c + d * R, rim_r * 0.8, M_STEEL, seg=12)
        # pegangan pada rim, menonjol ke arah sumbu (ke operator)
        hp = c + (u * math.cos(math.pi / 2) + v * math.sin(math.pi / 2)) * R
        self.cyl(hp, hp + ax * handle_len, 0.009, M_BLACK, seg=16)
        self.sphere(hp + ax * handle_len, 0.011, M_BLACK)

    def lever(self, base, tip, knob_r=0.014, rod_r=0.006, base_r=0.02, base_axis=None):
        base, tip = Vector(base), Vector(tip)
        if base_axis is not None:
            ba = Vector(base_axis).normalized()
            self.cyl(base - ba * 0.006, base + ba * 0.008, base_r, M_STEEL)
        self.cyl(base, tip, rod_r, M_STEEL, seg=12)
        self.sphere(tip, knob_r, M_BLACK)

    # --- build ------------------------------------------------------------
    def build(self, origin=(0, 0, 0)):
        origin = Vector(origin)
        for e in self.bm.edges:
            lf = e.link_faces
            if len(lf) == 2 and lf[0].smooth != lf[1].smooth:
                e.smooth = False
        bmesh.ops.translate(self.bm, vec=-origin, verts=self.bm.verts)
        me = bpy.data.meshes.new(self.name)
        self.bm.to_mesh(me)
        self.bm.free()
        for m in self.mats:
            me.materials.append(m)
        ob = bpy.data.objects.new(self.name, me)
        ob.location = origin
        scene.collection.objects.link(ob)
        return ob


def empty(name, origin):
    ob = bpy.data.objects.new(name, None)
    ob.location = Vector(origin)
    ob.empty_display_size = 0.05
    scene.collection.objects.link(ob)
    return ob


WORLD = {}  # posisi origin tiap objek di koordinat dunia (saat diam)


def parent(child, par):
    """Parent tanpa rotasi: lokasi child dibuat relatif terhadap origin parent."""
    for o in (child, par):
        WORLD.setdefault(o.name, o.location.copy())
    child.parent = par
    child.matrix_parent_inverse = Matrix.Identity(4)
    child.location = WORLD[child.name] - WORLD[par.name]


# ---------------------------------------------------------------------------
# Dimensi utama (meter)
# ---------------------------------------------------------------------------
AX_Z = 1.20            # tinggi sumbu spindle
BED_TOP = 1.00
WP_X0 = -0.42          # muka chuck = pangkal benda kerja
WP_X1 = -0.10          # ujung benda kerja
R_RAW = 0.030          # radius bahan mentah (Ø60)
R_CUT = 0.025          # radius setelah dibubut (Ø50)
FACE_T = 0.004         # tebal pemakanan facing
TURN_X_END = -0.34     # batas akhir turning (membentuk shoulder)
TX0 = -0.02            # posisi X ujung pahat saat diam
TY0 = -0.06            # posisi Y ujung pahat saat diam

# ---------------------------------------------------------------------------
# Rangka: Stand, Bed, Chip Tray, Splash Guard
# ---------------------------------------------------------------------------
p = Part("Stand")
for x0, x1 in ((-0.93, -0.55), (0.55, 0.92)):
    p.box(x0 - 0.02, x1 + 0.02, -0.25, 0.25, 0.0, 0.05, M_PAINT_DARK)
    p.box(x0, x1, -0.22, 0.22, 0.05, 0.84, M_PAINT)
    p.box(x0 + 0.04, x1 - 0.04, -0.222, -0.218, 0.12, 0.74, M_PAINT_DARK)  # pintu
    p.cyl((x1 - 0.07, -0.222, 0.45), (x1 - 0.07, -0.24, 0.45), 0.012, M_STEEL, seg=16)
p.build()

p = Part("Chip_Tray")
p.box(-0.55, 0.55, -0.30, 0.28, 0.58, 0.60, M_TRAY)
p.box(-0.55, 0.55, -0.30, -0.29, 0.60, 0.66, M_TRAY)
p.box(-0.55, 0.55, 0.27, 0.28, 0.60, 0.66, M_TRAY)
p.build()

p = Part("Bed")
p.box(-0.95, 0.95, -0.18, 0.18, 0.84, 0.98, M_PAINT)
# prismatic V-way (depan & belakang) dan flat way
for y in (-0.14, 0.14):
    M = (Matrix.Translation((0, y, 0.98)) @ Matrix.Rotation(math.radians(45), 4, "X")
         @ Matrix.Diagonal(Vector((1.9, 0.03, 0.03, 1))))
    p.box_m(M, M_STEEL)
for y in (-0.07, 0.07):
    p.box(-0.95, 0.95, y - 0.025, y + 0.025, 0.98, 1.0, M_STEEL)
# bracket ujung lead screw
p.box(0.90, 0.95, -0.27, -0.18, 0.86, 0.98, M_PAINT)
p.build()

p = Part("Rack")
p.box(-0.55, 0.90, -0.195, -0.18, 0.935, 0.96, M_STEEL_DARK)
for i in range(72):
    x = -0.55 + 0.01 + i * 0.02
    p.box(x - 0.004, x + 0.004, -0.199, -0.195, 0.935, 0.96, M_STEEL_DARK)
p.build()

p = Part("Splash_Guard")
p.box(-0.55, 0.92, 0.23, 0.24, 1.0, 1.40, M_PAINT_DARK)
p.build()

# ---------------------------------------------------------------------------
# Headstock, tuas kecepatan, emergency stop, gearbox
# ---------------------------------------------------------------------------
p = Part("Headstock")
p.box(-0.95, -0.55, -0.20, 0.20, 1.0, 1.40, M_PAINT)
p.box(-0.945, -0.555, -0.195, 0.195, 1.40, 1.42, M_PAINT_DARK)
p.box(-0.90, -0.72, -0.204, -0.20, 1.30, 1.38, M_PANEL)  # pelat tabel kecepatan
p.cyl((-0.555, 0, AX_Z), (-0.55, 0, AX_Z), 0.105, M_PAINT_DARK)  # rumah bearing
p.build()

p = Part("Speed_Levers")
for x in (-0.86, -0.78, -0.70):
    p.lever((x, -0.20, 1.18), (x, -0.275, 1.215), base_axis=(0, -1, 0))
p.build()

p = Part("Emergency_Stop")
p.box(-0.655, -0.585, -0.205, -0.20, 1.265, 1.335, M_YELLOW)
p.cyl((-0.62, -0.205, 1.30), (-0.62, -0.222, 1.30), 0.014, M_BLACK, seg=24)
p.cyl((-0.62, -0.222, 1.30), (-0.62, -0.238, 1.30), 0.027, M_RED, seg=32)
p.build()

p = Part("Gearbox")
p.box(-0.93, -0.62, -0.30, -0.18, 0.84, 1.0, M_PAINT)
p.box(-0.91, -0.64, -0.304, -0.30, 0.86, 0.98, M_PANEL)
for x in (-0.87, -0.78, -0.69):
    p.lever((x, -0.304, 0.92), (x, -0.345, 0.92), knob_r=0.012, base_axis=(0, -1, 0))
p.build()

# ---------------------------------------------------------------------------
# Spindle, Chuck, Jaws, Workpiece (berputar bersama)
# ---------------------------------------------------------------------------
p = Part("Chuck")
p.cyl((-0.525, 0, AX_Z), (-0.50, 0, AX_Z), 0.126, M_STEEL_DARK, seg=64)
p.cyl((-0.50, 0, AX_Z), (-0.42, 0, AX_Z), 0.12, M_STEEL, seg=64)
for a in (60, 180, 300):  # lubang chuck key
    ar = math.radians(a)
    d = Vector((0, -math.sin(ar), math.cos(ar)))
    c = Vector((-0.46, 0, AX_Z))
    p.cyl(c + d * 0.10, c + d * 0.1205, 0.009, M_BLACK, seg=12)
chuck = p.build(origin=(-0.47, 0, AX_Z))

p = Part("Spindle")
p.cyl((-0.55, 0, AX_Z), (-0.525, 0, AX_Z), 0.085, M_STEEL, seg=48)
spindle = p.build(origin=(-0.535, 0, AX_Z))

p = Part("Chuck_Jaws")
for a in (0, 120, 240):
    M = (Matrix.Translation((-0.405, 0, AX_Z)) @ Matrix.Rotation(math.radians(a), 4, "X")
         @ Matrix.Translation((0, 0, 0.063)) @ Matrix.Diagonal(Vector((0.03, 0.032, 0.064, 1))))
    p.box_m(M, M_STEEL)
    M2 = (Matrix.Translation((-0.385, 0, AX_Z)) @ Matrix.Rotation(math.radians(a), 4, "X")
          @ Matrix.Translation((0, 0, 0.0475)) @ Matrix.Diagonal(Vector((0.012, 0.032, 0.033, 1))))
    p.box_m(M2, M_STEEL)
jaws = p.build(origin=(-0.405, 0, AX_Z))

p = Part("Workpiece")
p.cyl((WP_X0, 0, AX_Z), (TURN_X_END, 0, AX_Z), R_RAW, M_RAW, seg=48)
p.cyl((TURN_X_END, 0, AX_Z), (WP_X1 - FACE_T, 0, AX_Z), R_CUT, M_MACHINED, seg=48)
workpiece = p.build(origin=(WP_X0, 0, AX_Z))

p = Part("Turning_Layer")
p.tube_x(TURN_X_END, WP_X1 - FACE_T, R_CUT, R_RAW, 0, AX_Z, M_RAW, M_RAW, M_MACHINED)
turn_layer = p.build(origin=(TURN_X_END, 0, AX_Z))

p = Part("Facing_Layer")
p.cyl((WP_X1 - FACE_T, 0, AX_Z), (WP_X1, 0, AX_Z), R_RAW, M_RAW, seg=48)
face_layer = p.build(origin=(WP_X1 - FACE_T / 2, 0, AX_Z))

parent(spindle, chuck)
parent(jaws, chuck)
parent(workpiece, chuck)
parent(turn_layer, workpiece)
parent(face_layer, workpiece)

# ---------------------------------------------------------------------------
# Lead screw & feed rod
# ---------------------------------------------------------------------------
p = Part("Lead_Screw")
p.cyl((-0.62, -0.245, 0.95), (0.90, -0.245, 0.95), 0.012, M_STEEL_DARK, seg=24)
for i in range(100):  # kesan ulir
    x = -0.615 + i * 0.015
    p.cyl((x, -0.245, 0.95), (x + 0.005, -0.245, 0.95), 0.0135, M_STEEL_DARK, seg=10)
p.build()

p = Part("Feed_Rod")
p.cyl((-0.62, -0.245, 0.885), (0.90, -0.245, 0.885), 0.010, M_STEEL, seg=24)
p.build()

# ---------------------------------------------------------------------------
# Carriage: Saddle, Apron, Cross Slide, Compound Rest, Tool Post, Cutting Tool
# ---------------------------------------------------------------------------
carriage = empty("Carriage", (TX0, 0, BED_TOP))

p = Part("Saddle")
p.box(TX0 - 0.08, TX0 + 0.14, -0.22, 0.22, 1.0, 1.06, M_PAINT)
p.box(TX0 - 0.05, TX0 + 0.11, -0.12, 0.12, 1.0, 1.062, M_PAINT_DARK)  # dudukan dovetail
saddle = p.build(origin=(TX0, 0, 1.03))

p = Part("Apron")
p.box(TX0 - 0.06, TX0 + 0.12, -0.29, -0.20, 0.80, 1.0, M_PAINT)
p.box(TX0 - 0.045, TX0 + 0.105, -0.294, -0.29, 0.815, 0.985, M_PANEL)
apron = p.build(origin=(TX0, -0.245, 0.90))

p = Part("Carriage_Handwheel")
p.cyl((TX0, -0.294, 0.90), (TX0, -0.31, 0.90), 0.012, M_STEEL, seg=16)
p.handwheel((TX0, -0.315, 0.90), (0, -1, 0), 0.065)
hw_carriage = p.build(origin=(TX0, -0.315, 0.90))

p = Part("Half_Nut_Lever")
p.lever((TX0 + 0.08, -0.294, 0.95), (TX0 + 0.10, -0.33, 0.905), knob_r=0.012,
        base_r=0.016, base_axis=(0, -1, 0))
half_nut = p.build(origin=(TX0 + 0.08, -0.294, 0.95))

p = Part("Cross_Slide")
p.box(TX0 - 0.03, TX0 + 0.095, TY0 - 0.20, TY0 + 0.12, 1.062, 1.10, M_PAINT)
p.box(TX0 - 0.022, TX0 + 0.087, TY0 - 0.20, TY0 + 0.12, 1.10, 1.14, M_PAINT_DARK)
cross = p.build(origin=(TX0, TY0, 1.10))

p = Part("Cross_Slide_Handwheel")
hx = TX0 + 0.03
p.cyl((hx, TY0 - 0.20, 1.09), (hx, TY0 - 0.31, 1.09), 0.008, M_STEEL, seg=16)
p.cyl((hx, TY0 - 0.25, 1.09), (hx, TY0 - 0.285, 1.09), 0.022, M_STEEL, seg=32)  # dial
p.handwheel((hx, TY0 - 0.31, 1.09), (0, -1, 0), 0.05, handle_len=0.04)
hw_cross = p.build(origin=(hx, TY0 - 0.31, 1.09))

p = Part("Compound_Rest")
p.cyl((TX0 + 0.025, TY0 - 0.08, 1.14), (TX0 + 0.025, TY0 - 0.08, 1.15), 0.06, M_STEEL_DARK)
p.box(TX0 - 0.025, TX0 + 0.075, TY0 - 0.15, TY0 - 0.02, 1.15, 1.175, M_PAINT)
p.cyl((TX0 + 0.025, TY0 - 0.15, 1.163), (TX0 + 0.025, TY0 - 0.185, 1.163), 0.006, M_STEEL, seg=12)
p.handwheel((TX0 + 0.025, TY0 - 0.185, 1.163), (0, -1, 0), 0.025, handle_len=0.025, rim_r=0.004)
compound = p.build(origin=(TX0 + 0.025, TY0 - 0.08, 1.16))

p = Part("Tool_Post")
p.box(TX0 - 0.012, TX0 + 0.05, TY0 - 0.115, TY0 - 0.055, 1.175, 1.245, M_STEEL_DARK)
for yy in (TY0 - 0.10, TY0 - 0.07):
    p.cyl((TX0 + 0.004, yy, 1.208), (TX0 + 0.004, yy, 1.26), 0.0065, M_STEEL, seg=12)
p.lever((TX0 + 0.019, TY0 - 0.085, 1.245), (TX0 + 0.019, TY0 - 0.16, 1.27),
        knob_r=0.011, base_r=0.018, base_axis=(0, 0, 1))
toolpost = p.build(origin=(TX0 + 0.019, TY0 - 0.085, 1.21))

p = Part("Cutting_Tool")
p.box(TX0 - 0.008, TX0 + 0.008, TY0 - 0.125, TY0 - 0.012, 1.192, 1.208, M_STEEL)
M = (Matrix.Translation((TX0, TY0 - 0.006, 1.2)) @ _rot_z_to((0, 1, 0))
     @ Matrix.Rotation(math.radians(45), 4, "Z"))
r = bmesh.ops.create_cone(p.bm, cap_ends=True, cap_tris=False, segments=4,
                          radius1=0.0113, radius2=0.0, depth=0.012, matrix=M)
p._finish(r["verts"], M_CARBIDE, False)
tool = p.build(origin=(TX0, TY0, 1.2))

for ch in (saddle, apron, hw_carriage, half_nut, cross):
    parent(ch, carriage)
parent(hw_cross, cross)
parent(compound, cross)
parent(toolpost, compound)
parent(tool, toolpost)

# ---------------------------------------------------------------------------
# Tailstock
# ---------------------------------------------------------------------------
p = Part("Tailstock")
p.box(0.33, 0.63, -0.16, 0.16, 1.0, 1.045, M_PAINT_DARK)
p.box(0.36, 0.60, -0.10, 0.10, 1.045, 1.17, M_PAINT)
p.cyl((0.32, 0, AX_Z), (0.60, 0, AX_Z), 0.055, M_PAINT, seg=48)
p.lever((0.40, 0, 1.25), (0.40, -0.08, 1.29), base_r=0.018, base_axis=(0, 0, 1))  # kunci quill
p.lever((0.60, -0.16, 1.02), (0.64, -0.21, 1.02), knob_r=0.012, base_r=0.0)      # kunci bed
tailstock = p.build(origin=(0.48, 0, 1.0))

p = Part("Tailstock_Quill")
p.cyl((0.24, 0, AX_Z), (0.33, 0, AX_Z), 0.032, M_STEEL, seg=40)
p.cyl((0.20, 0, AX_Z), (0.24, 0, AX_Z), 0.0, M_STEEL, r2=0.02, seg=32)  # dead center
quill = p.build(origin=(0.28, 0, AX_Z))

p = Part("Tailstock_Handwheel")
p.cyl((0.60, 0, AX_Z), (0.645, 0, AX_Z), 0.01, M_STEEL, seg=16)
p.handwheel((0.65, 0, AX_Z), (1, 0, 0), 0.06, handle_len=0.04)
hw_tail = p.build(origin=(0.65, 0, AX_Z))

parent(quill, tailstock)
parent(hw_tail, tailstock)

# ---------------------------------------------------------------------------
# Animasi (NLA track = klip di GLB)
# ---------------------------------------------------------------------------
ANIMATED = [chuck, carriage, cross, hw_carriage, hw_cross, face_layer, turn_layer,
            quill, hw_tail]
BIND = {o.name: (o.location.copy(), o.rotation_euler.copy(), o.scale.copy()) for o in ANIMATED}


def restore():
    for o in ANIMATED:
        loc, rot, sc = BIND[o.name]
        o.location, o.rotation_euler, o.scale = loc.copy(), rot.copy(), sc.copy()


def key(obj, path, index, frame, value):
    getattr(obj, path)[index] = value
    obj.keyframe_insert(data_path=path, index=index, frame=frame)


def keys(obj, path, index, pairs):
    for f, v in pairs:
        key(obj, path, index, f, v)


def push_clip(name, objs):
    for o in objs:
        ad = o.animation_data
        act = ad.action
        act.name = f"{name}__{o.name}"
        tr = ad.nla_tracks.new()
        tr.name = name
        tr.strips.new(name, int(act.frame_range[0]), act)
        ad.action = None
    restore()


cx = lambda tip_x: tip_x                       # Carriage.location.x = posisi X ujung pahat
cy = lambda tip_y: tip_y                       # Cross_Slide.location.y (lokal) = posisi Y ujung pahat
ZERO = 0.001                                   # skala "hilang"

# 1) Spindle berputar: 2 putaran/detik, loop
keys(chuck, "rotation_euler", 0, [(0, 0.0), (24, 2 * TAU)])
push_clip("Spindle_Rotation", [chuck])

# 2) Facing: pahat bergerak melintang (cross slide) dari luar ke pusat
xf = WP_X1 - FACE_T / 2
keys(carriage, "location", 0, [(0, cx(TX0)), (24, cx(xf)), (108, cx(xf)),
                               (116, cx(xf + 0.006)), (132, cx(xf + 0.006)), (156, cx(TX0))])
keys(cross, "location", 1, [(0, cy(TY0)), (24, cy(-0.045)), (36, cy(-R_RAW - 0.001)),
                            (108, cy(0.0)), (116, cy(0.0)), (132, cy(TY0)), (156, cy(TY0))])
keys(hw_cross, "rotation_euler", 1, [(0, 0.0), (24, 0.0), (36, -0.5 * TAU),
                                     (108, -4 * TAU), (116, -4 * TAU), (132, -2 * TAU),
                                     (156, -2 * TAU)])
for i in (1, 2):
    keys(face_layer, "scale", i, [(0, 1.0), (36, 1.0), (108, ZERO), (156, ZERO)])
push_clip("Facing", [carriage, cross, hw_cross, face_layer])

# 3) Turning: pahat bergerak memanjang (carriage) dari ujung ke arah chuck
x_start = WP_X1 - FACE_T
keys(carriage, "location", 0, [(0, cx(TX0)), (12, cx(WP_X1 + 0.006)), (24, cx(WP_X1 + 0.006)),
                               (30, cx(x_start)), (150, cx(TURN_X_END)), (160, cx(TURN_X_END)),
                               (184, cx(TX0))])
keys(cross, "location", 1, [(0, cy(TY0)), (12, cy(TY0)), (24, cy(-R_CUT)), (150, cy(-R_CUT)),
                            (160, cy(TY0)), (184, cy(TY0))])
keys(hw_carriage, "rotation_euler", 1, [(0, 0.0), (30, 0.0), (150, 3 * TAU), (184, 2 * TAU)])
keys(hw_cross, "rotation_euler", 1, [(0, 0.0), (12, 0.0), (24, -2 * TAU), (150, -2 * TAU),
                                     (160, 0.0), (184, 0.0)])
keys(turn_layer, "scale", 0, [(0, 1.0), (30, 1.0), (150, ZERO), (184, ZERO)])
# Catatan: Facing_Layer dianggap sudah hilang saat Turning; diatur oleh web
# (channel konstan dibuang oleh exporter glTF).
push_clip("Turning", [carriage, cross, hw_carriage, hw_cross, turn_layer])

# 4) Tailstock quill maju-mundur
keys(quill, "location", 0, [(0, BIND[quill.name][0].x), (36, BIND[quill.name][0].x - 0.06),
                            (60, BIND[quill.name][0].x - 0.06), (96, BIND[quill.name][0].x)])
keys(hw_tail, "rotation_euler", 0, [(0, 0.0), (36, 3 * TAU), (60, 3 * TAU), (96, 0.0)])
push_clip("Tailstock_Quill", [quill, hw_tail])

# ---------------------------------------------------------------------------
# Simpan & ekspor
# ---------------------------------------------------------------------------
os.makedirs(os.path.dirname(OUT_GLB), exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=OUT_BLEND, compress=True)
bpy.ops.export_scene.gltf(
    filepath=OUT_GLB,
    export_format="GLB",
    export_yup=True,
    export_animations=True,
    export_animation_mode="NLA_TRACKS",
    export_force_sampling=True,
    export_frame_step=1,
    export_lights=False,
    export_cameras=False,
)
print("OK ->", OUT_GLB)
