import React from "react";
import { LuDownload } from "react-icons/lu";
import TransactionInfoCard from "../Cards/TransactionInfoCard";
import moment from "moment";

const IncomeList = ({ transactions, onDelete, onDownload, loading }) => {
    if (loading) {
        return (
            <div className="card mt-6">
                <div className="flex items-center justify-between mb-4">
                    <h5 className="text-lg font-semibold text-gray-900">Income List</h5>
                </div>
                <div className="text-center p-8 text-gray-500">
                    Loading income data...
                </div>
            </div>
        );
    }

    return (
        <div className="card mt-6">
            <div className="flex items-center justify-between mb-4">
                <h5 className="text-lg font-semibold text-gray-900">Income List</h5>
                <button className="card-btn" onClick={onDownload}>
                    <LuDownload className="text-base" />Download
                </button>
            </div>
            <div className="overflow-x-auto">
                {transactions && transactions.length > 0 ? (
                    transactions.map((income) => (
                        <TransactionInfoCard
                            key={income.id}
                            transaction={income}
                            icon={income.icon}
                            date={moment(income.date).format("MMMM D, YYYY")}
                            amount={income.amount}
                            type="income"
                            onDelete={() => onDelete(income.id)}
                        />
                    ))
                ) : (
                    <div className="text-center p-8 text-gray-500">
                        No income entries found. Add your first income!
                    </div>
                )}
            </div>
        </div>
    );
};
export default IncomeList;