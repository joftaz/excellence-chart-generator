#!/usr/bin/env python3
"""Create a 2015-2025 proof-of-concept chart from the supplied Illustrator SVG.

The script preserves the original rough vector line/marker artwork. Existing
2015-2024 points are shifted one slot to the left, and the last artwork segment
is geometrically mapped to a new 2025 point.
"""

from __future__ import annotations

import argparse
import base64
import copy
import math
import re
from pathlib import Path

from lxml import etree


SVG_NS = "http://www.w3.org/2000/svg"
NS = {"s": SVG_NS}
Q = lambda name: f"{{{SVG_NS}}}{name}"

Y_ZERO = 446.0
Y_FORTY_FIVE = 149.1
Y_PER_POINT = (Y_ZERO - Y_FORTY_FIVE) / 45.0


def value_to_y(value: float) -> float:
    if not 0 <= value <= 45:
        raise ValueError(f"Chart value {value} is outside the fixed 0-45% axis")
    return Y_ZERO - value * Y_PER_POINT


def load_fonts(font_dir: Path) -> dict[str, bytes]:
    paths = {
        "fredoka_medium": font_dir / "Fredoka-Medium.ttf",
        "fredoka_regular": font_dir / "Fredoka-Regular.ttf",
        "rubik_dirt": font_dir / "RubikDirt-Regular.ttf",
    }
    missing = [str(path) for path in paths.values() if not path.exists()]
    if missing:
        raise RuntimeError(f"Required full font files are missing: {missing}")
    return {key: path.read_bytes() for key, path in paths.items()}


def embed_fonts(root: etree._Element, fonts: dict[str, bytes]) -> None:
    style = root.find(f".//{Q('style')}")
    if style is None:
        raise RuntimeError("SVG has no style element")

    def data_uri(key: str) -> str:
        encoded = base64.b64encode(fonts[key]).decode("ascii")
        return f"data:font/ttf;base64,{encoded}"

    font_faces = f"""
      @font-face {{ font-family: 'Fredoka Medium'; src: url('{data_uri('fredoka_medium')}') format('truetype'); font-weight: 500; }}
      @font-face {{ font-family: 'Fredoka'; src: url('{data_uri('fredoka_regular')}') format('truetype'); font-weight: 400; }}
      @font-face {{ font-family: 'Rubik Dirt'; src: url('{data_uri('rubik_dirt')}') format('truetype'); font-weight: 400; }}
    """
    overrides = """
      text { font-family: 'Fredoka Medium', Fredoka, sans-serif; }
      .st12 { font-family: Fredoka, sans-serif; }
      .st57 { fill: #f1f1f1; opacity: 1; }
      .st28, .st29, .st21, .st31, .st32, .st18, .st11 {
        font-family: 'Rubik Dirt', sans-serif;
      }
    """
    style.text = font_faces + (style.text or "") + overrides


def restore_illustrator_backgrounds(root: etree._Element) -> None:
    """Restore the pale backgrounds that Illustrator's SVG export made transparent."""
    main_group = first(root, "./s:g")
    backgrounds = etree.Element(Q("g"), id="_corrected_background_colors")
    etree.SubElement(
        backgrounds,
        Q("rect"),
        x="614.6",
        y="128.5",
        width="196.4",
        height="318.3",
        fill="#f8ffed",
    )
    etree.SubElement(
        backgrounds,
        Q("rect"),
        x="532",
        y="148.9",
        width="82.6",
        height="297.9",
        fill="#e6ffe3",
    )
    main_group.insert(0, backgrounds)


def first(root: etree._Element, xpath: str) -> etree._Element:
    matches = root.xpath(xpath, namespaces=NS)
    if not matches:
        raise RuntimeError(f"Required SVG element not found: {xpath}")
    return matches[0]


def parse_translate_x(transform: str) -> float:
    match = re.search(r"translate\(\s*([-+\d.]+)", transform or "")
    if not match:
        raise ValueError(f"Could not parse translate x from {transform!r}")
    return float(match.group(1))


def set_text(element: etree._Element, value: str) -> None:
    tspans = element.xpath("./s:tspan", namespaces=NS)
    if tspans:
        tspans[0].text = value
        for extra in tspans[1:]:
            extra.getparent().remove(extra)
    else:
        element.text = value


def similarity_matrix(
    p0: tuple[float, float],
    p1: tuple[float, float],
    q0: tuple[float, float],
    q1: tuple[float, float],
) -> str:
    ux, uy = p1[0] - p0[0], p1[1] - p0[1]
    vx, vy = q1[0] - q0[0], q1[1] - q0[1]
    denom = ux * ux + uy * uy
    if denom == 0:
        raise ValueError("Cannot map a zero-length line segment")
    a = (vx * ux + vy * uy) / denom
    b = (vy * ux - vx * uy) / denom
    c = -b
    d = a
    e = q0[0] - a * p0[0] - c * p0[1]
    f = q0[1] - b * p0[0] - d * p0[1]
    return f"matrix({a:.8f} {b:.8f} {c:.8f} {d:.8f} {e:.8f} {f:.8f})"


def translate_matrix(dx: float, dy: float) -> str:
    return f"matrix(1 0 0 1 {dx:.8f} {dy:.8f})"


def points_from_marker_container(container: etree._Element) -> list[tuple[float, float]]:
    points = []
    for marker in container:
        ellipse = first(marker, ".//s:ellipse[@class='st30']")
        points.append((float(ellipse.get("cx")), float(ellipse.get("cy"))))
    if len(points) != 11:
        raise RuntimeError(f"Expected 11 source markers, found {len(points)}")
    return points


def replace_children(parent: etree._Element, children: list[etree._Element]) -> None:
    for child in list(parent):
        parent.remove(child)
    parent.extend(children)


def update_series(
    line_container: etree._Element,
    marker_container: etree._Element,
    new_2025_value: float,
) -> tuple[list[tuple[float, float]], list[tuple[float, float]]]:
    source_points = points_from_marker_container(marker_container)
    x_slots = [p[0] for p in source_points]
    desired_points = [
        (x_slots[i], source_points[i + 1][1]) for i in range(10)
    ] + [(x_slots[10], value_to_y(new_2025_value))]

    source_segments = list(line_container)
    if len(source_segments) != 10:
        raise RuntimeError(f"Expected 10 source segments, found {len(source_segments)}")

    transformed_segments: list[etree._Element] = []
    for target_index in range(10):
        source_index = min(target_index + 1, 9)
        clone = copy.deepcopy(source_segments[source_index])
        clone.set(
            "transform",
            similarity_matrix(
                source_points[source_index],
                source_points[source_index + 1],
                desired_points[target_index],
                desired_points[target_index + 1],
            ),
        )
        transformed_segments.append(clone)
    replace_children(line_container, transformed_segments)

    source_markers = list(marker_container)
    transformed_markers: list[etree._Element] = []
    for target_index in range(11):
        source_index = min(target_index + 1, 10)
        clone = copy.deepcopy(source_markers[source_index])
        dx = desired_points[target_index][0] - source_points[source_index][0]
        dy = desired_points[target_index][1] - source_points[source_index][1]
        clone.set("transform", translate_matrix(dx, dy))
        transformed_markers.append(clone)
    replace_children(marker_container, transformed_markers)
    return source_points, desired_points


def add_overlay_text(
    parent: etree._Element,
    *,
    x: float,
    y: float,
    text: str,
    size: float,
    fill: str = "#3c3e4b",
    family: str = "Fredoka Medium",
    weight: int = 500,
    direction: str | None = None,
    text_anchor: str | None = None,
) -> etree._Element:
    element = etree.SubElement(parent, Q("text"))
    element.set("x", str(x))
    element.set("y", str(y))
    element.set("fill", fill)
    element.set("font-size", str(size))
    element.set("font-family", family)
    element.set("font-weight", str(weight))
    if direction:
        element.set("direction", direction)
    if text_anchor:
        element.set("text-anchor", text_anchor)
    element.text = text
    return element


def add_year_overlays(root: etree._Element) -> None:
    overlay = etree.Element(Q("g"), id="_sample_2025_year_overlays")

    # Potential-panel year and comma (the rest of the title remains untouched).
    etree.SubElement(
        overlay,
        Q("rect"),
        x="67.5",
        y="15.0",
        width="37.0",
        height="19.0",
        fill="#f1f1f1",
    )
    add_overlay_text(
        overlay,
        x=68.5,
        y=31.0,
        text="2025,",
        size=11.5,
        direction="ltr",
    )

    # Date range in the subtitle (the original range is outlined artwork).
    etree.SubElement(
        overlay,
        Q("rect"),
        x="348.0",
        y="95.0",
        width="55.5",
        height="17.0",
        fill="#ffffff",
    )
    add_overlay_text(overlay, x=349.2, y=108.3, text="2015-2025", size=11)

    # National-average header year (the Hebrew "for the year" remains).
    etree.SubElement(
        overlay,
        Q("rect"),
        x="625.2",
        y="136.5",
        width="28.0",
        height="16.0",
        fill="#f8ffed",
    )
    add_overlay_text(
        overlay,
        x=623.5,
        y=149.5,
        text="2025",
        size=10.5,
        direction="ltr",
    )

    root.append(overlay)


def generate(template: Path, font_dir: Path, output: Path, math_2025: float, tech_2025: float) -> None:
    parser = etree.XMLParser(remove_blank_text=False)
    tree = etree.parse(str(template), parser)
    root = tree.getroot()
    embed_fonts(root, load_fonts(font_dir))
    restore_illustrator_backgrounds(root)

    graph = first(root, ".//s:g[@id='_גרפים']")[0]
    line_section = graph[2]
    marker_section = graph[3]

    _, math_points = update_series(line_section[0][1], marker_section[0][1], math_2025)
    _, tech_points = update_series(line_section[1][1], marker_section[1][1], tech_2025)

    # Update 11 year labels by their visual x position.
    years_group = first(root, ".//s:g[@id='_שנים']")
    year_texts = sorted(
        years_group.xpath("./s:text", namespaces=NS),
        key=lambda e: parse_translate_x(e.get("transform", "")),
    )
    for element, year in zip(year_texts, range(2015, 2026), strict=True):
        set_text(element, str(year))

    # Update endpoint labels.
    labels = first(root, ".//s:g[@id='_אחוזים']").xpath("./s:text", namespaces=NS)
    math_start = (Y_ZERO - math_points[0][1]) / Y_PER_POINT
    tech_start = (Y_ZERO - tech_points[0][1]) / Y_PER_POINT
    label_values = [math_2025, tech_2025, math_start, tech_start]
    for element, value in zip(labels, label_values, strict=True):
        set_text(element, f"{value:.1f}%")

    labels[0].set("transform", f"translate(565.5 {math_points[-1][1] + 4.4:.1f})")
    labels[1].set("transform", f"translate(563.8 {tech_points[-1][1] + 4.1:.1f})")
    labels[2].set("transform", f"translate(75.5 {math_points[0][1] - 11.4:.1f})")
    labels[3].set("transform", f"translate(81 {tech_points[0][1] - 9.9:.1f})")

    # Sample 2025 national averages.
    national = first(root, ".//s:g[@id='_ממוצע_ארצי']").xpath(".//s:text", namespaces=NS)
    set_text(national[0], "16.5%")
    set_text(national[1], "11.3%")

    tag = first(root, ".//s:g[@id='_תגית_תפשד']//s:text")
    set_text(tag, "שנת תשפ״ה")

    add_year_overlays(root)

    output.parent.mkdir(parents=True, exist_ok=True)
    tree.write(
        str(output),
        encoding="UTF-8",
        xml_declaration=True,
        pretty_print=True,
    )


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--template", type=Path, required=True)
    parser.add_argument("--fonts-dir", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--math-2025", type=float, default=21.5)
    parser.add_argument("--tech-2025", type=float, default=15.2)
    args = parser.parse_args()
    generate(args.template, args.fonts_dir, args.output, args.math_2025, args.tech_2025)


if __name__ == "__main__":
    main()
