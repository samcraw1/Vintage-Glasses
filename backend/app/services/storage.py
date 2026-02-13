"""
Storage service for GrainPOV.

Phase 1 (MVP): Local file storage.
Phase 2: S3 or Cloudflare R2 integration.
"""

import os
import uuid
from pathlib import Path

from ..config import settings


def get_storage_path() -> Path:
    path = Path(settings.LOCAL_STORAGE_PATH)
    path.mkdir(parents=True, exist_ok=True)
    return path


async def save_image(image_data: bytes, style: str, user_id: str) -> str:
    """
    Save a processed image and return its URL/path.

    Phase 1: Save to local filesystem.
    Phase 2: Upload to S3/R2 and return URL.
    """
    if settings.STORAGE_BACKEND == "local":
        return await _save_local(image_data, style, user_id)
    elif settings.STORAGE_BACKEND == "s3":
        return await _save_s3(image_data, style, user_id)
    else:
        return await _save_local(image_data, style, user_id)


async def _save_local(image_data: bytes, style: str, user_id: str) -> str:
    """Save image to local filesystem."""
    storage_path = get_storage_path()
    user_dir = storage_path / user_id
    user_dir.mkdir(parents=True, exist_ok=True)

    filename = f"{style}_{uuid.uuid4().hex[:8]}.jpg"
    file_path = user_dir / filename

    with open(file_path, "wb") as f:
        f.write(image_data)

    return str(file_path)


async def _save_s3(image_data: bytes, style: str, user_id: str) -> str:
    """Save image to S3. Phase 2 implementation."""
    # Phase 2: Use boto3 to upload to S3
    # import boto3
    # s3 = boto3.client('s3')
    # key = f"{user_id}/{style}_{uuid.uuid4().hex[:8]}.jpg"
    # s3.put_object(Bucket=settings.S3_BUCKET, Key=key, Body=image_data, ContentType='image/jpeg')
    # return f"https://{settings.S3_BUCKET}.s3.{settings.S3_REGION}.amazonaws.com/{key}"
    raise NotImplementedError("S3 storage not yet implemented")


async def delete_image(path: str) -> bool:
    """Delete an image from storage."""
    try:
        if os.path.exists(path):
            os.remove(path)
            return True
        return False
    except Exception:
        return False
