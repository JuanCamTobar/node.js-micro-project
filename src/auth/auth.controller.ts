import { Request, Response } from "express";
import { authService } from "./auth.service";
import { UserLogin, UserInput } from "../users";

class AuthController {
  public async register(req: Request, res: Response) {
    try {
      const user = await authService.register(req.body as UserInput);
      res.status(201).json({ message: "User register successfully", user });
    } catch (error) {
      res
        .status(400)
        .json({ message: "Register error", error: (error as Error).message });
    }
  }

  public async login(req: Request, res: Response) {
    try {
      const result = await authService.login(req.body as UserLogin);
      res.status(200).json(result);
    } catch (error) {
      res.status(401).json({ message: "Incorrect username or password" });
    }
  }
}
export const authController = new AuthController();
