"use strict";

const URL = "http://127.0.0.1:3005";

let tarjeta_arrastrada;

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

const recibirCookie = async () => {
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

const recibirTarjetas = async () => {
  const respuesta = await fetch(`${URL}/tarjetas`, {
    method: "GET",
    credentials: "include",
  });

  const datos = await respuesta.json();
  return { ok: respuesta.ok, datos };
};

const crearTarjeta = async (titulo, descripcion) => {
  const respuesta = await fetch(`${URL}/tarjetas`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      titulo: titulo,
      descripcion: descripcion,
    }),
  });

  const datos = await respuesta.json();
  return { ok: respuesta.ok, datos };
};

const mostrarTarjeta = (tarjeta) => {
  const lista_tarjetas = document.querySelector(
    `.lista-tareas[data-estado="${tarjeta.estado}"]`,
  );

  if (!lista_tarjetas) {
    return;
  }

  const tarjeta_html = document.createElement("div");
  tarjeta_html.classList.add("tarjeta-tarea");
  tarjeta_html.id = `tarjeta-${tarjeta.id}`;
  tarjeta_html.draggable = true;

  tarjeta_html.addEventListener("dragstart", () => {
    tarjeta_arrastrada = tarjeta_html;
  });

  const titulo_html = document.createElement("h6");
  titulo_html.textContent = tarjeta.titulo;

  const descripcion_html = document.createElement("p");
  descripcion_html.textContent = tarjeta.descripcion || "";

  const boton_eliminar = document.createElement("button");
  boton_eliminar.type = "button";
  boton_eliminar.textContent = "Eliminar";

  boton_eliminar.addEventListener("click", async () => {
    const resultado = await eliminarTarjeta(tarjeta.id);

    if (resultado.ok) {
      tarjeta_html.remove();
    } else {
      console.error("Error:", resultado.datos.error);
    }
  });

  tarjeta_html.appendChild(titulo_html);
  tarjeta_html.appendChild(descripcion_html);
  tarjeta_html.appendChild(boton_eliminar);
  lista_tarjetas.appendChild(tarjeta_html);
};

const cambiarEstadoTarjeta = async (id_tarjeta, estado) => {
  const respuesta = await fetch(`${URL}/tarjetas/${id_tarjeta}/estado`, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ estado: estado }),
  });

  const datos = await respuesta.json();
  return { ok: respuesta.ok, datos };
};

const eliminarTarjeta = async (id_tarjeta) => {
  const respuesta = await fetch(`${URL}/tarjetas/${id_tarjeta}`, {
    method: "DELETE",
    credentials: "include",
  });

  const datos = await respuesta.json();
  return { ok: respuesta.ok, datos };
};

document.addEventListener("DOMContentLoaded", async () => {
  const form = document.querySelector("#formulario");
  const tablero = document.querySelector("#tablero");

  if (form) {
    const input_nombre = document.querySelector("#nombre_usuario");
    const input_contraseña = document.querySelector("#contraseña");
    const boton_login = document.querySelector("#iniciar_sesion");
    const boton_registro = document.querySelector("#registrarse");

    const estado = document.querySelector("#estado");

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
  }

  if (tablero) {
    const opciones_tablero = document.querySelector("#opciones-tablero");
    const boton_cerrar_sesion = document.querySelector("#cerrar_sesion");

    const formulario_tarjeta = document.querySelector("#formulario-tarjeta");
    const titulo_tarjeta = document.querySelector("#titulo-tarjeta");
    const descripcion_tarjeta = document.querySelector("#descripcion-tarjeta");
    const error_tarjeta = document.querySelector("#error-tarjeta");
    const modal_elemento = document.querySelector("#modal-tarjeta");
    const modal_tarjeta = bootstrap.Modal.getOrCreateInstance(modal_elemento);

    try {
      const resultado = await recibirCookie();

      if (resultado.ok) {
        console.log("Éxito:", resultado.mensaje);
      } else {
        console.error("Error:", resultado.error);
      }

      const resultado_tarjetas = await recibirTarjetas();

      if (resultado_tarjetas.ok) {
        resultado_tarjetas.datos.tarjetas.forEach((tarjeta) => {
          mostrarTarjeta(tarjeta);
        });
      } else {
        console.error("Error:", resultado_tarjetas.datos.error);
      }

      formulario_tarjeta.addEventListener("submit", async (evento) => {
        evento.preventDefault();
        error_tarjeta.textContent = "";

        const resultado = await crearTarjeta(
          titulo_tarjeta.value.trim(),
          descripcion_tarjeta.value.trim(),
        );

        if (resultado.ok) {
          mostrarTarjeta(resultado.datos.tarjeta);
          formulario_tarjeta.reset();
          modal_tarjeta.hide();
        } else {
          error_tarjeta.textContent = resultado.datos.error;
        }
      });

      const listas_tarjetas = document.querySelectorAll(".lista-tareas");

      listas_tarjetas.forEach((lista) => {
        lista.addEventListener("dragover", (evento) => {
          evento.preventDefault();
        });

        lista.addEventListener("drop", async (evento) => {
          evento.preventDefault();

          if (
            !tarjeta_arrastrada ||
            tarjeta_arrastrada.parentElement === lista
          ) {
            return;
          }

          const id_tarjeta = tarjeta_arrastrada.id.replace("tarjeta-", "");
          const nuevo_estado = lista.dataset.estado;
          const resultado = await cambiarEstadoTarjeta(
            id_tarjeta,
            nuevo_estado,
          );

          if (resultado.ok) {
            lista.appendChild(tarjeta_arrastrada);
            tarjeta_arrastrada = null;
          } else {
            console.error("Error:", resultado.datos.error);
          }
        });
      });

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
