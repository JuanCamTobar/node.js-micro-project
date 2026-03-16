import { ExpenseModel, ExpenseDocument, CategoryDocument, CategoryModel  } from "./expense.model";
import { ExpenseInput, ExpenseUpdate, CategoryInput, CategoryUpdate } from "./expense.interface";
import { groupService } from "../groups/group.service";

export class ExpenseService {

    public getAllCategoriesByGroupId(groupId: string): Promise<CategoryDocument[] | null> {
        return CategoryModel.find({groupId});
    }

    public getCategorieByGroupIdByName(groupId: string, name: string): Promise<CategoryDocument | null> {
        return CategoryModel.findOne({groupId, name});
    }

    public async createCategory(categoryInput: CategoryInput): Promise<CategoryDocument> {
        const categoryExists: CategoryDocument | null = await this.getCategorieByGroupIdByName(categoryInput.groupId, categoryInput.name);
        if (categoryExists) {
            throw new Error("The Category with that name already exists");
        }
        const category = new CategoryModel(categoryInput);
        return category.save();
    }

    public async updateCategory(categoryId: string, categoryUpdate: CategoryUpdate): Promise<CategoryDocument | null> {
        return CategoryModel.findByIdAndUpdate(categoryId, categoryUpdate, {new: true});
    }

    public async deleteCategory(categoryId: string): Promise<CategoryDocument | null> {
        return CategoryModel.findByIdAndDelete(categoryId);   
    }

    public getAllExpensesByGroupId(groupId: string): Promise<ExpenseDocument[] | null> {
        return ExpenseModel.find({groupId});
    }

    public getAllExpensesByGroupByCategoryId(groupId: string, categoryId: string): Promise<ExpenseDocument[] | null> {
        return ExpenseModel.find({groupId, categoryId});
    }

    public async createExpense(expenseInput: ExpenseInput): Promise<ExpenseDocument> {
        const userIds: string[] = await groupService.findMembers(expenseInput.groupId);
        if (expenseInput.splitType === "EQUAL") {
            const splitAmount = expenseInput.amount / userIds.length;
            expenseInput.splitDetails = userIds.map((userId) => ({ userId, amount: splitAmount }));
        }

        const expense = new ExpenseModel(expenseInput);
        return expense.save();
    }

    public async updateExpense(expenseId: string, expenseUpdate: ExpenseUpdate): Promise<ExpenseDocument | null> {
        const existingExpense = await ExpenseModel.findById(expenseId);
        if (!existingExpense) {
            throw new Error("Expense not found");
        }

        const groupId = expenseUpdate.groupId ?? existingExpense.groupId;
        const amount = expenseUpdate.amount ?? existingExpense.amount;
        const splitType = expenseUpdate.splitType ?? existingExpense.splitType;

        const userIds: string[] = await groupService.findMembers(groupId);

        if (splitType === "EQUAL") {
            const splitAmount = amount / userIds.length;
            expenseUpdate.splitDetails = userIds.map((userId) => ({ userId, amount: splitAmount }));
        }

        return ExpenseModel.findByIdAndUpdate(expenseId, expenseUpdate, { new: true });
    }

    public async deleteExpense(expenseId: string): Promise<ExpenseDocument | null> {
        return ExpenseModel.findByIdAndDelete(expenseId);
    }

}
