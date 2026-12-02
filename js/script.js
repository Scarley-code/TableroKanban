const nombre_usuario = document.querySelector("#nombre_usuario");
const contraseña = document.querySelector("#contraseña");
const boton_login = document.querySelector("#iniciar_sesion");
const boton_registro = document.querySelector("#registrarse");

const formulario = async (ruta = "") => {
  datos = {
    Nombre: nombre_usuario.value,
    Contraseña: contraseña.value,
  };
  const enviarDatos = await fetch(ruta, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(datos),
  });

  return enviarDatos.json();
};

document.addEventListener("DOMContentLoaded", () => {});
