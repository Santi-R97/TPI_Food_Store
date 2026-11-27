from datetime import datetime, timedelta, timezone

from jose import JWTError, jwt
from passlib.context import CryptContext

from app.core.config import get_settings


# Configuración para proteger las contraseñas.
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto"
)


# --------------------------------------------------
# GENERAR HASH DE CONTRASEÑA
# --------------------------------------------------

def hash_password(password: str) -> str:
    return pwd_context.hash(password)


# --------------------------------------------------
# VERIFICAR CONTRASEÑA
# --------------------------------------------------

def verify_password(
    plain_password: str,
    hashed_password: str
) -> bool:
    return pwd_context.verify(
        plain_password,
        hashed_password
    )


# --------------------------------------------------
# CREAR TOKEN JWT
# --------------------------------------------------

def create_access_token(
    subject: str,
    expires_delta: timedelta | None = None
) -> str:
    settings = get_settings()

    if expires_delta is None:
        expires_delta = timedelta(
            minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES
        )

    expiration = datetime.now(timezone.utc) + expires_delta

    payload = {
        "sub": subject,
        "exp": expiration
    }

    encoded_jwt = jwt.encode(
        payload,
        settings.SECRET_KEY,
        algorithm=settings.ALGORITHM
    )

    return encoded_jwt


# --------------------------------------------------
# DECODIFICAR TOKEN JWT
# --------------------------------------------------

def decode_access_token(token: str) -> str | None:
    settings = get_settings()

    try:
        payload = jwt.decode(
            token,
            settings.SECRET_KEY,
            algorithms=[settings.ALGORITHM]
        )

        subject = payload.get("sub")

        if not isinstance(subject, str) or not subject:
            return None

        return subject

    except JWTError:
        return None