import React, { useState, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks/redux';
import { createIncident, setMapCenter } from '../store/slices/incidentSlice';
import { IncidentFormData } from '../types/incident';
import { MapPin, Send, User, AlertCircle } from 'lucide-react';

const IncidentForm: React.FC = () => {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((state) => state.incidents);

  const [formData, setFormData] = useState<IncidentFormData>({
    incidentType: '',
    severity: '',
    description: '',
    latitude: null,
    longitude: null,
    reporterName: ''
  });

  const [isLocationMode, setIsLocationMode] = useState(false);

  const incidentTypes = ['Fire', 'Flood', 'Earthquake', 'Hurricane', 'Explosion', 'Other'];
  const severityLevels = ['Low', 'Medium', 'High', 'Critical'];

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleLocationSelect = useCallback(() => {
    setIsLocationMode(true);
    // This will be handled by the map component
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.latitude || !formData.longitude) {
      alert('Please select a location on the map');
      return;
    }

    try {
      await dispatch(createIncident(formData)).unwrap();
      
      // Reset form
      setFormData({
        incidentType: '',
        severity: '',
        description: '',
        latitude: null,
        longitude: null,
        reporterName: ''
      });
      setIsLocationMode(false);
      
      alert('Incident reported successfully!');
    } catch (error) {
      console.error('Failed to submit incident:', error);
    }
  };

  // This function will be called by the map component
  window.handleMapClick = (lat: number, lng: number) => {
    setFormData(prev => ({ ...prev, latitude: lat, longitude: lng }));
    setIsLocationMode(false);
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center space-x-2 mb-6">
        <AlertCircle className="w-6 h-6 text-red-600" />
        <h2 className="text-xl font-semibold text-gray-900">Report New Incident</h2>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Incident Type *
            </label>
            <select
              name="incidentType"
              value={formData.incidentType}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
            >
              <option value="">Select incident type</option>
              {incidentTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Severity Level *
            </label>
            <select
              name="severity"
              value={formData.severity}
              onChange={handleInputChange}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
            >
              <option value="">Select severity</option>
              {severityLevels.map(level => (
                <option key={level} value={level}>{level}</option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Description *
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            required
            rows={3}
            placeholder="Provide detailed description of the incident..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors resize-none"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Location *
          </label>
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={handleLocationSelect}
              className={`flex items-center space-x-2 px-4 py-2 rounded-md border transition-colors ${
                isLocationMode
                  ? 'bg-red-50 border-red-300 text-red-700'
                  : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
              }`}
            >
              <MapPin className="w-4 h-4" />
              <span>{isLocationMode ? 'Click on map to select location' : 'Select location on map'}</span>
            </button>
            {formData.latitude && formData.longitude && (
              <span className="text-sm text-green-600 flex items-center space-x-1">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Location selected</span>
              </span>
            )}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Reporter Name (Optional)
          </label>
          <div className="relative">
            <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              name="reporterName"
              value={formData.reporterName}
              onChange={handleInputChange}
              placeholder="Your name (optional)"
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !formData.latitude || !formData.longitude}
          className="w-full flex items-center justify-center space-x-2 bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          <Send className="w-4 h-4" />
          <span>{loading ? 'Submitting...' : 'Report Incident'}</span>
        </button>
      </form>
    </div>
  );
};

export default IncidentForm;