import { ExpenseService } from "../src/expenses/expense.service";
import { ExpenseModel, CategoryModel } from "../src/expenses/expense.model";
import { groupService } from "../src/groups/group.service";

jest.mock("../src/expenses/expense.model", () => {
  const CategoryModelMock = jest.fn();
  Object.assign(CategoryModelMock, {
    find: jest.fn(),
    findOne: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  });

  const ExpenseModelMock = jest.fn();
  Object.assign(ExpenseModelMock, {
    find: jest.fn(),
    findById: jest.fn(),
    findByIdAndUpdate: jest.fn(),
    findByIdAndDelete: jest.fn(),
  });

  return {
    ExpenseModel: ExpenseModelMock,
    CategoryModel: CategoryModelMock,
  };
});

jest.mock("../src/groups/group.service", () => ({
  groupService: {
    findMembers: jest.fn(),
  },
}));

describe("ExpenseService", () => {
  const expenseService = new ExpenseService();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockCategory = {
    _id: "cat1",
    name: "Food",
    groupId: "group1",
  };

  const mockExpense = {
    _id: "exp1",
    groupId: "group1",
    categoryId: "cat1",
    amount: 100,
    splitType: "EQUAL",
    splitDetails: [],
  };

  // ---------------- CATEGORY ----------------

  it("1. debería obtener todas las categorías de un grupo", async () => {
    (CategoryModel.find as jest.Mock).mockResolvedValue([mockCategory]);

    const result = await expenseService.getAllCategoriesByGroupId("group1");

    expect(CategoryModel.find).toHaveBeenCalledWith({ groupId: "group1" });
    expect(result).toEqual([mockCategory]);
  });

  it("2. debería obtener categoría por nombre y groupId", async () => {
    (CategoryModel.findOne as jest.Mock).mockResolvedValue(mockCategory);

    const result = await expenseService.getCategorieByGroupIdByName(
      "group1",
      "Food"
    );

    expect(CategoryModel.findOne).toHaveBeenCalledWith({
      groupId: "group1",
      name: "Food",
    });
    expect(result).toEqual(mockCategory);
  });

  it("3. debería crear una categoría si no existe", async () => {
    (CategoryModel.findOne as jest.Mock).mockResolvedValue(null);
  
    const saveMock = jest.fn().mockResolvedValue(mockCategory);
  
    (CategoryModel as unknown as jest.Mock).mockImplementation(() => ({
      save: saveMock,
    }));
  
    const result = await expenseService.createCategory({
      name: "Food",
      groupId: "group1",
    });
  
    expect(saveMock).toHaveBeenCalled();
    expect(result).toEqual(mockCategory);
  });

  it("4. debería lanzar error si la categoría ya existe", async () => {
    (CategoryModel.findOne as jest.Mock).mockResolvedValue(mockCategory);

    await expect(
      expenseService.createCategory({
        name: "Food",
        groupId: "group1",
      })
    ).rejects.toThrow("The Category with that name already exists");
  });

  it("5. debería actualizar categoría", async () => {
    (CategoryModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(
      mockCategory
    );

    const result = await expenseService.updateCategory("cat1", {
      name: "Updated",
    });

    expect(CategoryModel.findByIdAndUpdate).toHaveBeenCalledWith(
      "cat1",
      { name: "Updated" },
      { new: true }
    );

    expect(result).toEqual(mockCategory);
  });

  it("6. debería eliminar categoría", async () => {
    (CategoryModel.findByIdAndDelete as jest.Mock).mockResolvedValue(
      mockCategory
    );

    const result = await expenseService.deleteCategory("cat1");

    expect(CategoryModel.findByIdAndDelete).toHaveBeenCalledWith("cat1");
    expect(result).toEqual(mockCategory);
  });

  // ---------------- EXPENSES ----------------

  it("7. debería obtener todos los gastos por grupo", async () => {
    (ExpenseModel.find as jest.Mock).mockResolvedValue([mockExpense]);

    const result = await expenseService.getAllExpensesByGroupId("group1");

    expect(ExpenseModel.find).toHaveBeenCalledWith({ groupId: "group1" });
    expect(result).toEqual([mockExpense]);
  });

  it("8. debería obtener gastos por categoría", async () => {
    (ExpenseModel.find as jest.Mock).mockResolvedValue([mockExpense]);

    const result =
      await expenseService.getAllExpensesByGroupByCategoryId(
        "group1",
        "cat1"
      );

    expect(ExpenseModel.find).toHaveBeenCalledWith({
      groupId: "group1",
      categoryId: "cat1",
    });

    expect(result).toEqual([mockExpense]);
  });

  it("8b. debería crear expense con split PERCENTAGE sin recalcular splitDetails", async () => {
    (groupService.findMembers as jest.Mock).mockResolvedValue(["u1", "u2"]);

    const saveMock = jest.fn().mockResolvedValue(mockExpense);
    (ExpenseModel as unknown as jest.Mock).mockImplementation(() => ({
      save: saveMock,
    }));

    const result = await expenseService.createExpense({
      groupId: "group1",
      categoryId: "cat1",
      amount: 100,
      splitType: "PERCENTAGE",
      splitDetails: [{ userId: "u1", amount: 60 }, { userId: "u2", amount: 40 }],
      name: "Test",
      description: "",
      paidBy: "u1",
    } as any);

    expect(saveMock).toHaveBeenCalled();
    expect(result).toEqual(mockExpense);
    expect(groupService.findMembers).toHaveBeenCalledWith("group1");
  });

  it("9. debería crear expense con split EQUAL", async () => {
    (groupService.findMembers as jest.Mock).mockResolvedValue(["u1", "u2", "u3"]);
  
    const saveMock = jest.fn().mockResolvedValue(mockExpense);
  
    (ExpenseModel as unknown as jest.Mock).mockImplementation(() => ({
      save: saveMock,
    }));
  
    const result = await expenseService.createExpense({
      groupId: "group1",
      categoryId: "cat1",
      amount: 90,
      splitType: "EQUAL",
    } as any);
  
    expect(groupService.findMembers).toHaveBeenCalledWith("group1");
    expect(saveMock).toHaveBeenCalled();
    expect(result).toEqual(mockExpense);
  });

  it("10. debería actualizar expense recalculando split", async () => {
    (ExpenseModel.findById as jest.Mock).mockResolvedValue(mockExpense);

    (groupService.findMembers as jest.Mock).mockResolvedValue(["u1", "u2"]);

    (ExpenseModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(
      mockExpense
    );

    const result = await expenseService.updateExpense("exp1", {
      amount: 200,
      splitType: "EQUAL",
    });

    expect(ExpenseModel.findById).toHaveBeenCalledWith("exp1");
    expect(ExpenseModel.findByIdAndUpdate).toHaveBeenCalled();
    expect(result).toEqual(mockExpense);
  });

  it("10b. debería actualizar expense con split PERCENTAGE sin recalcular", async () => {
    const expenseWithPercent = {
      ...mockExpense,
      splitType: "PERCENTAGE" as const,
      splitDetails: [{ userId: "u1", amount: 70 }, { userId: "u2", amount: 30 }],
    };
    (ExpenseModel.findById as jest.Mock).mockResolvedValue(expenseWithPercent);
    (groupService.findMembers as jest.Mock).mockResolvedValue(["u1", "u2"]);
    (ExpenseModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(
      expenseWithPercent
    );

    const result = await expenseService.updateExpense("exp1", {
      amount: 300,
      splitType: "PERCENTAGE",
    });

    expect(groupService.findMembers).toHaveBeenCalledWith("group1");
    expect(ExpenseModel.findByIdAndUpdate).toHaveBeenCalledWith(
      "exp1",
      expect.objectContaining({ amount: 300, splitType: "PERCENTAGE" }),
      { new: true }
    );
    expect(result).toEqual(expenseWithPercent);
  });

  it("10c. debería actualizar expense usando valores existentes cuando no se proporcionan", async () => {
    (ExpenseModel.findById as jest.Mock).mockResolvedValue(mockExpense);
    (groupService.findMembers as jest.Mock).mockResolvedValue(["u1", "u2"]);
    (ExpenseModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(mockExpense);

    await expenseService.updateExpense("exp1", { name: "Solo nombre" } as any);

    expect(groupService.findMembers).toHaveBeenCalledWith("group1");
    expect(ExpenseModel.findByIdAndUpdate).toHaveBeenCalledWith(
      "exp1",
      expect.objectContaining({ name: "Solo nombre" }),
      { new: true }
    );
  });

  it("10d. debería actualizar expense usando groupId del update cuando se proporciona", async () => {
    (ExpenseModel.findById as jest.Mock).mockResolvedValue(mockExpense);
    (groupService.findMembers as jest.Mock).mockResolvedValue(["u1", "u2", "u3"]);
    (ExpenseModel.findByIdAndUpdate as jest.Mock).mockResolvedValue(mockExpense);

    await expenseService.updateExpense("exp1", {
      groupId: "group2",
      splitType: "EQUAL",
    });

    expect(groupService.findMembers).toHaveBeenCalledWith("group2");
  });

  it("11. debería lanzar error si el expense no existe", async () => {
    (ExpenseModel.findById as jest.Mock).mockResolvedValue(null);

    await expect(
      expenseService.updateExpense("exp1", { amount: 100 })
    ).rejects.toThrow("Expense not found");
  });

  it("12. debería eliminar expense", async () => {
    (ExpenseModel.findByIdAndDelete as jest.Mock).mockResolvedValue(
      mockExpense
    );

    const result = await expenseService.deleteExpense("exp1");

    expect(ExpenseModel.findByIdAndDelete).toHaveBeenCalledWith("exp1");
    expect(result).toEqual(mockExpense);
  });
});