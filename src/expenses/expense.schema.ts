import {object, string, number, array} from "zod";

export const categorySchema: any = object({
  name: string({ error: "Category name is required" }).min(1),
  icon: string().optional(), 
  groupId: string({ error: "groupId is required" }),
})


export const expenseSchema: any = object({
  name: string({ error: "Expense name is required" }).min(1),
  description: string({ error: "Description is required" })
    .min(3, "Description must be at least 3 characters")
    .max(100),
  amount: number({ error: "Amount is required" })
    .positive("Amount must be greater than zero"),
  paidBy: string({ error: "Payer userId is required" }), 
  groupId: string({ error: "groupId is required" }),
  categoryId: string({ error: "categoryId is required" }),
  splitDetails: array(
    object({
      userId: string(),
      amount: number().positive(),
    })
  ).optional(),
});

