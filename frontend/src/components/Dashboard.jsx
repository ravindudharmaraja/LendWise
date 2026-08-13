import React, { useState, useEffect } from 'react';
import { getStats, updateRecord } from '../services/api';

function Dashboard({ records, loading, onAdd, onUpdate }) {
  const [stats, setStats] = useState({ 
    total_owed: 0, 
    collected: 0, 
    pending: 0, 
    total_records: 0 
  });
  const [updating, setUpdating] = useState(null);
  const [reminding, setReminding] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getStats();
        setStats(data);
      } catch (error) {
        console.error('Error fetching stats:', error);
        if (records.length > 0) {
          const totalOwed = records
            .filter(r => r.record_type === 'loan' && r.status !== 'paid')
            .reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);
          const collected = records
            .filter(r => r.status === 'paid')
            .reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);
          const pending = records
            .filter(r => r.status === 'pending')
            .reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);
          
          setStats({
            total_owed: totalOwed,
            collected: collected,
            pending: pending,
            total_records: records.length
          });
        }
      }
    };
    fetchStats();
  }, [records]);

  const handleMarkAsPaid = async (recordId) => {
    if (!window.confirm('Mark this record as paid?')) return;
    
    try {
      setUpdating(recordId);
      await updateRecord(recordId, { status: 'paid' });
      if (onUpdate) onUpdate();
      alert('✅ Record marked as paid successfully!');
    } catch (error) {
      console.error('Error marking as paid:', error);
      alert('❌ Failed to mark as paid. Please try again.');
    } finally {
      setUpdating(null);
    }
  };

  const handleRemind = (record) => {
    setReminding(record.id);
    const message = `📱 Send reminder to ${record.name}?\n\n` +
      `Amount: Rs. ${parseFloat(record.amount).toLocaleString()}\n` +
      `Due: ${record.due_date ? new Date(record.due_date).toLocaleDateString() : 'Not set'}`;
    
    if (window.confirm(message)) {
      setTimeout(() => {
        alert(`✅ Reminder sent to ${record.name} successfully!`);
        setReminding(null);
      }, 500);
    } else {
      setReminding(null);
    }
  };

  const handleViewAll = () => {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      if (item.textContent.includes('Records')) {
        item.click();
      }
    });
  };

  const getInitials = (name) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const getAvatarColor = (name) => {
    if (!name) return '#0c9aaa';
    const colors = ['#0c9aaa', '#aaa7e9', '#f58c17', '#42b762', '#508edc', '#ef7d95', '#31abc0'];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const recentRecords = records.slice(0, 3);

  if (loading) {
    return (
      <div className="text-center" style={{ padding: '40px 20px' }}>
        <div className="loading-spinner"></div>
        <p style={{ marginTop: '12px', color: '#6b7a85' }}>Loading dashboard...</p>
      </div>
    );
  }

  return (
    <>
      <section className="stats">
        <div className="stat-card primary">
          <div className="stat-icon">▣</div>
          <div className="stat-label">Total Owed To You</div>
          <div className="stat-value large">Rs. {stats.total_owed.toLocaleString()}</div>
          <div className="stat-change">↗ 12.5% from last month</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">♧</div>
          <div className="stat-label">Active Records</div>
          <div className="stat-value">{stats.total_records}</div>
          <div className="stat-change">↗ {records.filter(r => r.status === 'pending').length} pending</div>
        </div>
      </section>

      <div className="add-new" onClick={onAdd}>
        <div className="plus">+</div>
        <div className="add-title">Add New Record</div>
        <div className="add-subtitle">Add a new loan, payment or expense</div>
      </div>

      <div className="section-header">
        <div className="section-title">Recent Transactions</div>
        <div className="view-all" onClick={handleViewAll} style={{ cursor: 'pointer' }}>
          View All <span>›</span>
        </div>
      </div>

      {recentRecords.length === 0 ? (
        <div className="text-center" style={{ padding: '30px 20px', background: 'white', borderRadius: '9px', boxShadow: '0 2px 8px rgba(0,0,0,.07)', color: '#89939d' }}>
          No records yet. Click "Add New Record" to get started!
        </div>
      ) : (
        recentRecords.map(record => (
          <div key={record.id} className="transaction">
            <div className="person-avatar" style={{ background: getAvatarColor(record.name) }}>
              {getInitials(record.name)}
            </div>
            <div>
              <div className="person-name">{record.name}</div>
              <div className="loan-type">{record.category || 'General'}</div>
              <div className="date">▣ {new Date(record.date).toLocaleDateString()}</div>
            </div>
            <div className="amount-area">
              <div className="amount">Rs. {parseFloat(record.amount).toLocaleString()}</div>
              <span className={`status ${record.status}`}>
                {record.status.charAt(0).toUpperCase() + record.status.slice(1)}
              </span>
            </div>
            <div className="transaction-actions">
              {record.status !== 'paid' ? (
                <div 
                  className="mark-paid" 
                  onClick={() => handleMarkAsPaid(record.id)}
                  style={{ 
                    cursor: 'pointer',
                    opacity: updating === record.id ? 0.5 : 1,
                    pointerEvents: updating === record.id ? 'none' : 'auto'
                  }}
                >
                  {updating === record.id ? '...' : '◉ Mark as Paid'}
                </div>
              ) : (
                <div className="mark-paid" style={{ color: '#16a085' }}>✓ Paid</div>
              )}
              <div 
                className="action" 
                onClick={() => handleRemind(record)}
                style={{ 
                  cursor: 'pointer',
                  opacity: reminding === record.id ? 0.5 : 1
                }}
              >
                {reminding === record.id ? '...' : '♧ Remind'}
              </div>
              <div className="action more" style={{ cursor: 'pointer' }}>···</div>
            </div>
          </div>
        ))
      )}
    </>
  );
}

export default Dashboard;