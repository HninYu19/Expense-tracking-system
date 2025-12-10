import React, { useState, useEffect } from 'react';
import DashBoardLayout from '../../../components/layouts/DashboardLayout';
import { useUserAuth } from '../../../hooks/useUserAuth';
import Modal from '../../../components/Modal';
import AddIncomeForm from '../../../components/Income/AddIncomeForm';
import toast from 'react-hot-toast';
import DeleteAlert from '../../../components/DeleteAlert';
import CustomBarChart from '../../../components/Charts/CustomerBarChart';
import { FaTrashAlt } from 'react-icons/fa';
import EmojiPickerPopup from '../../../components/EmojiPickerPopup';
import { API_PATHS } from '../../../utils/api';
import axiosInstance from '../../../utils/axiosInstance';
import { prepareIncomeBarChartData } from '../../../utils/helper';

// User-specific localStorage key helper
const getUserSpecificKey = (user, keyPrefix) => {
  if (!user?._id) return `${keyPrefix}_anonymous`; // Fallback for unauthenticated
  return `${keyPrefix}_${user._id}`;
};

// Simple fallback components for debugging
const SimpleIncomeOverview = ({ transactions, onAddIncome }) => {
  const totalAmount = transactions.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  const chartData = prepareIncomeBarChartData(transactions); // Use helper function
  
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h5 className="text-lg font-semibold text-gray-900">Income Overview</h5>
          <p className="text-xs text-gray-500 mt-1">
            Total Entries: {transactions.length} | Total Amount: ${totalAmount.toFixed(2)}
          </p>
        </div>
        <button 
          className="flex items-center justify-center gap-2 text-sm font-medium text-white bg-purple-500 hover:bg-purple-600 transition-all px-4 py-2 rounded-lg shadow-lg shadow-purple-600/30"
          onClick={onAddIncome}
        >
          Add Income
        </button>
      </div>
      
      <div className="mt-6">
        {transactions.length > 0 ? (
          <CustomBarChart data={chartData} />
        ) : (
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-gray-600 text-center">
              No income data. Add your first income to see the chart!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

const SimpleIncomeList = ({ transactions, onDelete, onDownload }) => {
  const formatDate = (dateString) => {
    if (!dateString) return '';
    
    if (dateString.match(/^\d{4}-\d{2}-\d{2}$/)) {
      return dateString;
    }
    
    if (dateString.includes('T')) {
      return dateString.split('T')[0];
    }
    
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

  return (
    <div className="card mt-6">
      <div className="flex items-center justify-between mb-4">
        <h5 className="text-lg font-semibold text-gray-900">Income List</h5>
        <button 
          className="flex items-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
          onClick={onDownload}
        >
          Download
        </button>
      </div>
      <div className="space-y-3">
        {transactions.length === 0 ? (
          <p className="text-center p-8 text-gray-500">No income entries found.</p>
        ) : (
          transactions.map((income) => {
            let displayIcon = income.icon || '💰';
            const formattedDate = formatDate(income.date);
            
            return (
              <div key={income._id || income.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 flex items-center justify-center bg-green-100 rounded-full">
                    <span className="text-lg">{displayIcon}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{income.source}</p>
                    <p className="text-sm text-gray-500">{formattedDate}</p> {/* Use formatted date */}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-green-600 font-bold text-lg">+${income.amount.toFixed(2)}</span>
                  <button 
                    onClick={() => onDelete(income._id || income.id)}
                    className="text-red-500 hover:text-red-700 p-2 hover:bg-red-50 rounded-full transition-colors"
                    title="Delete"
                  >
                    <FaTrashAlt className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

const Income = () => {
  const user = useUserAuth();
  
  // Load from user-specific localStorage AND backend
  const [incomeData, setIncomeData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openAddIncomeModal, setOpenAddIncomeModal] = useState(false);
  const [openDeleteAlert, setOpenDeleteAlert] = useState({ show: false, data: null });

  // Load data on component mount AND when user changes (account switch)
  useEffect(() => {
    loadIncomeData();
  }, [user]);

  // Function to load income data from backend and user-specific localStorage
  const loadIncomeData = async () => {
    try {
      setLoading(true);
      
      // Try to fetch from backend first (tied to user via auth token)
      try {
        const response = await axiosInstance.get(API_PATHS.INCOME.GET_INCOME);
        console.log('✅ Income API response:', response.data);
        
        if (response.data && Array.isArray(response.data) && response.data.length > 0) {
          // Save to both state and user-specific localStorage
          setIncomeData(response.data);
          const storageKey = getUserSpecificKey(user, 'incomeData');
          localStorage.setItem(storageKey, JSON.stringify(response.data));
          console.log('✅ Loaded from backend:', response.data.length, 'items');
          setLoading(false);
          return;
        }
      } catch (apiError) {
        console.log('⚠️ Backend API failed:', apiError.message);
      }
      
      //Load from user-specific localStorage
      const storageKey = getUserSpecificKey(user, 'incomeData');
      const savedData = localStorage.getItem(storageKey);
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        setIncomeData(parsedData || []);
        console.log('📂 Loaded from user-specific localStorage:', parsedData?.length || 0, 'items');
      } else {
        setIncomeData([]);
      }
      
    } catch (error) {
      console.error('❌ Error loading income data:', error);
      toast.error('Failed to load income data');
    } finally {
      setLoading(false);
    }
  };

  // Handle add income - Save to BOTH backend AND user-specific localStorage
  const handleAddIncome = async (income) => {
    try {
      const { source, amount, date, icon } = income;
      
      if (!source || !source.trim()) {
        toast.error("Source is required");
        return;
      }

      if (!amount || isNaN(amount) || Number(amount) <= 0) {
        toast.error("Please enter a valid amount");
        return;
      }
      
      if (!date) {
        toast.error("Date is required");
        return;
      }
      
      let formattedDate = date;
      if (date.includes('T')) {
        formattedDate = date.split('T')[0];
      }
      
      const newIncome = {
        source: source.trim(),
        amount: Number(amount),
        date: formattedDate,
        icon: icon || "💰",
        type: "income"
      };
      
      // Try to save to backend first
      try {
        const response = await axiosInstance.post(API_PATHS.INCOME.ADD_INCOME, newIncome);
        console.log('✅ Saved to backend:', response.data);
        
        // Update local state with backend response (which includes _id)
        const updatedIncome = response.data || { ...newIncome, _id: Date.now().toString() };
        setIncomeData(prevData => [...prevData, updatedIncome]);
        
        // Update user-specific localStorage
        const storageKey = getUserSpecificKey(user, 'incomeData');
        const updatedData = [...incomeData, updatedIncome];
        localStorage.setItem(storageKey, JSON.stringify(updatedData));
        
        toast.success("Income added successfully (saved to server)!");
        
      } catch (apiError) {
        console.log('⚠️ Backend save failed, saving to user-specific localStorage only:', apiError.message);
        
        // Save to user-specific localStorage only (fallback)
        const localIncome = {
          id: Date.now().toString(),
          ...newIncome
        };
        
        setIncomeData(prevData => [...prevData, localIncome]);
        const storageKey = getUserSpecificKey(user, 'incomeData');
        localStorage.setItem(storageKey, JSON.stringify([...incomeData, localIncome]));
        toast.success("Income added successfully (saved locally)!");
      }
      
      setOpenAddIncomeModal(false);
      
    } catch (error) {
      console.error('Error adding income:', error);
      toast.error("Failed to add income. Please try again.");
    }
  };

  // Handle delete income - Delete from BOTH backend AND user-specific localStorage
  const deleteIncome = async (id) => {
    try {
      // Try to delete from backend first
      try {
        await axiosInstance.delete(API_PATHS.INCOME.DELETE_INCOME(id));
        console.log('✅ Deleted from backend:', id);
      } catch (apiError) {
        console.log('⚠️ Backend delete failed:', apiError.message);
      }
      
      // Always delete from local state and user-specific localStorage
      const updatedData = incomeData.filter(item => item._id !== id && item.id !== id);
      setIncomeData(updatedData);
      
      // Update user-specific localStorage
      const storageKey = getUserSpecificKey(user, 'incomeData');
      localStorage.setItem(storageKey, JSON.stringify(updatedData));
      
      setOpenDeleteAlert({ show: false, data: null });
      toast.success("Income deleted successfully");
      
    } catch (error) {
      console.error('Error deleting income:', error);
      toast.error("Failed to delete income");
    }
  };
  
  // Handle download
  const handleDownloadIncomeDetails = async () => {
    if (incomeData.length === 0) {
      toast.error("No income data to download");
      return;
    }
    
    // Try backend download first
    try {
      const response = await axiosInstance.get(
        API_PATHS.INCOME.DOWNLOAD_INCOME,
        { responseType: "blob" }
      );
      
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "income_details.xlsx");
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Download started successfully");
      return;
      
    } catch (apiError) {
      console.log('⚠️ Backend download failed, using local CSV:', apiError.message);
    }
    
    // Fallback: Local CSV download
    const csvContent = createIncomeCSV(incomeData);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "income_details.csv");
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    window.URL.revokeObjectURL(url);
    toast.success("Income data downloaded as CSV");
  };
  
  const createIncomeCSV = (data) => {
    const headers = ['Date', 'Source', 'Amount', 'Type', 'Icon'];
    const rows = data.map(item => [
      item.date || '',
      item.source || '',
      item.amount || 0,
      item.type || 'income',
      item.icon || ''
    ]);
    
    const csvRows = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ];
    
    return csvRows.join('\n');
  };

  if (user === null) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (loading) {
    return (
      <DashBoardLayout activeMenu="Income">
        <div className="my-5 mx-auto p-6">
          <div className="flex justify-center items-center h-64">
            <div className="text-lg">Loading income data...</div>
          </div>
        </div>
      </DashBoardLayout>
    );
  }

  return (
    <DashBoardLayout activeMenu="Income">
      <div className="my-5 mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">Income</h1>
        <p className="text-gray-600 mb-6">Manage your income sources here.</p>
        
        <SimpleIncomeOverview
          transactions={incomeData}
          onAddIncome={() => setOpenAddIncomeModal(true)}
        />
        
        <SimpleIncomeList
          transactions={incomeData}
          onDelete={(id) => setOpenDeleteAlert({ show: true, data: id })}
          onDownload={handleDownloadIncomeDetails}
        />
      </div>

      <Modal
        isOpen={openAddIncomeModal}
        onClose={() => setOpenAddIncomeModal(false)}
        title="Add Income"
      >
        <AddIncomeForm onAddIncome={handleAddIncome} />
      </Modal>

      <Modal
        isOpen={openDeleteAlert.show}
        onClose={() => setOpenDeleteAlert({ show: false, data: null })}
        title="Delete Income"
      >
        <DeleteAlert
          content="Are you sure you want to delete this income entry? This action cannot be undone."
          onDelete={() => deleteIncome(openDeleteAlert.data)}
        />
      </Modal>
    </DashBoardLayout>
  );
};

export default Income;