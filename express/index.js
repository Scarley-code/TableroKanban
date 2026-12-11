"use strict";

import express from "express";
import cors from "cors";
import "dotenv/config";
import pool from "../base_de_datos/db.js";
import bcrypt from "bcrypt";
import session from "express-session";

const app = express();
const PORT = 3005;

const SALT = 10;

app.use(
  cors({
    origin: "http://127.0.0.1:5500",
    credentials: true,
  }),
);
app.use(express.json());
app.use(
  session({
    secret: "123456789",
    resave: false,
    saveUninitialized: false,
    cookie: {
      maxAge: 1000 * 60 * 60,
      secure: false,
      httpOnly: true,
    },
  }),
);

app.post("/login", async (req, res) => {
  try {
    const nombreUsuario = req.body.Nombre;
    const contraseñaUsuario = req.body.Contraseña;

    if (nombreUsuario === "" || contraseñaUsuario === "") {
      return res
        .status(401)
        .json({ error: "Los campos no pueden estar vacíos " });
    }

    let consulta =
      "SELECT usuarios.* FROM usuarios WHERE usuarios.nombre_usuario = $1";
    let params = [nombreUsuario];

    const { rows } = await pool.query(consulta, params);

    const usuario = rows[0];
    if (!usuario) {
      return res.status(401).json({ error: "El usuario no existe" });
    }

    const contraseñaValida = await bcrypt.compare(
      contraseñaUsuario,
      usuario.contrasena_usuario,
    );
    if (!contraseñaValida) {
      return res.status(401).json({ error: "Contraseña incorrecta" });
    }

    req.session.usuario = {
      id_usuario: usuario.id,
      nombre: usuario.nombre_usuario,
    };

    return res.status(200).json({
      mensaje: "Sesión iniciada correctamente",
    });
  } catch (err) {
    return res.status(500).json({ error: "Fallo en la consulta: " + err });
  }
});

app.post("/registro", async (req, res) => {
  try {
    const nombreUsuario = req.body.Nombre;
    const contraseñaUsuario = req.body.Contraseña;

    if (nombreUsuario === "" || contraseñaUsuario === "") {
      return res
        .status(401)
        .json({ error: "Los campos no pueden estar vacíos " });
    }

    const hashContraseña = await bcrypt.hash(contraseñaUsuario, SALT);
    let consulta =
      "INSERT INTO usuarios (nombre_usuario, contrasena_usuario) VALUES($1, $2)";
    let params = [nombreUsuario, hashContraseña];

    const { rows } = await pool.query(consulta, params);

    return res.status(201).json({
      mensaje: "Usuario registrado correctamente",
    });
  } catch (err) {
    if (err.code === "23505") {
      return res
        .status(409)
        .json({ error: "Ya existe un usuario con ese nombre" });
    } else {
      return res.status(500).json({ error: "Fallo en la consulta: " + err });
    }
  }
});

app.get("/session", (req, res) => {
  const usuario = req.session.usuario;
  if (!usuario) {
    return res.status(401).json({ error: "El usuario no existe" });
  } else {
    return res.status(200).json({
      mensaje: "OK",
      usuario: { id_usuario: usuario.id_usuario, nombre: usuario.nombre },
    });
  }
});

app.post("/session", (req, res) => {
  if (req.body.Accion !== "cerrar_sesion") {
    return res.status(400).json({ error: "Acción no válida" });
  }

  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: "No se pudo cerrar la sesión" });
    }

    res.clearCookie("connect.sid");
    return res.status(200).json({ mensaje: "Sesión cerrada" });
  });
});

app.get("/tarjetas", async (req, res) => {
  const usuario = req.session.usuario;
  if (!usuario) {
    return res.status(401).json({ error: "El usuario no existe" });
  }

  try {
    let consulta =
      "SELECT id, titulo, descripcion, estado, creada_en FROM tarjetas WHERE id_usuario = $1 ORDER BY creada_en DESC";
    let params = [usuario.id_usuario];

    const { rows } = await pool.query(consulta, params);

    return res.status(200).json({ tarjetas: rows });
  } catch (error) {
    console.error("Error al obtener tarjetas:", error);
    return res
      .status(500)
      .json({ error: "No se pudieron cargar las tarjetas" });
  }
});

app.post("/tarjetas", async (req, res) => {
  const usuario = req.session.usuario;
  if (!usuario) {
    return res.status(401).json({ error: "El usuario no existe" });
  }

  const titulo = req.body.titulo;
  const descripcion = req.body.descripcion;

  try {
    let consulta =
      "INSERT INTO tarjetas (id_usuario, titulo, descripcion, estado) VALUES ($1, $2, $3, 'TO DO') RETURNING id, titulo, descripcion, estado, creada_en";
    let params = [usuario.id_usuario, titulo, descripcion];

    const { rows } = await pool.query(consulta, params);

    return res.status(201).json({ tarjeta: rows[0] });
  } catch (error) {
    console.error("Error al crear tarjeta:", error);
    return res.status(500).json({ error: "No se pudo crear la tarjeta" });
  }
});

app.post("/tarjetas/:id/estado", async (req, res) => {
  const usuario = req.session.usuario;

  if (!usuario) {
    return res.status(401).json({ error: "El usuario no existe" });
  }

  const estados_validos = ["IDEA", "TO DO", "DOING", "DONE"];
  const nuevo_estado = req.body.estado;

  if (!estados_validos.includes(nuevo_estado)) {
    return res.status(400).json({ error: "El estado no es válido" });
  }

  try {
    let consulta =
      "UPDATE tarjetas SET estado = $1 WHERE id = $2 AND id_usuario = $3 RETURNING id, titulo, descripcion, estado, creada_en";
    let params = [nuevo_estado, req.params.id, usuario.id_usuario];
    const { rows } = await pool.query(consulta, params);

    if (rows.length === 0) {
      return res.status(404).json({ error: "No se encontró la tarjeta" });
    }

    return res.status(200).json({ tarjeta: rows[0] });
  } catch (error) {
    console.error("Error al mover tarjeta:", error);
    return res.status(500).json({ error: "No se pudo mover la tarjeta" });
  }
});

app.delete("/tarjetas/:id", async (req, res) => {
  const usuario = req.session.usuario;

  if (!usuario) {
    return res.status(401).json({ error: "Debes iniciar sesión" });
  }

  try {
    let consulta =
      "DELETE FROM tarjetas WHERE id = $1 AND id_usuario = $2 RETURNING id";
    let params = [req.params.id, usuario.id_usuario];
    const { rows } = await pool.query(consulta, params);

    if (rows.length === 0) {
      return res.status(404).json({ error: "No se encontró la tarjeta" });
    }

    return res.status(200).json({ mensaje: "Tarjeta eliminada" });
  } catch (error) {
    console.error("Error al eliminar la tarjeta:", error);
    return res.status(500).json({ error: "No se pudo eliminar la tarjeta" });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log("Escuchando en el puerto " + PORT);
});
