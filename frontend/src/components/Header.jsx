import React from 'react';

function Header({ user, onLogout }) {
  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  return (
    <header className="header">
      <div className="header-title">LendWise</div>
      <div className="header-subtitle">Track your lending, payments and financial activity</div>
      <div className="header-right">
        <div className="notification">
          ♧
          <span className="notification-count">2</span>
        </div>
        <div className="avatar" style={{ position: 'relative' }}>
          {getInitials(user?.full_name)}
          <div 
            style={{
              position: 'absolute',
              bottom: '-20px',
              right: '-10px',
              fontSize: '6px',
              background: '#ff4141',
              color: 'white',
              padding: '2px 6px',
              borderRadius: '10px',
              cursor: 'pointer'
            }}
            onClick={onLogout}
          >
            Logout
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;