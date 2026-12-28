"""Fixture meshes in millimetres, with local Z pointing up."""

import math

import bpy
import numpy as np
from mathutils import Vector, geometry


def surface(name, rings, *, cap=True, closed=False):
    """Join equally sampled sections. Keep terminal faces flat."""
    size = len(rings[0])
    verts = [tuple(c / 1000 for c in point) for ring in rings for point in ring]
    faces = []
    for i in range(len(rings) if closed else len(rings) - 1):
        a, b = size * i, size * ((i + 1) % len(rings))
        for j in range(size):
            k = (j + 1) % size
            faces.append((a + j, a + k, b + k, b + j))
    curved = len(faces)
    if cap and not closed:
        faces.extend([tuple(reversed(range(size))), tuple(range(len(verts) - size, len(verts)))])
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    for face in mesh.polygons:
        face.use_smooth = face.index < curved
    return bpy.data.objects.new(name, mesh)


def profile(name, sections, segments=48, **options):
    """Sections are (height, x radius, y radius, y offset, squareness exponent).
    The latter three default to x radius, zero and two (a circular section).
    """

    def ring(z, rx, ry=None, offset=0, exponent=2):
        def power(t):
            return math.copysign(abs(t) ** (2 / exponent), t)

        return [
            (rx * power(math.cos(t)), offset + (ry or rx) * power(math.sin(t)), z)
            for t in (i * math.tau / segments for i in range(segments))
        ]

    return surface(name, [ring(*row) for row in sections], **options)


def pipe(name, controls, radius, steps=10, segments=12):
    """Sweep a circular tube along connected cubic Bézier curves."""
    path = []
    for i in range(0, len(controls) - 1, 3):
        span = geometry.interpolate_bezier(*(Vector(p) for p in controls[i : i + 4]), steps + 1)
        path.extend(span[1:] if i else span)
    rings = []
    normal = (path[1] - path[0]).orthogonal().normalized()
    for i, p in enumerate(path):
        tangent = (path[min(i + 1, len(path) - 1)] - path[max(i - 1, 0)]).normalized()
        binormal = tangent.cross(normal).normalized()
        normal = binormal.cross(tangent)
        rings.append(
            [
                p + radius * (normal * math.cos(a) + binormal * math.sin(a))
                for a in (j * math.tau / segments for j in range(segments))
            ]
        )
    return surface(name, rings)


def granite(material):
    """Generate a warm, speckled stone finish for one countertop."""
    rng = np.random.default_rng(1407)
    w, h = 1024, 512

    def noise(n):
        values = rng.standard_normal((h // n + 2, w // n + 2))
        y, x = np.mgrid[:h, :w] / n
        j, i = y.astype(int), x.astype(int)
        u, v = x - i, y - j
        return (values[j, i] * (1 - u) + values[j, i + 1] * u) * (1 - v) + (
            values[j + 1, i] * (1 - u) + values[j + 1, i + 1] * u
        ) * v

    grain = noise(3)
    colour = 0.05 * noise(30) + 0.046 * noise(8) + 0.065 * grain + 0.055 * noise(1)
    colour -= 0.30 * (grain + noise(2) * 0.42 > 1.4)
    pixels = np.ones((h, w, 4), dtype=np.float32)
    pixels[:, :, :3] = np.clip([0.77, 0.68, 0.55] + colour[:, :, None], 0, 1)
    im = bpy.data.images.new("Granite", width=w, height=h, alpha=False)
    im.pixels.foreach_set(pixels.ravel())
    im.pack()
    tree = material.node_tree
    texture = tree.nodes.new("ShaderNodeTexImage")
    texture.image = im
    tree.links.new(texture.outputs["Color"], tree.nodes["Principled BSDF"].inputs["Base Color"])


def stone_uv(obj):
    layer = obj.data.uv_layers.new()
    for poly in obj.data.polygons:
        # Box projection including the polished front edge and backsplash.
        for i in poly.loop_indices:
            x, y, z = obj.data.vertices[obj.data.loops[i].vertex_index].co
            u, v = (
                (x, y)
                if abs(poly.normal.z) > 0.6
                else (x, z)
                if abs(poly.normal.y) > 0.6
                else (y, z)
            )
            layer.data[i].uv = (0.5 + u / 1.2, 0.5 + v / 0.6)
