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

app.listen(PORT, "0.0.0.0", () => {
  console.log("Escuchando en el puerto " + PORT);
});
