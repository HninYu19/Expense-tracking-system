import React from "react";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
    Cell,
} from "recharts";

const CustomBarChart = ({ data }) => {
    console.log('📊 Chart component received data:', data);

    // If no data, show a message
    if (!data || data.length === 0) {
        return (
            <div className="bg-white mt-6 rounded-lg p-8 text-center border border-gray-200">
                <p className="text-gray-500 text-lg">No income data available</p>
                <p className="text-sm text-gray-400 mt-2">Add some income to see the chart</p>
            </div>
        );
    }

    const getBarColor = (index) => {
        const colors = ["#7C3AED", "#8B5CF6", "#A78BFA", "#C4B5FD", "#DDD6FE"];
        return colors[index % colors.length];
    };

    // Custom tooltip for monthly data
    const CustomTooltip = ({ active, payload, label }) => {
        if (active && payload && payload.length) {
            const dataItem = payload[0].payload;
            return (
                <div className="bg-white p-3 border border-gray-300 rounded-lg shadow-lg">
                    <p className="font-semibold text-gray-800">{`Month: ${label}`}</p>
                    <p className="text-purple-600 font-medium">{`Income: $${payload[0].value.toLocaleString()}`}</p>
                    {dataItem.monthKey && (
                        <p className="text-gray-600 text-sm">{`Period: ${dataItem.monthKey}`}</p>
                    )}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="bg-white mt-6 rounded-lg p-4 border border-gray-200">
            <div className="mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Monthly Income Overview</h3>
                <p className="text-sm text-gray-600">Last 12 months of income data</p>
            </div>
            
            <ResponsiveContainer width="100%" height={350}>
                <BarChart 
                    data={data} 
                    margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                    <XAxis 
                        dataKey="category" 
                        tick={{ fontSize: 11, fill: '#6B7280' }} 
                        angle={-45}
                        textAnchor="end"
                        height={80}
                        interval={0}
                    />
                    <YAxis 
                        tick={{ fontSize: 12, fill: '#6B7280' }}
                        tickFormatter={(value) => `$${value.toLocaleString()}`}
                    />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend 
                        formatter={() => 'Monthly Income'}
                        wrapperStyle={{ paddingTop: '10px' }}
                    />
                    <Bar 
                        dataKey="amount" 
                        name="Monthly Income"
                        radius={[6, 6, 0, 0]} 
                    >
                        {data.map((entry, index) => (
                            <Cell 
                                key={`cell-${index}`} 
                                fill={entry.amount > 0 ? getBarColor(index) : '#e5e7eb'}
                            />
                        ))}
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
            
            {data.every(item => item.amount === 0) && (
                <div className="text-center mt-4 p-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-500">No income data for the last 12 months. Add income entries to see the chart.</p>
                </div>
            )}
        </div>
    );
};

export default CustomBarChart;