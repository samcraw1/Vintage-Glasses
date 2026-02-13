"""
Post-processing overlays for GrainPOV styles.

Applies grain textures, light leaks, vignettes, and borders
as post-processing on top of the base style transfer.
"""

import math
import random
from PIL import Image, ImageDraw, ImageFont


def apply_overlays(image: Image.Image, style: str, config: dict) -> Image.Image:
    """Apply style-specific overlays to the processed image."""

    if style == "disposable":
        image = _add_grain(image, intensity=0.08)
        image = _add_vignette(image, strength=0.4)
        image = _add_datestamp(image)

    elif style == "polaroid":
        image = _add_grain(image, intensity=0.03)
        image = _add_polaroid_border(image)

    elif style == "35mm":
        image = _add_grain(image, intensity=0.05)
        image = _add_light_leak(image, position="edges")

    elif style == "70s_faded":
        image = _add_grain(image, intensity=0.10)
        image = _add_vignette(image, strength=0.5)

    elif style == "bw_classic":
        image = _add_grain(image, intensity=0.12)

    return image


def _add_grain(image: Image.Image, intensity: float = 0.05) -> Image.Image:
    """Add film grain noise to the image."""
    width, height = image.size
    pixels = image.load()

    for y in range(height):
        for x in range(width):
            noise = random.gauss(0, intensity * 255)
            r, g, b = pixels[x, y]
            r = max(0, min(255, int(r + noise)))
            g = max(0, min(255, int(g + noise)))
            b = max(0, min(255, int(b + noise)))
            pixels[x, y] = (r, g, b)

    return image


def _add_vignette(image: Image.Image, strength: float = 0.4) -> Image.Image:
    """Add a vignette (darkened edges) effect."""
    width, height = image.size
    pixels = image.load()
    cx, cy = width / 2, height / 2
    max_dist = math.sqrt(cx**2 + cy**2)

    for y in range(height):
        for x in range(width):
            dist = math.sqrt((x - cx) ** 2 + (y - cy) ** 2)
            factor = 1 - strength * (dist / max_dist) ** 2

            r, g, b = pixels[x, y]
            r = max(0, int(r * factor))
            g = max(0, int(g * factor))
            b = max(0, int(b * factor))
            pixels[x, y] = (r, g, b)

    return image


def _add_datestamp(image: Image.Image) -> Image.Image:
    """Add a disposable camera-style date stamp in the bottom right."""
    draw = ImageDraw.Draw(image)
    width, height = image.size

    from datetime import datetime

    timestamp = datetime.now().strftime("%m/%d/%Y")

    # Position in bottom-right corner
    x = width - 150
    y = height - 40

    # Orange digital font style
    draw.text((x, y), timestamp, fill=(255, 140, 0), font=None)

    return image


def _add_polaroid_border(image: Image.Image) -> Image.Image:
    """Add a Polaroid-style white border."""
    border_side = 30
    border_top = 30
    border_bottom = 80  # Larger bottom for caption area

    new_width = image.width + 2 * border_side
    new_height = image.height + border_top + border_bottom

    bordered = Image.new("RGB", (new_width, new_height), (255, 255, 255))
    bordered.paste(image, (border_side, border_top))

    return bordered


def _add_light_leak(image: Image.Image, position: str = "edges") -> Image.Image:
    """Add subtle orange/red light leak on image edges."""
    width, height = image.size
    pixels = image.load()

    leak_width = int(width * 0.15)

    for y in range(height):
        for x in range(leak_width):
            # Left edge: orange leak
            factor = 1 - (x / leak_width)
            intensity = factor * 0.3 * random.uniform(0.7, 1.0)

            r, g, b = pixels[x, y]
            r = min(255, int(r + 255 * intensity * 0.8))
            g = min(255, int(g + 140 * intensity * 0.3))
            pixels[x, y] = (r, g, b)

        for x in range(width - leak_width, width):
            # Right edge: red leak
            factor = (x - (width - leak_width)) / leak_width
            intensity = factor * 0.2 * random.uniform(0.7, 1.0)

            r, g, b = pixels[x, y]
            r = min(255, int(r + 255 * intensity * 0.6))
            g = min(255, int(g + 50 * intensity * 0.2))
            pixels[x, y] = (r, g, b)

    return image
