from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Path,
    status
)

from app.core.deps import require_role
from app.modules.usuarios.models import Usuario

from app.modules.categorias.schemas import (
    CategoriaCreate,
    CategoriaRead,
    CategoriaUpdate
)

from app.modules.categorias.service import (
    CategoriaService,
    CategoriaNoEncontrada,
    NombreDuplicado
)


router = APIRouter(
    prefix="/categorias",
    tags=["Categorías"]
)


AdminUser = Annotated[
    Usuario,
    Depends(require_role(["admin"]))
]


def get_categoria_service() -> CategoriaService:
    return CategoriaService()


CategoriaServiceDep = Annotated[
    CategoriaService,
    Depends(get_categoria_service)
]


def traducir_error(error: Exception) -> None:
    if isinstance(error, CategoriaNoEncontrada):
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    if isinstance(error, NombreDuplicado):
        raise HTTPException(
            status_code=409,
            detail=str(error)
        ) from error

    if isinstance(error, ValueError):
        raise HTTPException(
            status_code=422,
            detail=str(error)
        ) from error

    raise error


@router.get(
    "",
    response_model=list[CategoriaRead]
)
def listar_categorias(
    service: CategoriaServiceDep
):
    return service.listar()


@router.get(
    "/{id}",
    response_model=CategoriaRead
)
def obtener_categoria(
    service: CategoriaServiceDep,
    id: int = Path(gt=0)
):
    try:
        return service.obtener(id)
    except CategoriaNoEncontrada as error:
        traducir_error(error)


@router.post(
    "",
    response_model=CategoriaRead,
    status_code=status.HTTP_201_CREATED
)
def crear_categoria(
    data: CategoriaCreate,
    service: CategoriaServiceDep,
    admin: AdminUser
):
    try:
        return service.crear(data)
    except NombreDuplicado as error:
        traducir_error(error)


@router.put(
    "/{id}",
    response_model=CategoriaRead
)
def actualizar_categoria(
    data: CategoriaUpdate,
    service: CategoriaServiceDep,
    admin: AdminUser,
    id: int = Path(gt=0)
):
    try:
        return service.actualizar(id, data)
    except (
        CategoriaNoEncontrada,
        NombreDuplicado,
        ValueError
    ) as error:
        traducir_error(error)


@router.delete(
    "/{id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def desactivar_categoria(
    service: CategoriaServiceDep,
    admin: AdminUser,
    id: int = Path(gt=0)
):
    try:
        service.desactivar(id)
    except CategoriaNoEncontrada as error:
        traducir_error(error)

    return None