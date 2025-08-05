import React, { useEffect } from 'react';
import { Provider } from 'react-redux';
import { store } from './store';
import { useAppDispatch } from './hooks/redux';
import { fetchIncidents } from './store/slices/incidentSlice';
import Header from './components/Header';
import IncidentForm from './components/IncidentForm';
import IncidentMap from './components/IncidentMap';
import IncidentList from './components/IncidentList';
import IncidentFilters from './components/IncidentFilters';

const AppContent: React.FC = () => {
  const dispatch = useAppDispatch();

  useEffect(() => {
    dispatch(fetchIncidents({}));
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Form and Filters */}
          <div className="lg:col-span-1 space-y-6">
            <IncidentForm />
            <IncidentFilters />
          </div>

          {/* Right Column - Map and List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="h-96 lg:h-[500px]">
              <IncidentMap />
            </div>
            <IncidentList />
          </div>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <Provider store={store}>
      <AppContent />
    </Provider>
  );
}

export default App;