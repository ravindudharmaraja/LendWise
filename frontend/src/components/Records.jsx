import React, { useState } from 'react';
import { updateRecord, deleteRecord } from '../services/api';

function Records({ records, loading, onDelete, onUpdate }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const [updating, setUpdating] = useState(null);

  const filteredRecords = records.filter(record => {
    const matchesSearch = record.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (record.purpose && record.purpose.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          (record.category && record.category.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (activeTab === 'all') return matchesSearch;
    if (activeTab === 'owed') return matchesSearch && record.record_type === 'loan' && record.status !== 'paid';
    if (activeTab === 'others') return matchesSearch && record.record_type === 'payment';
    if (activeTab === 'completed') return matchesSearch && record.status === 'paid';
    return matchesSearch;
  });

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getAvatarColor = (name) => {
    if (!name) return '#29b9c2';
    const colors = ['#29b9c2', '#0b9eaa', '#f58c17', '#42b762', '#508edc', '#ef7d95', '#31abc0'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'pending': return 'pending';
      case 'partial': return 'partial';
      case 'paid': return 'paid';
      default: return '';
    }
  };

  const handleMarkAsPaid = async (recordId) => {
    if (!window.confirm('Mark this record as paid?')) return;
    
    try {
      setUpdating(recordId);
      await updateRecord(recordId, { status: 'paid' });
      if (onUpdate) onUpdate();
      alert('✅ Record marked as paid!');
    } catch (error) {
      console.error('Error marking as paid:', error);
      alert('❌ Failed to mark as paid. Please try again.');
    } finally {
      setUpdating(null);
    }
  };

  const handleDelete = async (recordId) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    
    try {
      await deleteRecord(recordId);
      if (onDelete) onDelete(recordId);
      if (onUpdate) onUpdate();
      alert('✅ Record deleted successfully!');
    } catch (error) {
      console.error('Error deleting record:', error);
      alert('❌ Failed to delete record. Please try again.');
    }
  };

  const totalOwed = records
    .filter(r => r.record_type === 'loan' && r.status !== 'paid')
    .reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);
  
  const pendingAmount = records
    .filter(r => r.status === 'pending')
    .reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);
  
  const collected = records
    .filter(r => r.status === 'paid')
    .reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);

  if (loading) {
    return (
      <div className="text-center" style={{ padding: '40px 20px' }}>
        <div className="loading-spinner"></div>
        <p style={{ marginTop: '12px', color: '#6b7a85' }}>Loading records...</p>
      </div>
    );
  }

  return (
    <>
      <style>{`
        /* Teal Theme Styles */
        .summary-cards {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 8px;
          margin-bottom: 10px;
        }

        .summary-card {
          height: 102px;
          background: #fff;
          border-radius: 8px;
          padding: 9px;
          box-shadow: 0 2px 9px rgba(0, 0, 0, .07);
          transition: transform 0.2s;
        }

        .summary-card:hover {
          transform: translateY(-2px);
        }

        /* First card - filled with color */
        .summary-card:first-child {
          background: linear-gradient(135deg, #29b9c2, #0b9eaa);
          color: white;
        }

        .summary-card:first-child .summary-icon {
          background: rgba(255, 255, 255, 0.2);
          color: white;
        }

        .summary-card:first-child .summary-label {
          color: rgba(255, 255, 255, 0.8);
        }

        .summary-card:first-child .summary-value {
          color: white;
        }

        .summary-card:first-child .summary-bottom {
          color: rgba(255, 255, 255, 0.9);
        }

        .summary-icon {
          width: 25px;
          height: 25px;
          border-radius: 7px;
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 12px;
          margin-bottom: 9px;
        }

        .icon-blue {
          color: #29b9c2;
          background: rgba(41, 185, 194, 0.15);
        }

        .icon-green {
          color: #42b762;
          background: #edf9ef;
        }

        .icon-orange {
          color: #f2941b;
          background: #fff5e7;
        }

        .icon-purple {
          color: #795cf5;
          background: #f1edff;
        }

        .summary-label {
          color: #687381;
          font-size: 7px;
          line-height: 10px;
          min-height: 20px;
        }

        .summary-value {
          font-size: 11px;
          font-weight: 700;
          margin-top: 2px;
        }

        .summary-value.money {
          font-size: 11px;
        }

        .summary-bottom {
          font-size: 6px;
          font-weight: 600;
          margin-top: 6px;
        }

        .blue-text {
          color: #29b9c2;
        }

        .green-text {
          color: #27a658;
        }

        .orange-text {
          color: #ee8b19;
        }

        .purple-text {
          color: #7659e9;
        }

        .toolbar {
          margin-top: 10px;
          display: flex;
          justify-content: space-between;
          gap: 7px;
        }

        .search {
          flex: 1;
          height: 29px;
          border: 1px solid #e7ebee;
          border-radius: 15px;
          display: flex;
          align-items: center;
          padding: 0 9px;
          color: #88929c;
          font-size: 8px;
          background: white;
        }

        .search input {
          width: 100%;
          border: 0;
          outline: 0;
          font-family: inherit;
          font-size: 7px;
          margin-left: 6px;
          background: transparent;
        }

        .filter,
        .sort {
          height: 29px;
          background: white;
          border: 1px solid #e7ebee;
          border-radius: 6px;
          padding: 0 8px;
          font-size: 7px;
          color: #3e4a57;
          cursor: pointer;
          transition: border-color 0.2s;
        }

        .filter:hover,
        .sort:hover {
          border-color: #29b9c2;
        }

        .filter {
          width: 63px;
        }

        .sort {
          width: 78px;
        }

        .tabs {
          height: 42px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          border-bottom: 1px solid #edf0f2;
          margin-top: 4px;
        }

        .tab {
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 7px;
          color: #687381;
          position: relative;
          cursor: pointer;
          transition: color 0.2s;
        }

        .tab:hover {
          color: #29b9c2;
        }

        .tab.active {
          color: #29b9c2;
          font-weight: 600;
        }

        .tab.active::after {
          content: "";
          position: absolute;
          bottom: -1px;
          left: 9px;
          right: 9px;
          height: 2px;
          background: linear-gradient(90deg, #29b9c2, #0b9eaa);
          border-radius: 2px;
        }

        .records {
          border: 1px solid #edf0f2;
          border-radius: 8px;
          overflow: hidden;
          background: white;
          margin-top: 10px;
        }

        .record {
          min-height: 58px;
          padding: 8px 10px;
          display: grid;
          grid-template-columns: 32px 1fr 55px 73px 10px;
          align-items: center;
          gap: 7px;
          border-bottom: 1px solid #f0f2f3;
          transition: background 0.2s;
        }

        .record:hover {
          background: #fafbfc;
        }

        .record:last-child {
          border-bottom: 0;
        }

        .record-avatar {
          width: 29px;
          height: 29px;
          border-radius: 50%;
          color: white;
          display: flex;
          justify-content: center;
          align-items: center;
          font-size: 9px;
          font-weight: 600;
          flex-shrink: 0;
        }

        .person-name {
          font-size: 9px;
          font-weight: 700;
          color: #1a1a2e;
        }

        .loan {
          font-size: 6.5px;
          color: #66717d;
          margin-top: 2px;
        }

        .date {
          font-size: 6px;
          color: #8c959e;
          margin-top: 2px;
        }

        .status {
          display: inline-block;
          padding: 4px 7px;
          border-radius: 10px;
          font-size: 7px;
          font-weight: 600;
          text-align: center;
        }

        .status.pending {
          color: #ee8d19;
          background: #fff5e8;
        }

        .status.partial {
          color: #0aa795;
          background: #e7f9f6;
        }

        .status.paid {
          color: #16a085;
          background: #eaf8ec;
        }

        .record-amount {
          text-align: right;
          font-size: 9px;
          font-weight: 700;
          color: #1a1a2e;
        }

        .record-amount.paid {
          color: #29b9c2;
        }

        .arrow {
          color: #7d8790;
          font-size: 14px;
          text-align: center;
        }

        .more {
          font-size: 11px;
          color: #7e8993;
          cursor: pointer;
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .dropdown-menu {
          position: absolute;
          right: 0;
          top: 20px;
          background: white;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.15);
          padding: 4px 0;
          min-width: 120px;
          display: none;
          z-index: 10;
        }

        .record:hover .dropdown-menu {
          display: block !important;
        }

        .dropdown-menu div {
          padding: 8px 12px;
          font-size: 7px;
          cursor: pointer;
          transition: background 0.2s;
          color: #1a1a2e;
        }

        .dropdown-menu div:hover {
          background: #f5f5f5 !important;
        }

        .dropdown-menu .delete-item {
          color: #d9363e;
        }

        .dropdown-menu .delete-item:hover {
          background: #fdf0ed !important;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 4px solid #f3f3f3;
          border-top: 4px solid #29b9c2;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin: 0 auto;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .text-center {
          text-align: center;
        }

        @media (max-width: 640px) {
          .summary-cards {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 400px) {
          .record {
            grid-template-columns: 28px 1fr 45px 60px 10px;
            gap: 4px;
            padding: 6px 8px;
          }

          .record-avatar {
            width: 24px;
            height: 24px;
            font-size: 7px;
          }

          .person-name {
            font-size: 8px;
          }

          .record-amount {
            font-size: 8px;
          }

          .tabs {
            grid-template-columns: repeat(2, 1fr);
            height: auto;
            gap: 4px;
            padding: 4px 0;
          }

          .tab {
            padding: 6px 0;
            font-size: 6px;
          }

          .tab.active::after {
            left: 4px;
            right: 4px;
          }
        }
      `}</style>

      <div className="summary-cards">
        <div className="summary-card">
          <div className="summary-icon">▣</div>
          <div className="summary-label">Total Records</div>
          <div className="summary-value">{records.length}</div>
          <div className="summary-bottom">All time</div>
        </div>
        <div className="summary-card">
          <div className="summary-icon icon-green">↗</div>
          <div className="summary-label">Total Owed</div>
          <div className="summary-value money">Rs. {totalOwed.toLocaleString()}</div>
          <div className="summary-bottom green-text">From {records.filter(r => r.record_type === 'loan').length} people</div>
        </div>
        <div className="summary-card">
          <div className="summary-icon icon-orange">◷</div>
          <div className="summary-label">Pending Amount</div>
          <div className="summary-value money">Rs. {pendingAmount.toLocaleString()}</div>
          <div className="summary-bottom orange-text">{records.filter(r => r.status === 'pending').length} records</div>
        </div>
        <div className="summary-card">
          <div className="summary-icon icon-purple">✓</div>
          <div className="summary-label">Completed</div>
          <div className="summary-value money">Rs. {collected.toLocaleString()}</div>
          <div className="summary-bottom purple-text">{records.filter(r => r.status === 'paid').length} records</div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search">
          ⌕
          <input
            type="text"
            placeholder="Search by name, purpose or note..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <button className="filter">☷ Filter ˅</button>
        <button className="sort">Sort: Latest ˅</button>
      </div>

      <div className="tabs">
        {['all', 'owed', 'others', 'completed'].map(tab => (
          <div
            key={tab}
            className={`tab ${activeTab === tab ? 'active' : ''}`}
            onClick={() => setActiveTab(tab)}
          >
            {tab === 'all' && 'All Records'}
            {tab === 'owed' && 'Owed To You'}
            {tab === 'others' && 'You Owe Others'}
            {tab === 'completed' && 'Completed'}
          </div>
        ))}
      </div>

      <div className="records">
        {filteredRecords.length === 0 ? (
          <div className="text-center" style={{ padding: '30px 20px', color: '#89939d' }}>
            {searchTerm ? 'No records match your search' : 'No records found. Add your first record!'}
          </div>
        ) : (
          filteredRecords.map(record => (
            <div key={record.id} className="record" data-status={record.status} data-name={record.name}>
              <div className="record-avatar" style={{ background: getAvatarColor(record.name) }}>
                {getInitials(record.name)}
              </div>
              <div>
                <div className="person-name">{record.name}</div>
                <div className="loan">{record.category || 'General'}</div>
                <div className="date">▣ {new Date(record.date).toLocaleDateString()}</div>
              </div>
              <div>
                <span className={`status ${getStatusClass(record.status)}`}>
                  {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
                </span>
              </div>
              <div className={`record-amount ${record.status === 'paid' ? 'paid' : ''}`}>
                Rs. {parseFloat(record.amount).toLocaleString()}
              </div>
              <div className="arrow">›</div>
              <div className="more">
                ⋮
                <div className="dropdown-menu">
                  {record.status !== 'paid' && (
                    <div onClick={() => handleMarkAsPaid(record.id)}>
                      ✓ Mark as Paid
                    </div>
                  )}
                  <div className="delete-item" onClick={() => handleDelete(record.id)}>
                    🗑 Delete
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </>
  );
}

export default Records;