import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import DashBoardLayout from '../../../components/layouts/DashboardLayout';
import { useUserAuth } from "../../../hooks/useUserAuth";
import CustomPieChart from "../../../components/Charts/CustomPieChart";

//User-specific localStorage key helper
const getUserSpecificKey = (user, keyPrefix) => {
  if (!user?._id) return `${keyPrefix}_anonymous`;
  return `${keyPrefix}_${user._id}`;
};

const Home = () => {
  const user = useUserAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState({
    totalBalance: 0,
    totalIncome: 0,
    totalExpenses: 0,
    recentTransactions: []
  });

  // Function to format date
  const formatDate = (dateString) => {
    if (!dateString) return '';
    
    // If it's already in YYYY-MM-DD format, return as is
    if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return dateString;
    }
    
    // If it has time part (T00:00:00.000Z), extract just the date part
    if (dateString.includes('T')) {
      return dateString.split('T')[0];
    }
    
    // Try to parse and format
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    } catch (error) {
      return dateString;
    }
  };

  //Updated to use user-specific localStorage keys
  const loadDashboardData = () => {
    try {
      // 🔧 FIX: User-specific storage keys (only change to this function)
      const incomeStorageKey = getUserSpecificKey(user, 'incomeData');
      const expenseStorageKey = getUserSpecificKey(user, 'expenseData');
      
      // Load from USER-SPECIFIC localStorage (original logic preserved)
      const incomeData = JSON.parse(localStorage.getItem(incomeStorageKey) || '[]');
      const expenseData = JSON.parse(localStorage.getItem(expenseStorageKey) || '[]');
      
      // Calculate totals (original logic preserved)
      const totalIncome = incomeData.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
      const totalExpenses = expenseData.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
      const totalBalance = totalIncome - totalExpenses;
      
      // Combine and sort recent transactions (original logic preserved)
      const recentTransactions = [
        ...incomeData.map(item => ({
          id: item.id || item._id || Date.now(),
          name: item.source || item.category || 'Income',
          amount: Number(item.amount) || 0,
          date: formatDate(item.date) || formatDate(new Date().toISOString()),
          type: 'income',
          category: item.source || item.category || 'Income',
          icon: item.icon || '💰'
        })),
        ...expenseData.map(item => ({
          id: item._id || item.id || Date.now(),
          name: item.category || 'Expense',
          amount: Number(item.amount) || 0,
          date: formatDate(item.date) || formatDate(new Date().toISOString()),
          type: 'expense',
          category: item.category || 'Expense',
          icon: item.icon || '💸'
        }))
      ]
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 10);
      
      setDashboardData({
        totalBalance,
        totalIncome,
        totalExpenses,
        recentTransactions
      });
      
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };
  
  //Added user as dependency to reload on account switch
  useEffect(() => {
    loadDashboardData();
    
    // Update when localStorage changes
    const interval = setInterval(loadDashboardData, 2000);
    
    return () => clearInterval(interval);
  }, [user]); // Added user dependency

  // Prepare data for pie chart - only show if there's data
  const pieChartData = [
    { name: "Income", amount: Math.max(0, dashboardData.totalIncome) },
    { name: "Expenses", amount: Math.max(0, dashboardData.totalExpenses) }
  ];

  const colors = ['#10B981', '#EF4444']; // Better contrasting colors

  return (
    <DashBoardLayout activeMenu="Dashboard">
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-2xl font-bold"> Welcome to Your Dashboard! </h1>
          <p className="text-gray-600 mt-2">Track and manage your finances in one place</p>
        </div>
        
        <div className="bg-white rounded-lg shadow p-6 mb-6">
          <p className="text-gray-700 mb-4">Your financial overview at a glance</p>
          
          {loading ? (
            <div className="flex justify-center items-center h-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          ) : (
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-800">Total Balance</h3>
                <p className="text-2xl font-bold text-gray-900"> ${dashboardData.totalBalance.toFixed(2)} </p>
              </div>
              <div className="bg-green-50 p-4 rounded-lg">
                <h3 className="font-semibold text-green-800">Income</h3>
                <p className="text-2xl font-bold text-gray-900">${dashboardData.totalIncome.toFixed(2)}</p>
              </div>
              <div className="bg-red-50 p-4 rounded-lg">
                <h3 className="font-semibold text-red-800">Expenses</h3>
                <p className="text-2xl font-bold text-gray-900">${dashboardData.totalExpenses.toFixed(2)}</p>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Recent Transactions</h2>
              <button onClick={() => navigate("/expense")}
                className="text-blue-600 hover:text-blue-800 text-sm font-medium"> See More → </button>
            </div>
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              </div>
            ) : dashboardData.recentTransactions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <p className="text-gray-500 mb-2">No transactions found</p>
                <p className="text-sm text-gray-400">Add income or expenses to see them here</p>
                <div className="mt-4 flex gap-2">
                  <button onClick={() => navigate("/income")}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm"> Add Income </button>
                  <button onClick={() => navigate("/expense")}
                    className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 text-sm"> Add Expense </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {dashboardData.recentTransactions.map((transaction) => {
                  const isImageUrl = transaction.icon && 
                    (transaction.icon.startsWith('http') || 
                     transaction.icon.includes('.png') || 
                     transaction.icon.includes('.jpg'));
                  
                  return (
                    <div key={transaction.id} className="flex justify-between items-center p-3 hover:bg-gray-50 rounded-lg border">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 flex items-center justify-center bg-gray-100 rounded-full">
                          {transaction.icon ? (
                            isImageUrl ? (
                              <img 
                                src={transaction.icon} 
                                alt={transaction.name} 
                                className="w-6 h-6 object-contain"
                              />
                            ) : (
                              <span className="text-xl">{transaction.icon}</span>
                            )
                          ) : (
                            <span className="text-xl">
                              {transaction.type === 'income' ? '💰' : '💸'}
                            </span>
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{transaction.name}</p>
                          <p className="text-sm text-gray-500"> {transaction.date} </p>
                        </div>
                      </div>
                      <p className={`font-bold ${transaction.type === 'income' ? 'text-green-600' : 'text-red-600'}`}>
                        {transaction.type === 'income' ? '+' : '-'}${Number(transaction.amount).toFixed(2)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Financial Distribution</h2>
              <span className="text-sm text-gray-500">Income vs Expenses</span>
            </div>
            
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
              </div>
            ) : dashboardData.totalIncome === 0 && dashboardData.totalExpenses === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <p className="text-gray-500 mb-2">No financial data yet</p>
                <p className="text-sm text-gray-400">Add income and expenses to see the chart</p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="h-64">
                  <CustomPieChart
                    data={pieChartData}
                    label="Total"
                    totalAmount={`$${(dashboardData.totalIncome + dashboardData.totalExpenses).toFixed(2)}`}
                    colors={colors}
                    showTextAnchor={true}
                  />
                </div>
                
                <div className="pt-4 border-t">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium text-gray-700">Savings Rate</span>
                    <span className={`text-sm font-bold ${
                      dashboardData.totalIncome > 0 && (dashboardData.totalBalance / dashboardData.totalIncome) >= 0.2 
                        ? 'text-green-600' 
                        : dashboardData.totalBalance < 0
                        ? 'text-red-600'
                        : 'text-yellow-600'
                    }`}>
                      {dashboardData.totalIncome > 0 
                        ? `${((dashboardData.totalBalance / dashboardData.totalIncome) * 100).toFixed(1)}%`
                        : '0%'}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full ${
                        dashboardData.totalIncome > 0 && (dashboardData.totalBalance / dashboardData.totalIncome) >= 0.2 
                          ? 'bg-green-500' 
                          : dashboardData.totalBalance < 0
                          ? 'bg-red-500'
                          : 'bg-yellow-500'
                      }`}
                      style={{ 
                        width: `${Math.min(100, Math.max(0, 
                          dashboardData.totalIncome > 0 
                            ? (dashboardData.totalBalance / dashboardData.totalIncome) * 100 
                            : 0
                        ))}%` 
                      }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {dashboardData.totalBalance >= 0 
                      ? `You're saving $${dashboardData.totalBalance.toFixed(2)}` 
                      : `You're overspending by $${Math.abs(dashboardData.totalBalance).toFixed(2)}`}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashBoardLayout>
  );
};

export default Home;