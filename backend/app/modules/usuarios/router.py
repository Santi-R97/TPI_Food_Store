from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    Path
)

from app.core.deps import SessionDep, require_role
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.schemas import UserPublic
from app.modules.usuarios.service import UsuarioService


router = APIRouter(
    prefix="/admin/usuarios",
    tags=["Administración de usuarios"]
)


AdminUser = Annotated[
    Usuario,
    Depends(require_role(["admin"]))
]


# ---------------------------------------------
# LISTAR USUARIOS
# ---------------------------------------------

@router.get(
    "",
    response_model=list[UserPublic]
)
def listar_usuarios(
    session: SessionDep,
    admin_actual: AdminUser
):
    service = UsuarioService(session)

    return service.listar_usuarios()


# ---------------------------------------------
# ACTIVAR USUARIO
# ---------------------------------------------

@router.post(
    "/{id}/activar",
    response_model=UserPublic
)
def activar_usuario(
    session: SessionDep,
    admin_actual: AdminUser,
    id: int = Path(gt=0)
):
    service = UsuarioService(session)

    return service.activar_usuario(id)


# ---------------------------------------------
# DESACTIVAR USUARIO
# ---------------------------------------------

@router.post(
    "/{id}/desactivar",
    response_model=UserPublic
)
def desactivar_usuario(
    session: SessionDep,
    admin_actual: AdminUser,
    id: int = Path(gt=0)
):
    service = UsuarioService(session)

    return service.desactivar_usuario(
        usuario_id=id,
        admin_actual=admin_actual
    )