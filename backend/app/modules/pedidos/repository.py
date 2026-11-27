from datetime import datetime, timezone

from sqlalchemy import func
from sqlalchemy.orm import selectinload
from sqlmodel import Session, select

from app.core.base_repository import BaseRepository

from app.modules.pedidos.models import (
    Pedido,
    DetallePedido
)


class PedidoRepository(BaseRepository[Pedido]):

    def __init__(self, session: Session):
        super().__init__(session, Pedido)

    # ---------------------------------------------
    # BUSCAR PEDIDO POR ID
    # ---------------------------------------------

    def get_by_id(self, id: int) -> Pedido | None:

        statement = (
            select(Pedido)
            .options(selectinload(Pedido.items))
            .where(Pedido.id == id)
        )

        return self.session.exec(statement).first()

    # ---------------------------------------------
    # BLOQUEAR PEDIDO PARA CAMBIAR SU ESTADO
    # ---------------------------------------------

    def get_by_id_for_update(
        self,
        id: int
    ) -> Pedido | None:

        statement = (
            select(Pedido)
            .where(Pedido.id == id)
            .with_for_update()
        )

        return self.session.exec(statement).first()

    # ---------------------------------------------
    # LISTAR PEDIDOS CON FILTROS Y PAGINACIÓN
    # ---------------------------------------------

    def listar(
        self,
        skip: int = 0,
        limit: int = 20,
        usuario_id: int | None = None,
        estado: str | None = None
    ) -> tuple[int, list[Pedido]]:

        filtros = []

        if usuario_id is not None:
            filtros.append(
                Pedido.usuario_id == usuario_id
            )

        if estado is not None:
            filtros.append(
                Pedido.estado == estado
            )

        consulta_total = (
            select(func.count())
            .select_from(Pedido)
            .where(*filtros)
        )

        total = self.session.exec(
            consulta_total
        ).one()

        consulta_pedidos = (
            select(Pedido)
            .options(selectinload(Pedido.items))
            .where(*filtros)
            .order_by(Pedido.id.desc())
            .offset(skip)
            .limit(limit)
        )

        pedidos = list(
            self.session.exec(consulta_pedidos).all()
        )

        return int(total), pedidos

    # ---------------------------------------------
    # LISTAR PEDIDOS DE UN USUARIO
    # ---------------------------------------------

    def list_by_usuario(
        self,
        usuario_id: int
    ) -> list[Pedido]:

        statement = (
            select(Pedido)
            .options(selectinload(Pedido.items))
            .where(
                Pedido.usuario_id == usuario_id
            )
            .order_by(Pedido.id.desc())
        )

        return list(
            self.session.exec(statement).all()
        )

    # ---------------------------------------------
    # AGREGAR DETALLE A UN PEDIDO
    # ---------------------------------------------

    def agregar_detalle(
        self,
        detalle: DetallePedido
    ) -> None:

        self.session.add(detalle)
        self.session.flush()

    # ---------------------------------------------
    # CONTAR PEDIDOS POR ESTADO
    # ---------------------------------------------

    def count_by_estado(
        self,
        estado: str
    ) -> int:

        statement = (
            select(func.count())
            .select_from(Pedido)
            .where(Pedido.estado == estado)
        )

        return int(
            self.session.exec(statement).one()
        )

    # ---------------------------------------------
    # OBTENER RESUMEN ADMINISTRATIVO
    # ---------------------------------------------

    def obtener_resumen_montos(
        self
    ) -> tuple[int, float]:

        ahora = datetime.now(timezone.utc)

        inicio_hoy = ahora.replace(
            hour=0,
            minute=0,
            second=0,
            microsecond=0
        )

        pedidos_hoy = self.session.exec(
            select(func.count())
            .select_from(Pedido)
            .where(
                Pedido.created_at >= inicio_hoy
            )
        ).one()

        ingresos_entregados = self.session.exec(
            select(
                func.coalesce(
                    func.sum(Pedido.total),
                    0.0
                )
            )
            .where(
                Pedido.estado == "ENTREGADO"
            )
        ).one()

        return (
            int(pedidos_hoy),
            float(ingresos_entregados)
        )