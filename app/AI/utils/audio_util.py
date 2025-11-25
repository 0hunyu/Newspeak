import tempfile
from fastapi import UploadFile, HTTPException
from config import SUPPORTED_FORMATS
import os
async def save_upload_file(upload_file: UploadFile) -> str:
    if not upload_file.filename:
        raise HTTPException(status_code=400, detail="파일명이 없습니다.")

    filename_lower = upload_file.filename.lower()

    if not any(filename_lower.endswith(fmt) for fmt in SUPPORTED_FORMATS):
        raise HTTPException(status_code=400, detail="지원하지 않는 파일 형식입니다.")

    try:
        with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp_file:
            content = await upload_file.read()
            tmp_file.write(content)
            return tmp_file.name
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"파일 저장 실패: {str(e)}")