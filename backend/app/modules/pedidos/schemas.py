from datetime import datetime
from typing import Literal

from pydantic import ConfigDict, field_validator
from sqlmodel import Field, SQLModel


EstadoPedido = Literal[
    "PENDIENTE",
    "EN_PREPARACION",
    "ENTREGADO",
    "CANCELADO"
]

FormaPago = Literal[
    "EFECTIVO",
    "TRANSFERENCIA"
]


class ItemPedidoCreate(SQLModel):
    producto_id: int = Field(gt=0)
    cantidad: int = Field(ge=1)


class PedidoCreate(SQLModel):
    items: list[ItemPedidoCreate] = Field(min_length=1)

    forma_pago: FormaPago

    direccion_entrega: str = Field(
        min_length=5,
        max_length=200
    )

    notas: str | None = None

    @field_validator("direccion_entrega")
    @classmethod
    def validar_direccion(cls, valor: str) -> str:
        valor = valor.strip()

        if len(valor) < 5 or len(valor) > 200:
            raise ValueError(
                "La dirección debe tener entre 5 y 200 caracteres"
            )

        return valor


class DetallePedidoRead(SQLModel):
    model_config = ConfigDict(from_attributes=True)

    producto_id: int
    nombre_producto: str
    precio_unitario: float
    cantidad: int
    subtotal: float


class PedidoRead(SQLModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    usuario_id: int
    estado: EstadoPedido
    forma_pago: FormaPago
    direccion_entrega: str
    notas: str | None
    total: float
    created_at: datetime
    updated_at: datetime
    items: list[DetallePedidoRead]


class PedidosPaginados(SQLModel):
    total: int
    items: list[PedidoRead]


class CambioEstado(SQLModel):
    estado: EstadoPedido


class ResumenPedidos(SQLModel):
    pendientes: int
    en_preparacion: int
    entregados: int
    cancelados: int
    pedidos_hoy: int
    ingresos_entregados: float