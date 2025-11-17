
import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from "@google/genai";
import {
  Income,
  Bill,
  VariableExpense,
  SavingGoal,
  VariableExpenseCategory,
  Entry,
  EntryType,
  ModalState,
  Currency,
  BudgetData,
  AllBudgetData,
  Message,
} from './types';
import {
  initialIncomes,
  initialBills,
  initialVariableExpenses,
  initialSavingGoals,
  initialVariableExpenseCategories,
  PlusIcon,
  EditIcon,
  TrashIcon,
  CloseIcon,
  SettingsIcon,
  SparklesIcon,
  IncomeIcon,
  BillIcon,
  ExpenseIcon,
  SavingIcon,
} from './constants';

const translations = {
  en: {
    mainTitle: 'Monthly Budget',
    language: 'Language',
    currency: 'Currency',
    currencyUSD: 'USD ($)',
    currencyEUR: 'EUR (€)',
    currencyBS: 'BS (Bs.)',
    summaryIncome: 'Income',
    summaryExpenses: 'Expenses',
    summaryBalance: 'Balance',
    summaryVariable: 'Variable Spending',
    planned: 'Planned',
    sectionIncome: 'Income',
    sectionBills: 'Fixed Expenses (Bills)',
    sectionVariable: 'Variable Expenses',
    sectionSavings: 'Saving Goals',
    addIncome: 'Add Income',
    addBill: 'Add Bill',
    addSavingGoal: 'Add Goal',
    manageCategories: 'Manage Categories',
    addTransaction: 'Add Transaction',
    thConcept: 'Concept',
    thExpected: 'Expected',
    thReal: 'Real',
    thActions: '',
    thDue: 'Due',
    thAmount: 'Amount',
    thPaid: 'Paid',
    thContributed: 'Contributed',
    thDate: 'Date',
    thCategory: 'Category',
    thNotes: 'Notes',
    deleteConfirm: 'Are you sure you want to delete this item?',
    modalAdd: 'Add',
    modalEdit: 'Edit',
    modalIncome: 'Income',
    modalBill: 'Bill',
    modalVariableCategory: 'Variable Category',
    modalVariableExpense: 'Variable Expense',
    modalSavingGoal: 'Saving Goal',
    placeholderConcept: 'Concept',
    placeholderCategoryName: 'Category Name',
    placeholderExpected: 'Expected',
    placeholderReal: 'Real',
    placeholderBudgeted: 'Budgeted',
    placeholderAmount: 'Amount',
    placeholderNotes: 'Notes (optional)',
    placeholderGoal: 'Goal',
    labelPaid: 'Paid',
    selectCategory: 'Select Category',
    btnCancel: 'Cancel',
    btnSave: 'Save',
    variableCategoriesTitle: 'Categories',
    transactionsTitle: 'Transactions',
    month: 'Month',
    settings: 'Settings',
    darkMode: 'Dark Mode',
    financialOverview: 'Financial Overview',
    financialAssistant: 'Financial Assistant',
    analyzingFinances: 'Analyzing your finances...',
    askAQuestion: 'Ask a question...',
    send: 'Send',
    q1: 'Which category has the most spending?',
    q2: 'How can I reduce expenses?',
    q3: 'Summarize my financial health',
    initialAnalysisError: 'There was an error generating the initial analysis. Please try again.',
    analysisError: 'Sorry, I couldn\'t process your question. Please try again.',
    filteredIncomeTitle: 'Income Details',
    filteredExpensesTitle: 'Expense Details',
    btnCloseDetails: 'Close Details',
    dbErrorTitle: 'Database Connection Issue!',
  },
  es: {
    mainTitle: 'Presupuesto Mensual',
    language: 'Idioma',
    currency: 'Moneda',
    currencyUSD: 'Dólar (USD)',
    currencyEUR: 'Euro (EUR)',
    currencyBS: 'Bolívar (BS)',
    summaryIncome: 'Ingresos',
    summaryExpenses: 'Gastos',
    summaryBalance: 'Balance',
    summaryVariable: 'Gastos Variables',
    planned: 'Planificado',
    sectionIncome: 'Ingresos',
    sectionBills: 'Gastos Fijos (Facturas)',
    sectionVariable: 'Gastos Variables',
    sectionSavings: 'Metas de Ahorro',
    addIncome: 'Añadir Ingreso',
    addBill: 'Añadir Factura',
    addSavingGoal: 'Añadir Meta',
    manageCategories: 'Gestionar Categorías',
    addTransaction: 'Añadir Transacción',
    thConcept: 'Concepto',
    thExpected: 'Esperado',
    thReal: 'Real',
    thActions: '',
    thDue: 'Vencimiento',
    thAmount: 'Monto',
    thPaid: 'Pagado',
    thContributed: 'Contribuido',
    thDate: 'Fecha',
    thCategory: 'Categoría',
    thNotes: 'Notas',
    deleteConfirm: '¿Estás seguro de que quieres eliminar este elemento?',
    modalAdd: 'Añadir',
    modalEdit: 'Editar',
    modalIncome: 'Ingreso',
    modalBill: 'Factura',
    modalVariableCategory: 'Categoría Variable',
    modalVariableExpense: 'Gasto Variable',
    modalSavingGoal: 'Meta de Ahorro',
    placeholderConcept: 'Concepto',
    placeholderCategoryName: 'Nombre de Categoría',
    placeholderExpected: 'Esperado',
    placeholderReal: 'Real',
    placeholderBudgeted: 'Presupuestado',
    placeholderAmount: 'Monto',
    placeholderNotes: 'Notas (opcional)',
    placeholderGoal: 'Meta',
    labelPaid: 'Pagado',
    selectCategory: 'Seleccionar Categoría',
    btnCancel: 'Cancelar',
    btnSave: 'Guardar',
    variableCategoriesTitle: 'Categorías',
    transactionsTitle: 'Transacciones',
    month: 'Mes',
    settings: 'Ajustes',
    darkMode: 'Modo Oscuro',
    financialOverview: 'Visión General Financiera',
    financialAssistant: 'Asistente Financiero',
    analyzingFinances: 'Analizando tus finanzas...',
    askAQuestion: 'Haz una pregunta...',
    send: 'Enviar',
    q1: '¿En qué categoría gasto más?',
    q2: '¿Cómo puedo reducir gastos?',
    q3: 'Resumen de mi salud financiera',
    initialAnalysisError: 'Hubo un error al generar el análisis inicial. Por favor, intenta de nuevo.',
    analysisError: 'Lo siento, no pude procesar tu pregunta. Intenta de nuevo.',
    filteredIncomeTitle: 'Detalle de Ingresos',
    filteredExpensesTitle: 'Detalle de Gastos',
    btnCloseDetails: 'Cerrar Detalles',
    dbErrorTitle: '¡Problema de Conexión con la Base de Datos!',
  }
};

type Language = 'en' | 'es';

// Supabase configuration
const supabaseUrl = 'https://zygykvomlmrgsdpxzmrv.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp5Z3lrdm9tbG1yZ3NkcHh6bXJ2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjIzMTA2NDUsImV4cCI6MjA3Nzg4NjY0NX0.q-P9vw_a34vkJtKckJ6XAUxJjxXO6uWM_ueul5EnLr4';
const supabase = (window as any).supabase.createClient(supabaseUrl, supabaseKey);


const blankMonthData: BudgetData = {
  incomes: [],
  bills: [],
  variableExpenseCategories: [],
  variableExpenses: [],
  savingGoals: [],
};

const initialData: AllBudgetData = {
  'DEMO': {
    incomes: initialIncomes,
    bills: initialBills,
    variableExpenseCategories: initialVariableExpenseCategories,
    variableExpenses: initialVariableExpenses,
    savingGoals: initialSavingGoals,
  }
};

const formatSupabaseError = (error: any): string => {
    if (!error) return 'An unknown error occurred.';

    // Handle standard Error objects, which don't stringify well
    if (error instanceof Error) {
        let msg = error.message;
        // Check for Supabase-specific properties attached to the error
        if ((error as any).details) msg += `\n\nDetails: ${(error as any).details}`;
        if ((error as any).hint) msg += `\n\nHint: ${(error as any).hint}`;
        return msg;
    }

    if (typeof error === 'string') return error;

    // Handle plain objects that might be errors from Supabase
    if (typeof error === 'object' && error.message) {
        let msg = error.message;
        if (error.details) msg += `\n\nDetails: ${error.details}`;
        if (error.hint) msg += `\n\nHint: ${error.hint}`;
        return msg;
    }

    // Last resort
    try {
        const str = JSON.stringify(error);
        return str === '{}' ? 'Received an empty error object. Check the console for details.' : str;
    } catch {
        return 'Could not process the error object. Please check the console.';
    }
};

const getDefaultFormData = (type: EntryType | null) => {
    switch (type) {
        case 'income': return { concept: '', expected: 0, real: 0 };
        case 'bill': return { concept: '', expected: 0, real: 0, dueDate: new Date().toISOString().split('T')[0], paid: false };
        case 'variableCategory': return { name: '', expected: 0 };
        case 'variableExpense': return { concept: '', date: new Date().toISOString().split('T')[0], category: '', amount: 0, notes: '' };
        case 'savingGoal': return { concept: '', category: 'Ahorro', goal: 0, expected: 0, real: 0 };
        default: return {};
    }
};

const EntryModal = ({ modalState, onClose, onSave, categories, t }: { modalState: ModalState, onClose: () => void, onSave: (data: any) => void, categories: string[], t: (typeof translations)[Language] }) => {
    const { type, mode, data } = modalState;
    const [formData, setFormData] = useState<any>({});
    
    const inputClasses = "w-full p-2 border border-gray-300 rounded bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white dark:placeholder-gray-400";

    useEffect(() => {
        setFormData(data || getDefaultFormData(type));
    }, [data, type]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type: inputType } = e.target;
        const isCheckbox = inputType === 'checkbox';
        const isNumber = inputType === 'number';
        const { checked } = e.target as HTMLInputElement;

        setFormData(prev => ({
            ...prev,
            [name]: isCheckbox ? checked : isNumber ? parseFloat(value) || 0 : value,
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
    };

    const typeKey = `modal${type?.charAt(0).toUpperCase() + type?.slice(1)}` as keyof typeof t;
    const title = `${mode === 'add' ? t.modalAdd : t.modalEdit} ${t[typeKey] || ''}`;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4 transition-opacity">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-md">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 capitalize">{title}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-300">
                        <CloseIcon />
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
                    {'concept' in formData && <input type="text" name="concept" value={formData.concept} onChange={handleChange} placeholder={t.placeholderConcept} className={inputClasses} required />}
                    {'name' in formData && <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder={t.placeholderCategoryName} className={inputClasses} required />}
                    
                    {type === 'income' || type === 'bill' || type === 'savingGoal' ? (
                        <div className="grid grid-cols-2 gap-4">
                            <input type="number" step="0.01" name="expected" value={formData.expected} onChange={handleChange} placeholder={t.placeholderExpected} className={inputClasses} />
                            <input type="number" step="0.01" name="real" value={formData.real} onChange={handleChange} placeholder={t.placeholderReal} className={inputClasses} />
                        </div>
                    ) : null}

                    {type === 'variableCategory' && <input type="number" step="0.01" name="expected" value={formData.expected} onChange={handleChange} placeholder={t.placeholderBudgeted} className={inputClasses} />}
                    {type === 'variableExpense' && <input type="number" step="0.01" name="amount" value={formData.amount} onChange={handleChange} placeholder={t.placeholderAmount} className={inputClasses} required />}
                    
                    {type === 'bill' && (
                        <>
                            <input type="date" name="dueDate" value={formData.dueDate} onChange={handleChange} className={inputClasses} />
                            <label className="flex items-center space-x-2 cursor-pointer text-gray-800 dark:text-gray-300">
                                <input type="checkbox" name="paid" checked={formData.paid} onChange={handleChange} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                                <span>{t.labelPaid}</span>
                            </label>
                        </>
                    )}

                    {type === 'variableExpense' && (
                        <>
                           <input type="date" name="date" value={formData.date} onChange={handleChange} className={inputClasses} required />
                           <select name="category" value={formData.category} onChange={handleChange} className={inputClasses} required>
                               <option value="" disabled>{t.selectCategory}</option>
                               {categories.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                           </select>
                           <textarea name="notes" value={formData.notes} onChange={handleChange} placeholder={t.placeholderNotes} className={inputClasses} rows={2}></textarea>
                        </>
                    )}

                    {type === 'savingGoal' && (
                        <>
                           <select name="category" value={formData.category} onChange={handleChange} className={inputClasses}>
                               <option value="Ahorro">Ahorro</option>
                               <option value="Inversión">Inversión</option>
                           </select>
                           <input type="number" step="0.01" name="goal" value={formData.goal} onChange={handleChange} placeholder={t.placeholderGoal} className={inputClasses} />
                        </>
                    )}

                    <div className="pt-4 flex justify-end space-x-2">
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500">{t.btnCancel}</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">{t.btnSave}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const SettingsModal = ({ t, settings, onUpdate, onClose }: { t: any, settings: any, onUpdate: any, onClose: any }) => {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-sm">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">{t.settings}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-300"><CloseIcon /></button>
                </div>
                <div className="p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t.language}</label>
                        <select value={settings.language} onChange={e => onUpdate('language', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white shadow-sm text-gray-800 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                            <option value="es">Español</option>
                            <option value="en">English</option>
                        </select>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t.currency}</label>
                        <select value={settings.currency} onChange={e => onUpdate('currency', e.target.value)} className="w-full p-2 border border-gray-300 rounded-md bg-white shadow-sm text-gray-800 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                            <option value="USD">{t.currencyUSD}</option>
                            <option value="EUR">{t.currencyEUR}</option>
                            <option value="BS">{t.currencyBS}</option>
                        </select>
                    </div>
                    <div className="flex justify-between items-center">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t.darkMode}</label>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" checked={settings.darkMode} onChange={e => onUpdate('darkMode', e.target.checked)} className="sr-only peer" />
                          <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                        </label>
                    </div>
                </div>
            </div>
        </div>
    );
};

const FinancialAssistantModal = ({ isOpen, onClose, conversation, isLoading, onSendMessage, t }) => {
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }

    useEffect(scrollToBottom, [conversation, isLoading]);
    
    const handleSend = () => {
        if (input.trim()) {
            onSendMessage(input.trim());
            setInput('');
        }
    };

    const QuickQuestionButton = ({ question }) => (
        <button 
            onClick={() => onSendMessage(question)}
            className="text-sm text-blue-600 dark:text-blue-400 bg-blue-100 dark:bg-blue-900/50 rounded-full px-3 py-1 hover:bg-blue-200 dark:hover:bg-blue-800/50 transition-colors"
        >
            {question}
        </button>
    );

    return (
        <div className={`fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4 transition-opacity ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl h-[80vh] flex flex-col">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200 flex items-center gap-2">
                        <SparklesIcon /> {t.financialAssistant}
                    </h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-300"><CloseIcon /></button>
                </div>

                <div className="flex-1 p-6 overflow-y-auto space-y-4">
                    {conversation.map((msg, index) => (
                        <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-lg p-3 rounded-lg ${msg.role === 'user' ? 'bg-blue-500 text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200'}`}>
                                <div className="whitespace-pre-wrap">{msg.content}</div>
                            </div>
                        </div>
                    ))}
                    {isLoading && conversation.length === 0 && (
                        <div className="flex justify-center items-center h-full">
                            <div className="text-center text-gray-500 dark:text-gray-400">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
                                <p>{t.analyzingFinances}</p>
                            </div>
                        </div>
                    )}
                    {isLoading && conversation.length > 0 && (
                        <div className="flex justify-start">
                             <div className="max-w-lg p-3 rounded-lg bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200">
                                <div className="flex items-center space-x-2">
                                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse"></div>
                                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse delay-75"></div>
                                    <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse delay-150"></div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
                
                {!isLoading && conversation.length < 2 && (
                    <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex flex-wrap gap-2 justify-center">
                        <QuickQuestionButton question={t.q1} />
                        <QuickQuestionButton question={t.q2} />
                        <QuickQuestionButton question={t.q3} />
                    </div>
                )}

                <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex space-x-2">
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                            placeholder={t.askAQuestion}
                            className="flex-1 p-2 border border-gray-300 rounded-md bg-white text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            disabled={isLoading}
                        />
                        <button onClick={handleSend} className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-blue-400" disabled={isLoading}>{t.send}</button>
                    </div>
                </div>
            </div>
        </div>
    );
};

const QuickAddFAB = ({ onAdd, t }: { onAdd: (type: EntryType) => void, t: any }) => {
    const [isOpen, setIsOpen] = useState(false);

    // FIX: Replaced JSX.Element with React.ReactNode to resolve namespace issue.
    const buttons: { type: EntryType; label: string; icon: React.ReactNode; color: string; }[] = [
        { type: 'income', label: t.addIncome, icon: <IncomeIcon />, color: 'bg-green-500 hover:bg-green-600' },
        { type: 'bill', label: t.addBill, icon: <BillIcon />, color: 'bg-orange-500 hover:bg-orange-600' },
        { type: 'variableExpense', label: t.addTransaction, icon: <ExpenseIcon />, color: 'bg-purple-500 hover:bg-purple-600' },
        { type: 'savingGoal', label: t.addSavingGoal, icon: <SavingIcon />, color: 'bg-blue-500 hover:bg-blue-600' },
    ];

    return (
        <div className="relative flex flex-col items-center">
            {isOpen && (
                <div className="flex flex-col items-center space-y-3 mb-3">
                    {buttons.map((btn, index) => (
                       <div key={btn.type} className="group relative">
                            <button
                                onClick={() => { onAdd(btn.type); setIsOpen(false); }}
                                aria-label={btn.label}
                                className={`w-12 h-12 rounded-full text-white shadow-lg flex items-center justify-center transition-all duration-300 ease-in-out ${btn.color} transform opacity-0 translate-y-4 animate-fab-open`}
                                style={{ animationDelay: `${(buttons.length - 1 - index) * 50}ms` }}
                            >
                                {btn.icon}
                            </button>
                            <span className="absolute right-14 top-1/2 -translate-y-1/2 bg-gray-700 text-white text-xs rounded py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none">
                                {btn.label}
                            </span>
                       </div>
                    )).reverse()}
                </div>
            )}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="w-16 h-16 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-xl flex items-center justify-center transition-transform transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900"
                aria-label="Add new entry"
                aria-expanded={isOpen}
            >
               <div className={`transform transition-transform duration-300 ${isOpen ? 'rotate-45' : ''}`}>
                   <PlusIcon />
               </div>
            </button>
        </div>
    );
};

const App = () => {
  const [allData, setAllData] = useState<AllBudgetData>({});
  const [currentMonth, setCurrentMonth] = useState('DEMO');
  
  const [language, setLanguage] = useState<Language>('es');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [darkMode, setDarkMode] = useState(false);
  
  const [modalState, setModalState] = useState<ModalState>({ isOpen: false, type: null, mode: 'add', data: null });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isAssistantLoading, setIsAssistantLoading] = useState(false);
  const [conversation, setConversation] = useState<Message[]>([]);
  const [chatSession, setChatSession] = useState<Chat | null>(null);

  const [rechartsLoaded, setRechartsLoaded] = useState(false);
  const [chartFilter, setChartFilter] = useState<'Income' | 'Expenses' | null>(null);
  const [dbError, setDbError] = useState<string | null>(null);
  
  const updateSupabase = useCallback(async (month: string, data: BudgetData) => {
    setDbError(null);
    const { error } = await supabase.from('budgets').upsert({ month, data }, { onConflict: 'month' });
    if (error) {
      console.error('Error updating Supabase:', error);
      const detailedError = formatSupabaseError(error);
      let friendlyMessage;
      if (detailedError.toLowerCase().includes('failed to fetch')) {
        friendlyMessage = `Could not save data due to a network error. Please check your CORS settings in Supabase.`;
      } else {
        friendlyMessage = `Could not save data. (Reason: ${detailedError}). Please check your Row Level Security (RLS) policies to ensure write access is allowed.`;
      }
      setDbError(friendlyMessage);
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
        setDbError(null);
        const { data, error } = await supabase.from('budgets').select('*');
        if (error) {
            console.error('Error fetching data from Supabase:', error);
            const detailedError = formatSupabaseError(error);
            let friendlyMessage;
            if (detailedError.toLowerCase().includes('failed to fetch')) {
                friendlyMessage = `Could not connect to the database. This is commonly a CORS (Cross-Origin Resource Sharing) issue. 
                
To resolve this, please visit your Supabase project's dashboard, go to the **API Settings** page, and add the following URL to your **CORS Origins** configuration: \`${window.location.origin}\``;
            } else {
                friendlyMessage = `Could not load data. (Reason: ${detailedError}). This might be due to Row Level Security (RLS) on your 'budgets' table. Please ensure you have a policy that allows read access.`;
            }
            setDbError(friendlyMessage);
            setAllData(initialData); // Fallback to initial demo data so the app is still usable
            return;
        }
        
        if (data && data.length > 0) {
            const formattedData = data.reduce((acc, budget) => {
                acc[budget.month] = budget.data;
                return acc;
            }, {});
            setAllData(formattedData);
        } else {
            // No data in Supabase, initialize with demo and save it
            setAllData(initialData);
            await updateSupabase('DEMO', initialData['DEMO']);
        }
    };

    fetchData();

    const savedSettings = localStorage.getItem('budgetAppSettings');
    if (savedSettings) {
        try {
            const { language, currency, darkMode, month } = JSON.parse(savedSettings);
            setLanguage(language || 'es');
            setCurrency(currency || 'USD');
            setDarkMode(darkMode || false);
            setCurrentMonth(month || 'DEMO');
        } catch (e) {
            console.error("Failed to parse settings from localStorage", e);
        }
    }
  }, [updateSupabase]);

  useEffect(() => {
    // Save settings to localStorage, data is handled by Supabase
    const settings = { language, currency, darkMode, month: currentMonth };
    localStorage.setItem('budgetAppSettings', JSON.stringify(settings));
  }, [language, currency, darkMode, currentMonth]);


  useEffect(() => {
    if ((window as any).Recharts && (window as any).Recharts.ResponsiveContainer) {
      setRechartsLoaded(true);
      return;
    }
    const intervalId = setInterval(() => {
        if ((window as any).Recharts && (window as any).Recharts.ResponsiveContainer) {
            setRechartsLoaded(true);
            clearInterval(intervalId);
        }
    }, 100);
    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    if (darkMode) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);
  
  const t = translations[language];

  const currentData = useMemo(() => allData[currentMonth] || blankMonthData, [allData, currentMonth]);

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newMonth = e.target.value;
    if (!allData[newMonth]) {
      const newAllData = {...allData, [newMonth]: blankMonthData };
      setAllData(newAllData);
      updateSupabase(newMonth, blankMonthData);
    }
    setCurrentMonth(newMonth);
    setChartFilter(null);
  };

  const formatCurrency = useCallback((amount: number) => {
    if (currency === 'BS') {
      return `Bs. ${amount.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    const locale = language === 'es' ? 'es-ES' : 'en-US';
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
  }, [currency, language]);

  const variableCategoryTotals = useMemo(() => {
    return currentData.variableExpenseCategories.map(cat => {
        const spent = currentData.variableExpenses.filter(exp => exp.category === cat.name).reduce((sum, item) => sum + item.amount, 0);
        return { ...cat, spent, remaining: cat.expected - spent };
    })
  }, [currentData.variableExpenseCategories, currentData.variableExpenses]);
  
  const totals = useMemo(() => {
    const { incomes, bills, variableExpenses, savingGoals } = currentData;
    const totalExpectedIncome = incomes.reduce((sum, item) => sum + item.expected, 0);
    const totalRealIncome = incomes.reduce((sum, item) => sum + item.real, 0);
    const totalExpectedBills = bills.reduce((sum, item) => sum + item.expected, 0);
    const totalRealBills = bills.reduce((sum, item) => sum + item.real, 0);
    const totalExpectedVariable = variableCategoryTotals.reduce((sum, item) => sum + item.expected, 0);
    const totalRealVariable = variableExpenses.reduce((sum, item) => sum + item.amount, 0);
    const totalExpectedSavings = savingGoals.reduce((sum, item) => sum + item.expected, 0);
    const totalRealSavings = savingGoals.reduce((sum, item) => sum + item.real, 0);
    const totalExpectedExpenses = totalExpectedBills + totalExpectedVariable + totalExpectedSavings;
    const totalRealExpenses = totalRealBills + totalRealVariable + totalRealSavings;
    const expectedBalance = totalExpectedIncome - totalExpectedExpenses;
    const realBalance = totalRealIncome - totalRealExpenses;

    return { totalExpectedIncome, totalRealIncome, totalExpectedExpenses, totalRealExpenses, expectedBalance, realBalance, totalRealVariable, totalExpectedVariable };
  }, [currentData, variableCategoryTotals]);

  const chartData = useMemo(() => [
    { name: t.summaryIncome, [t.planned]: totals.totalExpectedIncome, Real: totals.totalRealIncome },
    { name: t.summaryExpenses, [t.planned]: totals.totalExpectedExpenses, Real: totals.totalRealExpenses },
  ], [totals, t]);

  const handleOpenModal = (type: EntryType, mode: 'add' | 'edit' = 'add', data: Entry | null = null) => setModalState({ isOpen: true, type, mode, data });
  const handleCloseModal = () => setModalState({ isOpen: false, type: null, mode: 'add', data: null });

  const handleSave = (formData: any) => {
    const { type, mode, data } = modalState;
    if (!type) return;

    setAllData(prevAllData => {
        const id = mode === 'add' ? `${type}-${Date.now()}` : data!.id;
        const newEntry = { ...formData, id };
        const newMonthData = { ...(prevAllData[currentMonth] || blankMonthData) };

        switch (type) {
            case 'income': newMonthData.incomes = mode === 'add' ? [...newMonthData.incomes, newEntry] : newMonthData.incomes.map(i => i.id === id ? newEntry : i); break;
            case 'bill': newMonthData.bills = mode === 'add' ? [...newMonthData.bills, newEntry] : newMonthData.bills.map(b => b.id === id ? newEntry : b); break;
            case 'variableCategory': newMonthData.variableExpenseCategories = mode === 'add' ? [...newMonthData.variableExpenseCategories, newEntry as VariableExpenseCategory] : newMonthData.variableExpenseCategories.map(vc => vc.id === id ? newEntry as VariableExpenseCategory : vc); break;
            case 'variableExpense': newMonthData.variableExpenses = mode === 'add' ? [...newMonthData.variableExpenses, newEntry] : newMonthData.variableExpenses.map(ve => ve.id === id ? newEntry : ve); break;
            case 'savingGoal': newMonthData.savingGoals = mode === 'add' ? [...newMonthData.savingGoals, newEntry] : newMonthData.savingGoals.map(sg => sg.id === id ? newEntry : sg); break;
        }

        updateSupabase(currentMonth, newMonthData);
        return { ...prevAllData, [currentMonth]: newMonthData };
    });
    handleCloseModal();
  };

  const handleDelete = (type: EntryType, id: string) => {
    if (!window.confirm(t.deleteConfirm)) return;
    setAllData(prevAllData => {
        const newMonthData = { ...(prevAllData[currentMonth] || blankMonthData) };
        switch (type) {
            case 'income': newMonthData.incomes = newMonthData.incomes.filter(i => i.id !== id); break;
            case 'bill': newMonthData.bills = newMonthData.bills.filter(b => b.id !== id); break;
            case 'variableCategory': newMonthData.variableExpenseCategories = newMonthData.variableExpenseCategories.filter(vc => vc.id !== id); break;
            case 'variableExpense': newMonthData.variableExpenses = newMonthData.variableExpenses.filter(ve => ve.id !== id); break;
            case 'savingGoal': newMonthData.savingGoals = newMonthData.savingGoals.filter(sg => sg.id !== id); break;
        }
        updateSupabase(currentMonth, newMonthData);
        return { ...prevAllData, [currentMonth]: newMonthData };
    });
  };
  
  const handleSettingsUpdate = (key: string, value: any) => {
    if (key === 'language') setLanguage(value);
    if (key === 'currency') setCurrency(value);
    if (key === 'darkMode') setDarkMode(value);
  };
  
  const getSystemInstruction = () => {
    return `Eres un asesor financiero experto y amigable que habla español. Tu tono debe ser alentador y positivo.
Analiza los datos del presupuesto de un usuario para el mes actual y proporciona un resumen claro y conciso de su situación financiera.
Usa markdown para formatear tu respuesta con títulos, listas y negritas para que sea fácil de leer.
Primero, ofrece un resumen general. Luego, destaca 2-3 puntos positivos (logros). Finalmente, identifica 2-3 áreas de mejora y ofrece sugerencias concretas y prácticas.
No inventes datos. Basa tu análisis únicamente en la información que se te proporciona en el siguiente mensaje.`;
  };

  const getFinancialDataPrompt = () => {
    const summary = `- Ingresos Planificados: ${formatCurrency(totals.totalExpectedIncome)}\n- Ingresos Reales: ${formatCurrency(totals.totalRealIncome)}\n- Gastos Planificados: ${formatCurrency(totals.totalExpectedExpenses)}\n- Gastos Reales: ${formatCurrency(totals.totalRealExpenses)}\n- Balance Real: ${formatCurrency(totals.realBalance)}`;
    const incomes = currentData.incomes.map(i => `- ${i.concept}: Esperado ${formatCurrency(i.expected)}, Real ${formatCurrency(i.real)}`).join('\n');
    const bills = currentData.bills.map(b => `- ${b.concept}: Esperado ${formatCurrency(b.expected)}, Real ${formatCurrency(b.real)}, ${b.paid ? 'Pagado' : 'Pendiente'}`).join('\n');
    const variable = variableCategoryTotals.map(c => `- ${c.name}: Presupuestado ${formatCurrency(c.expected)}, Gastado ${formatCurrency(c.spent)}`).join('\n');
    const savings = currentData.savingGoals.map(s => `- ${s.concept}: Esperado ${formatCurrency(s.expected)}, Aportado ${formatCurrency(s.real)}`).join('\n');
    
    return `Aquí están mis datos del presupuesto (Moneda: ${currency}):

**Resumen General:**
${summary}

**Detalle de Ingresos:**
${incomes || 'No hay datos de ingresos.'}

**Detalle de Gastos Fijos (Facturas):**
${bills || 'No hay datos de gastos fijos.'}

**Detalle de Gastos Variables (por categoría):**
${variable || 'No hay datos de gastos variables.'}

**Detalle de Metas de Ahorro:**
${savings || 'No hay datos de metas de ahorro.'}

Ahora, por favor, proporciona tu análisis.`.trim();
  };

  const handleOpenAssistant = async () => {
      setIsAssistantOpen(true);
      setIsAssistantLoading(true);
      setConversation([]);
      try {
          const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
          const chat = ai.chats.create({
              model: 'gemini-2.5-flash',
              config: {
                systemInstruction: getSystemInstruction(),
              }
          });
          setChatSession(chat);
          
          const response = await chat.sendMessage({ message: getFinancialDataPrompt() });
          
          setConversation([{ role: 'model', content: response.text }]);
      } catch (error) {
          console.error("Error getting financial analysis:", error);
          setConversation([{ role: 'model', content: t.initialAnalysisError }]);
      } finally {
          setIsAssistantLoading(false);
      }
  };

  const handleSendMessage = async (message: string) => {
      if (!chatSession || isAssistantLoading) return;
      const userMessage: Message = { role: 'user', content: message };
      setConversation(prev => [...prev, userMessage]);
      setIsAssistantLoading(true);
      try {
          const response = await chatSession.sendMessage({ message });
          const modelMessage: Message = { role: 'model', content: response.text };
          setConversation(prev => [...prev, modelMessage]);
      } catch (error) {
          console.error("Error sending message:", error);
          const errorMessage: Message = { role: 'model', content: t.analysisError };
          setConversation(prev => [...prev, errorMessage]);
      } finally {
          setIsAssistantLoading(false);
      }
  };

  const handleBarClick = (data: any) => {
    if (data && data.activeLabel) {
      let newFilter: 'Income' | 'Expenses' | null = null;
      if (data.activeLabel === t.summaryIncome) {
        newFilter = 'Income';
      } else if (data.activeLabel === t.summaryExpenses) {
        newFilter = 'Expenses';
      }
      
      if (newFilter) {
          setChartFilter(currentFilter => currentFilter === newFilter ? null : newFilter);
      }
    }
  };

  const renderFilteredTransactions = () => {
    if (!chartFilter) return null;

    let title = '';
    let content: React.ReactNode = null;

    if (chartFilter === 'Income') {
        title = t.filteredIncomeTitle;
        content = (
            <table className="w-full text-left">
                <thead><tr className="border-b border-gray-200 dark:border-gray-700"><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thConcept}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thExpected}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thReal}</th></tr></thead>
                <tbody>{currentData.incomes.map(i => <tr key={i.id} className="border-b border-gray-200 dark:border-gray-700"><td className="p-2 text-gray-800 dark:text-gray-300">{i.concept}</td><td className="p-2 text-gray-800 dark:text-gray-300">{formatCurrency(i.expected)}</td><td className="p-2 text-gray-800 dark:text-gray-300">{formatCurrency(i.real)}</td></tr>)}</tbody>
            </table>
        );
    } else {
        title = t.filteredExpensesTitle;
        content = (
            <div className="space-y-6">
                 <div>
                    <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2">{t.sectionBills}</h4>
                    <table className="w-full text-left">
                        <thead><tr className="border-b border-gray-200 dark:border-gray-700"><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thConcept}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thDue}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thAmount}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thPaid}</th></tr></thead>
                        <tbody>{currentData.bills.map(b => <tr key={b.id} className="border-b border-gray-200 dark:border-gray-700"><td className="p-2 text-gray-800 dark:text-gray-300">{b.concept}</td><td className="p-2 text-gray-800 dark:text-gray-300">{b.dueDate.substring(5)}</td><td className="p-2 text-gray-800 dark:text-gray-300">{formatCurrency(b.real || b.expected)}</td><td className="p-2"><input type="checkbox" checked={b.paid} readOnly className="h-4 w-4" /></td></tr>)}</tbody>
                    </table>
                 </div>
                 <div>
                    <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2">{t.sectionVariable}</h4>
                    <table className="w-full text-left text-sm">
                         <thead><tr className="border-b border-gray-200 dark:border-gray-700"><th className="p-1 font-semibold text-gray-600 dark:text-gray-400">{t.thDate}</th><th className="p-1 font-semibold text-gray-600 dark:text-gray-400">{t.thConcept}</th><th className="p-1 font-semibold text-gray-600 dark:text-gray-400">{t.thCategory}</th><th className="p-1 font-semibold text-gray-600 dark:text-gray-400 text-right">{t.thAmount}</th></tr></thead>
                         <tbody>{currentData.variableExpenses.map(v => <tr key={v.id} className="border-b border-gray-200 dark:border-gray-700"><td className="p-1 text-gray-800 dark:text-gray-300">{v.date.substring(5)}</td><td className="p-1 text-gray-800 dark:text-gray-300">{v.concept}</td><td className="p-1 text-gray-500 dark:text-gray-400">{v.category}</td><td className="p-1 text-right font-mono text-gray-800 dark:text-gray-300">{formatCurrency(v.amount)}</td></tr>)}</tbody>
                    </table>
                 </div>
                 <div>
                    <h4 className="text-lg font-semibold text-gray-700 dark:text-gray-200 mb-2">{t.sectionSavings}</h4>
                     <table className="w-full text-left">
                         <thead><tr className="border-b border-gray-200 dark:border-gray-700"><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thConcept}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thExpected}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thContributed}</th></tr></thead>
                         <tbody>{currentData.savingGoals.map(s => <tr key={s.id} className="border-b border-gray-200 dark:border-gray-700"><td className="p-2 text-gray-800 dark:text-gray-300">{s.concept}</td><td className="p-2 text-gray-800 dark:text-gray-300">{formatCurrency(s.expected)}</td><td className="p-2 text-gray-800 dark:text-gray-300">{formatCurrency(s.real)}</td></tr>)}</tbody>
                    </table>
                 </div>
            </div>
        );
    }

    return (
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow mt-8">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200">{title}</h3>
                <button onClick={() => setChartFilter(null)} className="flex items-center space-x-2 px-3 py-1.5 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-200 dark:hover:bg-gray-500 transition-colors text-sm">
                    <CloseIcon />
                    <span>{t.btnCloseDetails}</span>
                </button>
            </div>
            {content}
        </div>
    );
  };

  const months = ['DEMO', 'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

  const Section = ({ title, type, children, onAdd, addLabel = "Add" }: { title: string; type?: EntryType; children?: React.ReactNode; onAdd?: () => void; addLabel?: string; }) => (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold text-gray-700 dark:text-gray-200">{title}</h2>
            {type && <button onClick={onAdd || (() => handleOpenModal(type, 'add'))} className="flex items-center space-x-2 px-3 py-1.5 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors text-sm">
                <PlusIcon />
                <span>{addLabel}</span>
            </button>}
        </div>
        {children}
    </div>
  );

  return (
    <div className="bg-gray-50 dark:bg-gray-900 min-h-screen font-sans text-gray-800 dark:text-gray-300">
        {modalState.isOpen && <EntryModal modalState={modalState} onClose={handleCloseModal} onSave={handleSave} categories={currentData.variableExpenseCategories.map(c => c.name)} t={t} />}
        {isSettingsOpen && <SettingsModal t={t} settings={{ language, currency, darkMode }} onUpdate={handleSettingsUpdate} onClose={() => setIsSettingsOpen(false)} />}
        {isAssistantOpen && <FinancialAssistantModal isOpen={isAssistantOpen} onClose={() => setIsAssistantOpen(false)} conversation={conversation} isLoading={isAssistantLoading} onSendMessage={handleSendMessage} t={t} />}
        
        <div className="container mx-auto p-4 md:p-8">
            {dbError && (
                <div className="bg-red-100 dark:bg-red-900/30 border border-red-400 dark:border-red-600 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg relative mb-6" role="alert">
                    <strong className="font-bold">{t.dbErrorTitle}</strong>
                    <p className="block sm:inline mt-1 sm:mt-0 sm:ml-2 whitespace-pre-wrap">{dbError}</p>
                </div>
            )}
            <header className="flex justify-between items-center mb-8 flex-wrap gap-4">
                <h1 className="text-4xl font-bold text-gray-700 dark:text-gray-200">{t.mainTitle}</h1>
                <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t.month}:</label>
                        <select value={currentMonth} onChange={handleMonthChange} className="p-2 border border-gray-300 rounded-md bg-white shadow-sm text-gray-800 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                            {months.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                    </div>
                    <button onClick={() => setIsSettingsOpen(true)} className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"><SettingsIcon /></button>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow"><h3 className="text-gray-500 dark:text-gray-400">{t.summaryIncome}</h3><p className="text-2xl font-semibold text-green-600">{formatCurrency(totals.totalRealIncome)}</p><p className="text-sm text-gray-400 dark:text-gray-500">{t.planned}: {formatCurrency(totals.totalExpectedIncome)}</p></div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow"><h3 className="text-gray-500 dark:text-gray-400">{t.summaryExpenses}</h3><p className="text-2xl font-semibold text-red-600">{formatCurrency(totals.totalRealExpenses)}</p><p className="text-sm text-gray-400 dark:text-gray-500">{t.planned}: {formatCurrency(totals.totalExpectedExpenses)}</p></div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow"><h3 className="text-gray-500 dark:text-gray-400">{t.summaryBalance}</h3><p className={`text-2xl font-semibold ${totals.realBalance >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>{formatCurrency(totals.realBalance)}</p><p className="text-sm text-gray-400 dark:text-gray-500">{t.planned}: {formatCurrency(totals.expectedBalance)}</p></div>
                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow"><h3 className="text-gray-500 dark:text-gray-400">{t.summaryVariable}</h3><p className="text-2xl font-semibold text-purple-600">{formatCurrency(totals.totalRealVariable)}</p><p className="text-sm text-gray-400 dark:text-gray-500">Budget: {formatCurrency(totals.totalExpectedVariable)}</p></div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow mb-8">
                <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-200 mb-4">{t.financialOverview}</h3>
                {rechartsLoaded ? (() => {
                    const { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } = (window as any).Recharts;
                    return (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={chartData} margin={{ top: 5, right: 20, left: 30, bottom: 5 }} onClick={handleBarClick}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={darkMode ? "rgba(107, 114, 128, 0.3)" : "rgba(209, 213, 219, 0.5)"} />
                                <XAxis dataKey="name" stroke={darkMode ? "#9ca3af" : "#4b5563"} />
                                <YAxis tickFormatter={(value) => formatCurrency(value as number).replace(/(\.00|,00)/, '')} stroke={darkMode ? "#9ca3af" : "#4b5563"} width={80} />
                                <Tooltip contentStyle={{ backgroundColor: darkMode ? '#374151' : '#ffffff', border: '1px solid', borderColor: darkMode ? '#4b5563' : '#e5e7eb', borderRadius: '0.5rem' }} cursor={{ fill: darkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.05)' }} formatter={(value: number) => formatCurrency(value)} />
                                <Legend />
                                <Bar dataKey={t.planned} fill="#3b82f6" name={t.planned} radius={[4, 4, 0, 0]} />
                                <Bar dataKey="Real" fill="#22c55e" name={t.thReal} radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    );
                })() : (
                    <div style={{ width: '100%', height: 300 }} className="flex justify-center items-center text-gray-500 dark:text-gray-400">
                        Loading chart...
                    </div>
                )}
                {renderFilteredTransactions()}
            </div>

            <main className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-8">
                    <Section title={t.sectionIncome} type="income" addLabel={t.addIncome}>
                        <table className="w-full text-left">
                            <thead><tr className="border-b border-gray-200 dark:border-gray-700"><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thConcept}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thExpected}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thReal}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thActions}</th></tr></thead>
                            <tbody>{currentData.incomes.map(i => <tr key={i.id} className="border-b border-gray-200 dark:border-gray-700"><td className="p-2 text-gray-800 dark:text-gray-300">{i.concept}</td><td className="p-2 text-gray-800 dark:text-gray-300">{formatCurrency(i.expected)}</td><td className="p-2 text-gray-800 dark:text-gray-300">{formatCurrency(i.real)}</td><td className="p-2 flex space-x-2"><button onClick={()=>handleOpenModal('income', 'edit', i)} className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"><EditIcon /></button><button onClick={()=>handleDelete('income', i.id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"><TrashIcon /></button></td></tr>)}</tbody>
                        </table>
                    </Section>
                    <Section title={t.sectionBills} type="bill" addLabel={t.addBill}>
                        <table className="w-full text-left">
                            <thead><tr className="border-b border-gray-200 dark:border-gray-700"><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thConcept}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thDue}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thAmount}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thPaid}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thActions}</th></tr></thead>
                            <tbody>{currentData.bills.map(b => <tr key={b.id} className="border-b border-gray-200 dark:border-gray-700"><td className="p-2 text-gray-800 dark:text-gray-300">{b.concept}</td><td className="p-2 text-gray-800 dark:text-gray-300">{b.dueDate.substring(5)}</td><td className="p-2 text-gray-800 dark:text-gray-300">{formatCurrency(b.real || b.expected)}</td><td className="p-2"><input type="checkbox" checked={b.paid} readOnly className="h-4 w-4" /></td><td className="p-2 flex space-x-2"><button onClick={()=>handleOpenModal('bill', 'edit', b)} className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"><EditIcon /></button><button onClick={()=>handleDelete('bill', b.id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"><TrashIcon /></button></td></tr>)}</tbody>
                        </table>
                    </Section>
                </div>

                <div className="space-y-8">
                     <Section title={t.sectionVariable}>
                        <div className="flex justify-between items-center mb-2">
                             <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-300">{t.variableCategoriesTitle}</h3>
                             <button onClick={() => handleOpenModal('variableCategory', 'add')} className="text-sm text-blue-600 dark:text-blue-400 hover:underline">{t.manageCategories}</button>
                        </div>
                        <div className="space-y-3 mb-6">
                            {variableCategoryTotals.map(cat => {
                                const percentage = cat.expected > 0 ? (cat.spent / cat.expected) * 100 : 0;
                                return (
                                <div key={cat.id}>
                                    <div className="flex justify-between items-center text-sm mb-1 text-gray-800 dark:text-gray-300">
                                        <p>{cat.name}</p>
                                        <p className="font-mono">{formatCurrency(cat.spent)} / {formatCurrency(cat.expected)}</p>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2.5 dark:bg-gray-700"><div className="bg-purple-600 h-2.5 rounded-full" style={{ width: `${Math.min(percentage, 100)}%` }}></div></div>
                                </div>
                            )})}
                        </div>
                        <div className="flex justify-between items-center mb-2 mt-6">
                             <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-300">{t.transactionsTitle}</h3>
                             <button onClick={() => handleOpenModal('variableExpense', 'add')} className="flex items-center space-x-1 px-2 py-1 bg-purple-500 text-white rounded-md hover:bg-purple-600 transition-colors text-xs"><PlusIcon/><span>{t.modalAdd}</span></button>
                        </div>
                        <table className="w-full text-left text-sm">
                             <thead><tr className="border-b border-gray-200 dark:border-gray-700"><th className="p-1 font-semibold text-gray-600 dark:text-gray-400">{t.thDate}</th><th className="p-1 font-semibold text-gray-600 dark:text-gray-400">{t.thConcept}</th><th className="p-1 font-semibold text-gray-600 dark:text-gray-400">{t.thCategory}</th><th className="p-1 font-semibold text-gray-600 dark:text-gray-400 text-right">{t.thAmount}</th><th className="p-1 text-gray-600 dark:text-gray-400">{t.thActions}</th></tr></thead>
                             <tbody>{currentData.variableExpenses.map(v => <tr key={v.id} className="border-b border-gray-200 dark:border-gray-700"><td className="p-1 text-gray-800 dark:text-gray-300">{v.date.substring(5)}</td><td className="p-1 text-gray-800 dark:text-gray-300">{v.concept}</td><td className="p-1 text-gray-500 dark:text-gray-400">{v.category}</td><td className="p-1 text-right font-mono text-gray-800 dark:text-gray-300">{formatCurrency(v.amount)}</td><td className="p-1 flex space-x-1"><button onClick={()=>handleOpenModal('variableExpense', 'edit', v)} className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"><EditIcon /></button><button onClick={()=>handleDelete('variableExpense', v.id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"><TrashIcon /></button></td></tr>)}</tbody>
                        </table>
                    </Section>

                    <Section title={t.sectionSavings} type="savingGoal" addLabel={t.addSavingGoal}>
                        <table className="w-full text-left">
                             <thead><tr className="border-b border-gray-200 dark:border-gray-700"><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thConcept}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thExpected}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thContributed}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thActions}</th></tr></thead>
                             <tbody>{currentData.savingGoals.map(s => <tr key={s.id} className="border-b border-gray-200 dark:border-gray-700"><td className="p-2 text-gray-800 dark:text-gray-300">{s.concept}</td><td className="p-2 text-gray-800 dark:text-gray-300">{formatCurrency(s.expected)}</td><td className="p-2 text-gray-800 dark:text-gray-300">{formatCurrency(s.real)}</td><td className="p-2 flex space-x-2"><button onClick={()=>handleOpenModal('savingGoal', 'edit', s)} className="text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"><EditIcon /></button><button onClick={()=>handleDelete('savingGoal', s.id)} className="text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"><TrashIcon /></button></td></tr>)}</tbody>
                        </table>
                    </Section>
                </div>
            </main>
        </div>
        <div className="fixed bottom-6 right-6 z-40 flex flex-col-reverse items-center space-y-4 space-y-reverse">
            <button
                onClick={handleOpenAssistant}
                className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-full p-4 shadow-lg transition-transform transform hover:scale-110 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 dark:focus:ring-offset-gray-900 flex items-center justify-center"
                aria-label={t.financialAssistant}
            >
                <SparklesIcon />
            </button>
            <QuickAddFAB onAdd={(type) => handleOpenModal(type, 'add')} t={t} />
        </div>
    </div>
  );
};

export default App;
