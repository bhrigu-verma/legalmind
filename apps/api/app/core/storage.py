"""LegalMind India — MinIO / S3 Object Storage Client."""

import hashlib
import io
from typing import BinaryIO

from minio import Minio
from minio.error import S3Error

from app.config import get_settings
from app.core.exceptions import LegalMindError

import structlog

logger = structlog.get_logger()

_client: Minio | None = None


class StorageError(LegalMindError):
    """Object storage operation failed."""

    status_code = 500
    error_code = "STORAGE_ERROR"
    detail = "Failed to access file storage."


def get_storage_client() -> Minio:
    """Get or create the MinIO client singleton."""
    global _client
    if _client is None:
        settings = get_settings()
        _client = Minio(
            endpoint=settings.minio_endpoint,
            access_key=settings.minio_access_key,
            secret_key=settings.minio_secret_key,
            secure=settings.minio_secure,
        )
    return _client


async def ensure_bucket_exists() -> None:
    """Create the storage bucket if it doesn't exist."""
    settings = get_settings()
    client = get_storage_client()
    try:
        if not client.bucket_exists(settings.minio_bucket):
            client.make_bucket(settings.minio_bucket)
            logger.info("storage.bucket_created", bucket=settings.minio_bucket)
    except S3Error as e:
        logger.error("storage.bucket_error", error=str(e))
        raise StorageError(detail=f"Failed to create bucket: {e}")


def upload_file(
    file_data: BinaryIO,
    object_name: str,
    content_type: str = "application/octet-stream",
    file_size: int = -1,
) -> str:
    """Upload a file to object storage.

    Args:
        file_data: File-like object to upload.
        object_name: The key/path in the bucket (e.g., "contracts/org-id/file.pdf").
        content_type: MIME type of the file.
        file_size: Size of the file in bytes. -1 for unknown.

    Returns:
        The object name (key) of the uploaded file.

    Raises:
        StorageError: If the upload fails.
    """
    settings = get_settings()
    client = get_storage_client()
    try:
        client.put_object(
            bucket_name=settings.minio_bucket,
            object_name=object_name,
            data=file_data,
            length=file_size,
            content_type=content_type,
            part_size=10 * 1024 * 1024,  # 10MB parts for multipart
        )
        logger.info("storage.file_uploaded", object_name=object_name)
        return object_name
    except S3Error as e:
        logger.error("storage.upload_error", object_name=object_name, error=str(e))
        raise StorageError(detail=f"Failed to upload file: {e}")


def download_file(object_name: str) -> bytes:
    """Download a file from object storage.

    Args:
        object_name: The key/path of the file in the bucket.

    Returns:
        The file content as bytes.

    Raises:
        StorageError: If the download fails.
    """
    settings = get_settings()
    client = get_storage_client()
    try:
        response = client.get_object(settings.minio_bucket, object_name)
        data = response.read()
        response.close()
        response.release_conn()
        return data
    except S3Error as e:
        logger.error("storage.download_error", object_name=object_name, error=str(e))
        raise StorageError(detail=f"Failed to download file: {e}")


def delete_file(object_name: str) -> None:
    """Delete a file from object storage."""
    settings = get_settings()
    client = get_storage_client()
    try:
        client.remove_object(settings.minio_bucket, object_name)
        logger.info("storage.file_deleted", object_name=object_name)
    except S3Error as e:
        logger.error("storage.delete_error", object_name=object_name, error=str(e))
        raise StorageError(detail=f"Failed to delete file: {e}")


def compute_file_hash(file_data: bytes) -> str:
    """Compute SHA-256 hash of file data for dedup and integrity."""
    return hashlib.sha256(file_data).hexdigest()


def generate_object_path(org_id: str, filename: str, prefix: str = "contracts") -> str:
    """Generate a tenant-scoped object storage path.

    Format: {prefix}/{org_id}/{hash_prefix}/{filename}
    """
    name_hash = hashlib.md5(filename.encode()).hexdigest()[:8]
    return f"{prefix}/{org_id}/{name_hash}/{filename}"
