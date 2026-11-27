from fastapi import HTTPException, status
from sqlmodel import Session, select

from app.modules.usuarios.models import Usuario
from app.modules.usuarios.repository import UsuarioRepository
from app.modules.usuarios.schemas import UserPublic


class UsuarioService:

    def __init__(self, session: Session):
        self.session = session
        self.repository = UsuarioRepository(session)

    # ---------------------------------------------
    # LISTAR USUARIOS
    # ---------------------------------------------

    def listar_usuarios(self) -> list[UserPublic]:
        statement = select(Usuario).order_by(Usuario.id)

        usuarios = self.session.exec(statement).all()

        return [
            UserPublic.model_validate(usuario)
            for usuario in usuarios
        ]

    # ---------------------------------------------
    # ACTIVAR USUARIO
    # ---------------------------------------------

    def activar_usuario(self, usuario_id: int) -> UserPublic:
        usuario = self.repository.get_by_id(usuario_id)

        if usuario is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Usuario no encontrado"
            )

        # Operación idempotente: activar un usuario
        # activo también devuelve 200.
        usuario.disabled = False

        try:
            self.session.add(usuario)
            self.session.commit()
            self.session.refresh(usuario)
        except Exception:
            self.session.rollback()
            raise

        return UserPublic.model_validate(usuario)

    # ---------------------------------------------
    # DESACTIVAR USUARIO
    # ---------------------------------------------

    def desactivar_usuario(
        self,
        usuario_id: int,
        admin_actual: Usuario
    ) -> UserPublic:

        usuario = self.repository.get_by_id(usuario_id)

        if usuario is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Usuario no encontrado"
            )

        if usuario.id == admin_actual.id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=(
                    "Un administrador no puede "
                    "desactivarse a sí mismo"
                )
            )

        # Operación idempotente.
        usuario.disabled = True

        try:
            self.session.add(usuario)
            self.session.commit()
            self.session.refresh(usuario)
        except Exception:
            self.session.rollback()
            raise

        return UserPublic.model_validate(usuario)