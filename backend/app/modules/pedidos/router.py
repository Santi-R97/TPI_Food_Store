from typing import Annotated

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Path,
    Query,
    status
)

from app.core.deps import (
    CurrentUser,
    require_role
)

from app.modules.usuarios.models import Usuario

from app.modules.pedidos.schemas import (
    PedidoCreate,
    PedidoRead,
    PedidosPaginados,
    CambioEstado,
    ResumenPedidos
)

from app.modules.pedidos.service import (
    PedidoService,
    EstadoPedido,
    PedidoNoEncontrado,
    PedidoAjeno,
    ProductoNoEncontrado,
    ProductoNoDisponible,
    StockInsuficiente,
    ProductoRepetido,
    TransicionInvalida,
    PedidoVacio,
    CantidadInvalida
)


# --------------------------------------------------
# ROUTER DE PEDIDOS
# --------------------------------------------------

router = APIRouter(
    prefix="/pedidos",
    tags=["Pedidos"]
)


# --------------------------------------------------
# DEPENDENCIA DE ADMINISTRADOR
# --------------------------------------------------

AdminUser = Annotated[
    Usuario,
    Depends(require_role(["admin"]))
]


# --------------------------------------------------
# DEPENDENCIA DEL SERVICIO
# --------------------------------------------------

def get_pedido_service() -> PedidoService:
    return PedidoService()


PedidoServiceDep = Annotated[
    PedidoService,
    Depends(get_pedido_service)
]


# --------------------------------------------------
# TRADUCCIÓN DE ERRORES
# --------------------------------------------------

def manejar_error(error: Exception) -> None:

    # Recurso inexistente.
    if isinstance(
        error,
        (
            PedidoNoEncontrado,
            ProductoNoEncontrado
        )
    ):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(error)
        ) from error

    # Acceso a un pedido ajeno.
    if isinstance(error, PedidoAjeno):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail=str(error)
        ) from error

    # Reglas de negocio incumplidas.
    if isinstance(
        error,
        (
            ProductoNoDisponible,
            StockInsuficiente,
            ProductoRepetido,
            TransicionInvalida,
            PedidoVacio,
            CantidadInvalida
        )
    ):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(error)
        ) from error

    raise error


# --------------------------------------------------
# POST /pedidos
# CREAR PEDIDO
# --------------------------------------------------

@router.post(
    "",
    response_model=PedidoRead,
    status_code=status.HTTP_201_CREATED
)
def crear_pedido(
    data: PedidoCreate,
    service: PedidoServiceDep,
    usuario: CurrentUser
):
    try:
        return service.crear(
            data=data,
            usuario=usuario
        )

    except (
        ProductoNoEncontrado,
        ProductoNoDisponible,
        StockInsuficiente,
        ProductoRepetido,
        PedidoVacio,
        CantidadInvalida
    ) as error:
        manejar_error(error)


# --------------------------------------------------
# GET /pedidos
# LISTAR PEDIDOS
# --------------------------------------------------

@router.get(
    "",
    response_model=PedidosPaginados
)
def listar_pedidos(
    service: PedidoServiceDep,
    usuario: CurrentUser,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=20, ge=1, le=100),
    estado: EstadoPedido | None = Query(default=None)
):
    return service.listar(
        usuario=usuario,
        skip=skip,
        limit=limit,
        estado=estado
    )


# --------------------------------------------------
# GET /pedidos/resumen
# SOLO ADMINISTRADOR
# --------------------------------------------------

@router.get(
    "/resumen",
    response_model=ResumenPedidos
)
def obtener_resumen(
    service: PedidoServiceDep,
    admin: AdminUser
):
    return service.resumen()


# --------------------------------------------------
# GET /pedidos/{id}
# CONSULTAR DETALLE
# --------------------------------------------------

@router.get(
    "/{id}",
    response_model=PedidoRead
)
def obtener_pedido(
    service: PedidoServiceDep,
    usuario: CurrentUser,
    id: int = Path(gt=0)
):
    try:
        return service.obtener(
            pedido_id=id,
            usuario=usuario
        )

    except (
        PedidoNoEncontrado,
        PedidoAjeno
    ) as error:
        manejar_error(error)


# --------------------------------------------------
# PATCH /pedidos/{id}/estado
# CAMBIAR ESTADO COMO ADMINISTRADOR
# --------------------------------------------------

@router.patch(
    "/{id}/estado",
    response_model=PedidoRead
)
def cambiar_estado_pedido(
    data: CambioEstado,
    service: PedidoServiceDep,
    admin: AdminUser,
    id: int = Path(gt=0)
):
    try:
        return service.cambiar_estado(
            pedido_id=id,
            nuevo_estado=data.estado
        )

    except (
        PedidoNoEncontrado,
        ProductoNoEncontrado,
        TransicionInvalida
    ) as error:
        manejar_error(error)


# --------------------------------------------------
# PATCH /pedidos/{id}/cancelar
# CANCELAR PEDIDO PROPIO
# --------------------------------------------------

@router.patch(
    "/{id}/cancelar",
    response_model=PedidoRead
)
def cancelar_pedido(
    service: PedidoServiceDep,
    usuario: CurrentUser,
    id: int = Path(gt=0)
):
    try:
        return service.cancelar(
            pedido_id=id,
            usuario=usuario
        )

    except (
        PedidoNoEncontrado,
        PedidoAjeno,
        ProductoNoEncontrado,
        TransicionInvalida
    ) as error:
        manejar_error(error)