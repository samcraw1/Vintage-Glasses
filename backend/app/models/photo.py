from pydantic import BaseModel
from datetime import datetime


class ProcessImageRequest(BaseModel):
    image: str  # base64 encoded
    style: str


class ProcessImageResponse(BaseModel):
    processed_image: str  # base64 or URL
    style: str
    processing_time: float


class BatchProcessRequest(BaseModel):
    image: str  # base64 encoded
    styles: list[str]


class BatchProcessResponse(BaseModel):
    results: list[ProcessImageResponse]


class GalleryItem(BaseModel):
    id: str
    original_url: str
    processed_url: str
    style: str
    created_at: datetime


class GalleryResponse(BaseModel):
    items: list[GalleryItem]
    total: int
