import React, { useState } from "react";
import Input from "../Inputs/Input";
import EmojiPickerPopup from "../EmojiPickerPopup";

const AddExpenseForm = ({ onAddExpense }) => {
    const [expense, setExpense] = useState({
        category: "",
        amount: "",
        date: new Date().toISOString().split('T')[0],
        icon: "💰",
    });
    
    const handleChange = (key, value) => {
        console.log(`Setting ${key} to ${value}`);
        setExpense({ ...expense, [key]: value });
    };
    
    const handleSubmit = (e) => {
        e?.preventDefault();
        console.log('Submitting form:', expense);
        
        if (!expense.category || !expense.category.trim()) {
            alert("Category is required");
            return;
        }
        if (!expense.amount || isNaN(expense.amount) || Number(expense.amount) <= 0) {
            alert("Please enter a valid amount");
            return;
        }
        if (!expense.date) {
            alert("Date is required");
            return;
        }
        
        // Call the parent function with the expense data
        if (onAddExpense) {
            onAddExpense(expense);
        }
        
        // Reset form
        setExpense({
            category: "",
            amount: "",
            date: new Date().toISOString().split('T')[0],
            icon: "💰",
        });
    };
    
    return (
        <div className="space-y-4">
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Expense Icon</label>
                <EmojiPickerPopup 
                    icon={expense.icon}
                    onSelect={(selectedIcon) => handleChange("icon", selectedIcon)}
                />
            </div>
            
            <Input
                value={expense.category}
                onChange={({ target }) => handleChange("category", target.value)}
                label="Category"
                placeholder="Rent, Groceries, etc"
                type="text"
                required
            />
            <Input
                value={expense.amount}
                onChange={({ target }) => handleChange("amount", target.value)}
                label="Amount"
                placeholder="Enter amount"
                type="number"
                required
                min="0.01"
                step="0.01"
            />
            <Input
                value={expense.date}
                onChange={({ target }) => handleChange("date", target.value)}
                label="Date"
                type="date"
                required
            />
            <div className="flex justify-end mt-6">
                <button 
                    type="button" 
                    className="flex items-center justify-center gap-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 transition-all px-6 py-3 rounded-lg shadow-lg shadow-red-600/30"
                    onClick={handleSubmit}
                >
                    Add Expense
                </button>
            </div>
        </div>
    );
};

export default AddExpenseForm;