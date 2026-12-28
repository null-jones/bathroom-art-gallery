"""Print the south-wall case guide from the signage copy and catalogue photos."""

from reportlab.lib.pagesizes import letter
from reportlab.pdfgen.canvas import Canvas

from make_placards import (
    ACCENT, COLLECTION, GILT, INK, ROOT, load_yaml, register_fonts, text_lines, tracked,
)


def draw_row(c, row, number, top):
    c.setLineWidth(0.5)
    c.setStrokeColor(GILT)
    c.line(36, top, 576, top)
    c.setFillColor(ACCENT)
    tracked(c, f"ROW  {number}", 36, top - 21, "Garamond-Medium", 9, 0.15)
    c.setFont("Garamond-SemiBold", 16)
    c.drawString(206, top - 22, row["title"])
    c.setFillColor(INK)
    lines = text_lines(row["text"], "Garamond", 12.5, 370)
    if len(lines) > 4:
        raise ValueError(f"Shorten the copy for row {number}")
    c.setFont("Garamond", 12.5)
    for i, line in enumerate(lines):
        c.drawString(206, top - 41 - 15 * i, line)

    x = 36
    credits = set()
    for slug, width in row["pieces"]:
        record = load_yaml(COLLECTION / "objects" / f"{slug}.yaml")
        credits.add(record["credit_line"])
        photo = ROOT / "website/static/img/collection" / record["image"]
        # Mask the surrounding mount while leaving each source photo intact.
        y = top - 58
        c.saveState()
        mask = c.beginPath()
        mask.circle(x + width / 2, y, width / 2)
        c.clipPath(mask, stroke=0)
        c.drawImage(str(photo), x - width * 0.08, y - width * 0.58,
                    width * 1.16, width * 1.16, preserveAspectRatio=True)
        c.restoreState()
        x += width + 5
    return credits


def main():
    guide = load_yaml(COLLECTION / "signage/coin-case.yaml")
    out = ROOT / "output/pdf/coin-case.pdf"
    out.parent.mkdir(parents=True, exist_ok=True)
    register_fonts()
    c = Canvas(str(out), pagesize=letter)
    c.setTitle(guide["title"] + " · Coins and tokens")
    c.setAuthor("The Jones & Wilson Collection")
    c.setFillColor(ACCENT)
    tracked(c, "THE JONES & WILSON COLLECTION", 36, 750, "Garamond-Medium", 9, 0.15)
    tracked(c, "COINS AND TOKENS", 576, 750, "Garamond-Medium", 9, 0.15, "right")
    c.setFont("Garamond", 40)
    c.drawString(36, 702, guide["title"])
    c.setFont("Garamond-Italic", 14)
    c.drawString(36, 678, guide["intro"])
    credits = set()
    for i, row in enumerate(guide["rows"]):
        credits.update(draw_row(c, row, i + 1, 660 - 100 * i))
    if len(credits) != 1:
        raise ValueError("Review the shared credit for this case")
    c.line(36, 60, 576, 60)
    c.setFont("Garamond-Italic", 13)
    c.drawCentredString(306, 35, credits.pop())
    c.save()
    print(out.relative_to(ROOT))


if __name__ == "__main__":
    main()
