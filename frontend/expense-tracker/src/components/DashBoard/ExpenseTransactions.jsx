import React, { useState, useEffect } from "react";
import { LuArrowRight } from "react-icons/lu";
import moment from "moment";
import TransactionInfoCard from "../Cards/TransactionInfoCard";

const ExpenseTransactions = ({ onSeeMore }) => {
    const [transactions, setTransactions] = useState([]);

    useEffect(() => {
        const loadExpenses = () => {
            try {
                // Load from localStorage
                const expenseData = JSON.parse(localStorage.getItem('expenseData') || '[]');
                
                // Get recent expenses (last 30 days)
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                
                const recentExpenses = expenseData
                    .filter(item => new Date(item.date) >= thirtyDaysAgo)
                    .sort((a, b) => new Date(b.date) - new Date(a.date));
                
                setTransactions(recentExpenses);
            } catch (error) {
                console.error('Error loading expenses:', error);
            }
        };
        
        loadExpenses();
        
        // Update when localStorage changes
        const interval = setInterval(loadExpenses, 1000);
        
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center justify-between mb-4">
                <h5 className="text-lg font-semibold">Last 30 Days Expenses</h5>
                <button 
                    className="text-blue-600 flex items-center gap-1 hover:underline text-sm font-medium" 
                    onClick={onSeeMore}
                >
                    See More <LuArrowRight className="text-base" />
                </button>
            </div>

            <div className="space-y-4 max-h-80 overflow-y-auto">
                {transactions.length > 0 ? (
                    transactions.slice(0, 5).map((expense) => (
                        <TransactionInfoCard 
                            key={expense.id || expense._id}
                            title={expense.category}
                            icon={expense.icon}
                            date={moment(expense.date).format("Do MMM YYYY")}
                            amount={expense.amount}
                            type="expense"
                            hideDeleteBtn={true}
                        />
                    ))
                ) : (
                    <div className="text-center p-4 text-gray-500">
                        No expenses in the last 30 days. Add expenses to see them here.
                    </div>
                )}
            </div>
        </div>
    );
};
          
export default ExpenseTransactions;