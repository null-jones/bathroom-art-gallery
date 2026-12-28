"""Build the room in Blender, export the public cutaway, then add private references."""

import math
from pathlib import Path

import bpy
import yaml
from mathutils import Vector
from shapes import granite, pipe, profile, stone_uv

ROOT = Path(__file__).resolve().parents[1]
CAT = ROOT / "collection"
STATIC = ROOT / "website/static"
RAW = ROOT / "bathroom_data_dump"
PRIVATE = ROOT / "output/private"


def read(name):
    return yaml.safe_load((CAT / (name + ".yaml")).read_text())


survey = read("gallery")["survey"]
W, D, H = (survey[k] for k in ("width", "depth", "height"))
R, T = survey["recess"]["depth"], survey["recess"]["start"]
door = survey["door"]
layout = read("layout")
guide = read("signage/coin-case")
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = "METRIC"
scene.unit_settings.length_unit = "MILLIMETERS"
scene.world = bpy.data.worlds.new("Daylight")
scene.world.color = (0.62, 0.65, 0.68)
collections = {}
for name in ("Architecture", "Fixtures", "Artworks", "Placards", "Lights", "Cameras", "Reference"):
    collections[name] = bpy.data.collections.new(name)
    scene.collection.children.link(collections[name])

palette = dict(
    plaster="e1d4bd",
    trim="faf4e8",
    grout="b2a796",
    tile="cabba4",
    basin="fffefa",
    walnut="523129",
    dark="321e1c",
    brass="ba9450",
    steel="a5a4a0",
    glass="b3d4d9",
    mirror="9eaeb2",
    lamp="fff0ca",
    ebony="282421",
    gold="b18a4c",
    oak="965731",
    mat="f6f1e5",
    panel="413c37",
    case="1d191f",
    paper="fffaf4",
    nickel="b6ada0",
    granite="c4aa88",
    shadow="625a52",
    core="947659",
    opal="fff3d8",
)
materials = {}


def material(name, image=None):
    if name in materials:
        return materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    shader = m.node_tree.nodes.get("Principled BSDF")
    if image:
        im = bpy.data.images.load(str(STATIC / "img/collection" / image))
        # Limit public texture resolution and leave the catalogue masters intact.
        scale = min(1, (128 if name.startswith("coin/") else 640) / max(im.size))
        if scale < 1:
            im.scale(*(round(v * scale) for v in im.size))
        im.pack()
        texture = m.node_tree.nodes.new("ShaderNodeTexImage")
        texture.image = im
        m.node_tree.links.new(texture.outputs["Color"], shader.inputs["Base Color"])
    else:
        rgb = tuple((v / 255) ** 2.2 for v in bytes.fromhex(palette[name])) + (1,)
        m.diffuse_color = rgb
        shader.inputs["Base Color"].default_value = rgb
        if name in ("lamp", "glass", "opal"):
            shader.inputs["Emission Color"].default_value = rgb
            shader.inputs["Emission Strength"].default_value = 0.23 if name == "opal" else 0.45
        if name == "granite":
            granite(m)
        if name == "nickel":
            shader.inputs["Roughness"].default_value = 0.26
            shader.inputs["Metallic"].default_value = 0.64
        if name in ("basin", "granite", "opal"):
            shader.inputs["Roughness"].default_value = 0.23
        if name in ("mirror", "brass", "steel", "gold"):
            shader.inputs["Roughness"].default_value = 0.28
            shader.inputs["Metallic"].default_value = 0.22
    materials[name] = m
    return m


def place(obj, name, pos, parent, category, paint=None):
    obj.name = name
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    collections[category].objects.link(obj)
    obj.parent = parent
    obj.location = [v / 1000 for v in pos]
    if paint:
        obj.data.materials.append(material(paint))
    return obj


def group(name, pos=(0, 0, 0), parent=None, category="Architecture"):
    obj = place(bpy.data.objects.new(name, None), name, pos, parent, category)
    obj.empty_display_size = 0.04
    return obj


def block(parent, name, pos, dims, paint, bevel=0, category="Fixtures", oval=False):
    if oval:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=14)
    else:
        bpy.ops.mesh.primitive_cube_add(size=2)
    obj = place(bpy.context.object, name, pos, parent, category, paint)
    for v in obj.data.vertices:
        for i in range(3):
            v.co[i] *= dims[i] / 2000
    if oval:
        for poly in obj.data.polygons:
            poly.use_smooth = True
    elif bevel:
        mod = obj.modifiers.new("Soft edge", "BEVEL")
        mod.width = bevel / 1000
        mod.segments = 3
    return obj


# Wall-local X runs left to right as seen from inside. Negative Y faces the room.
walls = {}
for side, x, y, angle in [
    ("north", 0, 0, 0),
    ("east", W, 0, -90),
    ("south", W + R, -D, 180),
    ("west", 0, -D, 90),
]:
    wall = group(side.title(), (x, y, 0))
    wall.rotation_euler.z = math.radians(angle)
    wall["wall"] = side
    walls[side] = wall


def slab(parent, start, end, bottom, top, offset=0, thickness=70):
    block(
        parent,
        "Plaster",
        ((start + end) / 2, offset + thickness / 2, (bottom + top) / 2),
        (end - start, thickness, top - bottom),
        "plaster",
        category="Architecture",
    )
    if not bottom:
        block(
            parent,
            "Skirting",
            ((start + end) / 2, offset - 8, 77),
            (end - start, 16, 154),
            "trim",
            3,
            "Architecture",
        )


def opening(parent, start, width, bottom, height, offset=0):
    for x in (start - 24, start + width + 24):
        block(
            parent,
            "Casing",
            (x, offset - 12, bottom + height / 2),
            (48, 24, height),
            "trim",
            3,
            "Architecture",
        )
    block(
        parent,
        "Lintel",
        (start + width / 2, offset - 12, bottom + height + 26),
        (width + 100, 24, 52),
        "trim",
        3,
        "Architecture",
    )


slab(walls["north"], 0, W, 0, H)
slab(walls["south"], 0, W + R, 0, H)
for side, win in survey["windows"].items():
    parent = walls[side]
    a, w, b, h = (win[k] for k in ("start", "width", "sill", "height"))
    if side == "west":
        a = D - a - w
    x = a + w / 2
    depth = win["reveal"]
    for start, end, lo, hi in [
        (0, a, 0, H),
        (a + w, D if side == "west" else T, 0, H),
        (a, a + w, 0, b),
        (a, a + w, b + h, H),
    ]:
        slab(parent, start, end, lo, hi, thickness=depth + 22)
    opening(parent, a, w, b, h)

    # Most of the ledge lies inside the reveal. The nose sits just proud of the casing.
    def trim(name, pos, size, bevel=2):
        block(parent, name, pos, size, "trim", bevel, "Architecture")

    trim("Recessed sill", (x, depth / 2, b - 12), (w, depth + 4, 24))
    trim("Sill nose", (x, -19, b - 13), (w + 116, 40, 26), 4)
    trim("Apron", (x, -10, b - 53), (w + 92, 22, 54))
    trim("Apron bead", (x, -20, b - 37), (w + 104, 14, 14), 5)
    trim("Head lining", (x, depth / 2, b + h - 6), (w, depth, 12))
    block(
        parent, "Glazing", (x, depth + 5, b + h / 2), (w, 10, h), "glass", category="Architecture"
    )
    for sign in (-1, 1):
        trim("Jamb lining", (x + sign * (w / 2 - 6), depth / 2, b + h / 2), (12, depth, h))
        trim("Sash stile", (x + sign * (w / 2 - 21), depth - 12, b + h / 2), (20, 25, h))
        trim("Sash rail", (x, depth - 12, b + h / 2 + sign * (h / 2 - 15)), (w - 24, 25, 30))
        trim("Casing bead", (x + sign * (w / 2 + 7), -24, b + h / 2), (12, 10, h), 4)

east = walls["east"]
a, w, h = (door[k] for k in ("start", "width", "height"))
block(
    east, "Entrance return", (T - 32, R / 2, H / 2), (64, R, H), "plaster", category="Architecture"
)
slab(east, T, a, 0, H, R)
slab(east, a + w, D, 0, H, R)
slab(east, a, a + w, h, H, R)
opening(east, a, w, 0, h, R)
block(east, "Door", (a + w / 2, R + 24, h / 2), (w - 8, 38, h - 10), "trim", 4, "Architecture")
block(east, "Door knob", (a + 55, R - 38, 895), (60, 90, 60), "brass", oval=True)
block(east, "Light switch", (490, -9, 1660), (80, 18, 115), "trim", 4)
floor = group("Floor")
for x, length, depth in [(0, W, D), (W, R, D - T)]:
    block(
        floor,
        "Subfloor",
        (x + length / 2, -D + depth / 2, -35),
        (length, depth, 60),
        "grout",
        category="Architecture",
    )
    for i in range(0, length, 400):
        for j in range(0, depth, 400):
            dx, dy = min(400, length - i), min(400, depth - j)
            block(
                floor,
                "Stone tile",
                (x + i + dx / 2, -D + j + dy / 2, -3),
                (dx - 2, dy - 2, 6),
                "tile",
                1,
                "Architecture",
            )
ceiling = group("Ceiling")
ceiling["ceiling"] = True
block(ceiling, "Ceiling main", (W / 2, -D / 2, H + 25), (W, D, 50), "trim", category="Architecture")
block(
    ceiling,
    "Ceiling recess",
    (W + R / 2, -(D + T) / 2, H + 25),
    (R, D - T, 50),
    "trim",
    category="Architecture",
)


def turned(parent, name, pos, sections, paint="nickel", axis="z", **options):
    obj = place(profile(name, sections, **options), name, pos, parent, "Fixtures", paint)
    if axis == "x":
        obj.rotation_euler.y = math.pi / 2
    if axis == "front":
        obj.rotation_euler.x = math.pi / 2
    return obj


def tube(parent, name, controls, radius, paint="nickel"):
    return place(pipe(name, controls, radius), name, (0, 0, 0), parent, "Fixtures", paint)


def ceiling_fixture():
    spec = survey["ceiling_light"]
    fitting = group("Round fan light", (spec["east"], -spec["south"], H), ceiling, "Fixtures")
    r = spec["diameter"] / 2
    turned(fitting, "Vent shadow", (0, 0, 0), [(-20, r - 6), (-8, r), (0, r)], "shadow")
    turned(
        fitting,
        "Metal ceiling rim",
        (0, 0, 0),
        [
            (-38, r - 23),
            (-36, r - 14),
            (-30, r - 6),
            (-24, r),
            (-16, r),
            (-13, r - 4),
            (-13, r - 22),
            (-33, r - 26),
        ],
        closed=True,
    )
    turned(
        fitting,
        "Opal dome",
        (0, 0, 0),
        [(-102, 14), (-99, 47), (-90, 85), (-75, 115), (-58, 135), (-40, 144), (-27, 145)],
        "opal",
    )
    turned(
        fitting,
        "Dome finial",
        (0, 0, 0),
        [(-127, 4), (-124, 9), (-119, 12), (-110, 11), (-105, 22), (-100, 25), (-95, 24)],
    )
    for i in range(3):
        clip = group("Retaining clip", parent=fitting, category="Fixtures")
        clip.rotation_euler.z = i * math.tau / 3
        tube(
            clip, "Stay", [(r - 5, 0, -22), (r - 9, 0, -55), (r - 30, 0, -64), (r - 46, 0, -70)], 4
        )


def vanity_lights():
    spec = survey["vanity_light"]
    base = group("Vanity sconce", (spec["centre"], 0, spec["height"]), north, "Fixtures")
    turned(
        base,
        "Stepped backplate",
        (0, 0, 0),
        [(0, 82), (9, 82), (14, 77), (15, 68), (21, 67), (33, 43), (34, 19), (53, 15)],
        axis="front",
    )
    turned(base, "Centre boss", (0, -52, 0), [(0, 17), (7, 19), (16, 15), (23, 4)], axis="front")
    for sign in (-1, 1):
        tube(
            base,
            "Swept arm",
            [
                (sign * x, y, z)
                for x, y, z in [
                    (0, -48, -4),
                    (68, -57, -56),
                    (117, -125, 26),
                    (170, -127, 0),
                    (195, -128, -12),
                    (216, -128, 1),
                    (216, -128, 26),
                ]
            ],
            8,
        )
    tube(base, "Centre arm", [(0, -47, 0), (0, -75, -19), (0, -128, -19), (0, -128, 26)], 8)
    for x in (-216, 0, 216):
        turned(
            base,
            "Shade cup",
            (x, -128, 15),
            [(0, 14), (8, 18), (10, 31), (19, 38), (27, 38), (30, 32)],
        )
        turned(
            base,
            "Flared shade",
            (x, -128, 40),
            [
                (0, 30),
                (9, 39),
                (22, 46),
                (55, 51),
                (81, 59),
                (94, 70),
                (99, 76),
                (103, 75),
                (103, 70),
                (94, 63),
                (79, 54),
                (54, 46),
                (20, 41),
                (7, 32),
            ],
            "opal",
            closed=True,
        )
        block(base, "Bulb", (x, -128, 86), (71, 71, 89), "lamp", oval=True)


def vanity():
    v = survey["vanity"]
    a, w, d, h = (v[k] for k in ("start", "width", "depth", "height"))
    base = group("Vanity", (a, 0, 0), north, "Fixtures")
    block(base, "Toe kick", (w / 2, -d / 2, 42), (w - 80, d - 105, 84), "dark", 4)
    for x in (20, 706, w - 20):
        block(base, "Cabinet side", (x, -d / 2, h / 2 + 15), (26, d - 34, h - 96), "dark", 4)
    block(base, "Rail", (w / 2, -d + 35, h - 70), (w - 16, 26, 75), "dark", 3)
    block(base, "Base", (w / 2, -d / 2, 92), (w - 20, d - 32, 28), "dark", 3)
    for i in range(2):
        x = 190 + i * 345
        block(base, "Cupboard", (x, -d + 12, h / 2 + 24), (340, 26, h - 120), "walnut", 6)
        block(base, "Recessed panel", (x, -d - 2, h / 2 + 24), (268, 6, h - 204), "dark", 3)
        px = x + (136 if not i else -136)
        tube(
            base,
            "Cupboard pull",
            [(px, -d, 405), (px, -d - 50, 405), (px, -d - 50, 545), (px, -d, 545)],
            6,
        )
    for i in range(3):
        z = 191 + i * 242
        block(base, "Drawer", (940, -d + 12, z), (455, 26, 235), "walnut", 5)
        tube(
            base,
            "Drawer pull",
            [
                (865, -d, z + 38),
                (865, -d - 50, z + 38),
                (1015, -d - 50, z + 38),
                (1015, -d, z + 38),
            ],
            6,
        )

    basin = survey["basin"]
    cx, cy = basin["centre"] - a, -basin["projection"]
    rx, ry = basin["width"] / 2, basin["depth"] / 2
    top = block(base, "Granite counter", (w / 2, -d / 2, h - 18), (w, d, 36), "granite")
    # Cut through the slab so the ceramic wall and the drain sit below the work surface.
    hole = place(
        profile("Cutout", [(-65, rx, ry), (30, rx, ry)], 64),
        "Cutout",
        (cx, cy, h),
        base,
        "Fixtures",
    )
    bpy.context.view_layer.objects.active = top
    cut = top.modifiers.new("Basin opening", "BOOLEAN")
    cut.operation = "DIFFERENCE"
    cut.object = hole
    bpy.ops.object.modifier_apply(modifier=cut.name)
    bpy.data.objects.remove(hole, do_unlink=True)
    edge = top.modifiers.new("Polished edge", "BEVEL")
    edge.width = 0.004
    edge.segments = 3
    edge.limit_method = "ANGLE"
    stone_uv(top)
    for i in range(4):
        tile = block(
            base, "Backsplash", ((i + 0.5) * w / 4, -10, h + 79), (w / 4 - 2, 20, 158), "granite", 1
        )
        stone_uv(tile)
    turned(
        base,
        "Undermount basin",
        (cx, cy, h),
        [
            (-183, 60, 52, 40),
            (-164, 136, 115, 10),
            (-110, rx, ry),
            (-40, rx + 18, ry + 18),
            (-36, rx + 15, ry + 15),
            (-36, rx - 1, ry - 1),
            (-54, rx - 3, ry - 4),
            (-90, rx - 14, ry - 14),
            (-123, rx - 34, ry - 30, 6),
            (-146, rx - 67, ry - 50, 15),
            (-158, 89, 74, 31),
            (-165, 50, 41, 52),
            (-166, 26, 26, 58),
        ],
        "basin",
        segments=64,
    )
    turned(
        base, "Drain flange", (cx, cy + 58, h - 166), [(0, 30), (4, 30), (6, 23), (6, 18)], "steel"
    )
    turned(base, "Stopper", (cx, cy + 58, h - 160), [(0, 14), (4, 14), (6, 21), (10, 20), (11, 14)])
    tap = group("Two handle faucet", (cx, -77, h), base, "Fixtures")
    block(tap, "Deck plate", (0, 0, 6), (252, 63, 12), "nickel", 5)
    turned(tap, "Tap base", (0, 0, 10), [(0, 30), (8, 29), (14, 21), (63, 17), (72, 20), (77, 17)])
    tube(tap, "Curved spout", [(0, 0, 66), (0, 0, 160), (0, -122, 168), (0, -132, 103)], 13)
    turned(tap, "Aerator", (0, -132, 92), [(0, 12), (3, 14), (17, 14)])
    for sign in (-1, 1):
        x = sign * 97
        turned(tap, "Valve", (x, 0, 10), [(0, 23), (7, 24), (15, 17), (38, 14), (49, 18), (56, 10)])
        tube(
            tap,
            "Lever",
            [(x, 0, 57), (x + sign * 23, 0, 54), (x + sign * 60, -5, 61), (x + sign * 81, -8, 71)],
            8,
        )


def toilet():
    spec = survey["toilet"]
    w, d, h = spec["width"], spec["depth"], spec["height"]
    wc = group("Toilet", (spec["centre"], 0, 0), north, "Fixtures")
    # The waste outlet sits behind the bowl. Offset each section toward the
    # front to make the ceramic overhang and the pinched waist of the foot.
    turned(
        wc,
        "Porcelain pan",
        (0, 0, 0),
        [
            (1, 119, 219, -343, 3.4),
            (8, 124, 224, -343, 3.4),
            (22, 123, 223, -343, 3.4),
            (44, 115, 211, -345, 3.2),
            (118, 97, 181, -350, 2.7),
            (152, 100, 186, -358, 2.5),
            (184, 115, 207, -385),
            (220, 143, 241, -405),
            (278, 170, 256, -423),
            (310, 183, 261, -427),
            (338, 185, 262, -428),
            (351, 185, 262, -428),
            (358, 181, 258, -428),
            (358, 153, 219, -450),
            (346, 148, 216, -450),
            (302, 142, 205, -450),
            (250, 98, 146, -421),
            (218, 52, 58, -376),
        ],
        "basin",
    )
    block(wc, "Tank platform", (0, -170, 318), (345, 284, 76), "basin", 24)
    turned(
        wc,
        "Tapered tank",
        (0, -117, 0),
        [
            (348, w / 2 - 35, 73, 0, 5),
            (357, w / 2 - 20, 79, 0, 5),
            (421, w / 2 - 15, 83, 0, 5),
            (h - 45, w / 2 - 9, 94, 0, 5),
            (h - 28, w / 2 - 7, 94, 0, 5),
        ],
        "basin",
    )
    turned(
        wc,
        "Cistern lid",
        (0, -117, h),
        [
            (-32, w / 2, 101, 0, 5),
            (-27, w / 2 + 4, 104, 0, 5),
            (-11, w / 2 + 4, 104, 0, 5),
            (-3, w / 2, 100, 0, 5),
            (0, w / 2 - 11, 94, 0, 5),
        ],
        "basin",
    )
    turned(
        wc, "Flush pivot", (-w / 2 + 52, -201, h - 82), [(0, 16), (18, 16), (23, 11)], axis="front"
    )
    block(wc, "Flush handle", (-w / 2 + 78, -224, h - 86), (77, 17, 16), "nickel", 7)
    for sign in (-1, 1):
        block(wc, "Seat hinge", (sign * 71, -254, 377), (40, 53, 36), "trim", 9)
        turned(wc, "Hinge pin", (sign * 71, -272, 390), [(-21, 10), (21, 10)], "steel", axis="x")
        block(wc, "Bolt cap", (sign * 107, -355, 38), (31, 31, 32), "trim", oval=True)
    turned(
        wc,
        "Seat ring",
        (0, -d + 211, 0),
        [
            (365, 167, 201),
            (368, 175, 207),
            (378, 176, 207),
            (385, 168, 199),
            (385, 124, 155),
            (381, 118, 151),
            (368, 117, 152),
            (365, 124, 158),
        ],
        "trim",
        closed=True,
    )
    turned(
        wc,
        "Closed lid",
        (0, -d + 211, 0),
        [
            (390, 171, 205),
            (393, 179, 211),
            (404, 179, 211),
            (410, 175, 207),
            (414, 157, 188),
            (416, 102, 113),
        ],
        "basin",
    )


def paper_holder():
    spec = survey["paper_holder"]
    mount = group("Paper holder", (D - spec["along"], 0, spec["height"]), walls["west"], "Fixtures")
    turned(
        mount,
        "Rosette",
        (0, 0, 0),
        [(0, 35), (7, 36), (11, 32), (13, 27), (22, 16), (29, 12), (61, 10)],
        axis="front",
    )
    block(mount, "Arm pivot", (0, -63, 0), (31, 30, 31), "nickel", oval=True)
    tube(
        mount,
        "Bent wire arm",
        [
            (0, -63, 0),
            (-26, -65, -27),
            (-85, -76, -23),
            (-85, -79, -69),
            (-85, -80, -104),
            (-80, -81, -111),
            (-52, -81, -111),
        ],
        4,
    )
    roll = group("Tissue roll", (14, -81, -111), mount, "Fixtures")
    turned(roll, "Spindle", (-12, 0, 0), [(-68, 5), (76, 5)], axis="x")
    turned(
        roll,
        "Cardboard core",
        (0, 0, 0),
        [(-52, 20), (52, 20), (52, 17), (-52, 17)],
        "core",
        axis="x",
        closed=True,
    )
    turned(
        roll,
        "Tissue",
        (0, 0, 0),
        [(-52, 20), (-52, 52), (-50, 54), (50, 54), (52, 52), (52, 20)],
        "paper",
        axis="x",
        closed=True,
    )
    # A loose sheet follows the roll, then hangs forward with a curl at the edge.
    path = [
        (-40, 33),
        (-51, 21),
        (-55, 4),
        (-55, -20),
        (-54, -46),
        (-56, -72),
        (-64, -88),
        (-70, -91),
    ]
    vertices = [(x / 1000, y / 1000, z / 1000) for y, z in path for x in (-51, 51)]
    mesh = bpy.data.meshes.new("Loose sheet")
    mesh.from_pydata(
        vertices, [], [(i, i + 2, i + 3, i + 1) for i in range(0, len(vertices) - 2, 2)]
    )
    obj = place(bpy.data.objects.new("Sheet", mesh), "Sheet", (0, 0, 0), roll, "Fixtures", "paper")
    obj.modifiers.new("Paper thickness", "SOLIDIFY").thickness = 0.0007


north = walls["north"]
ceiling_fixture()
vanity()
vanity_lights()
toilet()
paper_holder()
m = survey["mirror"]
x, z = m["start"] + m["width"] / 2, m["sill"] + m["height"] / 2
block(north, "Mirror surround", (x, -26, z), (m["width"], 52, m["height"]), "dark", 10)
block(north, "Mirror", (x, -54, z), (m["width"] - 140, 9, m["height"] - 140), "mirror", 5)
block(east, "Specimen cabinet", (237, -30, 1285), (420, 60, 230), "case", 5)
block(east, "Divider", (228, -71, 1285), (8, 35, 205), "ebony")


def picture(parent, slug, w, h, circular=False, coin=False):
    """A textured front facing the room. Dimensions describe the placeholder."""
    name = ("coin/" if coin else "print/") + slug
    mat = material(name, read("objects/" + slug)["image"])
    if circular:
        uv = [
            (0.5 + 0.5 * math.cos(i * math.pi / 24), 0.5 + 0.5 * math.sin(i * math.pi / 24))
            for i in range(48)
        ]
    else:
        uv = [(0, 0), (1, 0), (1, 1), (0, 1)]
    mesh = bpy.data.meshes.new(slug)
    mesh.from_pydata(
        [((u - 0.5) * w / 1000, 0, (v - 0.5) * h / 1000) for u, v in uv], [], [list(range(len(uv)))]
    )
    if slug == "soothing":
        # Project the four corners of the angled survey photo onto the canvas.
        uv = [(0.045, 0.036), (0.98, 0.488), (0.899, 0.986), (0.104, 0.524)]
    elif circular:
        uv = [(0.5 + (u - 0.5) * 0.85, 0.5 + (v - 0.5) * 0.85) for u, v in uv]
    layer = mesh.uv_layers.new()
    for i, point in enumerate(uv):
        layer.data[i].uv = point
    mesh.materials.append(mat)
    place(
        bpy.data.objects.new(slug + " face", mesh), slug + " face", (0, -1, 0), parent, "Artworks"
    )


def mount(parent, name, pos, dims, finish):
    return block(parent, name, pos, dims, finish, 2, "Artworks")


def specimen(parent, slug, width):
    # Object scans have arbitrary scale. Preserve proportions within the case.
    bpy.ops.import_scene.gltf(filepath=str(RAW / ("Fossil " + slug[-1] + ".glb")))
    obj = bpy.context.object
    centre = sum((v.co for v in obj.data.vertices), obj.location.copy()) / len(obj.data.vertices)
    ratio = width / 1000 / max(obj.dimensions)
    for v in obj.data.vertices:
        v.co = (v.co - centre) * ratio
    place(obj, slug + " scan", (0, -32, 0), parent, "Artworks")
    obj.rotation_mode = "XYZ"
    obj.rotation_euler.x = math.pi / 2
    obj["scale_note"] = "Display fit only"


def case(parent):
    mount(parent, "Case backing", (0, 22, 0), (340, 44, 310), "case")
    for i, row in enumerate(guide["rows"]):
        pieces = row["pieces"]
        for j, (slug, size) in enumerate(pieces):
            coin = group(
                slug, ((j - (len(pieces) - 1) / 2) * 58, -3, 120 - i * 48), parent, "Artworks"
            )
            coin["slug"] = slug
            picture(coin, slug, size * 0.87, size * 0.87, True, True)


def artwork(wall, slug, along, z, w, h, finish, offset=0):
    x = {"north": along, "east": along, "south": W + R - along, "west": D - along}[wall]
    depth = 45 if finish == "case" else 26
    if wall == "east" and along > T:
        offset -= R
    if slug in ("fossil-2", "red-stone"):
        offset += 60
    obj = group(slug, (x, -depth - offset, z), walls[wall], "Artworks")
    obj["slug"] = slug
    if slug == "window-pendant":
        win = survey["windows"][wall]
        drop = win["sill"] + win["height"] - 12 - z - h / 2
        block(
            obj, "Pendant chain", (0, 8, (h + drop) / 2), (2, 2, drop), "brass", category="Artworks"
        )
    if finish == "case":
        case(obj)
    elif finish == "specimen":
        if slug == "fossil-1":
            mount(obj, "Specimen box", (0, 12, 0), (w, 24, h), "case")
        specimen(obj, slug, min(w, h) * 0.74)
    elif finish == "round":
        block(obj, "Mirror rim", (0, 11, 0), (w, 26, h), "dark", category="Artworks", oval=True)
        picture(obj, slug, w * 0.95, h * 0.95, True)
    else:
        mount(obj, "Frame", (0, depth / 2, 0), (w, depth, h), finish)
        edge = min(19, min(w, h) * 0.044) if finish != "panel" else 0
        iw, ih = w - 2 * edge, h - 2 * edge
        if slug in ("sailboats", "autumn-stream"):
            iw, ih = (508, 406) if slug == "sailboats" else (406, 508)
            mount(obj, "Inner bevel", (0, 1, 0), (iw + 28, 3, ih + 28), "gold")
        elif slug in (
            "pink-portrait",
            "propagation-ii",
            "tractor",
            "winter-halo",
            "skull-and-flowers",
            "square-monochrome",
            "diagonal-lines",
        ):
            mount(obj, "Mat", (0, 1, 0), (iw, 3, ih), "mat")
            ratio = 0.59 if slug in ("square-monochrome", "diagonal-lines") else 0.8
            iw, ih = iw * ratio, ih * ratio
        picture(obj, slug, iw, ih)
    if slug in ("sailboats", "radishes", "autumn-stream"):
        block(
            walls[wall],
            "Label for " + slug,
            (x, -4, z - h / 2 - 77),
            (99, 8, 67),
            "paper",
            1,
            "Placards",
        )


for wall, entries in layout.items():
    for slug, values in entries.items():
        artwork(wall, slug, *values)

# Export only reconstructed geometry. Never include the room reference in this file.
target = STATIC / "models/gallery.glb"
target.parent.mkdir(exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=str(target),
    export_format="GLB",
    export_apply=True,
    export_extras=True,
    export_animations=False,
    export_image_format="JPEG",
    export_jpeg_quality=84,
    export_yup=True,
)


def aim(obj, target):
    obj.rotation_euler = (Vector(target) - obj.location).to_track_quat("-Z", "Y").to_euler()


for name, pos, look in [
    ("Doorway", (2470, -1000, 1550), (740, -390, 1570)),
    ("Vanity", (1150, -1390, 1600), (1150, 0, 1570)),
    ("Seated", (400, -430, 1100), (900, -1440, 1570)),
    ("South wall", (1280, -90, 1590), (1280, -1440, 1550)),
]:
    cam = place(bpy.data.objects.new(name, bpy.data.cameras.new(name)), name, pos, None, "Cameras")
    cam.data.lens = 14
    cam.data.clip_start = 0.015
    aim(cam, [v / 1000 for v in look])
    if not scene.camera:
        scene.camera = cam
overhead = survey["ceiling_light"]
sconce = survey["vanity_light"]
for name, pos, watts, look in [
    ("Ceiling light", (overhead["east"], -overhead["south"], H - 138), 85, (1, -0.7, 0)),
    ("Vanity light", (sconce["centre"], -215, sconce["height"] + 100), 32, (1.3, -1, 1.3)),
]:
    light = bpy.data.lights.new(name, "AREA")
    light.energy = watts
    light.color = (1, 0.87, 0.69)
    light.size = 0.6
    aim(place(bpy.data.objects.new(name, light), name, pos, None, "Lights"), look)

bpy.ops.import_scene.gltf(filepath=str(RAW / "12_19_2026.glb"))
for obj in list(bpy.context.selected_objects):
    place(obj, "Survey reference", (1820, -720, 1360), None, "Reference")
collections["Reference"].hide_viewport = True
collections["Reference"].hide_render = True
bpy.ops.object.select_all(action="DESELECT")
bpy.ops.file.pack_all()
PRIVATE.mkdir(parents=True, exist_ok=True)
bpy.context.preferences.filepaths.save_version = 0
bpy.ops.wm.save_as_mainfile(filepath=str(PRIVATE / "gallery.blend"), compress=True)
