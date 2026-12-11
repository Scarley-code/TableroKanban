const URL = "http://127.0.0.1:3005";

const enviarFormulario = async (ruta, nombre, contraseña) => {
  const respuesta = await fetch(`${URL}${ruta}`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      Nombre: nombre,
      Contraseña: contraseña,
    }),
  });

  const datos = await respuesta.json();
  return { ok: respuesta.ok, datos };
};

const recibirCookie = async (ruta_sesion) => {
  const respuesta = await fetch(`${URL}/session`, {
    method: "GET",
    credentials: "include",
  });
  const datos = await respuesta.json();
  return { ok: respuesta.ok, datos };
};

const cerrarSesion = async (accion) => {
  const respuesta = await fetch(`${URL}/session`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ Accion: accion }),
  });

  const datos = await respuesta.json();
  return { ok: respuesta.ok, datos };
};

document.addEventListener("DOMContentLoaded", async () => {
  const input_nombre = document.querySelector("#nombre_usuario");
  const input_contraseña = document.querySelector("#contraseña");
  const boton_login = document.querySelector("#iniciar_sesion");
  const boton_registro = document.querySelector("#registrarse");
  const form = document.querySelector("#formulario");
  const estado = document.querySelector("#estado");

  const tablero = document.querySelector("#tablero");
  const opciones_tablero = document.querySelector("#opciones-tablero");
  const boton_cerrar_sesion = document.querySelector("#cerrar_sesion");

  form.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const boton_pulsado = evento.submitter;
    let ruta = "";

    if (boton_pulsado === boton_login) {
      ruta = "/login";
    } else if (boton_pulsado === boton_registro) {
      ruta = "/registro";
    } else {
      return;
    }

    try {
      const resultado = await enviarFormulario(
        ruta,
        input_nombre.value,
        input_contraseña.value,
      );

      if (resultado.ok) {
        console.log("Éxito:", resultado.datos.mensaje);
        estado.innerHTML = resultado.datos.mensaje;
        estado.classList.add("exito");
        estado.classList.remove("error");
        window.location.href = "../src/tablero.html";
      } else {
        console.error("Error:", resultado.datos.error);
        estado.innerHTML = resultado.datos.error;
        estado.classList.add("error");
        estado.classList.remove("exito");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  });

  if (tablero) {
    try {
      const resultado = await recibirCookie(ruta_sesion);

      if (resultado.ok) {
        console.log("Éxito:", resultado.mensaje);
      } else {
        console.error("Error:", resultado.error);
      }

      opciones_tablero.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        if (evento.submitter !== boton_cerrar_sesion) {
          return;
        }

        try {
          const resultado = await cerrarSesion("cerrar_sesion");

          if (resultado.ok) {
            window.location.href = "../src/index.html";
          } else {
            console.error("Error:", resultado.datos.error);
          }
        } catch (error) {
          console.error("Error:", error);
        }
      });
    } catch (error) {
      console.error("Error:", error);
    }
  }
});
