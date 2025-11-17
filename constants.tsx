import React from 'react';
import { Income, Bill, VariableExpense, SavingGoal, VariableExpenseCategory } from './types';

export const initialIncomes: Income[] = [
  { id: 'inc1', concept: 'Salario', expected: 2250, real: 2246 },
  { id: 'inc2', concept: 'Comisión mensual', expected: 300, real: 302.50 },
  { id: 'inc3', concept: 'Venta mueble', expected: 150, real: 200 },
  { id: 'inc4', concept: 'Negocio', expected: 450, real: 0 },
];

export const initialBills: Bill[] = [
  { id: 'bill1', concept: 'Arriendo', expected: 450, real: 450, dueDate: '2024-06-01', paid: true },
  { id: 'bill2', concept: 'Auto', expected: 120, real: 120, dueDate: '2024-06-03', paid: true },
  { id: 'bill3', concept: 'Seguro', expected: 25, real: 25, dueDate: '2024-06-01', paid: true },
  { id: 'bill4', concept: 'Teléfono', expected: 60, real: 45, dueDate: '2024-06-04', paid: true },
  { id: 'bill5', concept: 'Luz', expected: 40, real: 0, dueDate: '2024-06-10', paid: false },
  { id: 'bill6', concept: 'Gas', expected: 50, real: 0, dueDate: '2024-06-15', paid: false },
  { id: 'bill7', concept: 'Netflix', expected: 18.99, real: 0, dueDate: '2024-06-20', paid: false },
  { id: 'bill8', concept: 'Gimnasio', expected: 40, real: 30, dueDate: '2024-06-01', paid: true },
];

export const initialVariableExpenseCategories: VariableExpenseCategory[] = [
    { id: 'vec1', name: 'Transporte', expected: 30 },
    { id: 'vec2', name: 'Alimentación', expected: 300 },
    { id: 'vec3', name: 'Restaurantes', expected: 150 },
    { id: 'vec4', name: 'Belleza y ropa', expected: 100 },
    { id: 'vec5', name: 'Ocio', expected: 250 },
    { id: 'vec6', name: 'Coche y gasolina', expected: 300 },
    { id: 'vec7', name: 'Hogar', expected: 50 },
    { id: 'vec8', name: 'Pequeñas compras', expected: 100 },
    { id: 'vec9', name: 'Viajes/vacaciones', expected: 250 },
    { id: 'vec10', name: 'Tecnología', expected: 50 },
];

export const initialVariableExpenses: VariableExpense[] = [
  { id: 've1', concept: 'Compra en LIDL', date: '2024-06-03', category: 'Alimentación', amount: 65, notes: 'Pagado en efectivo' },
  { id: 've2', concept: 'Tarjeta de transporte público', date: '2024-06-04', category: 'Transporte', amount: 20, notes: '' },
  { id: 've3', concept: 'Cena en restaurante italiano', date: '2024-06-07', category: 'Restaurantes', amount: 22, notes: 'Hacer transferencia a Sara' },
  { id: 've4', concept: 'Nuevo teclado', date: '2024-06-07', category: 'Tecnología', amount: 25, notes: '' },
  { id: 've5', concept: 'Helado', date: '2024-06-09', category: 'Pequeñas compras', amount: 2.50, notes: '' },
];

export const initialSavingGoals: SavingGoal[] = [
  { id: 'sg1', concept: 'Viaje verano', category: 'Ahorro', goal: 1200, expected: 250, real: 140 },
  { id: 'sg2', concept: 'Depósito 3 meses', category: 'Inversión', goal: 0, expected: 500, real: 500 },
  { id: 'sg3', concept: 'Plan de ahorro anual', category: 'Inversión', goal: 5000, expected: 200, real: 200 },
];

export const PlusIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
  </svg>
);

export const EditIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
    </svg>
);

export const TrashIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
);

export const SettingsIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

export const CloseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

export const SparklesIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456Z" />
    </svg>
);

export const IncomeIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8v1m0 10v1m0-13a9 9 0 110 18 9 9 0 010-18z" />
    </svg>
);

export const BillIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

export const ExpenseIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
    </svg>
);

export const SavingIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8V5m0 14v-2" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M4 14h16M7 18h10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
    </svg>
);
