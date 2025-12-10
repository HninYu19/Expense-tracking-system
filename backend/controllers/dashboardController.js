const Income = require('../models/Income');
const Expense = require('../models/Expense');
const { isValidObjectId, Types } = require('mongoose');

// Dashboard data
exports.getDashboardData = async (req, res) => {
  try {
    const userId = req.user?._id?.toString() || req.user?.id;
    if (!userId || !isValidObjectId(userId)) {
      return res.status(401).json({message: 'Unauthorized'});
    }
    const userObjectId = new Types.ObjectId(userId);

    // 1) Totals
    const [incomeAgg, expenseAgg] = await Promise.all([
      Income.aggregate([
        {$match: {user: userObjectId}},
        {$group: {_id: null, total: {$sum: '$amount'}}},
      ]),
      Expense.aggregate([
        {$match: {user: userObjectId}},
        {$group: {_id: null, total: {$sum: '$amount'}}},
      ]),
    ]);
    const totalIncome = incomeAgg[0]?.total || 0;
    const totalExpenses = expenseAgg[0]?.total || 0;

    // 2) Anchor windows to the most recent txn date (so historical demo data
    // shows up)
    const [latestIncome, latestExpense] = await Promise.all([
      Income.findOne({user: userObjectId}).sort({date: -1}).select('date'),
      Expense.findOne({user: userObjectId}).sort({date: -1}).select('date'),
    ]);
    const anchorDate = (latestIncome?.date && latestExpense?.date) ?
        (latestIncome.date > latestExpense.date ? latestIncome.date :
                                                  latestExpense.date) :
        (latestIncome?.date || latestExpense?.date || new Date());

    const last60Start =
        new Date(anchorDate.getTime() - 60 * 24 * 60 * 60 * 1000);
    const last30Start =
        new Date(anchorDate.getTime() - 30 * 24 * 60 * 60 * 1000);

    // 3) Windowed transactions
    const [inc60, exp30] = await Promise.all([
      Income
          .find(
              {user: userObjectId, date: {$gte: last60Start, $lte: anchorDate}})
          .sort({date: -1}),
      Expense
          .find(
              {user: userObjectId, date: {$gte: last30Start, $lte: anchorDate}})
          .sort({date: -1}),
    ]);

    const incomeLast60Total = inc60.reduce((s, t) => s + (t.amount || 0), 0);
    const expenseLast30Total = exp30.reduce((s, t) => s + (t.amount || 0), 0);

    // map docs to include userId (like the screenshot) and a type
    const toIncomeOut = d => {
      const o = d.toObject();
      o.userId = o.user;
      delete o.user;
      o.type = 'income';
      return o;
    };
    const toExpenseOut = d => {
      const o = d.toObject();
      o.userId = o.user;
      delete o.user;
      o.type = 'expense';
      return o;
    };

    // 4) Recent 5 of each and merged
    const [recentInc, recentExp] = await Promise.all([
      Income.find({user: userObjectId}).sort({date: -1}).limit(5),
      Expense.find({user: userObjectId}).sort({date: -1}).limit(5),
    ]);

    const recentTransactions = [
      ...recentInc.map(toIncomeOut),
      ...recentExp.map(toExpenseOut),
    ].sort((a, b) => new Date(b.date) - new Date(a.date));

    // 5) Final response shaped like the screenshot
    res.json({
      totalBalance: totalIncome - totalExpenses,
      totalIncome,
      totalExpenses,
      last30DaysExpenses: {
        total: expenseLast30Total,
        transactions: exp30.map(toExpenseOut),
      },
      last60DaysIncome: {
        total: incomeLast60Total,
        transactions: inc60.map(toIncomeOut),
      },
      recentTransactions,
    });
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    res.status(500).json({message: 'Server Error'});
  }
};
