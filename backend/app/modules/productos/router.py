from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Path,
    Query,
    status
)

from app.core.deps import require_role
from app.modules.usuarios.models import Usuario

from app.modules.productos.schemas import (
    ProductoCreate,
    ProductoUpdate,
    ProductoStockUpdate,
    ProductoRead,
    ProductosPaginados
)

from app.modules.productos.service import (
    ProductoService,
    ProductoNoEncontrado,
    CategoriaNoEncontrada,
    DatosProductoInvalidos
)


router = APIRouter(
    prefix="/productos",
    tags=["Productos"]
)


AdminUser = Annotated[
    Usuario,
    Depends(require_role(["admin"]))
]


def get_producto_service() -> ProductoService:
    return ProductoService()


ProductoServiceDep = Annotated[
    ProductoService,
    Depends(get_producto_service)
]


def manejar_error(error: Exception) -> None:

    if isinstance(
        error,
        (ProductoNoEncontrado, CategoriaNoEncontrada)
    ):
        raise HTTPException(
            status_code=404,
            detail=str(error)
        ) from error

    if isinstance(error, DatosProductoInvalidos):
        raise HTTPException(
            status_code=422,
            detail=str(error)
        ) from error

    raise error


# ---------------------------------------------
# LISTAR PRODUCTOS
# ---------------------------------------------

@router.get(
    "",
    response_model=ProductosPaginados
)
def listar_productos(
    service: ProductoServiceDep,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    search: str | None = Query(default=None),
    categoria_id: int | None = Query(default=None, gt=0),
    disponible: bool | None = Query(default=None)
):
    return service.listar(
        skip=skip,
        limit=limit,
        search=search,
        categoria_id=categoria_id,
        disponible=disponible
    )


# ---------------------------------------------
# OBTENER PRODUCTO POR ID
# ---------------------------------------------

@router.get(
    "/{id}",
    response_model=ProductoRead
)
def obtener_producto(
    service: ProductoServiceDep,
    id: int = Path(gt=0)
):
    try:
        return service.obtener(id)

    except ProductoNoEncontrado as error:
        manejar_error(error)


# ---------------------------------------------
# CREAR PRODUCTO
# ---------------------------------------------

@router.post(
    "",
    response_model=ProductoRead,
    status_code=status.HTTP_201_CREATED
)
def crear_producto(
    data: ProductoCreate,
    service: ProductoServiceDep,
    admin: AdminUser
):
    try:
        return service.crear(data)

    except CategoriaNoEncontrada as error:
        manejar_error(error)


# ---------------------------------------------
# ACTUALIZAR PRODUCTO
# ---------------------------------------------

@router.put(
    "/{id}",
    response_model=ProductoRead
)
def actualizar_producto(
    data: ProductoUpdate,
    service: ProductoServiceDep,
    admin: AdminUser,
    id: int = Path(gt=0)
):
    try:
        return service.actualizar(id, data)

    except (
        ProductoNoEncontrado,
        CategoriaNoEncontrada,
        DatosProductoInvalidos
    ) as error:
        manejar_error(error)


# ---------------------------------------------
# ACTUALIZAR STOCK
# ---------------------------------------------

@router.patch(
    "/{id}/stock",
    response_model=ProductoRead
)
def actualizar_stock(
    data: ProductoStockUpdate,
    service: ProductoServiceDep,
    admin: AdminUser,
    id: int = Path(gt=0)
):
    try:
        return service.actualizar_stock(id, data)

    except ProductoNoEncontrado as error:
        manejar_error(error)


# ---------------------------------------------
# DESACTIVAR PRODUCTO
# ---------------------------------------------

@router.delete(
    "/{id}",
    status_code=status.HTTP_204_NO_CONTENT
)
def desactivar_producto(
    service: ProductoServiceDep,
    admin: AdminUser,
    id: int = Path(gt=0)
):
    try:
        service.desactivar(id)

    except ProductoNoEncontrado as error:
        manejar_error(error)

    return None