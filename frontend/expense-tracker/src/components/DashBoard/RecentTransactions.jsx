import React, { useState, useEffect } from 'react';

const RecentTransactions = ({ onSeeMore }) => {
    const [transactions, setTransactions] = useState([]);

    useEffect(() => {
        const loadTransactions = () => {
            try {
                // Load from localStorage
                const incomeData = JSON.parse(localStorage.getItem('incomeData') || '[]');
                const expenseData = JSON.parse(localStorage.getItem('expenseData') || '[]');
                
                // Combine and sort
                const allTransactions = [
                    ...incomeData.map(item => ({
                        id: item.id,
                        name: item.source || item.category,
                        amount: item.amount,
                        date: item.date,
                        type: 'income',
                        icon: item.icon
                    })),
                    ...expenseData.map(item => ({
                        id: item._id || item.id,
                        name: item.category,
                        amount: item.amount,
                        date: item.date,
                        type: 'expense',
                        icon: item.icon
                    }))
                ]
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .slice(0, 10);
                
                setTransactions(allTransactions);
            } catch (error) {
                console.error('Error loading transactions:', error);
            }
        };
        
        loadTransactions();
        
        // Update when localStorage changes
        const interval = setInterval(loadTransactions, 1000);
        
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
                <h5 className="text-lg font-semibold">Recent Transactions</h5>
                <button 
                    onClick={onSeeMore}
                    className="text-blue-600 hover:underline text-sm font-medium"
                >
                    See More
                </button>
            </div>
            <div className="space-y-3 max-h-80 overflow-y-auto">
                {transactions.length > 0 ? (
                    transactions.map(transaction => (
                        <div key={transaction.id} className="flex justify-between items-center p-3 border-b hover:bg-gray-50">
                            <div className="flex items-center gap-3">
                                <div className="w-8 h-8 flex items-center justify-center bg-gray-100 rounded-full">
                                    {transaction.icon ? (
                                        <span className="text-lg">{transaction.icon}</span>
                                    ) : (
                                        <span className="text-gray-500 text-sm">
                                            {transaction.type === 'income' ? '💰' : '💸'}
                                        </span>
                                    )}
                                </div>
                                <div>
                                    <p className="font-medium">{transaction.name}</p>
                                    <p className="text-sm text-gray-500">
                                        {new Date(transaction.date).toLocaleDateString('en-US', {
                                            month: 'short',
                                            day: 'numeric'
                                        })}
                                    </p>
                                </div>
                            </div>
                            <p className={`font-semibold ${
                                transaction.type === 'income' ? 'text-green-600' : 'text-red-600'
                            }`}>
                                {transaction.type === 'income' ? '+' : '-'}${Number(transaction.amount).toFixed(2)}
                            </p>
                        </div>
                    ))
                ) : (
                    <div className="text-center p-4 text-gray-500">
                        No recent transactions. Add income or expenses to see them here.
                    </div>
                )}
            </div>
        </div>
    );
};

export default RecentTransactions;