import React, { useState } from 'react';
import { createRecord } from '../services/api';

function AddRecord({ onSave, onCancel }) {
  const [formData, setFormData] = useState({
    record_type: 'loan',
    name: '',
    purpose: '',
    amount: '',
    date: new Date().toISOString().split('T')[0]
  });

  const [selectedType, setSelectedType] = useState('loan');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: '' });
    }
  };

  const handleTypeSelect = (type) => {
    setSelectedType(type);
    setFormData({ ...formData, record_type: type });
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.amount) newErrors.amount = 'Amount is required';
    if (formData.amount && parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }
    if (!formData.date) newErrors.date = 'Date is required';
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) {
      return;
    }

    const submitData = {
      record_type: formData.record_type,
      name: formData.name.trim(),
      purpose: formData.purpose || null,
      amount: parseFloat(formData.amount),
      date: formData.date,
      status: 'pending',
      category: formData.record_type === 'loan' ? 'Personal Loan' : 
                formData.record_type === 'payment' ? 'Payment' : 'Expense'
    };

    setLoading(true);
    try {
      await createRecord(submitData);
      alert('✅ Record saved successfully!');
      onSave();
    } catch (error) {
      console.error('Error saving record:', error);
      let errorMessage = 'Failed to save record. Please try again.';
      if (error.response?.data?.error) {
        errorMessage = error.response.data.error;
      } else if (error.error) {
        errorMessage = error.error;
      }
      alert('❌ ' + errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-container">
      {/* Record Type Selection */}
      <section className="section">
        <div className="section-title">
          <span className="section-icon">▣</span> Record Type
        </div>
        <div className="record-types">
          {[
            { type: 'loan', icon: '♧', title: 'Loan / Owed', desc: 'Money others owe you', iconClass: 'loan-icon' },
            { type: 'payment', icon: '↧', title: 'Payment / You Owe', desc: 'Money you owe others', iconClass: 'payment-icon' },
            { type: 'expense', icon: '◷', title: 'Expense', desc: 'Track your spending', iconClass: 'expense-icon' }
          ].map((item) => (
            <div
              key={item.type}
              className={`type-card ${selectedType === item.type ? 'selected' : ''}`}
              onClick={() => handleTypeSelect(item.type)}
            >
              <div className="radio"></div>
              <div className={`type-icon ${item.iconClass}`}>{item.icon}</div>
              <div className="type-title">{item.title}</div>
              <div className="type-description">{item.desc}</div>
            </div>
          ))}
        </div>
      </section>

      <div className="divider"></div>

      {/* Basic Information */}
      <section className="section">
        <div className="section-title">
          <span className="section-icon">✎</span> Basic Information
        </div>
        
        {/* Name - Full Width */}
        <div className="field full">
          <label>Name <span className="required">*</span></label>
          <div className="input-wrapper" style={{ borderColor: errors.name ? '#d9363e' : '#e1e6ea' }}>
            <span className="input-icon">◙</span>
            <input 
              type="text" 
              name="name" 
              placeholder="Enter person's name" 
              value={formData.name} 
              onChange={handleChange}
              required
            />
          </div>
          {errors.name && <div className="error-text">{errors.name}</div>}
        </div>

        {/* Amount & Date - Side by Side */}
        <div className="form-grid">
          <div className="field">
            <label>Amount (Rs.) <span className="required">*</span></label>
            <div className="input-wrapper" style={{ borderColor: errors.amount ? '#d9363e' : '#e1e6ea' }}>
              <span className="amount-symbol">Rs</span>
              <input 
                type="number" 
                name="amount" 
                placeholder="0.00" 
                value={formData.amount} 
                onChange={handleChange}
                required
                min="0"
                step="0.01"
              />
            </div>
            {errors.amount && <div className="error-text">{errors.amount}</div>}
          </div>

          <div className="field">
            <label>Date <span className="required">*</span></label>
            <div className="input-wrapper" style={{ borderColor: errors.date ? '#d9363e' : '#e1e6ea' }}>
              <span className="input-icon">◷</span>
              <input 
                type="date" 
                name="date" 
                value={formData.date} 
                onChange={handleChange}
                required
              />
            </div>
            {errors.date && <div className="error-text">{errors.date}</div>}
          </div>
        </div>

        {/* Purpose / Note - Full Width */}
        <div className="field full" style={{ marginTop: '14px' }}>
          <label>Purpose / Note</label>
          <div className="input-wrapper">
            <span className="input-icon">◙</span>
            <input 
              type="text" 
              name="purpose" 
              placeholder="What's this for? (optional)" 
              value={formData.purpose} 
              onChange={handleChange}
            />
          </div>
        </div>
      </section>

      {/* Action Buttons */}
      <div className="buttons">
        <button 
          className="cancel" 
          type="button" 
          onClick={onCancel} 
          disabled={loading}
        >
          Cancel
        </button>
        <button 
          className="save" 
          type="button" 
          onClick={handleSubmit} 
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save Record'}
        </button>
      </div>
    </div>
  );
}

export default AddRecord;