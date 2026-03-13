from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.v1.api_router import api_router
from app.core.config import settings

# Initialize the FastAPI app
app = FastAPI(
    title=settings.PROJECT_NAME,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    description="Domain-Driven FastAPI application for UN RSCE Cost Recovery",
)

# Set all CORS enabled origins (modify as needed)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for development
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Include the main API router
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/", tags=["root"])
def read_root() -> dict[str, str]:
    """
    Root endpoint directing to the documentation.
    """
    return {"message": f"Welcome to {settings.PROJECT_NAME}. Visit /docs for the API documentation."}
