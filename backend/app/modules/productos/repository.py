from sqlalchemy import func
from sqlalchemy.orm import selectinload
from sqlmodel import Session, select

from app.core.base_repository import BaseRepository
from app.modules.productos.models import Producto


class ProductoRepository(BaseRepository[Producto]):

    def __init__(self, session: Session):
        super().__init__(session, Producto)

    # ---------------------------------------------
    # BUSCAR PRODUCTO POR ID
    # ---------------------------------------------

    def get_by_id(self, id: int) -> Producto | None:
        statement = (
            select(Producto)
            .options(selectinload(Producto.categoria))
            .where(Producto.id == id)
        )

        return self.session.exec(statement).first()

    # ---------------------------------------------
    # BLOQUEAR PRODUCTO PARA ACTUALIZAR STOCK
    # ---------------------------------------------

    def get_by_id_for_update(
        self,
        id: int
    ) -> Producto | None:

        statement = (
            select(Producto)
            .where(Producto.id == id)
            .with_for_update()
        )

        return self.session.exec(statement).first()

    # ---------------------------------------------
    # BUSCAR PRODUCTOS CON FILTROS Y PAGINACIÓN
    # ---------------------------------------------

    def buscar(
        self,
        skip: int = 0,
        limit: int = 20,
        search: str | None = None,
        categoria_id: int | None = None,
        disponible: bool | None = None
    ) -> tuple[int, list[Producto]]:

        filtros = [
            Producto.activo.is_(True)
        ]

        if search:
            filtros.append(
                Producto.nombre.ilike(
                    f"%{search.strip()}%"
                )
            )

        if categoria_id is not None:
            filtros.append(
                Producto.categoria_id == categoria_id
            )

        if disponible is not None:
            filtros.append(
                Producto.disponible == disponible
            )

        # Contar todos los productos que cumplen
        # los filtros, sin aplicar paginación.
        consulta_total = (
            select(func.count())
            .select_from(Producto)
            .where(*filtros)
        )

        total = self.session.exec(
            consulta_total
        ).one()

        # Obtener únicamente la página solicitada.
        consulta_productos = (
            select(Producto)
            .options(selectinload(Producto.categoria))
            .where(*filtros)
            .order_by(Producto.id)
            .offset(skip)
            .limit(limit)
        )

        productos = list(
            self.session.exec(consulta_productos).all()
        )

        return int(total), productos