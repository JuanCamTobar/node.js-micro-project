import {Request, Response} from "express";
import { ExpenseService } from "./expense.service";
import { CategoryInput, CategoryUpdate, ExpenseInput, ExpenseUpdate } from "./expense.interface";
import { CategoryDocument, ExpenseDocument } from "./expense.model";

export class ExpenseController {
    public async getAllCategoriesByGroupId(req: Request, res: Response): Promise<void> {
        try {
            const groupId: string = req.params.groupId as string || req.query.groupId as string;
            const categories: CategoryDocument[] | null = await new ExpenseService().getAllCategoriesByGroupId(groupId);
            res.status(200).json(categories);
        } catch (error: any) {
            console.error("Error fetching categories:", error);
            res.status(500).json({ error: error.message });
        }
    }

    public async getCategorieByGroupIdByName(req: Request, res: Response): Promise<void> {
        try {
            const groupId: string = req.params.groupId as string || req.query.groupId as string;
            const name: string = req.params.name as string || req.query.name as string;
            const category: CategoryDocument | null = await new ExpenseService().getCategorieByGroupIdByName(groupId, name);
            res.status(200).json(category);
        } catch (error: any) {
            console.error("Error fetching category:", error);
            res.status(500).json({ error: error.message });
        }
    }

    public async createCategory(req: Request, res: Response): Promise<void> {
        try {
            const categoryInput: CategoryInput = req.body;
            const category: CategoryDocument = await new ExpenseService().createCategory(categoryInput);
            res.status(201).json(category);
        } catch (error: any) {
            console.error("Error creating category:", error);
            res.status(500).json({ error: error.message });
        }
    }

    public async updateCategory(req: Request, res: Response): Promise<void> {
        try {
            const groupId: string = req.params.groupId as string;
            const categoryId: string = req.params.categoryId as string;
            const categoryUpdate: CategoryUpdate = req.body;
            const category: CategoryDocument | null = await new ExpenseService().updateCategory(categoryId, categoryUpdate);
            res.status(200).json(category);
        } catch (error: any) {
            console.error("Error updating category:", error);
            res.status(500).json({ error: error.message });
        }
    }

    public async deleteCategory(req: Request, res: Response): Promise<void> {
        try {
            const groupId: string = req.params.groupId as string;
            const categoryId: string = req.params.categoryId as string;
            const category: CategoryDocument | null = await new ExpenseService().deleteCategory(categoryId);
            res.status(200).json(category);
        } catch (error: any) {
            console.error("Error deleting category:", error);
            res.status(500).json({ error: error.message });
        }
    }

    public async getAllExpensesByGroupId(req: Request, res: Response): Promise<void> {
        try {
            const groupId: string = req.params.groupId as string || req.query.groupId as string;
            const expenses: ExpenseDocument[] | null = await new ExpenseService().getAllExpensesByGroupId(groupId);
            res.status(200).json(expenses);
        } catch (error: any) {
            console.error("Error fetching expenses:", error);
            res.status(500).json({ error: error.message });
        }
    }

    public async getAllExpensesByGroupByCategoryId(req: Request, res: Response): Promise<void> {
        try {
            const groupId: string = req.params.groupId as string || req.query.groupId as string;
            const categoryId: string = req.params.categoryId as string || req.query.categoryId as string;
            const expenses: ExpenseDocument[] | null = await new ExpenseService().getAllExpensesByGroupByCategoryId(groupId, categoryId);
            res.status(200).json(expenses);
        } catch (error: any) {
            console.error("Error fetching expenses:", error);
            res.status(500).json({ error: error.message });
        }
    }

    public async createExpense(req: Request, res: Response): Promise<void> {
        try {
            const expenseInput: ExpenseInput = req.body;
            const expense: ExpenseDocument = await new ExpenseService().createExpense(expenseInput);
            res.status(201).json(expense);
        } catch (error: any) {
            console.error("Error creating expense:", error);
            res.status(500).json({ error: error.message });
        }
    }

    public async updateExpense(req: Request, res: Response): Promise<void> {
        try {
            const groupId: string = req.params.groupId as string;
            const expenseId: string = req.params.expenseId as string;
            const expenseUpdate: ExpenseUpdate = req.body;
            const expense: ExpenseDocument | null = await new ExpenseService().updateExpense(expenseId, expenseUpdate);
            res.status(200).json(expense);
        } catch (error: any) {
            console.error("Error updating expense:", error);
            res.status(500).json({ error: error.message });
        }
    }   

    public async deleteExpense(req: Request, res: Response): Promise<void> {
        try {
            const groupId: string = req.params.groupId as string;
            const expenseId: string = req.params.expenseId as string;
            const expense: ExpenseDocument | null = await new ExpenseService().deleteExpense(expenseId);
            res.status(200).json(expense);
        } catch (error: any) {
            console.error("Error deleting expense:", error);
            res.status(500).json({ error: error.message });
        }
    }

}

export const expenseController = new ExpenseController();