from sqlalchemy.exc import IntegrityError

from app.modules.categorias.models import Categoria
from app.modules.categorias.schemas import (
    CategoriaCreate,
    CategoriaRead,
    CategoriaUpdate
)
from app.modules.categorias.unit_of_work import CategoriaUnitOfWork


class CategoriaNoEncontrada(Exception):
    pass


class NombreDuplicado(Exception):
    pass


class CategoriaService:

    def __init__(
        self,
        uow_factory: type[CategoriaUnitOfWork] = CategoriaUnitOfWork
    ):
        self.uow_factory = uow_factory

    def listar(self) -> list[CategoriaRead]:
        with self.uow_factory() as uow:
            categorias = uow.categorias.listar_activas()

            return [
                CategoriaRead.model_validate(categoria)
                for categoria in categorias
            ]

    def obtener(self, categoria_id: int) -> CategoriaRead:
        with self.uow_factory() as uow:
            categoria = uow.categorias.get_by_id(
                categoria_id
            )

            if categoria is None or not categoria.activo:
                raise CategoriaNoEncontrada(
                    "Categoría no encontrada"
                )

            return CategoriaRead.model_validate(categoria)

    def crear(
        self,
        data: CategoriaCreate
    ) -> CategoriaRead:
        try:
            with self.uow_factory() as uow:
                existente = uow.categorias.get_by_nombre(
                    data.nombre
                )

                if existente is not None:
                    raise NombreDuplicado(
                        "Ya existe una categoría con ese nombre"
                    )

                categoria = Categoria(
                    nombre=data.nombre.strip(),
                    descripcion=data.descripcion,
                    activo=True
                )

                uow.categorias.add(categoria)

                return CategoriaRead.model_validate(categoria)

        except IntegrityError as error:
            raise NombreDuplicado(
                "Ya existe una categoría con ese nombre"
            ) from error

    def actualizar(
        self,
        categoria_id: int,
        data: CategoriaUpdate
    ) -> CategoriaRead:
        try:
            with self.uow_factory() as uow:
                categoria = uow.categorias.get_by_id(
                    categoria_id
                )

                if categoria is None or not categoria.activo:
                    raise CategoriaNoEncontrada(
                        "Categoría no encontrada"
                    )

                cambios = data.model_dump(exclude_unset=True)

                if "nombre" in cambios:
                    nombre = cambios["nombre"]

                    if nombre is None:
                        raise ValueError(
                            "El nombre no puede ser nulo"
                        )

                    nombre = nombre.strip()

                    existente = uow.categorias.get_by_nombre(
                        nombre
                    )

                    if (
                        existente is not None
                        and existente.id != categoria_id
                    ):
                        raise NombreDuplicado(
                            "Ya existe una categoría con ese nombre"
                        )

                    cambios["nombre"] = nombre

                for campo, valor in cambios.items():
                    setattr(categoria, campo, valor)

                uow.session.flush()

                return CategoriaRead.model_validate(categoria)

        except IntegrityError as error:
            raise NombreDuplicado(
                "Ya existe una categoría con ese nombre"
            ) from error

    def desactivar(self, categoria_id: int) -> None:
        with self.uow_factory() as uow:
            categoria = uow.categorias.get_by_id(
                categoria_id
            )

            if categoria is None or not categoria.activo:
                raise CategoriaNoEncontrada(
                    "Categoría no encontrada"
                )

            categoria.activo = False
            uow.session.flush()