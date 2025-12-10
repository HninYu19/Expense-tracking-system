import React, { useEffect, useState } from 'react';
import DashBoardLayout from '../../../components/layouts/DashboardLayout';
import { useUserAuth } from '../../../hooks/useUserAuth';
import { API_PATHS } from '../../../utils/api';
import axiosInstance from '../../../utils/axiosInstance';
import { toast } from 'react-hot-toast';
import Modal from '../../../components/Modal';
import ExpenseOverview from '../../../components/Expense/ExpenseOverview';
import AddExpenseForm from '../../../components/Expense/AddExpenseForm';
import DeleteAlert from '../../../components/DeleteAlert';
import { FaTrashAlt } from 'react-icons/fa';
import EmojiPickerPopup from '../../../components/EmojiPickerPopup';

// User-specific localStorage key helper
const getUserSpecificKey = (user, keyPrefix) => {
  if (!user?._id) return `${keyPrefix}_anonymous`; // Fallback for unauthenticated
  return `${keyPrefix}_${user._id}`;
};

// Function to check if a string is an emoji URL
const isEmojiUrl = (str) => {
  return str && typeof str === 'string' && (
    str.includes('cdn.jsdelivr.net/npm/emoji-datasource') ||
    str.includes('emojicdn.elk.sh') ||
    str.startsWith('http')
  );
};

// Function to get emoji character from Unicode code point
const getEmojiFromUnicode = (unicode) => {
  try {
    // Convert unicode like "1f485" to actual emoji
    return String.fromCodePoint(parseInt(unicode, 16));
  } catch (error) {
    return '💸'; // Default fallback
  }
};

// Function to extract emoji from URL and convert it
const getEmojiFromUrl = (url) => {
  if (!url) return '💸';
  
  try {
    // Extract the unicode part from the URL
    // Pattern: .../1f485.png or .../1f487-200d-2640-fe0f.png
    const match = url.match(/\/([a-f0-9\-]+)\.png$/i);
    if (match) {
      const unicodeParts = match[1].split('-');
      // Take the first part (main emoji code)
      const mainUnicode = unicodeParts[0];
      return getEmojiFromUnicode(mainUnicode);
    }
  } catch (error) {
    console.error('Error parsing emoji URL:', error);
  }
  
  return '💸'; // Default fallback
};

// Simplified ExpenseList component for displaying dates in YYYY-MM-DD format
const SimpleExpenseList = ({ transactions, onDelete, onDownload }) => {
  // Function to format date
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
        <h5 className="text-lg font-semibold text-gray-900">Expense List</h5>
        <button 
          className="flex items-center justify-center gap-2 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600"
          onClick={onDownload}
        >
          Download
        </button>
      </div>
      <div className="space-y-3">
        {transactions.length === 0 ? (
          <p className="text-center p-8 text-gray-500">No expense entries found.</p>
        ) : (
          transactions.map((expense) => {
            let displayIcon;
            if (isEmojiUrl(expense.icon)) {
              displayIcon = getEmojiFromUrl(expense.icon);
            } else {
              displayIcon = expense.icon || '💸';
            }
            
            const formattedDate = formatDate(expense.date);
            
            return (
              <div key={expense._id || expense.id} className="group flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 flex items-center justify-center bg-red-100 rounded-full">
                    <span className="text-lg">{displayIcon}</span>
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{expense.category}</p>
                    <p className="text-sm text-gray-500">{formattedDate}</p> {/* Use formatted date */}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2">
                    <span className="text-red-600 font-bold text-lg">-${expense.amount.toFixed(2)}</span>
                  </div>
                  <button 
                    onClick={() => onDelete(expense._id || expense.id)}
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

const Expense = () => {
  const user = useUserAuth();
  
  // Add year navigation state
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [expenseData, setExpenseData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDeleteAlert, setOpenDeleteAlert] = useState({ show: false, data: null });
  const [openAddExpenseModal, setOpenAddExpenseModal] = useState(false);

  // Load data on component mount
  useEffect(() => {
    loadExpenseData();
  }, [user]); // Re-run when user changes (for account switching)

  // Function to load expense data from backend and user-specific localStorage
  const loadExpenseData = async () => {
    try {
      setLoading(true);
      
      // Try to fetch from backend first (tied to user via auth token)
      try {
        const response = await axiosInstance.get(API_PATHS.EXPENSE.GET_EXPENSE);
        console.log('✅ Expense API response:', response.data);
        
        if (response.data && Array.isArray(response.data) && response.data.length > 0) {
          // Save to both state and user-specific localStorage
          setExpenseData(response.data);
          const storageKey = getUserSpecificKey(user, 'expenseData');
          localStorage.setItem(storageKey, JSON.stringify(response.data));
          console.log('✅ Loaded from backend:', response.data.length, 'items');
          setLoading(false);
          return;
        }
      } catch (apiError) {
        console.log('⚠️ Backend API failed:', apiError.message);
      }
      
      // Fallback: Load from user-specific localStorage
      const storageKey = getUserSpecificKey(user, 'expenseData');
      const savedData = localStorage.getItem(storageKey);
      if (savedData) {
        const parsedData = JSON.parse(savedData);
        setExpenseData(parsedData || []);
        console.log('📂 Loaded from user-specific localStorage:', parsedData?.length || 0, 'items');
      } else {
        setExpenseData([]);
      }
      
    } catch (error) {
      console.error('❌ Error loading expense data:', error);
      toast.error('Failed to load expense data');
    } finally {
      setLoading(false);
    }
  };

  // Year navigation function
  const handleYearChange = (year) => {
    setSelectedYear(year);
  };

  // Handle add expense - Save to BOTH backend AND user-specific localStorage
  const handleAddExpense = async (expense) => {
    const { category, amount, date, icon } = expense;
    
    // Validation
    if (!category || !category.trim()) {
      toast.error("Category is required");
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

    // Format date to YYYY-MM-DD only
    let formattedDate = date;
    if (date.includes('T')) {
      formattedDate = date.split('T')[0];
    }
    
    try {
      const newExpense = {
        category: category.trim(),
        amount: Number(amount),
        date: formattedDate,
        icon: icon || "💸",
        type: "expense"
      };
      
      // Try to save to backend first
      try {
        const response = await axiosInstance.post(API_PATHS.EXPENSE.ADD_EXPENSE, newExpense);
        console.log('✅ Saved to backend:', response.data);
        
        // Update local state with backend response (which includes _id)
        const updatedExpense = response.data || { ...newExpense, _id: Date.now().toString() };
        setExpenseData(prevData => [...prevData, updatedExpense]);
        
        // Update user-specific localStorage
        const storageKey = getUserSpecificKey(user, 'expenseData');
        const updatedData = [...expenseData, updatedExpense];
        localStorage.setItem(storageKey, JSON.stringify(updatedData));
        
        toast.success("Expense added successfully (saved to server)!");
        
      } catch (apiError) {
        console.log('⚠️ Backend save failed, saving to user-specific localStorage only:', apiError.message);
        
        // Save to user-specific localStorage only (fallback)
        const localExpense = {
          _id: Date.now().toString(),
          ...newExpense
        };
        
        setExpenseData(prevData => [...prevData, localExpense]);
        const storageKey = getUserSpecificKey(user, 'expenseData');
        localStorage.setItem(storageKey, JSON.stringify([...expenseData, localExpense]));
        toast.success("Expense added successfully (saved locally)!");
      }
      
      setOpenAddExpenseModal(false);
      
    } catch (error) {
      console.error('Error adding expense:', error);
      toast.error("Failed to add expense. Please try again.");
    }
  };
  
  // Delete Expense - Delete from BOTH backend AND user-specific localStorage
  const deleteExpense = async (id) => {
    try {
      // Try to delete from backend first
      try {
        await axiosInstance.delete(API_PATHS.EXPENSE.DELETE_EXPENSE(id));
        console.log('✅ Deleted from backend:', id);
      } catch (apiError) {
        console.log('⚠️ Backend delete failed:', apiError.message);
      }
      
      // Always delete from local state and user-specific localStorage
      const updatedData = expenseData.filter(item => item._id !== id && item.id !== id);
      setExpenseData(updatedData);
      
      // Update user-specific localStorage
      const storageKey = getUserSpecificKey(user, 'expenseData');
      localStorage.setItem(storageKey, JSON.stringify(updatedData));
      
      setOpenDeleteAlert({ show: false, data: null });
      toast.success("Expense deleted successfully");
      
    } catch (error) {
      console.error('Error deleting expense:', error);
      toast.error("Failed to delete expense");
    }
  };
  
  // Handle download expense details 
  const handleDownloadExpenseDetails = async () => {
    try {
      console.log('📥 Attempting to download expense details...');
      
      // Check if we have data
      if (expenseData.length === 0) {
        toast.error("No expense data to download");
        return;
      }
      
      // Try API download first
      try {
        console.log('📡 Using API download endpoint');
        const response = await axiosInstance.get(
          API_PATHS.EXPENSE.DOWNLOAD_EXPENSE,
          {
            responseType: "blob",
          }
        );
        console.log('✅ API download response received');
        
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", "expense_details.xlsx");
        document.body.appendChild(link);
        link.click();
        link.parentNode.removeChild(link);
        window.URL.revokeObjectURL(url);
        toast.success("Download started successfully");
        return;
      } catch (apiError) {
        console.error('API download failed, using local download:', apiError);
        // Fall through to local download
      }
      
      // Local download (CSV format)
      console.log('💻 Creating local CSV download');
      const csvContent = createExpenseCSV(expenseData);
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "expense_details.csv");
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
      toast.success("Expense data downloaded as CSV");
      
    } catch (error) {
      console.error("Error downloading expense details:", error);
      toast.error("Failed to download expense details. Please try again later");
    }
  };
  
  // Helper function to create CSV from expense data
  const createExpenseCSV = (data) => {
    const headers = ['Date', 'Category', 'Amount', 'Type', 'Icon'];
    const rows = data.map(item => [
      item.date || '',
      item.category || '',
      item.amount || 0,
      item.type || 'expense',
      item.icon || ''
    ]);
    
    const csvRows = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ];
    
    return csvRows.join('\n');
  };

  // Show loading state
  if (loading) {
    return (
      <DashBoardLayout activeMenu="Expense">
        <div className="my-5 mx-auto p-6">
          <div className="flex justify-center items-center h-64">
            <div className="text-lg">Loading expenses...</div>
          </div>
        </div>
      </DashBoardLayout>
    );
  }

  if (!user) {
    return (
      <DashBoardLayout activeMenu="Expense">
        <div className="my-5 mx-auto p-6">
          <div className="flex justify-center items-center h-64">
            <div className="text-lg">Please log in to manage expenses</div>
          </div>
        </div>
      </DashBoardLayout>
    );
  }

  return (
    <DashBoardLayout activeMenu="Expense">
      <div className="my-5 mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4">Expense</h1>
        <p className="text-gray-600 mb-6">Manage your expenses here.</p>
        
        <ExpenseOverview
          transactions={expenseData}
          onExpenseIncome={() => setOpenAddExpenseModal(true)}
          selectedYear={selectedYear}
          onYearChange={handleYearChange}
        />
        
        <SimpleExpenseList
          transactions={expenseData}
          onDelete={(id) => {
            setOpenDeleteAlert({ show: true, data: id });
          }}
          onDownload={handleDownloadExpenseDetails}
        />
        
        <Modal
          isOpen={openAddExpenseModal}
          onClose={() => setOpenAddExpenseModal(false)}
          title="Add Expense"
        >
          <AddExpenseForm onAddExpense={handleAddExpense} />
        </Modal>

        <Modal
          isOpen={openDeleteAlert.show}
          onClose={() => setOpenDeleteAlert({ show: false, data: null })}
          title="Delete Expense"
        >
          <DeleteAlert
            content="Are you sure you want to delete this expense entry? This action cannot be undone."
            onDelete={() => deleteExpense(openDeleteAlert.data)}
          />
        </Modal>
      </div>
    </DashBoardLayout>
  );
};

export default Expense;