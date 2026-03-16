import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { userService } from "../users";
import { UserLogin, UserInput } from "../users";

class AuthService {
  public async register(userInput: UserInput) {
    const newUser = await userService.create({
      ...userInput,
      role: "user",
    });

    return newUser;
  }

  public async login(credentials: UserLogin) {
    const user = await userService.findByEmail(credentials.email);
    if (!user) throw new ReferenceError("Invalid credentials");

    const isMatch = await bcrypt.compare(credentials.password, user.password);
    if (!isMatch) throw new ReferenceError("Invalid credentials");

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET || "secret_key",
      { expiresIn: "2h" },
    );

    return {
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      token,
    };
  }
}
export const authService = new AuthService();
