import React from 'react';
import { Home, List, PlusCircle, BarChart3 } from 'lucide-react';

function BottomNav({ currentView, onNavigate }) {
  const navItems = [
    { id: 'dashboard', icon: Home, label: 'Home' },
    { id: 'records', icon: List, label: 'Records' },
    { id: 'add', icon: PlusCircle, label: 'Add', isAdd: true },
    { id: 'reports', icon: BarChart3, label: 'Reports' }
  ];

  return (
    <>
      <nav className="bottom-nav">
        {navItems.map(item => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className={`nav-item ${currentView === item.id ? 'active' : ''} ${item.isAdd ? 'nav-add' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              {item.isAdd ? (
                <>
                  <div className="add-button">
                    <PlusCircle size={24} />
                  </div>
                  <span>{item.label}</span>
                </>
              ) : (
                <>
                  <Icon 
                    size={20} 
                    className="nav-icon"
                    strokeWidth={currentView === item.id ? 2.5 : 1.8}
                  />
                  <span>{item.label}</span>
                </>
              )}
            </div>
          );
        })}
      </nav>

      <style>{`
        /* Bottom Navigation - Teal Glass Modern */
        .bottom-nav {
          position: fixed;
          bottom: 0;
          width: 100%;
          max-width: 430px;
          height: 56px;
          background: rgba(255, 255, 255, 0.85) !important;
          backdrop-filter: blur(20px) !important;
          -webkit-backdrop-filter: blur(20px) !important;
          border-top: 1px solid rgba(41, 185, 194, 0.15) !important;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          z-index: 50;
          box-shadow: 0 -4px 30px rgba(41, 185, 194, 0.08) !important;
          left: 50%;
          transform: translateX(-50%);
          padding: 0 8px;
        }

        .nav-item {
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 2px;
          color: #94a3b8 !important;
          font-size: 6px;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
          position: relative;
          padding: 4px 0;
          border-radius: 12px;
          background: transparent;
        }

        .nav-item:hover {
          color: #0b9eaa !important;
          transform: translateY(-1px);
        }

        .nav-item.active {
          color: #0b9eaa !important;
          font-weight: 600;
        }

        /* Active indicator - underline style */
        .nav-item.active::after {
          content: '';
          position: absolute;
          bottom: 0;
          left: 50%;
          transform: translateX(-50%);
          width: 20px;
          height: 2px;
          border-radius: 2px;
          background: linear-gradient(135deg, #29b9c2, #0b9eaa);
          box-shadow: 0 0 12px rgba(41, 185, 194, 0.5);
        }

        .nav-icon {
          color: #94a3b8 !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
        }

        .nav-item.active .nav-icon {
          color: #0b9eaa !important;
          transform: translateY(-2px) scale(1.05);
          filter: drop-shadow(0 2px 8px rgba(41, 185, 194, 0.3));
        }

        .nav-item span {
          font-size: 7px;
          font-weight: 500;
          letter-spacing: 0.3px;
          color: #94a3b8 !important;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
          line-height: 1.2;
        }

        .nav-item.active span {
          color: #0b9eaa !important;
          font-weight: 600;
        }

        /* Add Button - Teal Gradient */
        .nav-add {
          position: relative;
        }

        .add-button {
          position: absolute;
          top: -18px;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: linear-gradient(135deg, #29b9c2, #0b9eaa) !important;
          color: white !important;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 4px 24px rgba(41, 185, 194, 0.4) !important;
          cursor: pointer;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
          border: 2px solid rgba(255, 255, 255, 0.8) !important;
        }

        .add-button::before {
          content: '';
          position: absolute;
          inset: -3px;
          border-radius: 50%;
          background: linear-gradient(135deg, #29b9c2, #0b9eaa);
          opacity: 0;
          transition: all 0.3s ease;
          z-index: -1;
          filter: blur(12px);
        }

        .add-button:hover {
          transform: scale(1.12) !important;
          box-shadow: 0 6px 32px rgba(41, 185, 194, 0.6) !important;
        }

        .add-button:hover::before {
          opacity: 0.5;
        }

        .add-button:active {
          transform: scale(0.92) !important;
        }

        .add-button svg {
          color: white !important;
          transition: transform 0.3s ease;
        }

        .add-button:hover svg {
          transform: rotate(90deg);
        }

        .nav-add span {
          margin-top: 30px;
          color: #94a3b8 !important;
          transition: all 0.3s ease !important;
        }

        .nav-add:hover span {
          color: #0b9eaa !important;
        }

        /* Responsive */
        @media (max-width: 430px) {
          .bottom-nav {
            max-width: 100% !important;
            height: 50px !important;
            padding: 0 4px;
          }

          .add-button {
            width: 38px !important;
            height: 38px !important;
            top: -16px !important;
          }

          .add-button svg {
            width: 20px !important;
            height: 20px !important;
          }

          .nav-add span {
            margin-top: 26px !important;
          }

          .nav-icon {
            width: 18px !important;
            height: 18px !important;
          }

          .nav-item span {
            font-size: 6px !important;
          }

          .nav-item {
            gap: 1px !important;
          }

          .nav-item.active::after {
            width: 16px;
            height: 2px;
          }
        }

        @media (max-width: 350px) {
          .bottom-nav {
            height: 46px !important;
          }

          .add-button {
            width: 34px !important;
            height: 34px !important;
            top: -14px !important;
          }

          .add-button svg {
            width: 18px !important;
            height: 18px !important;
          }

          .nav-add span {
            margin-top: 22px !important;
          }

          .nav-icon {
            width: 16px !important;
            height: 16px !important;
          }

          .nav-item span {
            font-size: 5px !important;
          }

          .nav-item.active::after {
            width: 12px;
            height: 2px;
          }
        }

        /* Safe area for notched phones */
        @supports (padding-bottom: env(safe-area-inset-bottom)) {
          .bottom-nav {
            padding-bottom: env(safe-area-inset-bottom) !important;
            height: calc(56px + env(safe-area-inset-bottom)) !important;
          }
        }

        /* Dark mode support */
        @media (prefers-color-scheme: dark) {
          .bottom-nav {
            background: rgba(10, 14, 26, 0.85) !important;
            border-top: 1px solid rgba(41, 185, 194, 0.1) !important;
          }
        }
      `}</style>
    </>
  );
}

export default BottomNav;