from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    Response,
    status
)
from fastapi.security import OAuth2PasswordRequestForm

from app.core.config import get_settings
from app.core.deps import (
    CurrentUser,
    SessionDep
)
from app.core.security import create_access_token
from app.modules.auth.schemas import (
    LoginResponse,
    LogoutResponse
)
from app.modules.auth.service import AuthService
from app.modules.usuarios.schemas import UserCreate, UserPublic


router = APIRouter(
    prefix="/auth",
    tags=["Autenticación"]
)


# ---------------------------------------------
# REGISTRAR USUARIO
# ---------------------------------------------

@router.post(
    "/register",
    response_model=UserPublic,
    status_code=status.HTTP_201_CREATED
)
def registrar_usuario(
    data: UserCreate,
    session: SessionDep
):
    service = AuthService(session)
    return service.registrar(data)


# ---------------------------------------------
# INICIAR SESIÓN
# ---------------------------------------------

@router.post(
    "/token",
    response_model=LoginResponse
)
def login(
    response: Response,
    session: SessionDep,
    form_data: Annotated[
        OAuth2PasswordRequestForm,
        Depends()
    ]
):
    service = AuthService(session)

    usuario = service.autenticar(
        username=form_data.username,
        password=form_data.password
    )

    settings = get_settings()

    token = create_access_token(
        subject=usuario.username
    )

    response.set_cookie(
        key="access_token",
        value=token,
        max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        httponly=True,
        secure=False,  # Desarrollo local con HTTP
        samesite="lax",
        path="/"
    )

    return LoginResponse(
        message="Login exitoso"
    )


# ---------------------------------------------
# CERRAR SESIÓN
# ---------------------------------------------

@router.post(
    "/logout",
    response_model=LogoutResponse
)
def logout(response: Response):
    response.delete_cookie(
        key="access_token",
        path="/",
        samesite="lax"
    )

    return LogoutResponse(
        message="Sesión cerrada correctamente"
    )


# ---------------------------------------------
# CONSULTAR PERFIL
# ---------------------------------------------

@router.get(
    "/me",
    response_model=UserPublic
)
def obtener_perfil(current_user: CurrentUser):
    return UserPublic.model_validate(current_user)