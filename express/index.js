import express from "express";
import cors from "cors";

const app = express();
const PORT = 3002;

app.use(cors());
app.use(express.json());

app.listen(PORT, "0.0.0.0", () => {
  console.log("Escuchando en el puerto " + PORT);
});
