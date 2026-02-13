import asyncio
import time

from fastapi import APIRouter, HTTPException

from ..models.photo import (
    ProcessImageRequest,
    ProcessImageResponse,
    BatchProcessRequest,
    BatchProcessResponse,
)
from ..services.style_transfer import apply_style_transfer

router = APIRouter()

VALID_STYLES = {"disposable", "polaroid", "35mm", "70s_faded", "bw_classic"}


@router.post("/process-image", response_model=ProcessImageResponse)
async def process_image(data: ProcessImageRequest):
    if data.style not in VALID_STYLES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid style. Must be one of: {', '.join(VALID_STYLES)}",
        )

    start_time = time.time()

    try:
        processed_image = await apply_style_transfer(data.image, data.style)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Processing failed: {str(e)}")

    processing_time = time.time() - start_time

    return ProcessImageResponse(
        processed_image=processed_image,
        style=data.style,
        processing_time=round(processing_time, 2),
    )


@router.post("/process-image/batch", response_model=BatchProcessResponse)
async def process_image_batch(data: BatchProcessRequest):
    invalid_styles = set(data.styles) - VALID_STYLES
    if invalid_styles:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid styles: {', '.join(invalid_styles)}",
        )

    results = []

    # Process all styles concurrently
    async def process_single(style: str) -> ProcessImageResponse:
        start_time = time.time()
        processed_image = await apply_style_transfer(data.image, style)
        processing_time = time.time() - start_time
        return ProcessImageResponse(
            processed_image=processed_image,
            style=style,
            processing_time=round(processing_time, 2),
        )

    try:
        tasks = [process_single(style) for style in data.styles]
        results = await asyncio.gather(*tasks)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch processing failed: {str(e)}")

    return BatchProcessResponse(results=list(results))
