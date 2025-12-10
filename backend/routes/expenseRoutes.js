const express = require('express');
const {protect} = require('../middleware/authMiddleware');
const {
  addExpense,
  getAllExpense,
  deleteExpense,
  downloadExpenseData,
} = require('../controllers/expenseController');

const router = express.Router();

router.post('/add', protect, addExpense);
router.get('/get', protect, getAllExpense);
router.delete('/:id', protect, deleteExpense);
router.get('/download', protect, downloadExpenseData);

module.exports = router;
