import { Types } from "mongoose";
import { userService } from "../src/users/user.service";
import { User } from "../src/users/user.model";

jest.mock("../src/users/user.model", () => ({
  User: {
    find: jest.fn(),
    findById: jest.fn(),
    findOne: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    create: jest.fn(),
  },
}));

jest.mock("bcrypt", () => ({
  hash: jest.fn().mockResolvedValue("hashed_password_123"),
}));

const mockUserId = new Types.ObjectId().toString();

const makeMockUser = (overrides = {}): any => ({
  _id: mockUserId,
  name: "Juan Pérez",
  email: "juan@test.com",
  password: "hashed_password_123",
  role: "user",
  ...overrides,
});

describe("userService", () => {
  beforeEach(() => jest.clearAllMocks());

  describe("getAll", () => {
    it("1. debería retornar todos los usuarios existentes", async () => {
      const mockUser = makeMockUser();
      (User.find as jest.Mock).mockResolvedValue([mockUser]);

      const result = await userService.getAll();

      expect(User.find).toHaveBeenCalledTimes(1);
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe("Juan Pérez");
      expect(result[0].email).toBe("juan@test.com");
    });

    it("2. debería retornar un arreglo vacío si no hay usuarios", async () => {
      (User.find as jest.Mock).mockResolvedValue([]);

      const result = await userService.getAll();

      expect(result).toEqual([]);
    });
  });

  describe("findById", () => {
    it("3. debería retornar el usuario cuando el ID existe", async () => {
      const mockUser = makeMockUser();
      (User.findById as jest.Mock).mockResolvedValue(mockUser);

      const result = await userService.findById(mockUserId);

      expect(User.findById).toHaveBeenCalledWith(mockUserId);
      expect(result).not.toBeNull();
      expect(result?._id).toBe(mockUserId);
      expect(result?.email).toBe("juan@test.com");
    });

    it("4. debería retornar null cuando el usuario no existe", async () => {
      (User.findById as jest.Mock).mockResolvedValue(null);

      const result = await userService.findById(mockUserId);

      expect(result).toBeNull();
    });
  });

  describe("create", () => {
    const createInput = {
      name: "María García",
      email: "maria@test.com",
      password: "plain_password",
      role: "user" as const,
    };

    it("5. debería crear el usuario con contraseña hasheada", async () => {
      const mockUser = makeMockUser({
        ...createInput,
        password: "hashed_password_123",
      });
      (User.findOne as jest.Mock).mockResolvedValue(null);
      (User.create as jest.Mock).mockResolvedValue(mockUser);

      const bcrypt = await import("bcrypt");
      const result = await userService.create(createInput);

      expect(User.findOne).toHaveBeenCalledWith({ email: createInput.email });
      expect(bcrypt.hash).toHaveBeenCalledWith("plain_password", 10);
      expect(User.create).toHaveBeenCalledWith(
        expect.objectContaining({
          name: createInput.name,
          email: createInput.email,
          password: "hashed_password_123",
          role: "user",
        }),
      );
      expect(result.password).toBe("hashed_password_123");
    });

    it("6. debería lanzar ReferenceError si el usuario ya existe (email duplicado)", async () => {
      (User.findOne as jest.Mock).mockResolvedValue(makeMockUser());

      await expect(userService.create(createInput)).rejects.toThrow(
        "User already exists",
      );

      expect(User.create).not.toHaveBeenCalled();
    });
  });

  describe("update", () => {
    it("7. debería retornar el usuario con los datos actualizados", async () => {
      const updated = makeMockUser({ name: "Juan Actualizado" });
      (User.findByIdAndUpdate as jest.Mock).mockResolvedValue(updated);

      const result = await userService.update(mockUserId, {
        name: "Juan Actualizado",
      });

      expect(User.findByIdAndUpdate).toHaveBeenCalledWith(
        mockUserId,
        { name: "Juan Actualizado" },
        { new: true },
      );
      expect(result?.name).toBe("Juan Actualizado");
    });

    it("8. debería retornar null si el usuario a actualizar no existe", async () => {
      (User.findByIdAndUpdate as jest.Mock).mockResolvedValue(null);

      const result = await userService.update(mockUserId, { name: "X" });

      expect(result).toBeNull();
    });
  });

  describe("delete", () => {
    it("9. debería eliminar el usuario y retornarlo", async () => {
      const mockUser = makeMockUser();
      (User.findByIdAndDelete as jest.Mock).mockResolvedValue(mockUser);

      const result = await userService.delete(mockUserId);

      expect(User.findByIdAndDelete).toHaveBeenCalledWith(mockUserId);
      expect(result).not.toBeNull();
    });

    it("10. debería retornar null si el usuario a eliminar no existe", async () => {
      (User.findByIdAndDelete as jest.Mock).mockResolvedValue(null);

      const result = await userService.delete(mockUserId);

      expect(result).toBeNull();
    });
  });

  describe("findByEmail", () => {
    it("11. debería retornar el usuario cuando el email existe", async () => {
      const mockUser = makeMockUser();
      (User.findOne as jest.Mock).mockResolvedValue(mockUser);

      const result = await userService.findByEmail("juan@test.com");

      expect(User.findOne).toHaveBeenCalledWith({ email: "juan@test.com" });
      expect(result).not.toBeNull();
      expect(result?.email).toBe("juan@test.com");
    });

    it("12. debería retornar null cuando el email no existe", async () => {
      (User.findOne as jest.Mock).mockResolvedValue(null);

      const result = await userService.findByEmail("inexistente@test.com");

      expect(result).toBeNull();
    });
  });
});
