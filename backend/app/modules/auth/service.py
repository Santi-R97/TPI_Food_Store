from fastapi import HTTPException, status
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session

from app.core.security import (
    hash_password,
    verify_password
)
from app.modules.usuarios.models import Usuario
from app.modules.usuarios.repository import UsuarioRepository
from app.modules.usuarios.schemas import UserCreate, UserPublic


class AuthService:

    def __init__(self, session: Session):
        self.session = session
        self.repository = UsuarioRepository(session)

    # ---------------------------------------------
    # REGISTRO PÚBLICO
    # ---------------------------------------------

    def registrar(self, data: UserCreate) -> UserPublic:
        username = data.username.strip()
        email = str(data.email).strip().lower()

        if self.repository.get_by_username(username):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El nombre de usuario ya está registrado"
            )

        if self.repository.get_by_email(email):
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El correo electrónico ya está registrado"
            )

        usuario = Usuario(
            username=username,
            full_name=data.full_name.strip(),
            email=email,
            hashed_password=hash_password(data.password),
            role="user",
            disabled=False
        )

        try:
            self.session.add(usuario)
            self.session.commit()
            self.session.refresh(usuario)

        except IntegrityError as error:
            self.session.rollback()

            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="El usuario o correo electrónico ya existe"
            ) from error

        except Exception:
            self.session.rollback()
            raise

        return UserPublic.model_validate(usuario)

    # ---------------------------------------------
    # INICIO DE SESIÓN
    # ---------------------------------------------

    def autenticar(
        self,
        username: str,
        password: str
    ) -> Usuario:

        usuario = self.repository.get_by_username(username)

        if usuario is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Credenciales incorrectas"
            )

        if not verify_password(
            password,
            usuario.hashed_password
        ):
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Credenciales incorrectas"
            )

        if usuario.disabled:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cuenta de usuario desactivada"
            )

        return usuario