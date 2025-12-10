import React from "react";

 const CustomLegend = ({ payload }) => {
    return (
        <div className="flex flex-wrap gap-4 justify-center mt-4">
            {payload.map((entry, index) => (
                <div key={`legend-${index}`} className="flex items-center gap-2">
                    <div
                        className="w-4 h-4 rounded-full"
                        style={{ backgroundColor: entry.color }}
                    ></div>
                    <span className="text-sm">{entry.value}</span>
                </div>
            ))}
        </div>
    );
}
export default CustomLegend;
