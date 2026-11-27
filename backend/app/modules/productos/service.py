from app.modules.productos.models import Producto

from app.modules.productos.schemas import (
    ProductoCreate,
    ProductoUpdate,
    ProductoStockUpdate,
    ProductoRead,
    ProductosPaginados
)

from app.modules.productos.unit_of_work import ProductoUnitOfWork


class ProductoNoEncontrado(Exception):
    pass


class CategoriaNoEncontrada(Exception):
    pass


class DatosProductoInvalidos(Exception):
    pass


class ProductoService:

    def __init__(
        self,
        uow_factory: type[ProductoUnitOfWork] = ProductoUnitOfWork
    ):
        self.uow_factory = uow_factory

    # ---------------------------------------------
    # VALIDAR CATEGORÍA
    # ---------------------------------------------

    @staticmethod
    def validar_categoria(uow, categoria_id: int) -> None:
        categoria = uow.categorias.get_by_id(categoria_id)

        if categoria is None or not categoria.activo:
            raise CategoriaNoEncontrada(
                "La categoría no existe o está desactivada"
            )

    # ---------------------------------------------
    # LISTAR PRODUCTOS
    # ---------------------------------------------

    def listar(
        self,
        skip: int = 0,
        limit: int = 20,
        search: str | None = None,
        categoria_id: int | None = None,
        disponible: bool | None = None
    ) -> ProductosPaginados:

        with self.uow_factory() as uow:
            total, productos = uow.productos.buscar(
                skip=skip,
                limit=limit,
                search=search,
                categoria_id=categoria_id,
                disponible=disponible
            )

            items = [
                ProductoRead.model_validate(producto)
                for producto in productos
            ]

            return ProductosPaginados(
                total=total,
                items=items
            )

    # ---------------------------------------------
    # OBTENER PRODUCTO POR ID
    # ---------------------------------------------

    def obtener(self, producto_id: int) -> ProductoRead:

        with self.uow_factory() as uow:
            producto = uow.productos.get_by_id(producto_id)

            if producto is None or not producto.activo:
                raise ProductoNoEncontrado(
                    "Producto no encontrado"
                )

            return ProductoRead.model_validate(producto)

    # ---------------------------------------------
    # CREAR PRODUCTO
    # ---------------------------------------------

    def crear(self, data: ProductoCreate) -> ProductoRead:

        with self.uow_factory() as uow:
            self.validar_categoria(
                uow,
                data.categoria_id
            )

            nuevo_producto = Producto(
                **data.model_dump(),
                activo=True
            )

            uow.productos.add(nuevo_producto)

            producto = uow.productos.get_by_id(
                nuevo_producto.id
            )

            if producto is None:
                raise RuntimeError(
                    "No se pudo recuperar el producto creado"
                )

            return ProductoRead.model_validate(producto)

    # ---------------------------------------------
    # ACTUALIZAR PRODUCTO
    # ---------------------------------------------

    def actualizar(
        self,
        producto_id: int,
        data: ProductoUpdate
    ) -> ProductoRead:

        with self.uow_factory() as uow:
            producto = uow.productos.get_by_id(producto_id)

            if producto is None or not producto.activo:
                raise ProductoNoEncontrado(
                    "Producto no encontrado"
                )

            cambios = data.model_dump(exclude_unset=True)

            campos_obligatorios = {
                "nombre",
                "precio_base",
                "stock",
                "categoria_id",
                "disponible"
            }

            for campo in campos_obligatorios:
                if campo in cambios and cambios[campo] is None:
                    raise DatosProductoInvalidos(
                        f"El campo {campo} no puede ser nulo"
                    )

            if "categoria_id" in cambios:
                self.validar_categoria(
                    uow,
                    cambios["categoria_id"]
                )

            for campo, valor in cambios.items():
                setattr(producto, campo, valor)

            uow.session.flush()
            uow.session.refresh(producto)

            return ProductoRead.model_validate(producto)

    # ---------------------------------------------
    # CAMBIAR STOCK Y DISPONIBILIDAD
    # ---------------------------------------------

    def actualizar_stock(
        self,
        producto_id: int,
        data: ProductoStockUpdate
    ) -> ProductoRead:

        with self.uow_factory() as uow:
            producto = uow.productos.get_by_id(producto_id)

            if producto is None or not producto.activo:
                raise ProductoNoEncontrado(
                    "Producto no encontrado"
                )

            producto.stock = data.stock
            producto.disponible = data.disponible

            uow.session.flush()

            return ProductoRead.model_validate(producto)

    # ---------------------------------------------
    # BAJA LÓGICA
    # ---------------------------------------------

    def desactivar(self, producto_id: int) -> None:

        with self.uow_factory() as uow:
            producto = uow.productos.get_by_id(producto_id)

            if producto is None or not producto.activo:
                raise ProductoNoEncontrado(
                    "Producto no encontrado"
                )

            producto.activo = False

            uow.session.flush()