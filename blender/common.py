"""
Utilitas bersama untuk skrip pembuat model mesin (Blender / bpy).

Berisi: reset scene, material, pembangun geometri (Part), parent tanpa rotasi,
helper animasi (NLA track = klip GLB), dan ekspor GLB.
"""
import math
import os

import bpy  # noqa: I001  (bpy harus diimpor sebelum bmesh)
import bmesh
from mathutils import Matrix, Vector

TAU = 2 * math.pi
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


def reset_scene(frame_end=240):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.fps = 24
    scene.frame_start = 0
    scene.frame_end = frame_end
    bpy.context.preferences.edit.keyframe_new_interpolation_type = "LINEAR"
    return scene


# ---------------------------------------------------------------------------
# Material
# ---------------------------------------------------------------------------
def _srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def material(name, hex_color, metallic=0.0, roughness=0.5):
    m = bpy.data.materials.get(name) or bpy.data.materials.new(name)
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


class Mats:
    """Palet material standar, dibuat setelah reset_scene()."""

    def __init__(self, paint="#5E8478", paint_dark="#3F5B53"):
        self.PAINT = material("Cat_Mesin", paint, 0.0, 0.55)
        self.PAINT_DARK = material("Cat_Mesin_Gelap", paint_dark, 0.0, 0.6)
        self.PANEL = material("Panel_Terang", "#C9D2CF", 0.0, 0.5)
        self.STEEL = material("Baja", "#B9BFC6", 0.85, 0.32)
        self.STEEL_DARK = material("Baja_Gelap", "#5C6168", 0.75, 0.45)
        self.MACHINED = material("Permukaan_Dimesin", "#E4E8EC", 1.0, 0.15)
        self.RAW = material("Bahan_Mentah", "#8F969D", 0.6, 0.7)
        self.CARBIDE = material("Mata_Pahat", "#D9A520", 0.8, 0.3)
        self.HSS = material("Cutter_HSS", "#C8CDD3", 1.0, 0.22)
        self.BLACK = material("Hitam", "#1E1E1E", 0.0, 0.4)
        self.RED = material("Merah", "#D32F2F", 0.0, 0.35)
        self.YELLOW = material("Kuning", "#F2C200", 0.0, 0.45)
        self.TRAY = material("Bak_Geram", "#43474C", 0.4, 0.6)
        self.BLUE = material("Biru_Ragum", "#2F5E9E", 0.2, 0.45)
        self.HOSE = material("Selang_Coolant", "#3A3F45", 0.1, 0.5)
        self.GLASS = glass("Kaca", "#BFD9F2", 0.25)


def glass(name, hex_color, alpha):
    """Material transparan (jendela, pelindung) - diekspor glTF dengan alphaMode BLEND."""
    m = material(name, hex_color, 0.0, 0.1)
    bsdf = m.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Alpha"].default_value = alpha
    try:
        m.surface_render_method = "BLENDED"
    except AttributeError:
        m.blend_method = "BLEND"
    return m


# ---------------------------------------------------------------------------
# Geometri
# ---------------------------------------------------------------------------
def rot_z_to(direction):
    d = Vector(direction).normalized()
    return Vector((0, 0, 1)).rotation_difference(d).to_matrix().to_4x4()


class Part:
    """Kumpulan geometri (bmesh) yang akan menjadi satu objek Blender."""

    def __init__(self, name, mats):
        self.name = name
        self.m = mats
        self.bm = bmesh.new()
        self.mats = []

    def _mi(self, mat):
        if mat not in self.mats:
            self.mats.append(mat)
        return self.mats.index(mat)

    def finish(self, verts, mat, smooth, axis=None):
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

    def box(self, x0, x1, y0, y1, z0, z1, mat):
        c = Vector(((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2))
        M = Matrix.Translation(c) @ Matrix.Diagonal(Vector((x1 - x0, y1 - y0, z1 - z0, 1)))
        r = bmesh.ops.create_cube(self.bm, size=1.0, matrix=M)
        self.finish(r["verts"], mat, False)

    def box_m(self, M, mat):
        r = bmesh.ops.create_cube(self.bm, size=1.0, matrix=M)
        self.finish(r["verts"], mat, False)

    def cyl(self, p0, p1, r, mat, seg=40, r2=None, smooth=True):
        p0, p1 = Vector(p0), Vector(p1)
        d = p1 - p0
        M = Matrix.Translation((p0 + p1) / 2) @ rot_z_to(d)
        res = bmesh.ops.create_cone(
            self.bm, cap_ends=True, cap_tris=False, segments=seg,
            radius1=r, radius2=r if r2 is None else r2, depth=d.length, matrix=M)
        self.finish(res["verts"], mat, smooth, d.normalized())

    def sphere(self, c, r, mat):
        res = bmesh.ops.create_uvsphere(self.bm, u_segments=20, v_segments=12,
                                        radius=r, matrix=Matrix.Translation(c))
        self.finish(res["verts"], mat, True)

    def torus(self, c, axis, R, r, mat, seg=48, seg2=12):
        M = Matrix.Translation(c) @ rot_z_to(axis)
        rows = []
        for i in range(seg):
            a = TAU * i / seg
            row = []
            for j in range(seg2):
                b = TAU * j / seg2
                p = Vector(((R + r * math.cos(b)) * math.cos(a),
                            (R + r * math.cos(b)) * math.sin(a), r * math.sin(b)))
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

    def tube(self, p0, p1, r_in, r_out, mat_out, mat_in, mat_cap, seg=40):
        """Tabung berongga dari p0 ke p1 (dinding luar, dinding dalam, dua tutup cincin)."""
        p0, p1 = Vector(p0), Vector(p1)
        d = p1 - p0
        M0 = Matrix.Translation(p0) @ rot_z_to(d)
        L = d.length

        def ring(z, r):
            return [self.bm.verts.new(M0 @ Vector((r * math.cos(TAU * i / seg), r * math.sin(TAU * i / seg), z)))
                    for i in range(seg)]
        o0, o1, i0, i1 = ring(0, r_out), ring(L, r_out), ring(0, r_in), ring(L, r_in)
        g = {"out": [], "in": [], "cap": []}
        for k in range(seg):
            n = (k + 1) % seg
            g["out"].append(self.bm.faces.new((o0[k], o0[n], o1[n], o1[k])))
            g["in"].append(self.bm.faces.new((i0[k], i1[k], i1[n], i0[n])))
            g["cap"].append(self.bm.faces.new((o0[k], i0[k], i0[n], o0[n])))
            g["cap"].append(self.bm.faces.new((o1[k], o1[n], i1[n], i1[k])))
        bmesh.ops.recalc_face_normals(self.bm, faces=g["out"] + g["in"] + g["cap"])
        for key, mat, smooth in (("out", mat_out, True), ("in", mat_in, True), ("cap", mat_cap, False)):
            mi = self._mi(mat)
            for f in g[key]:
                f.material_index = mi
                f.smooth = smooth

    def handwheel(self, c, axis, R, handle_len=0.05, spokes=3, rim_r=0.007):
        m = self.m
        c = Vector(c)
        ax = Vector(axis).normalized()
        self.torus(c, ax, R, rim_r, m.STEEL)
        self.cyl(c - ax * 0.012, c + ax * 0.012, R * 0.22, m.STEEL)
        ref = Vector((0, 0, 1)) if abs(ax.z) < 0.9 else Vector((1, 0, 0))
        u = ax.cross(ref).normalized()
        v = ax.cross(u).normalized()
        for k in range(spokes):
            a = TAU * k / spokes + math.pi / 2
            d = u * math.cos(a) + v * math.sin(a)
            self.cyl(c + d * R * 0.2, c + d * R, rim_r * 0.8, m.STEEL, seg=12)
        hp = c + v * R
        self.cyl(hp, hp + ax * handle_len, 0.009, m.BLACK, seg=16)
        self.sphere(hp + ax * handle_len, 0.011, m.BLACK)

    def crank(self, c, axis, R, handle_len=0.05):
        """Engkol (crank) satu lengan dengan pegangan."""
        m = self.m
        c = Vector(c)
        ax = Vector(axis).normalized()
        ref = Vector((0, 0, 1)) if abs(ax.z) < 0.9 else Vector((1, 0, 0))
        u = ax.cross(ref).normalized()
        self.cyl(c - ax * 0.015, c + ax * 0.01, 0.018, m.STEEL)
        self.box_m(Matrix.Translation(c + u * R / 2) @ _basis(u, ax) @
                   Matrix.Diagonal(Vector((R, 0.012, 0.024, 1))), m.STEEL)
        hp = c + u * R
        self.cyl(hp, hp + ax * handle_len, 0.01, m.BLACK, seg=16)
        self.sphere(hp + ax * handle_len, 0.012, m.BLACK)

    def lever(self, base, tip, knob_r=0.014, rod_r=0.006, base_r=0.02, base_axis=None):
        m = self.m
        base, tip = Vector(base), Vector(tip)
        if base_axis is not None and base_r > 0:
            ba = Vector(base_axis).normalized()
            self.cyl(base - ba * 0.006, base + ba * 0.008, base_r, m.STEEL)
        self.cyl(base, tip, rod_r, m.STEEL, seg=12)
        self.sphere(tip, knob_r, m.BLACK)

    def estop(self, c, normal):
        """Tombol emergency stop pada bidang dengan normal sumbu tertentu."""
        m = self.m
        c, n = Vector(c), Vector(normal).normalized()
        M = Matrix.Translation(c) @ rot_z_to(n) @ Matrix.Diagonal(Vector((0.07, 0.07, 0.006, 1)))
        self.box_m(M, m.YELLOW)
        self.cyl(c, c + n * 0.018, 0.014, m.BLACK, seg=24)
        self.cyl(c + n * 0.018, c + n * 0.034, 0.027, m.RED, seg=32)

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
        for mt in self.mats:
            me.materials.append(mt)
        ob = bpy.data.objects.new(self.name, me)
        ob.location = origin
        bpy.context.scene.collection.objects.link(ob)
        WORLD[ob.name] = origin.copy()
        return ob


def _basis(x_axis, z_hint):
    """Matriks rotasi dengan sumbu X lokal = x_axis."""
    x = Vector(x_axis).normalized()
    y = Vector(z_hint).cross(x).normalized()
    z = x.cross(y).normalized()
    return Matrix((x, y, z)).transposed().to_4x4()


WORLD = {}  # origin tiap objek di koordinat dunia (posisi diam)


def empty(name, origin):
    ob = bpy.data.objects.new(name, None)
    ob.location = Vector(origin)
    ob.empty_display_size = 0.05
    bpy.context.scene.collection.objects.link(ob)
    WORLD[name] = Vector(origin)
    return ob


def parent(child, par):
    """Parent tanpa rotasi: lokasi child dibuat relatif terhadap origin parent."""
    child.parent = par
    child.matrix_parent_inverse = Matrix.Identity(4)
    child.location = WORLD[child.name] - WORLD[par.name]


# ---------------------------------------------------------------------------
# Animasi
# ---------------------------------------------------------------------------
class Animator:
    """Setiap klip disimpan sebagai NLA track; nama track = nama klip di GLB."""

    def __init__(self, objs):
        self.objs = list(objs)
        self.bind = {o.name: (o.location.copy(), o.rotation_euler.copy(), o.scale.copy())
                     for o in self.objs}

    def base(self, obj, path, index):
        return self.bind[obj.name][{"location": 0, "rotation_euler": 1, "scale": 2}[path]][index]

    def restore(self):
        for o in self.objs:
            loc, rot, sc = self.bind[o.name]
            o.location, o.rotation_euler, o.scale = loc.copy(), rot.copy(), sc.copy()

    @staticmethod
    def keys(obj, path, index, pairs):
        # Frame dibulatkan: exporter glTF hanya mengambil sampel di frame bulat, sehingga
        # keyframe pecahan di akhir klip bisa tidak ikut terekspor.
        for f, v in pairs:
            getattr(obj, path)[index] = v
            obj.keyframe_insert(data_path=path, index=index, frame=round(f))

    def offset(self, obj, path, index, pairs):
        """Keyframe relatif terhadap nilai diam."""
        b = self.base(obj, path, index)
        self.keys(obj, path, index, [(f, b + v) for f, v in pairs])

    def push(self, name, objs):
        for o in objs:
            ad = o.animation_data
            act = ad.action
            act.name = f"{name}__{o.name}"
            tr = ad.nla_tracks.new()
            tr.name = name
            tr.strips.new(name, int(act.frame_range[0]), act)
            ad.action = None
        self.restore()


def export(glb_name, blend_name):
    out_glb = os.path.join(ROOT, "site", "assets", "models", glb_name)
    out_blend = os.path.join(ROOT, "blender", blend_name)
    os.makedirs(os.path.dirname(out_glb), exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=out_blend, compress=True)
    bpy.ops.export_scene.gltf(
        filepath=out_glb, export_format="GLB", export_yup=True,
        export_animations=True, export_animation_mode="NLA_TRACKS",
        export_force_sampling=True, export_frame_step=1,
        export_lights=False, export_cameras=False)
    print("OK ->", out_glb)
