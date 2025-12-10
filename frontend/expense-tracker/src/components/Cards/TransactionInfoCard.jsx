import React from "react";
import {
    LuUtensils,
    LuTrendingUp,
    LuTrendingDown,
    LuTrash2,
} from "react-icons/lu";

const TransactionInfoCard = ({
    title = "",
    icon = "",
    date = "",
    amount = "0",
    type = "expense", // Default to expense
    hideDeleteBtn = false,
    onDelete = () => {}
}) => {
    const getAmountStyle = () => {
        return type === "income" ? "text-green-600" : "text-red-600";
    };
    
    // Check if icon is a URL or emoji character
    const isImageUrl = icon && (icon.startsWith('http') || icon.includes('.png') || icon.includes('.jpg'));
    
    return (
        <div className="group relative flex items-center gap-4 mt-2 p-3 rounded-lg hover:bg-gray-100">
            <div className="flex items-center">
                {icon ? (
                    isImageUrl ? (
                        // If it's a URL, show as image
                        <img 
                            src={icon} 
                            alt={title} 
                            className="w-8 h-8 object-cover rounded-full mr-3"
                            onError={(e) => {
                                e.target.style.display = 'none';
                                e.target.nextSibling?.style.display = 'flex';
                            }}
                        />
                    ) : (
                        // If it's an emoji character, show as text
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center mr-3">
                            <span className="text-xl">{icon}</span>
                        </div>
                    )
                ) : (
                    <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center mr-3">
                        <LuUtensils className="text-gray-600" />
                    </div>
                )}
            </div>

            <div className="flex justify-between w-full items-center">
                <div>
                    <p className="text-sm text-gray-700 font-medium">{title}</p>
                    <p className="text-xs text-gray-400 mt-1">{date}</p>
                </div>

                <div className="flex items-center gap-3">
                    {!hideDeleteBtn && (
                        <button 
                            className="text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={onDelete}
                            type="button"
                            aria-label="Delete transaction"
                        >
                            <LuTrash2 size={18} />
                        </button>
                    )}

                    <div className={`flex items-center gap-2 px-3 py-1.5 rounded-md ${getAmountStyle()}`}>
                        <h6 className="text-md font-semibold">
                            {type === "income" ? "+ " : "- "}${Number(amount).toFixed(2)}
                        </h6>
                        {type === "income" ? <LuTrendingUp /> : <LuTrendingDown />}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TransactionInfoCard;