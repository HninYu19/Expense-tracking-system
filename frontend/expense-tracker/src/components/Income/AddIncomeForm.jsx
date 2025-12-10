import React, { useState } from "react";
import Input from "../Inputs/Input";
import EmojiPickerPopup from "../EmojiPickerPopup";

const AddIncomeForm = ({ onAddIncome }) => {
    const [income, setIncome] = useState({
        source: '',
        amount: '',
        date: new Date().toISOString().split('T')[0],
        icon: '💰',
    });

    const handleChange = (key, value) => {
        setIncome({ ...income, [key]: value });
    };

    const handleSubmit = () => {
        // Basic validation
        if (!income.source || !income.source.trim()) {
            alert("Please enter income source");
            return;
        }
        if (!income.amount || isNaN(income.amount) || Number(income.amount) <= 0) {
            alert("Please enter a valid amount");
            return;
        }
        if (!income.date) {
            alert("Please select a date");
            return;
        }
        
        // Call parent handler
        onAddIncome(income);
        
        // Reset form
        setIncome({
            source: '',
            amount: '',
            date: new Date().toISOString().split('T')[0],
            icon: '💰',
        });
    };

    return (
        <div className="space-y-4">
            <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">Income Icon</label>
                <EmojiPickerPopup
                    icon={income.icon}
                    onSelect={(selectedIcon) => handleChange('icon', selectedIcon)}
                />
            </div>

            <Input
                value={income.source}
                onChange={({ target }) => handleChange('source', target.value)}
                label="Income Source"
                placeholder="e.g. Salary, Freelance"
                type="text"
                required
            />
            <Input
                value={income.amount}
                onChange={({ target }) => handleChange('amount', target.value)}
                label="Amount"
                placeholder="e.g. 5000"
                type="number"
                required
                min="0.01"
                step="0.01"
            />
            <Input
                value={income.date}
                onChange={({ target }) => handleChange('date', target.value)}
                label="Date"
                type="date"
                required
            />
            <div className="flex justify-end mt-6">
                <button 
                    type="button"
                    className="flex items-center justify-center gap-2 text-sm font-medium text-white bg-purple-500 hover:bg-purple-600 transition-all px-6 py-3 rounded-lg shadow-lg shadow-purple-600/30"
                    onClick={handleSubmit}
                >
                    Add Income
                </button>
            </div>
        </div>
    );
};
export default AddIncomeForm;