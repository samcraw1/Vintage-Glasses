"""
Style transfer service for GrainPOV.

Phase 1 (MVP): Local image processing using Pillow with approximated vintage effects.
Phase 2: Integration with Replicate API or local Stable Diffusion for real AI style transfer.
"""

import base64
import io
import json
import os
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter

from ..config import settings
from .overlays import apply_overlays

# Load style configs
STYLES_DIR = Path(__file__).parent.parent.parent / "styles"


def _load_style_config(style_id: str) -> dict:
    config_path = STYLES_DIR / f"{style_id}.json"
    if config_path.exists():
        with open(config_path) as f:
            return json.load(f)
    return {}


async def apply_style_transfer(image_base64: str, style: str) -> str:
    """
    Process an image with the specified vintage style.

    Args:
        image_base64: Base64 encoded input image
        style: Style identifier (disposable, polaroid, 35mm, 70s_faded, bw_classic)

    Returns:
        Base64 encoded processed image
    """
    # 1. Decode image
    image_data = base64.b64decode(image_base64)
    image = Image.open(io.BytesIO(image_data))

    # 2. Convert to RGB if necessary
    if image.mode != "RGB":
        image = image.convert("RGB")

    # 3. Resize to optimal processing size
    max_dim = settings.MAX_IMAGE_SIZE
    if max(image.size) > max_dim:
        ratio = max_dim / max(image.size)
        new_size = (int(image.width * ratio), int(image.height * ratio))
        image = image.resize(new_size, Image.LANCZOS)

    # 4. Load style config
    config = _load_style_config(style)

    # 5. Apply style-specific processing
    if style == "disposable":
        image = _apply_disposable(image, config)
    elif style == "polaroid":
        image = _apply_polaroid(image, config)
    elif style == "35mm":
        image = _apply_35mm(image, config)
    elif style == "70s_faded":
        image = _apply_70s_faded(image, config)
    elif style == "bw_classic":
        image = _apply_bw_classic(image, config)

    # 6. Apply grain and overlay post-processing
    image = apply_overlays(image, style, config)

    # 7. Encode result
    buffer = io.BytesIO()
    image.save(buffer, format="JPEG", quality=settings.PROCESSING_QUALITY)
    return base64.b64encode(buffer.getvalue()).decode("utf-8")


def _apply_disposable(image: Image.Image, config: dict) -> Image.Image:
    """Heavy flash, slight overexposure, green/yellow tint, soft vignette."""
    # Increase brightness (simulate flash overexposure)
    enhancer = ImageEnhance.Brightness(image)
    image = enhancer.enhance(1.2)

    # Reduce contrast slightly
    enhancer = ImageEnhance.Contrast(image)
    image = enhancer.enhance(0.9)

    # Reduce saturation
    enhancer = ImageEnhance.Color(image)
    image = enhancer.enhance(0.85)

    # Add green/yellow tint
    pixels = image.load()
    width, height = image.size
    for y in range(height):
        for x in range(width):
            r, g, b = pixels[x, y]
            # Shift toward green/yellow
            r = min(255, int(r * 0.95))
            g = min(255, int(g * 1.05))
            b = min(255, int(b * 0.85))
            pixels[x, y] = (r, g, b)

    return image


def _apply_polaroid(image: Image.Image, config: dict) -> Image.Image:
    """Slightly desaturated warm tones, soft focus edges."""
    # Warm desaturation
    enhancer = ImageEnhance.Color(image)
    image = enhancer.enhance(0.75)

    # Slight brightness boost
    enhancer = ImageEnhance.Brightness(image)
    image = enhancer.enhance(1.05)

    # Warm tint
    pixels = image.load()
    width, height = image.size
    for y in range(height):
        for x in range(width):
            r, g, b = pixels[x, y]
            r = min(255, int(r * 1.08))
            g = min(255, int(g * 1.02))
            b = min(255, int(b * 0.90))
            pixels[x, y] = (r, g, b)

    # Soft blur on edges
    image = image.filter(ImageFilter.SMOOTH)

    return image


def _apply_35mm(image: Image.Image, config: dict) -> Image.Image:
    """Rich color saturation, natural film grain, slight barrel distortion."""
    # Rich saturation
    enhancer = ImageEnhance.Color(image)
    image = enhancer.enhance(1.3)

    # Boost contrast
    enhancer = ImageEnhance.Contrast(image)
    image = enhancer.enhance(1.15)

    # Slight sharpening
    enhancer = ImageEnhance.Sharpness(image)
    image = enhancer.enhance(1.1)

    return image


def _apply_70s_faded(image: Image.Image, config: dict) -> Image.Image:
    """Heavy fade on blacks, orange/teal color shift, sun-bleached highlights."""
    # Reduce contrast (fade blacks)
    enhancer = ImageEnhance.Contrast(image)
    image = enhancer.enhance(0.7)

    # Increase brightness (sun-bleached)
    enhancer = ImageEnhance.Brightness(image)
    image = enhancer.enhance(1.15)

    # Reduce saturation
    enhancer = ImageEnhance.Color(image)
    image = enhancer.enhance(0.65)

    # Orange/teal shift
    pixels = image.load()
    width, height = image.size
    for y in range(height):
        for x in range(width):
            r, g, b = pixels[x, y]
            # Warm highlights, cool shadows
            luminance = (r + g + b) / 3
            if luminance > 128:
                # Warm (orange) shift for highlights
                r = min(255, int(r * 1.12))
                g = min(255, int(g * 1.02))
                b = min(255, int(b * 0.88))
            else:
                # Cool (teal) shift for shadows
                r = min(255, int(r * 0.90))
                g = min(255, int(g * 1.05))
                b = min(255, int(b * 1.10))
            pixels[x, y] = (r, g, b)

    return image


def _apply_bw_classic(image: Image.Image, config: dict) -> Image.Image:
    """High contrast black and white, deep blacks, crushed shadows."""
    # Convert to grayscale
    image = image.convert("L")

    # High contrast
    enhancer = ImageEnhance.Contrast(image)
    image = enhancer.enhance(1.4)

    # Crush shadows (darken dark tones)
    pixels = image.load()
    width, height = image.size
    for y in range(height):
        for x in range(width):
            val = pixels[x, y]
            if val < 60:
                pixels[x, y] = max(0, int(val * 0.5))
            elif val > 200:
                # Slight halation on highlights
                pixels[x, y] = min(255, int(val * 1.05))

    # Convert back to RGB
    image = image.convert("RGB")

    return image
