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
  }
};

type Language = 'en' | 'es';

// Helper to get default form data for a new entry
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


// Modal Component for adding/editing entries
const EntryModal = ({ modalState, onClose, onSave, categories, lang, t }: { modalState: ModalState, onClose: () => void, onSave: (data: any) => void, categories: string[], lang: Language, t: (typeof translations)[Language] }) => {
    const { type, mode, data } = modalState;
    const [formData, setFormData] = useState<any>({});
    
    const inputClasses = "w-full p-2 border border-gray-300 rounded bg-white text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500";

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
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                <div className="p-4 border-b flex justify-between items-center">
                    <h2 className="text-xl font-semibold text-gray-800 capitalize">{title}</h2>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-800">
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
                            <label className="flex items-center space-x-2 cursor-pointer text-gray-800">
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
                        <button type="button" onClick={onClose} className="px-4 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300">{t.btnCancel}</button>
                        <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">{t.btnSave}</button>
                    </div>
                </form>
            </div>
        </div>
    );
};

const App = () => {
  const [incomes, setIncomes] = useState<Income[]>(initialIncomes);
  const [bills, setBills] = useState<Bill[]>(initialBills);
  const [variableExpenseCategories, setVariableExpenseCategories] = useState<VariableExpenseCategory[]>(initialVariableExpenseCategories);
  const [variableExpenses, setVariableExpenses] = useState<VariableExpense[]>(initialVariableExpenses);
  const [savingGoals, setSavingGoals] = useState<SavingGoal[]>(initialSavingGoals);
  const [currency, setCurrency] = useState<Currency>('USD');
  const [language, setLanguage] = useState<Language>('es');
  const [modalState, setModalState] = useState<ModalState>({ isOpen: false, type: null, mode: 'add', data: null });
  
  const t = translations[language];

  const formatCurrency = useCallback((amount: number) => {
    if (currency === 'BS') {
      return `Bs. ${amount.toLocaleString('es-VE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    }
    const locale = language === 'es' ? 'es-ES' : 'en-US';
    return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(amount);
  }, [currency, language]);
  
  const totals = useMemo(() => {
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
  }, [incomes, bills, variableExpenses, savingGoals, variableExpenseCategories]);

  const variableCategoryTotals = useMemo(() => {
    return variableExpenseCategories.map(cat => {
        const spent = variableExpenses.filter(exp => exp.category === cat.name).reduce((sum, item) => sum + item.amount, 0);
        return { ...cat, spent, remaining: cat.expected - spent };
    })
  }, [variableExpenseCategories, variableExpenses]);

  const handleOpenModal = (type: EntryType, mode: 'add' | 'edit' = 'add', data: Entry | null = null) => {
    setModalState({ isOpen: true, type, mode, data });
  };
  const handleCloseModal = () => setModalState({ isOpen: false, type: null, mode: 'add', data: null });

  const handleSave = (formData: any) => {
    const { type, mode, data } = modalState;
    if (!type) return;

    const id = mode === 'add' ? `${type}-${Date.now()}` : data!.id;
    const newEntry = { ...formData, id };
    
    switch (type) {
        case 'income': setIncomes(prev => mode === 'add' ? [...prev, newEntry] : prev.map(i => i.id === id ? newEntry : i)); break;
        case 'bill': setBills(prev => mode === 'add' ? [...prev, newEntry] : prev.map(b => b.id === id ? newEntry : b)); break;
        case 'variableCategory': setVariableExpenseCategories(prev => mode === 'add' ? [...prev, newEntry] : prev.map(vc => vc.id === id ? newEntry : vc)); break;
        case 'variableExpense': setVariableExpenses(prev => mode === 'add' ? [...prev, newEntry] : prev.map(ve => ve.id === id ? newEntry : ve)); break;
        case 'savingGoal': setSavingGoals(prev => mode === 'add' ? [...prev, newEntry] : prev.map(sg => sg.id === id ? newEntry : sg)); break;
    }
    handleCloseModal();
  };

  const handleDelete = (type: EntryType, id: string) => {
    if (!window.confirm(t.deleteConfirm)) return;
    switch (type) {
        case 'income': setIncomes(prev => prev.filter(i => i.id !== id)); break;
        case 'bill': setBills(prev => prev.filter(b => b.id !== id)); break;
        case 'variableCategory': setVariableExpenseCategories(prev => prev.filter(vc => vc.id !== id)); break;
        case 'variableExpense': setVariableExpenses(prev => prev.filter(ve => ve.id !== id)); break;
        case 'savingGoal': setSavingGoals(prev => prev.filter(sg => sg.id !== id)); break;
    }
  };

  const Section = ({ title, type, children, onAdd, addLabel = "Add" }: { title: string; type?: EntryType; children?: React.ReactNode; onAdd?: () => void; addLabel?: string; }) => (
    <div className="bg-white rounded-lg shadow p-6">
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-semibold text-gray-700">{title}</h2>
            {type && <button onClick={onAdd || (() => handleOpenModal(type, 'add'))} className="flex items-center space-x-2 px-3 py-1.5 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors text-sm">
                <PlusIcon />
                <span>{addLabel}</span>
            </button>}
        </div>
        {children}
    </div>
  );

  return (
    <div className="bg-gray-50 min-h-screen font-sans text-gray-800">
        {modalState.isOpen && <EntryModal modalState={modalState} onClose={handleCloseModal} onSave={handleSave} categories={variableExpenseCategories.map(c => c.name)} lang={language} t={t} />}
        <div className="container mx-auto p-4 md:p-8">
            <header className="flex justify-between items-center mb-8 flex-wrap gap-4">
                <h1 className="text-4xl font-bold text-gray-700">{t.mainTitle}</h1>
                <div className="flex items-center space-x-4">
                    <select value={language} onChange={e => setLanguage(e.target.value as Language)} className="p-2 border rounded-md bg-white shadow-sm text-gray-800">
                        <option value="es">Español</option>
                        <option value="en">English</option>
                    </select>
                    <select value={currency} onChange={e => setCurrency(e.target.value as Currency)} className="p-2 border rounded-md bg-white shadow-sm text-gray-800">
                        <option value="USD">{t.currencyUSD}</option>
                        <option value="EUR">{t.currencyEUR}</option>
                        <option value="BS">{t.currencyBS}</option>
                    </select>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow"><h3 className="text-gray-500">{t.summaryIncome}</h3><p className="text-2xl font-semibold text-green-600">{formatCurrency(totals.totalRealIncome)}</p><p className="text-sm text-gray-400">{t.planned}: {formatCurrency(totals.totalExpectedIncome)}</p></div>
                <div className="bg-white p-6 rounded-lg shadow"><h3 className="text-gray-500">{t.summaryExpenses}</h3><p className="text-2xl font-semibold text-red-600">{formatCurrency(totals.totalRealExpenses)}</p><p className="text-sm text-gray-400">{t.planned}: {formatCurrency(totals.totalExpectedExpenses)}</p></div>
                <div className="bg-white p-6 rounded-lg shadow"><h3 className="text-gray-500">{t.summaryBalance}</h3><p className={`text-2xl font-semibold ${totals.realBalance >= 0 ? 'text-blue-600' : 'text-orange-600'}`}>{formatCurrency(totals.realBalance)}</p><p className="text-sm text-gray-400">{t.planned}: {formatCurrency(totals.expectedBalance)}</p></div>
                <div className="bg-white p-6 rounded-lg shadow"><h3 className="text-gray-500">{t.summaryVariable}</h3><p className="text-2xl font-semibold text-purple-600">{formatCurrency(totals.totalRealVariable)}</p><p className="text-sm text-gray-400">Budget: {formatCurrency(totals.totalExpectedVariable)}</p></div>
            </div>

            <main className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
                <div className="space-y-8">
                    <Section title={t.sectionIncome} type="income" addLabel={t.addIncome}>
                        <table className="w-full text-left">
                            <thead><tr className="border-b"><th className="p-2 font-semibold text-gray-600">{t.thConcept}</th><th className="p-2 font-semibold text-gray-600">{t.thExpected}</th><th className="p-2 font-semibold text-gray-600">{t.thReal}</th><th className="p-2 font-semibold text-gray-600">{t.thActions}</th></tr></thead>
                            <tbody>{incomes.map(i => <tr key={i.id} className="border-b"><td className="p-2 text-gray-800">{i.concept}</td><td className="p-2 text-gray-800">{formatCurrency(i.expected)}</td><td className="p-2 text-gray-800">{formatCurrency(i.real)}</td><td className="p-2 flex space-x-2"><button onClick={()=>handleOpenModal('income', 'edit', i)} className="text-blue-500 hover:text-blue-700"><EditIcon /></button><button onClick={()=>handleDelete('income', i.id)} className="text-red-500 hover:text-red-700"><TrashIcon /></button></td></tr>)}</tbody>
                        </table>
                    </Section>
                    <Section title={t.sectionBills} type="bill" addLabel={t.addBill}>
                        <table className="w-full text-left">
                            <thead><tr className="border-b"><th className="p-2 font-semibold text-gray-600">{t.thConcept}</th><th className="p-2 font-semibold text-gray-600">{t.thDue}</th><th className="p-2 font-semibold text-gray-600">{t.thAmount}</th><th className="p-2 font-semibold text-gray-600">{t.thPaid}</th><th className="p-2 font-semibold text-gray-600">{t.thActions}</th></tr></thead>
                            <tbody>{bills.map(b => <tr key={b.id} className="border-b"><td className="p-2 text-gray-800">{b.concept}</td><td className="p-2 text-gray-800">{b.dueDate.substring(5)}</td><td className="p-2 text-gray-800">{formatCurrency(b.real || b.expected)}</td><td className="p-2"><input type="checkbox" checked={b.paid} readOnly className="h-4 w-4" /></td><td className="p-2 flex space-x-2"><button onClick={()=>handleOpenModal('bill', 'edit', b)} className="text-blue-500 hover:text-blue-700"><EditIcon /></button><button onClick={()=>handleDelete('bill', b.id)} className="text-red-500 hover:text-red-700"><TrashIcon /></button></td></tr>)}</tbody>
                        </table>
                    </Section>
                </div>

                <div className="space-y-8">
                     <Section title={t.sectionVariable}>
                        <div className="flex justify-between items-center mb-2">
                             <h3 className="text-lg font-semibold text-gray-600">{t.variableCategoriesTitle}</h3>
                             <button onClick={() => handleOpenModal('variableCategory', 'add')} className="text-sm text-blue-600 hover:underline">{t.manageCategories}</button>
                        </div>
                        <div className="space-y-3 mb-6">
                            {variableCategoryTotals.map(cat => (
                                <div key={cat.id}>
                                    <div className="flex justify-between items-center text-sm mb-1 text-gray-800">
                                        <p>{cat.name}</p>
                                        <p className="font-mono">{formatCurrency(cat.spent)} / {formatCurrency(cat.expected)}</p>
                                    </div>
                                    <div className="w-full bg-gray-200 rounded-full h-2.5"><div className="bg-purple-600 h-2.5 rounded-full" style={{ width: `${Math.min((cat.spent / cat.expected) * 100, 100)}%` }}></div></div>
                                </div>
                            ))}
                        </div>
                        <div className="flex justify-between items-center mb-2 mt-6">
                             <h3 className="text-lg font-semibold text-gray-600">{t.transactionsTitle}</h3>
                             <button onClick={() => handleOpenModal('variableExpense', 'add')} className="flex items-center space-x-1 px-2 py-1 bg-purple-500 text-white rounded-md hover:bg-purple-600 transition-colors text-xs"><PlusIcon/><span>{t.modalAdd}</span></button>
                        </div>
                        <table className="w-full text-left text-sm">
                             <thead><tr className="border-b"><th className="p-1 font-semibold text-gray-600">{t.thDate}</th><th className="p-1 font-semibold text-gray-600">{t.thConcept}</th><th className="p-1 font-semibold text-gray-600">{t.thCategory}</th><th className="p-1 font-semibold text-gray-600 text-right">{t.thAmount}</th><th className="p-1 text-gray-600">{t.thActions}</th></tr></thead>
                             <tbody>{variableExpenses.map(v => <tr key={v.id} className="border-b"><td className="p-1 text-gray-800">{v.date.substring(5)}</td><td className="p-1 text-gray-800">{v.concept}</td><td className="p-1 text-gray-500">{v.category}</td><td className="p-1 text-right font-mono text-gray-800">{formatCurrency(v.amount)}</td><td className="p-1 flex space-x-1"><button onClick={()=>handleOpenModal('variableExpense', 'edit', v)} className="text-blue-500 hover:text-blue-700"><EditIcon /></button><button onClick={()=>handleDelete('variableExpense', v.id)} className="text-red-500 hover:text-red-700"><TrashIcon /></button></td></tr>)}</tbody>
                        </table>
                    </Section>

                    <Section title={t.sectionSavings} type="savingGoal" addLabel={t.addSavingGoal}>
                        <table className="w-full text-left">
                             <thead><tr className="border-b"><th className="p-2 font-semibold text-gray-600">{t.thConcept}</th><th className="p-2 font-semibold text-gray-600">{t.thExpected}</th><th className="p-2 font-semibold text-gray-600">{t.thContributed}</th><th className="p-2 font-semibold text-gray-600">{t.thActions}</th></tr></thead>
                             <tbody>{savingGoals.map(s => <tr key={s.id} className="border-b"><td className="p-2 text-gray-800">{s.concept}</td><td className="p-2 text-gray-800">{formatCurrency(s.expected)}</td><td className="p-2 text-gray-800">{formatCurrency(s.real)}</td><td className="p-2 flex space-x-2"><button onClick={()=>handleOpenModal('savingGoal', 'edit', s)} className="text-blue-500 hover:text-blue-700"><EditIcon /></button><button onClick={()=>handleDelete('savingGoal', s.id)} className="text-red-500 hover:text-red-700"><TrashIcon /></button></td></tr>)}</tbody>
                        </table>
                    </Section>
                </div>
            </main>
        </div>
    </div>
  );
};

export default App;