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

document.addEventListener("DOMContentLoaded", async () => {
  const input_nombre = document.querySelector("#nombre_usuario");
  const input_contraseña = document.querySelector("#contraseña");
  const boton_login = document.querySelector("#iniciar_sesion");
  const boton_registro = document.querySelector("#registrarse");
  const form = document.querySelector("#formulario");

  const tablero = document.querySelector("#tablero");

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
        window.location.href = "../src/tablero.html";
      } else {
        console.error("Error:", resultado.datos.error);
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
    } catch (error) {
      console.error("Error:", error);
    }
  }
});
