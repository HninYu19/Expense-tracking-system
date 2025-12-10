// controllers/incomeController.js
const Income = require('../models/Income');
const xlsx = require('xlsx');
const fs = require('fs');
const path = require('path');

// POST /api/v1/income/add
exports.addIncome = async (req, res) => {
  const userId = req.user?._id?.toString() || req.user?.id;
  try {
    if (!userId) return res.status(401).json({message: 'Unauthorized'});

    const {icon, source, amount, date} = req.body;

    if (!source || amount === undefined || !date) {
      return res.status(400).json(
          {message: 'source, amount and date are required.'});
    }

    const amt = Number(amount);
    if (Number.isNaN(amt)) {
      return res.status(400).json({message: 'amount must be a number.'});
    }

    const when = new Date(date);
    if (isNaN(when.getTime())) {
      return res.status(400).json({message: 'date must be a valid date.'});
    }

    const newIncome = new Income({
      user: userId,  // matches schema
      icon: icon ?? null,
      source: String(source).trim(),
      amount: amt,
      date: when,
    });

    await newIncome.save();
    return res.status(201).json(newIncome);
  } catch (err) {
    console.error('addIncome error:', err);
    return res.status(500).json({message: 'Server error'});
  }
};

// GET /api/v1/income/get
exports.getAllIncome = async (req, res) => {
  const userId = req.user?._id?.toString() || req.user?.id;
  try {
    if (!userId) return res.status(401).json({message: 'Unauthorized'});

    const incomes =
        await Income.find({user: userId}).sort({date: -1, createdAt: -1});

    return res.status(200).json(incomes);
  } catch (err) {
    console.error('getAllIncome error:', err);
    return res.status(500).json({message: 'Server error'});
  }
};

// DELETE /api/v1/income/:id
exports.deleteIncome = async (req, res) => {
  const userId = req.user?._id?.toString() || req.user?.id;
  const {id} = req.params;

  try {
    if (!userId) return res.status(401).json({message: 'Unauthorized'});

    const deleted = await Income.findOneAndDelete({_id: id, user: userId});
    if (!deleted) return res.status(404).json({message: 'Income not found'});

    return res.status(200).json({message: 'Deleted', id});
  } catch (err) {
    console.error('deleteIncome error:', err);
    return res.status(500).json({message: 'Server error'});
  }
};

// GET /api/v1/income/download  -> saves .xlsx to /uploads and streams it back
exports.downloadIncomeData = async (req, res) => {
  const userId = req.user?._id?.toString() || req.user?.id;

  try {
    if (!userId) return res.status(401).json({message: 'Unauthorized'});

    const rows =
        await Income.find({user: userId}).sort({date: -1, createdAt: -1});

    // Normalize data for Excel
    const data = rows.map(
        r => ({
          icon: r.icon ?? '',
          source: r.source ?? '',
          amount: r.amount ?? '',
          date: r.date ? new Date(r.date).toISOString() : '',
          createdAt: r.createdAt ? new Date(r.createdAt).toISOString() : '',
          updatedAt: r.updatedAt ? new Date(r.updatedAt).toISOString() : '',
        }));

    // Build workbook and worksheet
    const wb = xlsx.utils.book_new();
    const header =
        ['icon', 'source', 'amount', 'date', 'createdAt', 'updatedAt'];
    const ws = xlsx.utils.json_to_sheet(data, {header});

    // (Optional) nicer column widths
    ws['!cols'] = [
      {wch: 10},  // icon
      {wch: 24},  // source
      {wch: 12},  // amount
      {wch: 24},  // date
      {wch: 24},  // createdAt
      {wch: 24},  // updatedAt
    ];

    xlsx.utils.book_append_sheet(wb, ws, 'Income');

    // Ensure uploads directory exists
    const uploadsDir = path.join(__dirname, '..', 'uploads');
    fs.mkdirSync(uploadsDir, {recursive: true});

    // Safe filename (Windows-friendly)
    const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `income-${userId}-${ts}.xlsx`;
    const filePath = path.join(uploadsDir, filename);

    // Save to disk and stream back to client
    xlsx.writeFile(wb, filePath);
    return res.download(filePath, filename);
    // If you prefer returning a URL instead, use:
    // return res.status(200).json({ url:
    // `${req.protocol}://${req.get('host')}/uploads/${filename}` });
  } catch (err) {
    console.error('downloadIncomeData error:', err);
    return res.status(500).json({message: 'Server error'});
  }
};
