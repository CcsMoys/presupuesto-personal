export interface Income {
  id: string;
  concept: string;
  expected: number;
  real: number;
}

export interface Bill {
  id: string;
  concept: string;
  expected: number;
  real: number;
  dueDate: string;
  paid: boolean;
}

// Represents the budget for a category
export interface VariableExpenseCategory {
    id: string;
    name: string;
    expected: number;
}

// Represents an individual transaction
export interface VariableExpense {
  id: string;
  concept: string;
  date: string;
  category: string; // This will be the name from VariableExpenseCategory
  amount: number;
  notes?: string;
}

export interface SavingGoal {
  id: string;
  concept: string;
  category: 'Ahorro' | 'Inversión';
  goal: number;
  expected: number; // Planned contribution for the month
  real: number;     // Actual contribution for the month
}

export type EntryType = 'income' | 'bill' | 'variableExpense' | 'savingGoal' | 'variableCategory';

export type Entry = Income | Bill | VariableExpense | SavingGoal | VariableExpenseCategory;

export interface ModalState {
    isOpen: boolean;
    type: EntryType | null;
    mode: 'add' | 'edit';
    data: Entry | null;
}

export type Currency = 'USD' | 'EUR' | 'BS';

export interface BudgetData {
  incomes: Income[];
  bills: Bill[];
  variableExpenseCategories: VariableExpenseCategory[];
  variableExpenses: VariableExpense[];
  savingGoals: SavingGoal[];
}

export interface AllBudgetData {
  [month: string]: BudgetData;
}

export interface Message {
  role: 'user' | 'model';
  content: string;
}