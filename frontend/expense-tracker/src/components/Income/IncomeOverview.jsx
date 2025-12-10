import React, { useEffect, useState } from "react";
import { LuPlus } from "react-icons/lu";
import CustomBarChart from "../Charts/CustomerBarChart";
import { prepareIncomeBarChartData } from "../../utils/helper";

const IncomeOverview = ({ transactions, onAddIncome }) => {
    const [chartData, setChartData] = useState([]);

    useEffect(() => {
        console.log('📊 Transactions in IncomeOverview:', transactions);
        // This now returns monthly data for last 12 months
        const result = prepareIncomeBarChartData(transactions);
        console.log('📈 Prepared monthly chart data:', result);
        setChartData(result);
    }, [transactions]);

    const totalAmount = transactions.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
    const currentMonth = new Date().toLocaleString('default', { month: 'short', year: 'numeric' });
    const hasCurrentMonthData = transactions.some(item => 
        moment(item.date).format('MMM YYYY') === currentMonth
    );

    return (
        <div className="card">
            <div className="flex items-center justify-between mb-6">
                <div className="">
                    <h5 className="text-lg font-semibold text-gray-900">Income Overview</h5>
                    <p className="text-xs text-gray-500 mt-1">
                        Track your income over the last 12 months. 
                        Total Entries: {transactions.length} | 
                        Total Amount: ${totalAmount.toFixed(2)} |
                        {hasCurrentMonthData ? " Current month has data" : " No data for current month"}
                    </p>
                </div>

                <button 
                    className="flex items-center justify-center gap-2 text-sm font-medium text-white bg-purple-500 hover:bg-purple-600 transition-all px-4 py-2 rounded-lg shadow-lg shadow-purple-600/30"
                    onClick={onAddIncome}
                >
                    <LuPlus className="text-lg" />
                    Add Income
                </button>
            </div>

            <div className="mt-6">
                {transactions.length > 0 ? (
                    <CustomBarChart data={chartData} />
                ) : (
                    <div className="text-center p-8 text-gray-500">
                        No income data to display. Add your first income entry!
                    </div>
                )}
            </div>
        </div>
    );
};

export default IncomeOverview;