import express, { Request, Response } from "express";
import { expenseController } from "./expense.controller";
import { auth } from "../auth";
import { isGroupAdmin, isMember, validateTotalValue, validateUsersInGroup } from "./expense.middleware";


export const expenseRouter = express.Router();

expenseRouter.post('/category',auth , isGroupAdmin, expenseController.createCategory);
expenseRouter.get('/category/:groupId', auth, isMember, expenseController.getAllCategoriesByGroupId);
expenseRouter.get('/category/:groupId/:name', auth, isMember ,expenseController.getCategorieByGroupIdByName);
expenseRouter.put('/category/:groupId/:categoryId', auth, isGroupAdmin, expenseController.updateCategory);
expenseRouter.delete('/category/:groupId/:categoryId', auth, isGroupAdmin, expenseController.deleteCategory);

expenseRouter.post('/', auth, isGroupAdmin, validateUsersInGroup, validateTotalValue, expenseController.createExpense);
expenseRouter.get('/:groupId', auth, isMember, expenseController.getAllExpensesByGroupId);
expenseRouter.get('/:groupId/category/:categoryId',  auth, isMember, expenseController.getAllExpensesByGroupByCategoryId);
expenseRouter.put('/:groupId/:expenseId', auth, isGroupAdmin, validateUsersInGroup, validateTotalValue, expenseController.updateExpense);
expenseRouter.delete('/:groupId/:expenseId', auth, isGroupAdmin, expenseController.deleteExpense);