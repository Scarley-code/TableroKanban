# Tablero Kanban

Este proyecto es un Tablero Kanban sencillo. Se pueden crear usuarios, iniciar sesión y organizar tarjetas en distintas columnas.

## Qué se puede hacer

- Registrarse e iniciar sesión con usuario y contraseña.
- Cerrar sesión.
- Crear tarjetas con título y descripción desde un modal de Bootstrap.
- Ver las tarjetas separadas por estado: IDEA, TO DO, DOING y DONE.
- Arrastrar una tarjeta de una columna a otra. El nuevo estado se guarda para que siga igual al actualizar la página.
- Eliminar tarjetas.
- Mantener las tarjetas asociadas a la cuenta que las creó.

## Cómo está organizado

- `src/`: las páginas del proyecto y sus estilos.
- `js/script.js`: las acciones de la página, como iniciar sesión, crear tarjetas y moverlas.
- `express/index.js`: el servidor y las rutas que usa la página.
- `base_de_datos/db.js`: la conexión con PostgreSQL.
- `docker-compose.yml`: la configuración para ejecutar PostgreSQL y el resto de servicios con Docker.

## Diagrama de clases

```mermaid
classDiagram
    class Usuario {
        id
        nombre_usuario
        contrasena_usuario
    }

    class Tarjeta {
        id
        titulo
        descripcion
        estado
    }

    Usuario "1" --> "0..*" Tarjeta : tiene
```

Cada tarjeta pertenece a un usuario. Su estado indica en qué columna aparece.

## Rutas principales

| Ruta                        | Para qué sirve                               |
| --------------------------- | -------------------------------------------- |
| `POST /registro`            | Crear una cuenta.                            |
| `POST /login`               | Iniciar sesión.                              |
| `GET /session`              | Comprobar si hay una sesión iniciada.        |
| `POST /session`             | Cerrar sesión.                               |
| `GET /tarjetas`             | Cargar las tarjetas de la cuenta actual.     |
| `POST /tarjetas`            | Crear una tarjeta nueva en TO DO.            |
| `POST /tarjetas/:id/estado` | Cambiar el estado de una tarjeta al moverla. |
| `DELETE /tarjetas/:id`      | Eliminar una tarjeta.                        |

## Problemas que fueron apareciendo

- **Las tarjetas desaparecían al actualizar.** Se guardan en PostgreSQL y el tablero las vuelve a cargar al entrar.
- **La tarjeta podía moverse en pantalla, pero volver a su columna al actualizar.** Al soltarla se manda el nuevo estado al servidor, que también lo guarda en la base de datos.
- **No era fácil saber qué tarjeta se estaba arrastrando.** Se guarda temporalmente la tarjeta en una variable de JavaScript y se usa al soltarla en otra columna.
- **El formulario de inicio de sesión no existe en la página del tablero.** El código comprueba que el formulario exista antes de añadirle eventos.
- **Las tarjetas de otras cuentas no deben mostrarse ni modificarse.** Las consultas usan el usuario de la sesión para cargar, cambiar o eliminar solo sus tarjetas.
