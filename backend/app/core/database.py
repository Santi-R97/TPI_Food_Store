from sqlalchemy.orm import sessionmaker
from sqlmodel import SQLModel, Session, create_engine

from app.core.config import get_settings


settings = get_settings()

engine = create_engine(
    settings.DATABASE_URL,
    echo=False,
    pool_pre_ping=True
)

session_factory = sessionmaker(
    bind=engine,
    class_=Session,
    expire_on_commit=False
)


def create_all_tables() -> None:
    # Importar los cinco modelos para registrarlos
    # en la metadata de SQLModel.
    from app.modules.usuarios.models import Usuario
    from app.modules.categorias.models import Categoria
    from app.modules.productos.models import Producto
    from app.modules.pedidos.models import Pedido, DetallePedido

    SQLModel.metadata.create_all(engine)