from typing import Self

from app.core.unit_of_work import UnitOfWork
from app.modules.productos.repository import ProductoRepository
from app.modules.categorias.repository import CategoriaRepository


class ProductoUnitOfWork(UnitOfWork):

    def __enter__(self) -> Self:
        super().__enter__()

        if self.session is None:
            raise RuntimeError(
                "No se pudo crear la sesión de productos"
            )

        self.productos = ProductoRepository(self.session)

        self.categorias = CategoriaRepository(self.session)

        return self