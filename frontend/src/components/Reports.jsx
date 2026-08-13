import React, { useState, useEffect } from 'react';
import { getStats } from '../services/api';

function Reports({ records, loading }) {
  const [stats, setStats] = useState({ 
    total_owed: 0, 
    collected: 0, 
    pending: 0, 
    total_records: 0 
  });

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

  const statusBreakdown = {
    pending: { count: 0, amount: 0 },
    partial: { count: 0, amount: 0 },
    paid: { count: 0, amount: 0 }
  };

  records.forEach(record => {
    if (statusBreakdown[record.status]) {
      statusBreakdown[record.status].count++;
      statusBreakdown[record.status].amount += parseFloat(record.amount || 0);
    }
  });

  const totalAmount = records.reduce((sum, r) => sum + parseFloat(r.amount || 0), 0);

  const getPercent = (amount) => {
    return totalAmount > 0 ? ((amount / totalAmount) * 100).toFixed(1) : 0;
  };

  const statusIcons = {
    pending: { icon: '◷', class: 'icon-orange' },
    partial: { icon: '◐', class: 'icon-teal' },
    paid: { icon: '✓', class: 'icon-green' }
  };

  const statusLabels = {
    pending: 'Pending',
    partial: 'Partial',
    paid: 'Completed'
  };

  if (loading) {
    return (
      <div className="text-center" style={{ padding: '40px 20px' }}>
        <div className="loading-spinner"></div>
        <p style={{ marginTop: '12px', color: '#6b7a85' }}>Loading reports...</p>
      </div>
    );
  }

  return (
    <div style={{ paddingBottom: '10px' }}>
      {/* Filter Bar */}
      <div className="filter-bar">
        <div className="date-filter">
          <span>▣</span>
          <select>
            <option>This Month</option>
            <option>Last Month</option>
            <option>Last 3 Months</option>
            <option>This Year</option>
            <option>All Time</option>
          </select>
        </div>
        <button className="filter-button">⚙ Filter</button>
      </div>

      {/* Summary Cards */}
      <div className="report-summary">
        <div className="report-card primary">
          <div className="report-card-icon">↗</div>
          <div className="report-card-label">Total Owed To You</div>
          <div className="report-card-value">Rs. {stats.total_owed.toLocaleString()}</div>
          <div className="report-card-small">{records.filter(r => r.record_type === 'loan').length} active records</div>
        </div>
        <div className="report-card secondary">
          <div className="report-card-icon">✓</div>
          <div className="report-card-label">Collected</div>
          <div className="report-card-value">Rs. {stats.collected.toLocaleString()}</div>
          <div className="report-card-small">{records.filter(r => r.status === 'paid').length} completed</div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="chart-section">
        <div className="chart-section-header">
          <div className="chart-section-title">Payment Activity</div>
          <div className="chart-section-action">Monthly</div>
        </div>
        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-title">Lending vs. Payments</div>
            <div className="legend">
              <div className="legend-item"><span className="dot"></span>Owed</div>
              <div className="legend-item"><span className="dot orange"></span>Paid</div>
            </div>
          </div>
          <div className="chart-container">
            <div className="grid-line grid-1"></div>
            <div className="grid-line grid-2"></div>
            <div className="grid-line grid-3"></div>
            <div className="grid-line grid-4"></div>
            <span className="y-label y1">40k</span>
            <span className="y-label y2">30k</span>
            <span className="y-label y3">20k</span>
            <span className="y-label y4">10k</span>
            <div className="bars-container">
              {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'].map((month, index) => {
                const owedHeight = 30 + (index * 10) % 50;
                const paidHeight = 15 + (index * 8) % 40;
                return (
                  <div key={month} className="bar-group">
                    <div className="bar" style={{ height: `${owedHeight}px` }}></div>
                    <div className="bar orange" style={{ height: `${paidHeight}px` }}></div>
                    <span className="x-label">{month}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Breakdown Section */}
      <div className="breakdown-section">
        <div className="chart-section-header">
          <div className="chart-section-title">Records Breakdown</div>
          <div className="chart-section-action">View All</div>
        </div>
        <div className="breakdown">
          {['pending', 'partial', 'paid'].map(status => (
            <div key={status} className="breakdown-row">
              <div className={`breakdown-icon ${statusIcons[status].class}`}>
                {statusIcons[status].icon}
              </div>
              <div>
                <div className="breakdown-name">{statusLabels[status]}</div>
                <div className="breakdown-count">{statusBreakdown[status].count} records</div>
              </div>
              <div>
                <div className="breakdown-value">Rs. {statusBreakdown[status].amount.toLocaleString()}</div>
                <div className="breakdown-percent">{getPercent(statusBreakdown[status].amount)}%</div>
              </div>
            </div>
          ))}
          <div className="breakdown-row">
            <div className="breakdown-icon icon-purple">♧</div>
            <div>
              <div className="breakdown-name">People</div>
              <div className="breakdown-count">{new Set(records.map(r => r.name)).size} people</div>
            </div>
            <div>
              <div className="breakdown-value">{records.length} records</div>
              <div className="breakdown-percent">Total</div>
            </div>
          </div>
        </div>
      </div>

      {/* Insight */}
      <div className="insight">
        <div className="insight-icon">💡</div>
        <div>
          <div className="insight-title">Financial Insight</div>
          <div className="insight-text">
            You have collected {getPercent(stats.collected)}% of your total recorded amounts.
            Consider following up on your {statusBreakdown.pending.count} pending
            records to improve your collection rate.
          </div>
        </div>
      </div>
    </div>
  );
}

export default Reports;