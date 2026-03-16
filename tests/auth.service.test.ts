import { Types } from "mongoose";
import { authService } from "../src/auth/auth.service";
import { userService } from "../src/users";

jest.mock("../src/users", () => ({
  userService: {
    create: jest.fn(),
    findByEmail: jest.fn(),
  },
}));

jest.mock("bcrypt", () => ({
  compare: jest.fn(),
}));

jest.mock("jsonwebtoken", () => ({
  sign: jest.fn().mockReturnValue("mock_jwt_token"),
}));

const mockUserId = new Types.ObjectId().toString();

const makeMockUserDoc = (overrides = {}): any => ({
  _id: mockUserId,
  name: "Ana López",
  email: "ana@test.com",
  password: "hashed_password",
  role: "user",
  ...overrides,
});

describe("authService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env.JWT_SECRET = "test_secret";
  });

  // -------------------- REGISTER --------------------
  describe("register", () => {
    const registerInput = {
      name: "Ana López",
      email: "ana@test.com",
      password: "plain123",
      role: "user" as const,
    };

    it("1. debería crear el usuario con role user vía userService", async () => {
      const mockUser = makeMockUserDoc();
      (userService.create as jest.Mock).mockResolvedValue(mockUser);

      const result = await authService.register({
        name: registerInput.name,
        email: registerInput.email,
        password: registerInput.password,
        role: registerInput.role,
      });

      expect(userService.create).toHaveBeenCalledWith({
        name: registerInput.name,
        email: registerInput.email,
        password: registerInput.password,
        role: "user",
      });
      expect(result).toEqual(mockUser);
    });

    it("2. debería propagar errores de userService (ej: usuario ya existe)", async () => {
      (userService.create as jest.Mock).mockRejectedValue(
        new ReferenceError("User already exists"),
      );

      await expect(
        authService.register({
          name: "Ana",
          email: "ana@test.com",
          password: "pass",
          role: "user" as const,
        }),
      ).rejects.toThrow("User already exists");
    });
  });

  // -------------------- LOGIN --------------------
  describe("login", () => {
    const validCredentials = {
      email: "ana@test.com",
      password: "plain123",
    };

    it("3. debería retornar user y token cuando las credenciales son correctas", async () => {
      const mockUser = makeMockUserDoc();
      (userService.findByEmail as jest.Mock).mockResolvedValue(mockUser);

      const bcrypt = await import("bcrypt");
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await authService.login(validCredentials);

      expect(userService.findByEmail).toHaveBeenCalledWith(validCredentials.email);
      expect(bcrypt.compare).toHaveBeenCalledWith(
        validCredentials.password,
        mockUser.password,
      );
      expect(result.user).toEqual({
        id: mockUserId,
        name: mockUser.name,
        email: mockUser.email,
        role: mockUser.role,
      });
      expect(result.token).toBe("mock_jwt_token");
    });

    it("4. debería lanzar ReferenceError cuando el email no existe", async () => {
      (userService.findByEmail as jest.Mock).mockResolvedValue(null);

      await expect(authService.login(validCredentials)).rejects.toThrow(
        "Invalid credentials",
      );

      const bcrypt = await import("bcrypt");
      expect(bcrypt.compare).not.toHaveBeenCalled();
    });

    it("5. debería lanzar ReferenceError cuando la contraseña es incorrecta", async () => {
      const mockUser = makeMockUserDoc();
      (userService.findByEmail as jest.Mock).mockResolvedValue(mockUser);

      const bcrypt = await import("bcrypt");
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(authService.login(validCredentials)).rejects.toThrow(
        "Invalid credentials",
      );
    });

    it("6. debería usar secret_key si JWT_SECRET no está definido", async () => {
      delete process.env.JWT_SECRET;

      const mockUser = makeMockUserDoc();
      (userService.findByEmail as jest.Mock).mockResolvedValue(mockUser);

      const bcrypt = await import("bcrypt");
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await authService.login({
        email: mockUser.email,
        password: "plain123",
      });

      expect(result.token).toBe("mock_jwt_token");
    });
  });
});