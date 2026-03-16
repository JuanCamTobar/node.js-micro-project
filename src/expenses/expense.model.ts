import {Schema, model, Document, Types} from "mongoose";
import { CategoryInput, ExpenseInput } from "./expense.interface";

export interface CategoryDocument extends CategoryInput, Document {
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
} 

const categorySchema = new Schema({
  name: {type: String, required: true},
  icon: {type: String, required: false},
  groupId: {type: String, required: true},

}, { timestamps: true });

export interface ExpenseDocument extends ExpenseInput, Document {
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

const expenseSchema = new Schema({
  name: {type: String, required: true},
  amount: {type: Number, required: true},
  categoryId: {type: Types.ObjectId, ref: "Category", required: true},
  splitType: {type: String, enum: ["EQUAL", "PERCENTAGE"], required: true},
  splitDetails: [
    {
      userId: {type: String, required: true},
      amount: {type: Number, required: true},
    },
  ],
  paidBy: {type: String, required: true},
  groupId: {type: String, required: true},
  description: {type: String, required: false},

}, { timestamps: true });

export const ExpenseModel = model<ExpenseDocument>("Expense", expenseSchema);
export const CategoryModel = model<CategoryDocument>("Category", categorySchema);