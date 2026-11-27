from collections.abc import Callable, Generator
from typing import Annotated

from fastapi import Cookie, Depends, HTTPException, status
from sqlmodel import Session

from app.core.database import session_factory
from app.core.security import decode_access_token
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.repository import UsuarioRepository


# --------------------------------------------------
# SESIÓN DE BASE DE DATOS POR REQUEST
# --------------------------------------------------

def get_session() -> Generator[Session, None, None]:
    with session_factory() as session:
        yield session


SessionDep = Annotated[
    Session,
    Depends(get_session)
]


# --------------------------------------------------
# OBTENER USUARIO DESDE LA COOKIE JWT
# --------------------------------------------------

def get_current_user(
    session: SessionDep,
    access_token: Annotated[
        str | None,
        Cookie(alias="access_token")
    ] = None
) -> Usuario:

    if not access_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="No autenticado",
            headers={"WWW-Authenticate": "Bearer"}
        )

    username = decode_access_token(access_token)

    if username is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token inválido o vencido",
            headers={"WWW-Authenticate": "Bearer"}
        )

    repository = UsuarioRepository(session)

    usuario = repository.get_by_username(username)

    if usuario is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Usuario de la sesión no encontrado",
            headers={"WWW-Authenticate": "Bearer"}
        )

    return usuario


# --------------------------------------------------
# COMPROBAR QUE LA CUENTA ESTÉ ACTIVA
# --------------------------------------------------

def get_current_active_user(
    current_user: Annotated[
        Usuario,
        Depends(get_current_user)
    ]
) -> Usuario:

    if current_user.disabled:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cuenta de usuario desactivada"
        )

    return current_user


CurrentUser = Annotated[
    Usuario,
    Depends(get_current_active_user)
]


# --------------------------------------------------
# VERIFICAR PERMISOS SEGÚN EL ROL
# --------------------------------------------------

def require_role(
    roles: list[str]
) -> Callable[..., Usuario]:

    def verificar_rol(
        current_user: CurrentUser
    ) -> Usuario:

        if current_user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="No tenés permisos para esta operación"
            )

        return current_user

    return verificar_rol
