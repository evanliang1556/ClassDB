"""
ClassDB — FastAPI Application Entry Point
Mounts all routers and configures CORS middleware.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from backend.config import get_settings
from backend.routers import auth, materials, search, admin, offerings

settings = get_settings()

app = FastAPI(
    title="ClassDB API",
    description="High-trust, localized study material platform for verified university students.",
    version="0.2.0",
)

# CORS — allow the React frontend to call the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount routers
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(materials.router, prefix="/materials", tags=["Materials"])
app.include_router(search.router, prefix="/search", tags=["Search"])
app.include_router(admin.router, prefix="/admin", tags=["Admin"])
app.include_router(offerings.router, prefix="/offerings", tags=["Offerings"])


@app.get("/", tags=["Health"])
async def health_check():
    """Health check endpoint."""
    return {"status": "healthy", "app": "ClassDB", "version": "0.2.0"}


@app.get("/health", tags=["Health"])
async def detailed_health_check():
    """Public health check endpoint for load balancers and uptime probes."""
    return {"status": "healthy", "app": "ClassDB", "version": "0.2.0"}
