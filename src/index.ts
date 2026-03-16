import express, { Express, Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { userRouter } from "./users/";
import { authRouter } from "./auth";
import { groupRouter } from "./groups";
import { expenseRouter } from "./expenses";

import { db } from "./config/connectionDB";

const app: Express = express();

dotenv.config();

const port: number = parseInt(process.env.PORT || "") || 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/users", userRouter);
app.use("/auth", authRouter);
app.use("/groups", groupRouter);
app.use("/expenses", expenseRouter);

app.get("/", (req: Request, res: Response) => {
  res.send("Taller node - Jose Miguel Armas - Heiner Rincon - Juan Camilo Tobar - Juan Pablo Zambrano");
});

db.then(() =>
  app.listen(port, "0.0.0.0", () => {
    console.log(`Server is running on port ${port}`);
  }),
).catch((err) => {
  console.error("Error starting server:", err);
});
