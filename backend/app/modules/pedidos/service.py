from datetime import datetime, timezone
from typing import Literal

from app.modules.usuarios.models import Usuario

from app.modules.pedidos.models import (
    Pedido,
    DetallePedido
)

from app.modules.pedidos.schemas import (
    PedidoCreate,
    PedidoRead,
    PedidosPaginados,
    ResumenPedidos
)

from app.modules.pedidos.unit_of_work import PedidoUnitOfWork


# --------------------------------------------------
# ESTADOS PERMITIDOS
# --------------------------------------------------

EstadoPedido = Literal[
    "PENDIENTE",
    "EN_PREPARACION",
    "ENTREGADO",
    "CANCELADO"
]


# --------------------------------------------------
# EXCEPCIONES DE NEGOCIO
# --------------------------------------------------

class PedidoNoEncontrado(Exception):
    pass


class PedidoAjeno(Exception):
    pass


class ProductoNoEncontrado(Exception):
    pass


class ProductoNoDisponible(Exception):
    pass


class StockInsuficiente(Exception):
    pass


class ProductoRepetido(Exception):
    pass


class TransicionInvalida(Exception):
    pass


class PedidoVacio(Exception):
    pass


class CantidadInvalida(Exception):
    pass


# --------------------------------------------------
# TRANSICIONES DE ESTADO
# --------------------------------------------------

TRANSICIONES_VALIDAS = {
    "PENDIENTE": {
        "EN_PREPARACION",
        "CANCELADO"
    },
    "EN_PREPARACION": {
        "ENTREGADO",
        "CANCELADO"
    },
    "ENTREGADO": set(),
    "CANCELADO": set()
}


class PedidoService:

    def __init__(
        self,
        uow_factory: type[PedidoUnitOfWork] = PedidoUnitOfWork
    ):
        self.uow_factory = uow_factory

    # ----------------------------------------------
    # CONVERTIR MODELO A SCHEMA
    # ----------------------------------------------

    @staticmethod
    def convertir_pedido(
        uow,
        pedido: Pedido
    ) -> PedidoRead:

        uow.session.flush()

        uow.session.refresh(
            pedido,
            attribute_names=["items"]
        )

        return PedidoRead.model_validate(pedido)

    # ----------------------------------------------
    # RN-01: CREAR PEDIDO Y DESCONTAR STOCK
    # ----------------------------------------------

    def crear(
        self,
        data: PedidoCreate,
        usuario: Usuario
    ) -> PedidoRead:

        if not data.items:
            raise PedidoVacio(
                "El pedido debe contener al menos un producto"
            )

        ids = [
            item.producto_id
            for item in data.items
        ]

        if len(ids) != len(set(ids)):
            raise ProductoRepetido(
                "No se permite repetir productos en un pedido"
            )

        for item in data.items:
            if item.cantidad <= 0:
                raise CantidadInvalida(
                    "Las cantidades deben ser mayores que cero"
                )

        if usuario.id is None:
            raise RuntimeError(
                "El usuario no tiene un identificador válido"
            )

        with self.uow_factory() as uow:

            pedido = Pedido(
                usuario_id=usuario.id,
                estado="PENDIENTE",
                forma_pago=data.forma_pago,
                direccion_entrega=data.direccion_entrega,
                notas=data.notas,
                total=0.0
            )

            # Registrar pedido en la sesión.
            uow.pedidos.add(pedido)

            total = 0.0

            # Bloqueamos los productos en orden estable
            # para reducir conflictos entre transacciones.
            items_ordenados = sorted(
                data.items,
                key=lambda item: item.producto_id
            )

            for item in items_ordenados:

                producto = (
                    uow.productos.get_by_id_for_update(
                        item.producto_id
                    )
                )

                if producto is None or not producto.activo:
                    raise ProductoNoEncontrado(
                        f"Producto {item.producto_id} no encontrado"
                    )

                if not producto.disponible:
                    raise ProductoNoDisponible(
                        f"El producto {producto.nombre} "
                        "no está disponible"
                    )

                if producto.stock < item.cantidad:
                    raise StockInsuficiente(
                        f"Stock insuficiente para {producto.nombre}"
                    )

                # Descontar el stock.
                producto.stock -= item.cantidad

                # Guardar valores históricos.
                precio_unitario = producto.precio_base
                subtotal = precio_unitario * item.cantidad

                detalle = DetallePedido(
                    pedido_id=pedido.id,
                    producto_id=producto.id,
                    cantidad=item.cantidad,
                    nombre_producto=producto.nombre,
                    precio_unitario=precio_unitario,
                    subtotal=subtotal
                )

                uow.pedidos.agregar_detalle(detalle)

                total += subtotal

            pedido.total = total

            # Al salir del with, UnitOfWork
            # confirma o revierte toda la transacción.
            return self.convertir_pedido(uow, pedido)

    # ----------------------------------------------
    # RN-04: LISTAR PEDIDOS SEGÚN EL ROL
    # ----------------------------------------------

    def listar(
        self,
        usuario: Usuario,
        skip: int = 0,
        limit: int = 20,
        estado: EstadoPedido | None = None
    ) -> PedidosPaginados:

        with self.uow_factory() as uow:

            usuario_id = (
                None
                if usuario.role == "admin"
                else usuario.id
            )

            total, pedidos = uow.pedidos.listar(
                skip=skip,
                limit=limit,
                usuario_id=usuario_id,
                estado=estado
            )

            items = [
                PedidoRead.model_validate(pedido)
                for pedido in pedidos
            ]

            return PedidosPaginados(
                total=total,
                items=items
            )

    # ----------------------------------------------
    # RN-04: CONSULTAR UN PEDIDO
    # ----------------------------------------------

    def obtener(
        self,
        pedido_id: int,
        usuario: Usuario
    ) -> PedidoRead:

        with self.uow_factory() as uow:

            pedido = uow.pedidos.get_by_id(
                pedido_id
            )

            if pedido is None:
                raise PedidoNoEncontrado(
                    "Pedido no encontrado"
                )

            if (
                usuario.role != "admin"
                and pedido.usuario_id != usuario.id
            ):
                raise PedidoAjeno(
                    "No tenés permisos para consultar este pedido"
                )

            return PedidoRead.model_validate(pedido)

    # ----------------------------------------------
    # RN-02: VALIDAR TRANSICIÓN DE ESTADO
    # ----------------------------------------------

    @staticmethod
    def validar_transicion(
        estado_actual: str,
        estado_nuevo: str
    ) -> None:

        estados_permitidos = TRANSICIONES_VALIDAS.get(
            estado_actual,
            set()
        )

        if estado_nuevo not in estados_permitidos:
            raise TransicionInvalida(
                f"No se permite cambiar de "
                f"{estado_actual} a {estado_nuevo}"
            )

    # ----------------------------------------------
    # RN-03: RESTITUIR STOCK
    # ----------------------------------------------

    @staticmethod
    def restituir_stock(
        uow,
        pedido: Pedido
    ) -> None:

        uow.session.refresh(
            pedido,
            attribute_names=["items"]
        )

        detalles_ordenados = sorted(
            pedido.items,
            key=lambda detalle: detalle.producto_id
        )

        for detalle in detalles_ordenados:

            producto = (
                uow.productos.get_by_id_for_update(
                    detalle.producto_id
                )
            )

            if producto is None:
                raise ProductoNoEncontrado(
                    "No se encontró un producto del pedido"
                )

            producto.stock += detalle.cantidad

        uow.session.flush()

    # ----------------------------------------------
    # RN-02 Y RN-03: CAMBIAR ESTADO COMO ADMIN
    # ----------------------------------------------

    def cambiar_estado(
        self,
        pedido_id: int,
        nuevo_estado: EstadoPedido
    ) -> PedidoRead:

        with self.uow_factory() as uow:

            pedido = uow.pedidos.get_by_id_for_update(
                pedido_id
            )

            if pedido is None:
                raise PedidoNoEncontrado(
                    "Pedido no encontrado"
                )

            self.validar_transicion(
                pedido.estado,
                nuevo_estado
            )

            if nuevo_estado == "CANCELADO":
                self.restituir_stock(
                    uow,
                    pedido
                )

            pedido.estado = nuevo_estado

            pedido.updated_at = datetime.now(
                timezone.utc
            )

            return self.convertir_pedido(
                uow,
                pedido
            )

    # ----------------------------------------------
    # RN-04: CANCELAR PEDIDO COMO CLIENTE
    # ----------------------------------------------

    def cancelar(
        self,
        pedido_id: int,
        usuario: Usuario
    ) -> PedidoRead:

        with self.uow_factory() as uow:

            pedido = uow.pedidos.get_by_id_for_update(
                pedido_id
            )

            if pedido is None:
                raise PedidoNoEncontrado(
                    "Pedido no encontrado"
                )

            if pedido.usuario_id != usuario.id:
                raise PedidoAjeno(
                    "No podés cancelar un pedido de otro usuario"
                )

            if pedido.estado != "PENDIENTE":
                raise TransicionInvalida(
                    "Solo se pueden cancelar pedidos pendientes"
                )

            self.restituir_stock(
                uow,
                pedido
            )

            pedido.estado = "CANCELADO"

            pedido.updated_at = datetime.now(
                timezone.utc
            )

            return self.convertir_pedido(
                uow,
                pedido
            )

    # ----------------------------------------------
    # RESUMEN PARA ADMINISTRACIÓN
    # ----------------------------------------------

    def resumen(self) -> ResumenPedidos:

        with self.uow_factory() as uow:

            pendientes = uow.pedidos.count_by_estado(
                "PENDIENTE"
            )

            en_preparacion = uow.pedidos.count_by_estado(
                "EN_PREPARACION"
            )

            entregados = uow.pedidos.count_by_estado(
                "ENTREGADO"
            )

            cancelados = uow.pedidos.count_by_estado(
                "CANCELADO"
            )

            pedidos_hoy, ingresos = (
                uow.pedidos.obtener_resumen_montos()
            )

            return ResumenPedidos(
                pendientes=pendientes,
                en_preparacion=en_preparacion,
                entregados=entregados,
                cancelados=cancelados,
                pedidos_hoy=pedidos_hoy,
                ingresos_entregados=ingresos
            )