import React, { useState, useMemo, useCallback, useEffect } from 'react';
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
  }
};

type Language = 'en' | 'es';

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
                <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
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
                <div className="p-4 border-b dark:border-gray-700 flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">{t.settings}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800 dark:hover:text-gray-300"><CloseIcon /></button>
                </div>
                <div className="p-6 space-y-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t.language}</label>
                        <select value={settings.language} onChange={e => onUpdate('language', e.target.value)} className="w-full p-2 border rounded-md bg-white shadow-sm text-gray-800 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
                            <option value="es">Español</option>
                            <option value="en">English</option>
                        </select>
                    </div>
                     <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{t.currency}</label>
                        <select value={settings.currency} onChange={e => onUpdate('currency', e.target.value)} className="w-full p-2 border rounded-md bg-white shadow-sm text-gray-800 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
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

const App = () => {
  const [allData, setAllData] = useState<AllBudgetData>(initialData);
  const [currentMonth, setCurrentMonth] = useState('DEMO');
  
  const [language, setLanguage] = useState<Language>('es');
  const [currency, setCurrency] = useState<Currency>('USD');
  const [darkMode, setDarkMode] = useState(false);
  
  const [modalState, setModalState] = useState<ModalState>({ isOpen: false, type: null, mode: 'add', data: null });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  // Load settings and data from localStorage on initial render
  useEffect(() => {
    try {
      const savedData = localStorage.getItem('budgetAppData');
      if (savedData) setAllData(JSON.parse(savedData));

      const savedSettings = localStorage.getItem('budgetAppSettings');
      if (savedSettings) {
        const { language, currency, darkMode, month } = JSON.parse(savedSettings);
        setLanguage(language || 'es');
        setCurrency(currency || 'USD');
        setDarkMode(darkMode || false);
        setCurrentMonth(month || 'DEMO');
      }
    } catch (error) {
        console.error("Failed to parse from localStorage", error);
        setAllData(initialData); // Reset to default if data is corrupt
    }
  }, []);

  // Save settings and data to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('budgetAppData', JSON.stringify(allData));
    const settings = { language, currency, darkMode, month: currentMonth };
    localStorage.setItem('budgetAppSettings', JSON.stringify(settings));
  }, [allData, language, currency, darkMode, currentMonth]);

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
      setAllData(prev => ({...prev, [newMonth]: blankMonthData }));
    }
    setCurrentMonth(newMonth);
  };

  const formatCurrency = useCallback((amount: number) => {
    if (currency === 'BS') {
      return `Bs. ${amount.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    const locale = language === 'es' ? 'es-ES' : 'en-US';
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
  }, [currency, language]);
  
  const totals = useMemo(() => {
    const { incomes, bills, variableExpenseCategories, variableExpenses, savingGoals } = currentData;
    const totalExpectedIncome = incomes.reduce((sum, item) => sum + item.expected, 0);
    const totalRealIncome = incomes.reduce((sum, item) => sum + item.real, 0);
    const totalExpectedBills = bills.reduce((sum, item) => sum + item.expected, 0);
    const totalRealBills = bills.reduce((sum, item) => sum + item.real, 0);
    const totalExpectedVariable = variableExpenseCategories.reduce((sum, item) => sum + item.expected, 0);
    const totalRealVariable = variableExpenses.reduce((sum, item) => sum + item.amount, 0);
    const totalExpectedSavings = savingGoals.reduce((sum, item) => sum + item.expected, 0);
    const totalRealSavings = savingGoals.reduce((sum, item) => sum + item.real, 0);
    const totalExpectedExpenses = totalExpectedBills + totalExpectedVariable + totalExpectedSavings;
    const totalRealExpenses = totalRealBills + totalRealVariable + totalRealSavings;
    const expectedBalance = totalExpectedIncome - totalExpectedExpenses;
    const realBalance = totalRealIncome - totalRealExpenses;

    return { totalExpectedIncome, totalRealIncome, totalExpectedExpenses, totalRealExpenses, expectedBalance, realBalance, totalRealVariable, totalExpectedVariable };
  }, [currentData]);

  const variableCategoryTotals = useMemo(() => {
    return currentData.variableExpenseCategories.map(cat => {
        const spent = currentData.variableExpenses.filter(exp => exp.category === cat.name).reduce((sum, item) => sum + item.amount, 0);
        return { ...cat, spent, remaining: cat.expected - spent };
    })
  }, [currentData.variableExpenseCategories, currentData.variableExpenses]);

  const handleOpenModal = (type: EntryType, mode: 'add' | 'edit' = 'add', data: Entry | null = null) => {
    setModalState({ isOpen: true, type, mode, data });
  };
  const handleCloseModal = () => setModalState({ isOpen: false, type: null, mode: 'add', data: null });

  const handleSave = (formData: any) => {
    const { type, mode, data } = modalState;
    if (!type) return;

    const id = mode === 'add' ? `${type}-${Date.now()}` : data!.id;
    
    setAllData(prevAllData => {
        const newMonthData = { ...(prevAllData[currentMonth] || blankMonthData) };
        const newEntry = { ...formData, id };

        switch (type) {
            case 'income':
                newMonthData.incomes = mode === 'add' ? [...newMonthData.incomes, newEntry] : newMonthData.incomes.map(i => i.id === id ? newEntry : i);
                break;
            case 'bill':
                newMonthData.bills = mode === 'add' ? [...newMonthData.bills, newEntry] : newMonthData.bills.map(b => b.id === id ? newEntry : b);
                break;
            case 'variableCategory':
                 newMonthData.variableExpenseCategories = mode === 'add' ? [...newMonthData.variableExpenseCategories, newEntry] : newMonthData.variableExpenseCategories.map(vc => vc.id === id ? newEntry : vc);
                break;
            case 'variableExpense':
                 newMonthData.variableExpenses = mode === 'add' ? [...newMonthData.variableExpenses, newEntry] : newMonthData.variableExpenses.map(ve => ve.id === id ? newEntry : ve);
                break;
            case 'savingGoal':
                 newMonthData.savingGoals = mode === 'add' ? [...newMonthData.savingGoals, newEntry] : newMonthData.savingGoals.map(sg => sg.id === id ? newEntry : sg);
                break;
        }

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
        return { ...prevAllData, [currentMonth]: newMonthData };
    });
  };
  
  const handleSettingsUpdate = (key: string, value: any) => {
    if (key === 'language') setLanguage(value);
    if (key === 'currency') setCurrency(value);
    if (key === 'darkMode') setDarkMode(value);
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
        <div className="container mx-auto p-4 md:p-8">
            <header className="flex justify-between items-center mb-8 flex-wrap gap-4">
                <h1 className="text-4xl font-bold text-gray-700 dark:text-gray-200">{t.mainTitle}</h1>
                <div className="flex items-center space-x-4">
                    <div className="flex items-center space-x-2">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">{t.month}:</label>
                        <select value={currentMonth} onChange={handleMonthChange} className="p-2 border rounded-md bg-white shadow-sm text-gray-800 dark:bg-gray-700 dark:border-gray-600 dark:text-white">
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

            <main className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                <div className="space-y-8">
                    <Section title={t.sectionIncome} type="income" addLabel={t.addIncome}>
                        <table className="w-full text-left">
                            <thead><tr className="border-b dark:border-gray-700"><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thConcept}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thExpected}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thReal}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thActions}</th></tr></thead>
                            <tbody>{currentData.incomes.map(i => <tr key={i.id} className="border-b dark:border-gray-700"><td className="p-2 text-gray-800 dark:text-gray-300">{i.concept}</td><td className="p-2 text-gray-800 dark:text-gray-300">{formatCurrency(i.expected)}</td><td className="p-2 text-gray-800 dark:text-gray-300">{formatCurrency(i.real)}</td><td className="p-2 flex space-x-2"><button onClick={()=>handleOpenModal('income', 'edit', i)} className="text-blue-500 hover:text-blue-700"><EditIcon /></button><button onClick={()=>handleDelete('income', i.id)} className="text-red-500 hover:text-red-700"><TrashIcon /></button></td></tr>)}</tbody>
                        </table>
                    </Section>
                    <Section title={t.sectionBills} type="bill" addLabel={t.addBill}>
                        <table className="w-full text-left">
                            <thead><tr className="border-b dark:border-gray-700"><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thConcept}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thDue}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thAmount}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thPaid}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thActions}</th></tr></thead>
                            <tbody>{currentData.bills.map(b => <tr key={b.id} className="border-b dark:border-gray-700"><td className="p-2 text-gray-800 dark:text-gray-300">{b.concept}</td><td className="p-2 text-gray-800 dark:text-gray-300">{b.dueDate.substring(5)}</td><td className="p-2 text-gray-800 dark:text-gray-300">{formatCurrency(b.real || b.expected)}</td><td className="p-2"><input type="checkbox" checked={b.paid} readOnly className="h-4 w-4" /></td><td className="p-2 flex space-x-2"><button onClick={()=>handleOpenModal('bill', 'edit', b)} className="text-blue-500 hover:text-blue-700"><EditIcon /></button><button onClick={()=>handleDelete('bill', b.id)} className="text-red-500 hover:text-red-700"><TrashIcon /></button></td></tr>)}</tbody>
                        </table>
                    </Section>
                </div>

                <div className="space-y-8">
                     <Section title={t.sectionVariable}>
                        <div className="flex justify-between items-center mb-2">
                             <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-300">{t.variableCategoriesTitle}</h3>
                             <button onClick={() => handleOpenModal('variableCategory', 'add')} className="text-sm text-blue-600 hover:underline">{t.manageCategories}</button>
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
                             <thead><tr className="border-b dark:border-gray-700"><th className="p-1 font-semibold text-gray-600 dark:text-gray-400">{t.thDate}</th><th className="p-1 font-semibold text-gray-600 dark:text-gray-400">{t.thConcept}</th><th className="p-1 font-semibold text-gray-600 dark:text-gray-400">{t.thCategory}</th><th className="p-1 font-semibold text-gray-600 dark:text-gray-400 text-right">{t.thAmount}</th><th className="p-1 text-gray-600 dark:text-gray-400">{t.thActions}</th></tr></thead>
                             <tbody>{currentData.variableExpenses.map(v => <tr key={v.id} className="border-b dark:border-gray-700"><td className="p-1 text-gray-800 dark:text-gray-300">{v.date.substring(5)}</td><td className="p-1 text-gray-800 dark:text-gray-300">{v.concept}</td><td className="p-1 text-gray-500 dark:text-gray-400">{v.category}</td><td className="p-1 text-right font-mono text-gray-800 dark:text-gray-300">{formatCurrency(v.amount)}</td><td className="p-1 flex space-x-1"><button onClick={()=>handleOpenModal('variableExpense', 'edit', v)} className="text-blue-500 hover:text-blue-700"><EditIcon /></button><button onClick={()=>handleDelete('variableExpense', v.id)} className="text-red-500 hover:text-red-700"><TrashIcon /></button></td></tr>)}</tbody>
                        </table>
                    </Section>

                    <Section title={t.sectionSavings} type="savingGoal" addLabel={t.addSavingGoal}>
                        <table className="w-full text-left">
                             <thead><tr className="border-b dark:border-gray-700"><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thConcept}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thExpected}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thContributed}</th><th className="p-2 font-semibold text-gray-600 dark:text-gray-400">{t.thActions}</th></tr></thead>
                             <tbody>{currentData.savingGoals.map(s => <tr key={s.id} className="border-b dark:border-gray-700"><td className="p-2 text-gray-800 dark:text-gray-300">{s.concept}</td><td className="p-2 text-gray-800 dark:text-gray-300">{formatCurrency(s.expected)}</td><td className="p-2 text-gray-800 dark:text-gray-300">{formatCurrency(s.real)}</td><td className="p-2 flex space-x-2"><button onClick={()=>handleOpenModal('savingGoal', 'edit', s)} className="text-blue-500 hover:text-blue-700"><EditIcon /></button><button onClick={()=>handleDelete('savingGoal', s.id)} className="text-red-500 hover:text-red-700"><TrashIcon /></button></td></tr>)}</tbody>
                        </table>
                    </Section>
                </div>
            </main>
        </div>
    </div>
  );
};

export default App;
