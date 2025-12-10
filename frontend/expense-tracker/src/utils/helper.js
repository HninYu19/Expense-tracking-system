import moment from 'moment';

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const getInitials = (name) => {
  if (!name) return '';
  const words = name.split('');
  let initials = '';

  for (let i = 0; i < Math.min(words.length, 2); i++) {
    initials += words[i][0];
  }
  return initials.toUpperCase();
};

export const prepareExpenseBarChartData = (data = []) => {
  if (!data || data.length === 0) return [];
  return data.map(item => ({
                    category: item?.category || 'Unknown',
                    amount: item?.amount || 0,
                  }));
};

export const prepareIncomeBarChartData = (data = [], selectedYear = null) => {
  if (!data || data.length === 0) return [];

  const targetYear = selectedYear || moment().year();
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov',
    'Dec'
  ];

  const monthsOfYear = [];

  for (let i = 0; i < 12; i++) {
    const monthDate = moment().year(targetYear).month(i);
    monthsOfYear.push({
      category: monthNames[i],  // Only month name, no year
      monthKey: monthDate.format('MMM YYYY'),
      month: monthNames[i],
      year: targetYear,
      amount: 0
    });
  }

  const monthlyIncome = {};

  data.forEach(item => {
    try {
      const date = moment(item?.date);
      if (!date.isValid()) return;

      const monthKey = date.format('MMM YYYY');
      const amount = Number(item?.amount) || 0;

      if (date.year() === targetYear) {
        if (!monthlyIncome[monthKey]) {
          monthlyIncome[monthKey] = 0;
        }
        monthlyIncome[monthKey] += amount;
      }
    } catch (error) {
      console.error('Error processing income transaction:', error);
    }
  });

  const result = monthsOfYear.map(
      month => ({
        category: month.month,  // This will show only "Jan", "Feb", etc.
        amount: monthlyIncome[month.monthKey] || 0,
        monthKey: month.monthKey,
        fullDate: month.monthKey,
        year: month.year
      }));

  console.log(
      '📊 Income chart data prepared for year', targetYear, ':', result);
  return result;
};

export const prepareExpenseLineChartData = (data = [], selectedYear = null) => {
  if (!data || data.length === 0) return [];

  const targetYear = selectedYear || moment().year();
  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov',
    'Dec'
  ];

  // Create array for all 12 months of the selected year
  const monthsOfYear = [];

  for (let i = 0; i < 12; i++) {
    const monthDate = moment().year(targetYear).month(i);
    monthsOfYear.push({
      month: monthNames[i],  // Only month name
      monthKey: monthDate.format('MMM YYYY'),
      year: targetYear,
      amount: 0
    });
  }

  // Group transactions by month-year
  const monthlyTotals = {};

  data.forEach(item => {
    try {
      const date = moment(item?.date);
      if (!date.isValid()) return;

      const monthKey = date.format('MMM YYYY');
      const amount = Number(item?.amount) || 0;

      // Only include data from the selected year
      if (date.year() === targetYear) {
        if (!monthlyTotals[monthKey]) {
          monthlyTotals[monthKey] = 0;
        }
        monthlyTotals[monthKey] += amount;
      }
    } catch (error) {
      console.error('Error processing transaction:', error);
    }
  });

  // Update monthsOfYear with actual data
  const result = monthsOfYear.map(
      monthItem => ({
        month: monthItem.month,  // This will show only "Jan", "Feb", etc.
        amount: monthlyTotals[monthItem.monthKey] || 0,
        category: monthlyTotals[monthItem.monthKey] ? 'Expenses' : 'No Data',
        fullDate: monthItem.monthKey,
        year: monthItem.year
      }));

  console.log('📈 Line chart data prepared for year', targetYear, ':', result);
  return result;
};

export const prepareDashboardData = (data) => {
  if (!data)
    return {
      totalBalance: 0,
      totalIncome: 0,
      totalExpenses: 0,
      last30DaysExpenses: {total: 0, transactions: []},
      last60DaysIncome: {total: 0, transactions: []},
      recentTransactions: []
    };

  return {
    totalBalance: data.totalBalance || 0,
    totalIncome: data.totalIncome || 0,
    totalExpenses: data.totalExpenses || 0,
    last30DaysExpenses: {
      total: data.last30DaysExpenses?.total || 0,
      transactions: data.last30DaysExpenses?.transactions || [],
    },
    last60DaysIncome: {
      total: data.last60DaysIncome?.total || 0,
      transactions: data.last60DaysIncome?.transactions || [],
    },
    recentTransactions: data.recentTransactions || [],
  };
};