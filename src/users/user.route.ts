import { Router } from "express";
import { userController } from "./user.controller";
import { auth, isAdmin } from "../auth/auth.middleware";

export const userRouter = Router();

// Solo admin puede ver todos los usuarios
userRouter.get("/", auth, isAdmin, userController.getAll);

userRouter.get("/profile", auth, userController.getOne);

// Solo admin puede crear, modificar o eliminar otros usuarios
userRouter.post("/", auth, isAdmin, userController.create);

userRouter.put("/:id", auth, userController.update);

// Solo el admin puede borrar otros usuarios
userRouter.delete("/:id", auth, isAdmin, userController.delete);
