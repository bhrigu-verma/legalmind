"""LegalMind India — Celery Application Configuration."""

from celery import Celery

from app.config import get_settings

settings = get_settings()

celery_app = Celery(
    "legalmind",
    broker=settings.celery_broker_url,
    backend=settings.celery_result_backend,
)

celery_app.conf.update(
    # Serialization
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="Asia/Kolkata",
    enable_utc=True,

    # Task execution
    task_acks_late=True,
    task_reject_on_worker_lost=True,
    worker_prefetch_multiplier=1,
    worker_max_tasks_per_child=100,

    # Retry
    task_default_retry_delay=60,
    task_max_retries=3,

    # Task routes
    task_routes={
        "app.tasks.document_tasks.*": {"queue": "document"},
        "app.tasks.analysis_tasks.*": {"queue": "analysis"},
        "app.tasks.compliance_tasks.*": {"queue": "compliance"},
        "app.tasks.notification_tasks.*": {"queue": "notification"},
    },

    # Task time limits
    task_soft_time_limit=300,   # 5 minutes soft limit
    task_time_limit=600,        # 10 minutes hard limit

    # Result
    result_expires=3600,  # 1 hour
)

celery_app.autodiscover_tasks(["app.tasks"])
