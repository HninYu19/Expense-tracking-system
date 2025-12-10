const express = require('express');
const {protect} = require('../middleware/authMiddleware');
const {
  addIncome,
  getAllIncome,
  deleteIncome,
  downloadIncomeData,  // <-- make sure this is included
} = require('../controllers/incomeController');

const router = express.Router();

router.post('/add', protect, addIncome);
router.get('/get', protect, getAllIncome);
router.delete('/:id', protect, deleteIncome);
router.get('/download', protect, downloadIncomeData);  // now a real function

module.exports = router;
