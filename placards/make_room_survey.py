"""US Letter room survey sheet with editable fields in millimetres."""

from reportlab.lib.pagesizes import letter
from reportlab.lib.colors import white
from reportlab.pdfgen.canvas import Canvas
from make_placards import (
    ACCENT,
    COLLECTION,
    GILT,
    INK,
    PAPER,
    ROOT,
    load_yaml,
    register_fonts,
    tracked,
)


def main():
    s = load_yaml(COLLECTION / "gallery.yaml")["survey"]
    width, depth, height = s["width"], s["depth"], s["height"]
    recess, door, vanity, toilet = s["recess"], s["door"], s["vanity"], s["toilet"]
    total = width + recess["depth"]
    path = ROOT / "output/pdf/room-survey.pdf"
    path.parent.mkdir(parents=True, exist_ok=True)
    register_fonts()
    c = Canvas(str(path), pagesize=letter)
    c.setTitle("Gallery survey · Working dimensions")
    c.setFillColor(ACCENT)
    tracked(c, "THE JONES & WILSON COLLECTION", 36, 751, "Garamond-Medium", 9, 0.15)
    tracked(c, "ROOM SURVEY   /   MM", 576, 751, "Garamond-Medium", 9, 0.15, "right")
    c.setFont("Garamond", 32)
    c.drawString(36, 711, "Measuring the gallery")
    c.setFont("Garamond-Italic", 13)
    c.drawString(
        36, 687, "All printed values are scan estimates. Record actual measurements in millimetres."
    )
    c.setStrokeColor(GILT)
    c.line(36, 674, 576, 674)
    scale = min(339 / total, 192 / depth)
    c.saveState()
    c.translate(70, 632)
    c.scale(scale, -scale)
    c.setStrokeColor(INK)
    c.setLineWidth(20)
    p = c.beginPath()
    p.moveTo(total, door["start"])
    for x, y in [
        (total, recess["start"]),
        (width, recess["start"]),
        (width, 0),
        (0, 0),
        (0, depth),
        (total, depth),
        (total, door["start"] + door["width"]),
    ]:
        p.lineTo(x, y)
    c.drawPath(p)
    c.setLineWidth(6)
    c.setFillColor(PAPER)
    for side, w in s["windows"].items():
        c.rect((0 if side == "west" else width) - 16, w["start"], 32, w["width"], fill=1)
    c.rect(vanity["start"], 12, vanity["width"], vanity["depth"] - 12, fill=1)
    basin = s["basin"]
    x, y = basin["centre"], basin["projection"]
    rx, ry = basin["width"] / 2, basin["depth"] / 2
    c.ellipse(x - rx, y - ry, x + rx, y + ry)
    x = toilet["centre"]
    c.roundRect(x - 202, 32, 404, 185, 24, fill=1)
    c.ellipse(x - 176, 216, x + 176, toilet["depth"], fill=1)
    c.setDash(21, 17)
    c.line(total, door["start"], total, door["start"] + door["width"])
    c.restoreState()
    c.setFont("Garamond-Medium", 12)
    c.drawCentredString(70 + width * scale / 2, 646, f"North  ·  {width}")
    c.drawCentredString(70 + total * scale / 2, 420, f"South  ·  {total}")
    c.saveState()
    c.translate(54, 632 - depth * scale / 2)
    c.rotate(90)
    c.drawCentredString(0, 0, f"West  ·  {depth}")
    c.restoreState()
    c.drawCentredString(
        70 + (vanity["start"] + vanity["width"] / 2) * scale,
        632 - vanity["depth"] * scale - 16,
        "Vanity",
    )
    c.drawRightString(
        70 + total * scale - 10, 632 - (door["start"] + door["width"] / 2) * scale, "Entrance"
    )
    tracked(c, "FIELD NOTES", 433, 635, "Garamond-Medium", 9, 0.15)
    c.setFont("Garamond", 12)
    for i, line in enumerate(
        [
            "Measure between finished",
            "wall faces above the trim.",
            "",
            "Check the ceiling at both",
            "ends of the room.",
            "",
            "Measure to each window",
            "from the north corner.",
            "",
            "Measure the door opening",
            "between jambs.",
            "",
            "Date",
        ]
    ):
        c.drawString(433, 614 - 15 * i, line)

    def field(key, x, y, w):
        c.acroForm.textfield(
            name=key,
            tooltip=key,
            x=x,
            y=y,
            width=w,
            height=18,
            fontSize=11,
            borderWidth=0.5,
            borderStyle="underlined",
            borderColor=GILT,
            fillColor=white,
            textColor=INK,
        )

    field("Date", 464, 432, 112)
    c.line(36, 403, 576, 403)
    for x, title in [(36, "REFERENCE"), (305, "SCAN"), (410, "TAPE  1"), (506, "TAPE  2")]:
        tracked(c, title, x, 383, "Garamond-Medium", 9, 0.15)
    c.setFont("Garamond", 12)
    rows = [
        ("North wall · west corner to east wall", width),
        ("West wall · north to south", depth),
        ("Floor to ceiling", height),
        ("South wall · full span to entrance", total),
        ("East wall · north corner to recess", recess["start"]),
        ("Recess depth", recess["depth"]),
        ("Door opening · width × height", (door["width"], door["height"])),
    ]
    for side, win in s["windows"].items():
        rows += [
            (side.title() + " window · offset × width", (win["start"], win["width"])),
            (side.title() + " window · sill height × opening height", (win["sill"], win["height"])),
        ]
    rows += [
        ("Vanity · width × projection", (vanity["width"], vanity["depth"])),
        ("Vanity · counter height", vanity["height"]),
        ("Radishes · outside frame, height × width", "Pending"),
    ]
    for i, (label, estimate) in enumerate(rows):
        y = 357 - 22 * i
        c.drawString(36, y, label)
        c.drawString(
            305, y, " × ".join(map(str, estimate)) if isinstance(estimate, tuple) else str(estimate)
        )
        for j in range(2):
            field(f"{label} / {j + 1}", 408 + 96 * j, y - 3, 72)
    c.setFont("Garamond-Italic", 11)
    c.drawString(
        36,
        36,
        "Enter pairs in the order shown. Check both diagonals separately before using the model to locate fixings.",
    )
    c.save()
    print(path)


if __name__ == "__main__":
    main()
