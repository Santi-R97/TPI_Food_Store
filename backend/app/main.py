from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.database import create_all_tables

from app.modules.auth.router import router as auth_router
from app.modules.usuarios.router import router as usuarios_router
from app.modules.categorias.router import router as categorias_router
from app.modules.productos.router import router as productos_router
from app.modules.pedidos.router import router as pedidos_router


# --------------------------------------------------
# CONFIGURACIÓN GENERAL
# --------------------------------------------------

settings = get_settings()

API_PREFIX = "/api/v1"


# --------------------------------------------------
# CICLO DE VIDA DE LA APLICACIÓN
# --------------------------------------------------

@asynccontextmanager
async def lifespan(app: FastAPI):

    # Crear las tablas si todavía no existen.
    create_all_tables()

    yield


# --------------------------------------------------
# CREACIÓN DE FASTAPI
# --------------------------------------------------

app = FastAPI(
    title="Food Store API REST",
    description=(
        "API REST para la gestión de usuarios, "
        "categorías, productos y pedidos."
    ),
    version="1.0.0",
    lifespan=lifespan
)


# --------------------------------------------------
# CONFIGURACIÓN DE CORS
# --------------------------------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        settings.FRONTEND_ORIGIN
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# --------------------------------------------------
# REGISTRO DE ROUTERS
# --------------------------------------------------

app.include_router(
    auth_router,
    prefix=API_PREFIX
)

app.include_router(
    usuarios_router,
    prefix=API_PREFIX
)

app.include_router(
    categorias_router,
    prefix=API_PREFIX
)

app.include_router(
    productos_router,
    prefix=API_PREFIX
)

app.include_router(
    pedidos_router,
    prefix=API_PREFIX
)


# --------------------------------------------------
# ENDPOINT PRINCIPAL
# --------------------------------------------------

@app.get(
    "/",
    tags=["General"]
)
def inicio():
    return {
        "message": "Food Store API funcionando correctamente",
        "version": "1.0.0"
    }