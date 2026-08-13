const { Record, Payment, Reminder, ActivityLog } = require('../models');
const { Op } = require('sequelize');

exports.getRecords = async (req, res) => {
  try {
    const { status, type, search, limit = 50, offset = 0 } = req.query;
    const where = { user_id: req.userId };

    if (status) where.status = status;
    if (type) where.record_type = type;
    if (search) {
      where[Op.or] = [
        { name: { [Op.like]: `%${search}%` } },
        { category: { [Op.like]: `%${search}%` } },
        { purpose: { [Op.like]: `%${search}%` } }
      ];
    }

    const records = await Record.findAndCountAll({
      where,
      order: [['date', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      total: records.count,
      records: records.rows
    });
  } catch (error) {
    console.error('Get records error:', error);
    res.status(500).json({ error: 'Failed to fetch records' });
  }
};

exports.getRecord = async (req, res) => {
  try {
    const record = await Record.findOne({
      where: { id: req.params.id, user_id: req.userId },
      include: [
        { model: Payment, as: 'payments' },
        { model: Reminder, as: 'reminders' }
      ]
    });

    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }

    res.json(record);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch record' });
  }
};

exports.createRecord = async (req, res) => {
  try {
    const recordData = {
      ...req.body,
      user_id: req.userId
    };

    const record = await Record.create(recordData);

    // Log activity
    await ActivityLog.create({
      user_id: req.userId,
      action: 'create_record',
      entity_type: 'record',
      entity_id: record.id,
      details: { record_type: record.record_type, amount: record.amount },
      ip_address: req.ip,
      user_agent: req.get('user-agent')
    });

    res.status(201).json(record);
  } catch (error) {
    console.error('Create record error:', error);
    res.status(500).json({ error: 'Failed to create record' });
  }
};

exports.updateRecord = async (req, res) => {
  try {
    const record = await Record.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });

    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }

    await record.update(req.body);

    // Log activity
    await ActivityLog.create({
      user_id: req.userId,
      action: 'update_record',
      entity_type: 'record',
      entity_id: record.id,
      details: { updated_fields: Object.keys(req.body) },
      ip_address: req.ip,
      user_agent: req.get('user-agent')
    });

    res.json(record);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update record' });
  }
};

exports.deleteRecord = async (req, res) => {
  try {
    const record = await Record.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });

    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }

    // Soft delete
    await record.update({ is_active: false });

    // Log activity
    await ActivityLog.create({
      user_id: req.userId,
      action: 'delete_record',
      entity_type: 'record',
      entity_id: record.id,
      ip_address: req.ip,
      user_agent: req.get('user-agent')
    });

    res.json({ message: 'Record deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete record' });
  }
};

exports.getStats = async (req, res) => {
  try {
    const records = await Record.findAll({
      where: { user_id: req.userId, is_active: true }
    });

    const stats = {
      total_owed: 0,
      collected: 0,
      pending: 0,
      total_records: records.length,
      by_status: {
        pending: { count: 0, amount: 0 },
        partial: { count: 0, amount: 0 },
        paid: { count: 0, amount: 0 }
      },
      by_type: {
        loan: { count: 0, amount: 0 },
        payment: { count: 0, amount: 0 },
        expense: { count: 0, amount: 0 }
      }
    };

    records.forEach(record => {
      const amount = parseFloat(record.amount);
      
      // By status
      if (stats.by_status[record.status]) {
        stats.by_status[record.status].count++;
        stats.by_status[record.status].amount += amount;
      }

      // By type
      if (stats.by_type[record.record_type]) {
        stats.by_type[record.record_type].count++;
        stats.by_type[record.record_type].amount += amount;
      }

      // Summary
      if (record.record_type === 'loan' && record.status !== 'paid') {
        stats.total_owed += amount;
      }
      if (record.status === 'paid') {
        stats.collected += amount;
      }
      if (record.status === 'pending') {
        stats.pending += amount;
      }
    });

    res.json(stats);
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
};

exports.addPayment = async (req, res) => {
  try {
    const { amount, payment_date, payment_method, reference, notes } = req.body;
    const recordId = req.params.id;

    const record = await Record.findOne({
      where: { id: recordId, user_id: req.userId }
    });

    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }

    // Create payment
    const payment = await Payment.create({
      record_id: recordId,
      user_id: req.userId,
      amount,
      payment_date,
      payment_method,
      reference,
      notes
    });

    // Update record status
    const totalPaid = await Payment.sum('amount', {
      where: { record_id: recordId }
    });

    const newStatus = totalPaid >= parseFloat(record.amount) ? 'paid' : 'partial';
    await record.update({ status: newStatus });

    // Log activity
    await ActivityLog.create({
      user_id: req.userId,
      action: 'add_payment',
      entity_type: 'payment',
      entity_id: payment.id,
      details: { record_id: recordId, amount },
      ip_address: req.ip,
      user_agent: req.get('user-agent')
    });

    res.status(201).json(payment);
  } catch (error) {
    console.error('Add payment error:', error);
    res.status(500).json({ error: 'Failed to add payment' });
  }
};