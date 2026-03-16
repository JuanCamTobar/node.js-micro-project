# SplitPay API

API RESTful para la gestión de gastos compartidos en grupos. Permite registrar gastos, calcular balances optimizados y liquidar deudas entre miembros de un grupo.

---

## Instalación y Configuración

Sigue estos pasos para ejecutar **SplitPay** en tu máquina local.

## Despliegue en la nube

- https://node-workshop-personal.onrender.com

### 1. Prerrequisitos

Asegúrate de tener instalados los siguientes componentes:

* **Node.js** (v22)
* **Yarn** (Instalado globalmente con `npm install --global yarn`)
* **MongoDB** (Local o un cluster en MongoDB Atlas)

### 2. Clonar e Instalar

```bash
# Clonar el repositorio
git clone https://github.com/ICESI-CI3/taller-nodejs-armasrinconzambranotobar.git

cd taller-nodejs-armasrinconzambranotobar

# Instalar dependencias con Yarn
yarn install
```

### 3. Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto para configurar las llaves de seguridad y la conexión a la base de datos:

```env
PORT=3000
MONGO_URL=mongodb://localhost:27017/splitpay
JWT_SECRET=una_clave_secreta_muy_larga_y_segura 
```

### 4. Scripts Disponibles

| Comando | Descripción |
| --- | --- |
| `yarn dev` | Ejecuta el servidor en modo desarrollo con recarga automática. |
| `yarn build` | Compila el código TypeScript a JavaScript en la carpeta `/dist`. |
| `yarn start` | Ejecuta el código ya compilado para producción. |
| `yarn lint` | Revisa el estilo y posibles errores en el código con ESLint. |
| `yarn test` | Corre las pruebas unitarias con Jest y genera reporte de cobertura. |

---

## Estructura del Proyecto

```
taller-nodejs-armasrinconzambranotobar/
├── src/
│   ├── auth/              # Login, register y middlewares de autenticación (JWT)
│   ├── users/             # CRUD de usuarios
│   ├── groups/            # CRUD de grupos y gestión de miembros
│   ├── expenses/          # Gestión de gastos y categorías
│   ├── global/            # Middleware de validación de esquemas (Zod)
│   ├── config/            # Conexión a MongoDB
│   └── index.ts           # Punto de entrada
├── tests/
│   ├── auth.service.test.ts
│   ├── group.service.test.ts
│   └── user.service.test.ts
├── SplitPay.postman_collection.json
├── package.json
└── tsconfig.json
```

---

## Módulos

### Autenticación

Endpoints públicos, no requieren token.

| Método | Endpoint | Descripción |
| --- | --- | --- |
| POST | `/auth/register` | Registra un nuevo usuario con rol `user`. |
| POST | `/auth/login` | Valida credenciales y retorna un JWT. |

**Body (register):**
```json
{
  "name": "Juan Perez",
  "email": "juan@example.com",
  "password": "mi_password_segura"
}
```

**Body (login):**
```json
{
  "email": "juan@example.com",
  "password": "mi_password_segura"
}
```

---

### Gestión de Usuarios

Todas las rutas requieren `Authorization: Bearer <token>`.

| Método | Endpoint | Descripción | Rol requerido |
| --- | --- | --- | --- |
| GET | `/users` | Lista todos los usuarios registrados. | `admin` |
| GET | `/users/profile` | Retorna el perfil del usuario autenticado. | Cualquiera |
| GET | `/users/:id` | Obtiene un usuario por ID. | Cualquiera |
| POST | `/users` | Crea un usuario (puede asignar rol). | `admin` |
| PUT | `/users/:id` | Actualiza datos de un usuario. | Cualquiera |
| DELETE | `/users/:id` | Elimina un usuario. | `admin` |

---

### Gestión de Grupos y Miembros

Todas las rutas requieren `Authorization: Bearer <token>`.

| Método | Endpoint | Descripción | Rol requerido |
| --- | --- | --- | --- |
| GET | `/groups` | Lista todos los grupos. | `admin` |
| GET | `/groups/my` | Lista los grupos del usuario autenticado. | Cualquiera |
| GET | `/groups/:id` | Detalle de un grupo. | Miembro del grupo o `admin` |
| POST | `/groups` | Crea un grupo. El creador queda como `group_admin`. | Cualquiera |
| PATCH | `/groups/:id` | Edita nombre o descripción del grupo. | `group_admin` o `admin` |
| DELETE | `/groups/:id` | Elimina el grupo. | `group_admin` o `admin` |
| GET | `/groups/:id/members` | Lista los miembros del grupo. | Miembro del grupo o `admin` |
| POST | `/groups/:id/members` | Agrega un miembro al grupo. | `group_admin` o `admin` |
| DELETE | `/groups/:id/members/:userId` | Elimina un miembro del grupo. | `group_admin` o `admin` |

**Body (crear grupo):**
```json
{
  "name": "Apartamento Medellín",
  "description": "Gastos del apto"
}
```

**Body (agregar miembro):**
```json
{
  "userId": "64f1a2b3c4d5e6f7a8b9c0d1",
  "role": "member"
}
```

> `role` es opcional, por defecto queda como `member`. Los valores posibles son `member` y `group_admin`.

---

### Gestión de Gastos (Expenses)

Todas las rutas requieren `Authorization: Bearer <token>`. Adicionalmente, muchas rutas usan middlewares internos para validar que:
- El usuario es miembro o admin del grupo (`isMember`, `isGroupAdmin`).
- El pago y la distribución del gasto se realiza entre miembros del grupo (`validateUsersInGroup`).
- El desglose de la división de pago es consistente con el `splitType` (`validateTotalValue`).

| Método | Endpoint | Descripción | Rol requerido | Validaciones adicionales |
| --- | --- | --- | --- | --- |
| POST | `/expenses/category` | Crear categoría para el grupo | `group_admin` | - |
| GET | `/expenses/category/:groupId` | Listar categorías del grupo | `member` | - |
| GET | `/expenses/category/:groupId/:name` | Obtener categoría por nombre | `member` | - |
| PUT | `/expenses/category/:groupId/:categoryId` | Actualizar categoría | `group_admin` | - |
| DELETE | `/expenses/category/:groupId/:categoryId` | Eliminar categoría | `group_admin` | - |
| POST | `/expenses` | Crear gasto | `group_admin` | `validateUsersInGroup`, `validateTotalValue` |
| GET | `/expenses/:groupId` | Listar gastos del grupo | `member` | - |
| GET | `/expenses/:groupId/category/:categoryId` | Listar gastos por categoría | `member` | - |
| PUT | `/expenses/:groupId/:expenseId` | Actualizar gasto | `group_admin` | `validateUsersInGroup`, `validateTotalValue` |
| DELETE | `/expenses/:groupId/:expenseId` | Eliminar gasto | `group_admin` | - |

#### Ejemplo de body (crear/editar gasto)
```json
{
  "groupId": "64f1a2b3c4d5e6f7a8b9c0d1",
  "categoryId": "64f1a2b3c4d5e6f7a8b9c0d2",
  "description": "Compra supermercado",
  "amount": 120000,
  "paidBy": "64f1a2b3c4d5e6f7a8b9c0d3",
  "splitType": "PERCENTAGE",
  "splitDetails": [
    { "userId": "64f1a2b3c4d5e6f7a8b9c0d3", "amount": 60000 },
    { "userId": "64f1a2b3c4d5e6f7a8b9c0d4", "amount": 60000 }
  ]
}
```

> Para `splitType: "EQUAL"` no es necesario enviar `splitDetails`.

---

## Seguridad y Roles

La API maneja dos niveles de roles.

**Roles globales** (incluidos en el JWT):

| Rol | Permisos |
| --- | --- |
| `admin` | Control total sobre usuarios y todos los grupos. |
| `user` | Puede crear grupos y gestionar los suyos. |

**Roles dentro de un grupo** (almacenados en `members[]`):

| Rol | Permisos |
| --- | --- |
| `group_admin` | Editar/eliminar el grupo, agregar y expulsar miembros. |
| `member` | Ver el grupo y sus miembros. |

**Uso del token:**
```
Authorization: Bearer <TU_TOKEN>
```

El token tiene una vigencia de **2 horas**.

---

## Pruebas

```bash
yarn test
```

Las pruebas unitarias cubren el módulo de grupos (`group.service`) con Jest y mocks de Mongoose, validando escenarios de éxito y de error para cada operación del servicio.




### Notas de la Entrega 1

* Se ha implementado el hasheo automático de contraseñas en el servicio de creación.
* Se ha validado que el email sea único en la base de datos.
* Se incluyó el middleware `isAdmin` para proteger las rutas críticas.
* Se agregaron las pruebas de Postman en la raiz del proyecto. Es una colección completa. 

## Pendiente

- Módulo de Gastos y Transacciones
- Módulo de Liquidación (algoritmo de simplificación de deudas)
- Módulo de Reportes
- Integración con pasarela de pagos Wompi
- Pruebas unitarias para módulos de usuarios y auth
- Despliegue en nube