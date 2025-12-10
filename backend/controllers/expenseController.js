// controllers/expenseController.js
const Expense = require('../models/Expense');
const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');

// POST /api/v1/expense/add
exports.addExpense = async (req, res) => {
  const userId = req.user?._id?.toString() || req.user?.id;
  try {
    if (!userId) return res.status(401).json({message: 'Unauthorized'});

    const {icon, category, amount, date} = req.body;

    if (!category || amount === undefined || !date) {
      return res.status(400).json(
          {message: 'category, amount and date are required.'});
    }

    const amt = Number(amount);
    if (Number.isNaN(amt)) {
      return res.status(400).json({message: 'amount must be a number.'});
    }

    const when = new Date(date);
    if (isNaN(when.getTime())) {
      return res.status(400).json({message: 'date must be a valid date.'});
    }

    const newExpense = new Expense({
      user: userId,  // matches schema
      icon: icon ?? null,
      category: String(category).trim(),
      amount: amt,
      date: when,
    });

    await newExpense.save();
    return res.status(201).json(newExpense);
  } catch (err) {
    console.error('addExpense error:', err);
    return res.status(500).json({message: 'Server error'});
  }
};

// GET /api/v1/expense/get
exports.getAllExpense = async (req, res) => {
  const userId = req.user?._id?.toString() || req.user?.id;
  try {
    if (!userId) return res.status(401).json({message: 'Unauthorized'});

    const expense = await Expense.find({user: userId}).sort({date: -1, createdAt: -1});

    return res.status(200).json(expense);
  } catch (err) {
    console.error('getAllExpense error:', err);
    return res.status(500).json({message: 'Server error'});
  }
};

// DELETE /api/v1/expense/:id
exports.deleteExpense = async (req, res) => {
  const userId = req.user?._id?.toString() || req.user?.id;
  const {id} = req.params;

  try {
    if (!userId) return res.status(401).json({message: 'Unauthorized'});

    const deleted = await Expense.findOneAndDelete({_id: id, user: userId});
    if (!deleted) return res.status(404).json({message: 'Expense not found'});

    return res.status(200).json({message: 'Deleted', id});
  } catch (err) {
    console.error('deleteExpense error:', err);
    return res.status(500).json({message: 'Server error'});
  }
};

// GET /api/v1/expense/download -> saves .xlsx to /uploads and streams it back
exports.downloadExpenseData = async (req, res) => {
  const userId = req.user?._id?.toString() || req.user?.id;

  try {
    if (!userId) return res.status(401).json({message: 'Unauthorized'});

    const rows =
        await Expense.find({user: userId}).sort({date: -1, createdAt: -1});

    // Normalize data for Excel (use category, not source)
    const data = rows.map(
        r => ({
          icon: r.icon ?? '',
          category: r.category ?? '',
          amount: r.amount ?? '',
          date: r.date ? new Date(r.date).toISOString() : '',
          createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : '',
          updatedAt: r.updatedAt ? new Date(r.updatedAt).toISOString() : '',
        }));

    // Build workbook and worksheet
    const wb = xlsx.utils.book_new();
    const header =
        ['icon', 'category', 'amount', 'date', 'createdAt', 'updatedAt'];
    const ws = xlsx.utils.json_to_sheet(data, {header});

    ws['!cols'] = [
      {wch: 10},  // icon
      {wch: 24},  // category
      {wch: 12},  // amount
      {wch: 24},  // date
      {wch: 24},  // createdAt
      {wch: 24},  // updatedAt
    ];

    xlsx.utils.book_append_sheet(wb, ws, 'Expenses');

    // Ensure uploads directory exists
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    fs.mkdirSync(uploadsDir, {recursive: true});

    // Safe filename (Windows-friendly)
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `expense-${userId}-${ts}.xlsx`;
    const filePath = path.join(uploadsDir, filename);

    // Save to disk and stream back
    xlsx.writeFile(wb, filePath);
    return res.download(filePath, filename);
  } catch (err) {
    console.error('downloadExpenseData error:', err);
    return res.status(500).json({message: 'Server error'});
  }
};
