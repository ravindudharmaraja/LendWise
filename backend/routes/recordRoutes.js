const express = require('express');
const router = express.Router();
const recordController = require('../controllers/recordController');
const authMiddleware = require('../middleware/auth');

router.use(authMiddleware);

router.get('/', recordController.getRecords);
router.get('/stats', recordController.getStats);
router.get('/:id', recordController.getRecord);
router.post('/', recordController.createRecord);
router.put('/:id', recordController.updateRecord);
router.delete('/:id', recordController.deleteRecord);
router.post('/:id/payments', recordController.addPayment);

module.exports = router;