const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/records.json');

// Helper functions
const readData = () => {
  try {
    const data = fs.readFileSync(dataPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    return { records: [] };
  }
};

const writeData = (data) => {
  fs.writeFileSync(dataPath, JSON.stringify(data, null, 2));
};

// Get all records
router.get('/', (req, res) => {
  const data = readData();
  res.json(data.records);
});

// Get record by ID
router.get('/:id', (req, res) => {
  const data = readData();
  const record = data.records.find(r => r.id === req.params.id);
  if (!record) {
    return res.status(404).json({ error: 'Record not found' });
  }
  res.json(record);
});

// Create new record
router.post('/', (req, res) => {
  const data = readData();
  const newRecord = {
    id: uuidv4(),
    ...req.body,
    createdAt: new Date().toISOString()
  };
  data.records.push(newRecord);
  writeData(data);
  res.status(201).json(newRecord);
});

// Update record
router.put('/:id', (req, res) => {
  const data = readData();
  const index = data.records.findIndex(r => r.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: 'Record not found' });
  }
  data.records[index] = { ...data.records[index], ...req.body };
  writeData(data);
  res.json(data.records[index]);
});

// Delete record
router.delete('/:id', (req, res) => {
  const data = readData();
  data.records = data.records.filter(r => r.id !== req.params.id);
  writeData(data);
  res.status(204).send();
});

// Get summary stats
router.get('/stats/summary', (req, res) => {
  const data = readData();
  const records = data.records;
  
  const totalOwed = records
    .filter(r => r.type === 'loan' && r.status !== 'paid')
    .reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);
  
  const collected = records
    .filter(r => r.status === 'paid')
    .reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);
  
  const pending = records
    .filter(r => r.status === 'pending')
    .reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);
  
  const totalRecords = records.length;
  
  res.json({
    totalOwed,
    collected,
    pending,
    totalRecords
  });
});

module.exports = router;