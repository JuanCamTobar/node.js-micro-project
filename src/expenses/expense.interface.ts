export type expense_type = "EQUAL" | "PERCENTAGE";

export interface CategoryInput {
    name: string;
    icon?: string;
    groupId: string;
}

export interface CategoryUpdate {
    name?: string;
    icon?: string;
}

export interface SplitDetail {
    userId: string;
    amount: number;
}

export interface ExpenseInput {
    name: string;
    description: string;
    amount: number;
    paidBy: string; 
    groupId: string;
    splitType: expense_type;
    categoryId: string;
    splitDetails?: SplitDetail[];
}

export interface ExpenseUpdate {
    name?: string;
    description?: string;
    amount?: number;
    categoryId?: string;
    paidBy?: string; 
    groupId?: string;
    splitType?: expense_type;
    splitDetails?: SplitDetail[];
}