import os

from sqlalchemy import func
from sqlmodel import select

from app.core.database import create_all_tables
from app.core.security import hash_password
from app.core.unit_of_work import UnitOfWork

from app.modules.usuarios.models import Usuario
from app.modules.categorias.models import Categoria
from app.modules.productos.models import Producto
from app.modules.pedidos.models import Pedido, DetallePedido


# --------------------------------------------------
# CATEGORÍAS INICIALES
# --------------------------------------------------

CATEGORIAS = [
    {
        "nombre": "Hamburguesas",
        "descripcion": "Hamburguesas clásicas y especiales"
    },
    {
        "nombre": "Pizzas",
        "descripcion": "Pizzas artesanales"
    },
    {
        "nombre": "Bebidas",
        "descripcion": "Bebidas para acompañar las comidas"
    }
]


# --------------------------------------------------
# PRODUCTOS INICIALES
# --------------------------------------------------

PRODUCTOS = [
    {
        "categoria": "Hamburguesas",
        "nombre": "Hamburguesa Clásica",
        "descripcion": "Hamburguesa con queso, lechuga y tomate",
        "precio_base": 8500.0,
        "imagen_url": None,
        "stock": 30,
        "disponible": True
    },
    {
        "categoria": "Hamburguesas",
        "nombre": "Hamburguesa Doble",
        "descripcion": "Hamburguesa con doble carne y queso",
        "precio_base": 11500.0,
        "imagen_url": None,
        "stock": 25,
        "disponible": True
    },
    {
        "categoria": "Hamburguesas",
        "nombre": "Hamburguesa Completa",
        "descripcion": "Hamburguesa con queso, huevo, lechuga y tomate",
        "precio_base": 10500.0,
        "imagen_url": None,
        "stock": 20,
        "disponible": True
    },
    {
        "categoria": "Pizzas",
        "nombre": "Pizza Muzzarella",
        "descripcion": "Pizza con salsa de tomate y muzzarella",
        "precio_base": 12000.0,
        "imagen_url": None,
        "stock": 20,
        "disponible": True
    },
    {
        "categoria": "Pizzas",
        "nombre": "Pizza Especial",
        "descripcion": "Pizza con muzzarella, jamón y morrones",
        "precio_base": 15000.0,
        "imagen_url": None,
        "stock": 15,
        "disponible": True
    },
    {
        "categoria": "Pizzas",
        "nombre": "Pizza Napolitana",
        "descripcion": "Pizza con muzzarella, tomate y ajo",
        "precio_base": 14000.0,
        "imagen_url": None,
        "stock": 18,
        "disponible": True
    },
    {
        "categoria": "Bebidas",
        "nombre": "Agua Mineral",
        "descripcion": "Agua mineral de 500 ml",
        "precio_base": 2500.0,
        "imagen_url": None,
        "stock": 50,
        "disponible": True
    },
    {
        "categoria": "Bebidas",
        "nombre": "Gaseosa Cola",
        "descripcion": "Gaseosa sabor cola de 500 ml",
        "precio_base": 3500.0,
        "imagen_url": None,
        "stock": 40,
        "disponible": True
    }
]


# --------------------------------------------------
# CARGA INICIAL
# --------------------------------------------------

def ejecutar_seed() -> None:

    create_all_tables()

    admin_username = os.getenv("SEED_ADMIN_USERNAME", "admin")
    admin_password = os.getenv(
        "SEED_ADMIN_PASSWORD",
        "Admin1234!"
    )

    if len(admin_password) < 8:
        raise ValueError(
            "La contraseña del administrador debe tener "
            "al menos 8 caracteres"
        )

    if not admin_username.strip():
        raise ValueError(
            "El nombre del administrador no puede estar vacío"
        )

    usuarios_creados = 0
    categorias_creadas = 0
    productos_creados = 0

    with UnitOfWork() as uow:

        session = uow.session

        if session is None:
            raise RuntimeError(
                "No se pudo iniciar la sesión de base de datos"
            )

        # ------------------------------------------
        # 1. CREAR ADMINISTRADOR
        # ------------------------------------------

        admin = session.exec(
            select(Usuario).where(
                func.lower(Usuario.username)
                == admin_username.strip().lower()
            )
        ).first()

        if admin is None:

            email_admin = "admin@foodstore.example.com"

            email_existente = session.exec(
                select(Usuario).where(
                    func.lower(Usuario.email)
                    == email_admin.lower()
                )
            ).first()

            if email_existente is not None:
                raise ValueError(
                    "El correo del administrador ya está registrado "
                    "por otro usuario"
                )

            admin = Usuario(
                username=admin_username.strip(),
                full_name="Administrador Food Store",
                email=email_admin,
                hashed_password=hash_password(admin_password),
                role="admin",
                disabled=False
            )

            session.add(admin)
            session.flush()
            usuarios_creados += 1

        elif admin.role != "admin":
            raise ValueError(
                "Ya existe un usuario con ese nombre "
                "que no tiene rol administrador"
            )

        # ------------------------------------------
        # 2. CREAR CATEGORÍAS
        # ------------------------------------------

        categorias_por_nombre = {}

        for datos in CATEGORIAS:

            categoria = session.exec(
                select(Categoria).where(
                    func.lower(Categoria.nombre)
                    == datos["nombre"].lower()
                )
            ).first()

            if categoria is None:
                categoria = Categoria(
                    nombre=datos["nombre"],
                    descripcion=datos["descripcion"],
                    activo=True
                )

                session.add(categoria)
                session.flush()
                categorias_creadas += 1

            categorias_por_nombre[datos["nombre"]] = categoria

        # ------------------------------------------
        # 3. CREAR PRODUCTOS
        # ------------------------------------------

        for datos in PRODUCTOS:

            producto_existente = session.exec(
                select(Producto).where(
                    func.lower(Producto.nombre)
                    == datos["nombre"].lower()
                )
            ).first()

            if producto_existente is not None:
                continue

            categoria = categorias_por_nombre[
                datos["categoria"]
            ]

            nuevo_producto = Producto(
                categoria_id=categoria.id,
                nombre=datos["nombre"],
                descripcion=datos["descripcion"],
                precio_base=datos["precio_base"],
                imagen_url=datos["imagen_url"],
                stock=datos["stock"],
                disponible=datos["disponible"],
                activo=True
            )

            session.add(nuevo_producto)
            session.flush()
            productos_creados += 1

        # El commit lo realiza UnitOfWork.__exit__
        # si no ocurrió ninguna excepción.

    print("Seed ejecutado correctamente")
    print(f"Usuarios creados: {usuarios_creados}")
    print(f"Categorías creadas: {categorias_creadas}")
    print(f"Productos creados: {productos_creados}")


if __name__ == "__main__":
    ejecutar_seed()