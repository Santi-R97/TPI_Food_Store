# Food Store — Trabajo Práctico Integrador

## Programación IV

Proyecto integrador de la Tecnicatura Universitaria en Programación.

**Food Store** es una aplicación web para gestionar un negocio de comidas, desarrollada con FastAPI, PostgreSQL, React y TypeScript.

El sistema permite registrar usuarios, consultar un catálogo de productos, administrar un carrito de compras, confirmar pedidos y gestionar el negocio desde un panel administrativo.

---

## 1. Tecnologías utilizadas

### Backend

- Python 3.13
- FastAPI
- SQLModel
- PostgreSQL
- Pydantic
- JWT en cookies HttpOnly
- Passlib y bcrypt
- Arquitectura Repository y Unit of Work

### Frontend

- React
- TypeScript
- Vite
- Tailwind CSS 4
- React Router
- Axios
- TanStack Query
- TanStack Form
- TanStack Table
- Zustand

### Herramientas

- Visual Studio Code
- pgAdmin 4
- Git y GitHub
- pnpm

---

## 2. Funcionalidades

### Cliente

- Registro de usuarios.
- Inicio y cierre de sesión.
- Consulta del catálogo de productos.
- Búsqueda y filtrado por categoría.
- Paginación de productos.
- Carrito de compras persistente.
- Modificación de cantidades.
- Checkout con dirección y forma de pago.
- Historial y detalle de pedidos.
- Cancelación de pedidos pendientes.

### Administrador

- Resumen de pedidos e ingresos.
- Creación, edición y desactivación de categorías.
- Creación, edición y desactivación de productos.
- Administración de stock y disponibilidad.
- Consulta y cambio de estado de pedidos.
- Activación y desactivación de usuarios.
- Acceso protegido por roles.

---

## 3. Estructura del proyecto

```text
TPI_Food_Store/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   ├── db/
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── usuarios/
│   │   │   ├── categorias/
│   │   │   ├── productos/
│   │   │   └── pedidos/
│   │   └── main.py
│   ├── .env.example
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   │   └── images/
│   ├── src/
│   │   ├── features/
│   │   ├── shared/
│   │   ├── routes/
│   │   ├── store/
│   │   └── App.tsx
│   ├── .env.example
│   ├── package.json
│   └── pnpm-lock.yaml
│
└── README.md
```

---

## 4. Requisitos previos

Para ejecutar el proyecto se necesita:

- Python 3.11 a 3.13.
- Node.js 20.19 o superior.
- pnpm 9 o superior.
- PostgreSQL 15 o superior.
- Git, para clonar el repositorio.

El proyecto fue desarrollado utilizando Windows y Visual Studio Code.

---

## 5. Configuración de PostgreSQL

Iniciar PostgreSQL y abrir pgAdmin 4.

Crear una base de datos con el nombre:

`foodstore_tpi_final_db`

No es necesario crear manualmente las tablas. FastAPI utiliza SQLModel para crearlas al iniciar la aplicación.

La configuración de conexión se establece mediante la variable `DATABASE_URL`.

---

## 6. Instalación del backend

Abrir una terminal CMD en la carpeta raíz del proyecto y ejecutar:

```cmd
cd backend
```

Crear un entorno virtual:

```cmd
python -m venv .venv
```

Activarlo en Windows:

```cmd
.venv\Scripts\activate.bat
```

Instalar las dependencias:

```cmd
pip install -r requirements.txt
```

### Variables de entorno

Copiar el archivo de ejemplo:

```cmd
copy .env.example .env
```

Editar `backend/.env` y configurar los valores correspondientes a la instalación.

Ejemplo:

```dotenv
DATABASE_URL=postgresql+psycopg2://postgres:TU_CONTRASENA@localhost:5432/foodstore_tpi_final_db
SECRET_KEY=REEMPLAZAR_POR_UNA_CLAVE_SECRETA_SEGURA_DE_32_CARACTERES
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
FRONTEND_ORIGIN=http://localhost:5173
```

Reemplazar `TU_CONTRASENA` por la contraseña local de PostgreSQL.

Generar una clave secreta segura con al menos 32 caracteres y colocarla en `SECRET_KEY`.

Si la contraseña de PostgreSQL contiene caracteres especiales, deben codificarse correctamente en la URL de conexión.

---

## 7. Carga inicial de datos

Con el entorno virtual del backend activado, ejecutar:

```cmd
python -m app.db.seed
```

El seed es idempotente y permite cargar:

- Una cuenta de administrador.
- Tres categorías iniciales.
- Ocho productos con stock.

### Administrador de prueba

**Usuario:** `admin`

**Contraseña:** `Admin1234!`

Estas credenciales son exclusivamente para la demostración académica.

---

## 8. Ejecutar el backend

Desde la carpeta `backend`, con el entorno virtual activado:

```cmd
uvicorn app.main:app --reload
```

La API estará disponible en:

http://localhost:8000

Documentación Swagger:

http://localhost:8000/docs

Documentación ReDoc:

http://localhost:8000/redoc

Los endpoints de la API utilizan el prefijo `/api/v1`.

---

## 9. Instalación del frontend

Abrir una segunda terminal CMD desde la raíz del proyecto.

Ejecutar:

```cmd
cd frontend
```

Instalar dependencias:

```cmd
pnpm install
```

Crear el archivo de configuración local:

```cmd
copy .env.example .env
```

El archivo `frontend/.env` debe contener:

```dotenv
VITE_API_URL=http://localhost:8000/api/v1
```

Comprobar la compilación:

```cmd
pnpm build
```

Iniciar el frontend:

```cmd
pnpm dev
```

Abrir:

http://localhost:5173

Para utilizar todas las funcionalidades, el backend y el frontend deben estar ejecutándose al mismo tiempo.

---

## 10. Imágenes de productos

Las imágenes locales se encuentran en:

`frontend/public/images/`

El catálogo utiliza fotografías locales para las categorías de hamburguesas y pizzas cuando los productos no tienen una imagen personalizada.

Las bebidas sin imagen utilizan un ícono predeterminado.

Las imágenes incluidas en `public/images` forman parte del proyecto y no requieren descargas externas durante la ejecución.

---

## 11. Autenticación y seguridad

El sistema utiliza JWT almacenado en una cookie HttpOnly.

Las credenciales se validan en el backend. React utiliza Axios con `withCredentials: true` para enviar las cookies correspondientes.

Los permisos se controlan mediante dos roles:

- `user`: acceso al catálogo, carrito, checkout y pedidos propios.
- `admin`: acceso a las funciones administrativas.

Las contraseñas se almacenan mediante hash bcrypt.

El token no se guarda en localStorage.

---

## 12. Gestión de pedidos

Los pedidos utilizan cuatro estados:

1. `PENDIENTE`
2. `EN_PREPARACION`
3. `ENTREGADO`
4. `CANCELADO`

Las transiciones se validan en el backend.

Al crear un pedido, el sistema comprueba el stock y descuenta las unidades dentro de una transacción.

Cuando corresponde cancelar un pedido, el stock se restituye dentro de la misma transacción.

Los pedidos entregados y cancelados son estados finales.

---

## 13. Pruebas manuales

Se pueden realizar las siguientes pruebas:

- Registrar un cliente nuevo.
- Iniciar sesión como cliente.
- Buscar y filtrar productos.
- Agregar productos al carrito.
- Confirmar una compra.
- Consultar y cancelar un pedido pendiente.
- Iniciar sesión como administrador.
- Crear y editar categorías y productos.
- Modificar stock.
- Cambiar estados de pedidos.
- Activar y desactivar cuentas.
- Verificar las operaciones desde PostgreSQL.

---

## 14. Repositorio de GitHub

**URL del repositorio público:**

PENDIENTE_DE_AGREGAR_URL_DE_GITHUB

---

## 15. Link al Video 

https://www.youtube.com/watch?v=vVh2BePA2N4

---

## 16. Observaciones

- El proyecto tiene un backend y un frontend independientes.
- PostgreSQL almacena la información persistente.
- TanStack Query administra los datos del servidor.
- Zustand administra el estado del cliente.
- Los formularios utilizan TanStack Form.
- Las operaciones administrativas están protegidas por rol.
- Los directorios `.venv`, `node_modules` y `dist` se generan localmente y no se incluyen en la entrega.

---

## 17. Entrega

El trabajo se entrega mediante un archivo ZIP del proyecto y un repositorio público de GitHub.

El ZIP debe conservar las carpetas `backend` y `frontend`, el archivo `README.md` principal, los ejemplos de variables de entorno, el código fuente y las imágenes locales necesarias.

No se incluyen dependencias instaladas, entornos virtuales ni credenciales privadas.
```