import React from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Dashboard from './components/Dashboard';
import Records from './components/Records';
import AddRecord from './components/AddRecord';
import Reports from './components/Reports';
import Login from './components/Login';
import Register from './components/Register';
import BottomNav from './components/BottomNav';
import Header from './components/Header';
import { getRecords } from './services/api';
import './App.css';

function AppContent() {
  const [currentView, setCurrentView] = React.useState('dashboard');
  const [records, setRecords] = React.useState([]);
  const [loading, setLoading] = React.useState(true);
  const { isAuthenticated } = useAuth();

  React.useEffect(() => {
    if (isAuthenticated) {
      loadRecords();
    }
  }, [isAuthenticated]);

  const loadRecords = async () => {
    try {
      setLoading(true);
      const data = await getRecords();
      setRecords(data.records || data || []);
      setLoading(false);
    } catch (error) {
      console.error('Error loading records:', error);
      // Use mock data if API fails
      const mockRecords = [
        {
          id: 1,
          name: 'Sahan Perera',
          record_type: 'loan',
          amount: '25000',
          category: 'Laptop Loan',
          purpose: 'Buying a laptop',
          date: '2025-05-20',
          dueDate: '2025-06-20',
          status: 'pending',
          phone: '0712345678'
        },
        {
          id: 2,
          name: 'Kavindu Thuraka',
          record_type: 'loan',
          amount: '48000',
          category: 'Motorcycle Loan',
          purpose: 'Bike repair',
          date: '2025-05-18',
          dueDate: '2025-07-18',
          status: 'partial',
          phone: '0723456789'
        },
        {
          id: 3,
          name: 'Nimesh Silva',
          record_type: 'loan',
          amount: '15500',
          category: 'Personal Loan',
          purpose: 'Medical expenses',
          date: '2025-05-15',
          dueDate: '2025-06-15',
          status: 'pending',
          phone: '0734567890'
        },
        {
          id: 4,
          name: 'Manoj Dissanayake',
          record_type: 'loan',
          amount: '10000',
          category: 'Monthly Advance',
          purpose: 'Salary advance',
          date: '2025-05-12',
          dueDate: '2025-05-30',
          status: 'paid',
          phone: '0745678901'
        },
        {
          id: 5,
          name: 'Hasini Rathnayake',
          record_type: 'loan',
          amount: '8750',
          category: 'Tuition Fee',
          purpose: 'Tuition payment',
          date: '2025-05-10',
          dueDate: '2025-06-10',
          status: 'paid',
          phone: '0756789012'
        }
      ];
      setRecords(mockRecords);
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    const path = window.location.pathname;
    if (path === '/register') {
      return <Register />;
    }
    return <Login />;
  }

  const renderView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard records={records} loading={loading} onAdd={() => setCurrentView('add')} />;
      case 'records':
        return <Records records={records} loading={loading} />;
      case 'add':
        return <AddRecord onSave={() => { loadRecords(); setCurrentView('records'); }} onCancel={() => setCurrentView('records')} />;
      case 'reports':
        return <Reports records={records} loading={loading} />;
      default:
        return <Dashboard records={records} loading={loading} onAdd={() => setCurrentView('add')} />;
    }
  };

  return (
    <div className="app">
      <Header />
      <main className="content">
        {renderView()}
      </main>
      <BottomNav currentView={currentView} onNavigate={setCurrentView} />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;