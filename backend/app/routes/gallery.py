from datetime import datetime, timezone

from fastapi import APIRouter

from ..models.photo import GalleryResponse

router = APIRouter()

# In-memory gallery for MVP. Phase 2: Replace with database.
_gallery: list[dict] = []


@router.get("/gallery", response_model=GalleryResponse)
async def get_gallery():
    # Phase 2: Query database for user's gallery, with pagination
    return GalleryResponse(items=[], total=0)
