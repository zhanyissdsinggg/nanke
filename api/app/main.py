from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.errors import configure_error_handling
from app.routers.admin_users import router as admin_users_router
from app.routers.agent import router as agent_router
from app.routers.auth import router as auth_router
from app.routers.commerce import router as commerce_router
from app.routers.live import router as live_router
from app.routers.operations import router as operations_router
from app.routers.predictions import router as predictions_router
from app.routers.schedule import router as schedule_router
from app.routers.site import router as site_router
from app.routers.teams import router as teams_router
from app.routers.engagement import router as engagement_router

app = FastAPI(title="WorldCup Predict Agent API")
local_cors_regex = r"^https?://(localhost|127\.0\.0\.1):\d+$" if settings.app_env.lower() != "production" else None
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_origin_regex=local_cors_regex,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
configure_error_handling(app)
app.include_router(auth_router)
app.include_router(admin_users_router)
app.include_router(commerce_router)
app.include_router(operations_router)
app.include_router(live_router)
app.include_router(schedule_router)
app.include_router(teams_router)
app.include_router(predictions_router)
app.include_router(agent_router)
app.include_router(site_router)
app.include_router(engagement_router)


@app.get("/health")
def health() -> dict[str, str]:
    return {
        "status": "ok",
        "api_football_configured": str(bool(settings.api_football_key)).lower(),
    }
