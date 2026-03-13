from fastapi import APIRouter

router = APIRouter()

@router.get("/")
def check_health() -> dict[str, str]:
    """
    Basic health check endpoint.
    """
    return {"status": "ok"}
