const express = require('express');
const router = express.Router();
const BillController = require('../controllers/billController');
const { authenticate, authorize } = require('../middleware/auth');

// Get bills
router.get('/', authenticate, BillController.getAllBills);
router.get('/patient/:patientId?', authenticate, BillController.getPatientBills);
router.get('/:id', authenticate, BillController.getBillById);

// Doctor routes
router.post('/', authenticate, authorize('doctor', 'admin'), BillController.createBill);
router.put('/:id', authenticate, authorize('doctor', 'admin'), BillController.updateBill);
router.delete('/:id', authenticate, authorize('doctor', 'admin'), BillController.deleteBill);

module.exports = router;

