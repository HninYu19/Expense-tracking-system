import React, { useState, useEffect } from "react";
import CustomPieChart from "../Charts/CustomPieChart";

const COLORS = ['#0088FE', '#00C49F', '#FF8042'];

const FinanceOverview = () => {
    const [data, setData] = useState({
        totalBalance: 0,
        totalIncome: 0,
        totalExpenses: 0
    });

    useEffect(() => {
        const calculateTotals = () => {
            try {
                // Load from localStorage
                const incomeData = JSON.parse(localStorage.getItem('incomeData') || '[]');
                const expenseData = JSON.parse(localStorage.getItem('expenseData') || '[]');
                
                // Calculate totals
                const totalIncome = incomeData.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
                const totalExpenses = expenseData.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
                const totalBalance = totalIncome - totalExpenses;
                
                setData({ totalBalance, totalIncome, totalExpenses });
            } catch (error) {
                console.error('Error calculating totals:', error);
            }
        };
        
        calculateTotals();
        
        // Update when localStorage changes
        const interval = setInterval(calculateTotals, 1000);
        
        return () => clearInterval(interval);
    }, []);

    const balanceData = [
        { name: "Total Income", amount: data.totalIncome },
        { name: "Total Expenses", amount: data.totalExpenses },
    ];
    
    const hasData = data.totalIncome > 0 || data.totalExpenses > 0;

    return (
        <div className="card bg-white rounded-lg shadow p-6">
            <h5 className="text-lg font-semibold mb-4">Finance Overview</h5>
            
            <div className="mb-6">
                <div className="text-center mb-4">
                    <p className="text-sm text-gray-600 mb-1">Total Balance</p>
                    <p className={`text-2xl font-bold ${data.totalBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        ${data.totalBalance.toFixed(2)}
                    </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div className="bg-green-50 p-3 rounded-lg">
                        <p className="text-sm text-green-700 mb-1">Total Income</p>
                        <p className="text-lg font-bold text-green-600">${data.totalIncome.toFixed(2)}</p>
                    </div>
                    <div className="bg-red-50 p-3 rounded-lg">
                        <p className="text-sm text-red-700 mb-1">Total Expenses</p>
                        <p className="text-lg font-bold text-red-600">${data.totalExpenses.toFixed(2)}</p>
                    </div>
                </div>
            </div>
            
            {hasData ? (
                <CustomPieChart
                    data={balanceData}
                    label="Income vs Expenses"
                    totalAmount={`$${(data.totalIncome + data.totalExpenses).toFixed(2)}`}
                    colors={COLORS}
                    showTextAnchor
                />
            ) : (
                <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-500">No financial data yet</p>
                    <p className="text-sm text-gray-400 mt-1">Add income and expenses to see the chart</p>
                </div>
            )}
        </div>
    );
};

export default FinanceOverview;