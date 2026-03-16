import { Types } from "mongoose";
import { groupService } from "../src/groups/group.service";
import { Group } from "../src/groups/group.model";

jest.mock("../src/groups/group.model", () => ({
  Group: {
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
    create: jest.fn(),
  },
}));


const mockGroupId = new Types.ObjectId().toString();
const mockCreatorId = new Types.ObjectId().toString();
const mockMemberId = new Types.ObjectId().toString();
const mockStrangerId = new Types.ObjectId().toString();

const makeMockGroup = (overrides = {}): any => ({
  _id: mockGroupId,
  name: "Apartamento Medellín",
  description: "Gastos del apto",
  createdBy: new Types.ObjectId(mockCreatorId),
  members: [
    { userId: new Types.ObjectId(mockCreatorId), role: "group_admin" },
    { userId: new Types.ObjectId(mockMemberId), role: "member" },
  ],
  save: jest.fn().mockResolvedValue(true),
  ...overrides,
});


describe("groupService", () => {
  beforeEach(() => jest.clearAllMocks());


  describe("getAll", () => {
    it("1. debería retornar todos los grupos existentes", async () => {
      const mockGroup = makeMockGroup();
      (Group.find as jest.Mock).mockResolvedValue([mockGroup]);

      const result = await groupService.getAll();

      expect(Group.find).toHaveBeenCalledTimes(1);
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe("Apartamento Medellín");
    });

    it("2. debería retornar un arreglo vacío si no hay grupos", async () => {
      (Group.find as jest.Mock).mockResolvedValue([]);

      const result = await groupService.getAll();

      expect(result).toEqual([]);
    });
  });


  describe("findById", () => {
    it("3. debería retornar el grupo cuando el ID existe", async () => {
      const mockGroup = makeMockGroup();
      (Group.findById as jest.Mock).mockResolvedValue(mockGroup);

      const result = await groupService.findById(mockGroupId);

      expect(Group.findById).toHaveBeenCalledWith(mockGroupId);
      expect(result).not.toBeNull();
      expect(result?._id).toBe(mockGroupId);
    });

    it("4. debería retornar null cuando el grupo no existe", async () => {
      (Group.findById as jest.Mock).mockResolvedValue(null);

      const result = await groupService.findById(mockGroupId);

      expect(result).toBeNull();
    });
  });


  describe("findMembers", () => {
    it("4b. debería retornar los IDs de los miembros cuando el grupo existe", async () => {
      const mockGroup = makeMockGroup();
      (Group.findById as jest.Mock).mockResolvedValue(mockGroup);

      const result = await groupService.findMembers(mockGroupId);

      expect(Group.findById).toHaveBeenCalledWith(mockGroupId);
      expect(result).toEqual([mockCreatorId, mockMemberId]);
    });

    it("4c. debería lanzar ReferenceError cuando el grupo no existe", async () => {
      (Group.findById as jest.Mock).mockResolvedValue(null);

      await expect(groupService.findMembers(mockGroupId)).rejects.toThrow(
        "Group not found"
      );
    });
  });

  describe("findByMember", () => {
    it("5. debería retornar los grupos donde el usuario es miembro", async () => {
      const mockGroup = makeMockGroup();
      (Group.find as jest.Mock).mockResolvedValue([mockGroup]);

      const result = await groupService.findByMember(mockMemberId);

      expect(Group.find).toHaveBeenCalledWith({
        "members.userId": new Types.ObjectId(mockMemberId),
      });
      expect(result).toHaveLength(1);
    });

    it("6. debería retornar arreglo vacío si el usuario no pertenece a ningún grupo", async () => {
      (Group.find as jest.Mock).mockResolvedValue([]);

      const result = await groupService.findByMember(mockStrangerId);

      expect(result).toEqual([]);
    });
  });


  describe("findMembers", () => {
    it("7. debería retornar los IDs de los miembros del grupo", async () => {
      const mockGroup = makeMockGroup();
      (Group.findById as jest.Mock).mockResolvedValue(mockGroup);

      const result = await groupService.findMembers(mockGroupId);

      expect(Group.findById).toHaveBeenCalledWith(mockGroupId);
      expect(result).toHaveLength(2);
      expect(result).toContain(mockCreatorId);
      expect(result).toContain(mockMemberId);
    });

    it("8. debería lanzar ReferenceError si el grupo no existe", async () => {
      (Group.findById as jest.Mock).mockResolvedValue(null);

      await expect(
        groupService.findMembers(mockGroupId),
      ).rejects.toThrow("Group not found");
    });
  });


  describe("create", () => {
    it("9. debería crear el grupo con los datos correctos", async () => {
      const mockGroup = makeMockGroup();
      (Group.create as jest.Mock).mockResolvedValue(mockGroup);

      const result = await groupService.create(
        { name: "Apartamento Medellín", description: "Gastos del apto" },
        mockCreatorId,
      );

      expect(result.name).toBe("Apartamento Medellín");
    });

    it("10. debería agregar al creador como group_admin automáticamente", async () => {
      const mockGroup = makeMockGroup();
      (Group.create as jest.Mock).mockResolvedValue(mockGroup);

      await groupService.create({ name: "Viaje a México" }, mockCreatorId);

      expect(Group.create).toHaveBeenCalledWith(
        expect.objectContaining({
          members: expect.arrayContaining([
            expect.objectContaining({ role: "group_admin" }),
          ]),
        }),
      );
    });

    it("11. debería asignar correctamente el createdBy", async () => {
      const mockGroup = makeMockGroup();
      (Group.create as jest.Mock).mockResolvedValue(mockGroup);

      await groupService.create({ name: "Viaje a México" }, mockCreatorId);

      expect(Group.create).toHaveBeenCalledWith(
        expect.objectContaining({
          createdBy: new Types.ObjectId(mockCreatorId),
        }),
      );
    });

    it("12. debería crear el grupo sin descripción si no se proporciona", async () => {
      const mockGroup = makeMockGroup({ description: undefined });
      (Group.create as jest.Mock).mockResolvedValue(mockGroup);

      const result = await groupService.create({ name: "Sin descripción" }, mockCreatorId);

      expect(result.description).toBeUndefined();
    });
  });


  describe("update", () => {
    it("13. debería retornar el grupo con los datos actualizados", async () => {
      const updated = makeMockGroup({ name: "Nuevo nombre" });
      (Group.findByIdAndUpdate as jest.Mock).mockResolvedValue(updated);

      const result = await groupService.update(mockGroupId, { name: "Nuevo nombre" });

      expect(Group.findByIdAndUpdate).toHaveBeenCalledWith(
        mockGroupId,
        { name: "Nuevo nombre" },
        { new: true },
      );
      expect(result?.name).toBe("Nuevo nombre");
    });

    it("14. debería retornar null si el grupo a actualizar no existe", async () => {
      (Group.findByIdAndUpdate as jest.Mock).mockResolvedValue(null);

      const result = await groupService.update(mockGroupId, { name: "X" });

      expect(result).toBeNull();
    });
  });


  describe("delete", () => {
    it("15. debería eliminar el grupo y retornarlo", async () => {
      const mockGroup = makeMockGroup();
      (Group.findByIdAndDelete as jest.Mock).mockResolvedValue(mockGroup);

      const result = await groupService.delete(mockGroupId);

      expect(Group.findByIdAndDelete).toHaveBeenCalledWith(mockGroupId);
      expect(result).not.toBeNull();
    });

    it("16. debería retornar null si el grupo a eliminar no existe", async () => {
      (Group.findByIdAndDelete as jest.Mock).mockResolvedValue(null);

      const result = await groupService.delete(mockGroupId);

      expect(result).toBeNull();
    });
  });


  describe("addMember", () => {
    it("17. debería agregar un miembro nuevo con rol member por defecto", async () => {
      const mockGroup = makeMockGroup({
        members: [{ userId: new Types.ObjectId(mockCreatorId), role: "group_admin" }],
      });
      (Group.findById as jest.Mock).mockResolvedValue(mockGroup);

      await groupService.addMember(mockGroupId, mockStrangerId);

      expect(mockGroup.save).toHaveBeenCalled();
      expect(mockGroup.members).toHaveLength(2);
      expect(mockGroup.members[1].role).toBe("member");
    });

    it("18. debería agregar un miembro con rol group_admin si se especifica", async () => {
      const mockGroup = makeMockGroup({
        members: [{ userId: new Types.ObjectId(mockCreatorId), role: "group_admin" }],
      });
      (Group.findById as jest.Mock).mockResolvedValue(mockGroup);

      await groupService.addMember(mockGroupId, mockStrangerId, "group_admin");

      expect(mockGroup.members[1].role).toBe("group_admin");
    });

    it("19. debería lanzar ReferenceError si el usuario ya es miembro", async () => {
      const mockGroup = makeMockGroup();
      (Group.findById as jest.Mock).mockResolvedValue(mockGroup);

      await expect(
        groupService.addMember(mockGroupId, mockMemberId),
      ).rejects.toThrow("User is already a member of this group");
    });

    it("20. debería retornar null si el grupo no existe", async () => {
      (Group.findById as jest.Mock).mockResolvedValue(null);

      const result = await groupService.addMember(mockGroupId, mockStrangerId);

      expect(result).toBeNull();
    });
  });


  describe("removeMember", () => {
    it("21. debería eliminar correctamente a un miembro regular", async () => {
      const mockGroup = makeMockGroup();
      (Group.findById as jest.Mock).mockResolvedValue(mockGroup);

      await groupService.removeMember(mockGroupId, mockMemberId);

      expect(mockGroup.save).toHaveBeenCalled();
      expect(mockGroup.members).toHaveLength(1);
    });

    it("22. debería lanzar al intentar eliminar al creador ReferenceError al intentar eliminar al creador", async () => {
      const mockGroup = makeMockGroup();
      (Group.findById as jest.Mock).mockResolvedValue(mockGroup);

      await expect(
        groupService.removeMember(mockGroupId, mockCreatorId),
      ).rejects.toThrow("The group creator cannot be removed");
    });

    it("23. debería lanzar ReferenceError si el usuario no está en el grupo", async () => {
      const mockGroup = makeMockGroup();
      (Group.findById as jest.Mock).mockResolvedValue(mockGroup);

      await expect(
        groupService.removeMember(mockGroupId, mockStrangerId),
      ).rejects.toThrow("User is not a member of this group");
    });

    it("24. debería retornar null si el grupo no existe", async () => {
      (Group.findById as jest.Mock).mockResolvedValue(null);

      const result = await groupService.removeMember(mockGroupId, mockMemberId);

      expect(result).toBeNull();
    });

    it("25. no debería modificar el grupo si el usuario no era miembro", async () => {
      const mockGroup = makeMockGroup();
      (Group.findById as jest.Mock).mockResolvedValue(mockGroup);

      try {
        await groupService.removeMember(mockGroupId, mockStrangerId);
      } catch(e) {
        console.error(e)
      }

      expect(mockGroup.save).not.toHaveBeenCalled();
    });
  });
});