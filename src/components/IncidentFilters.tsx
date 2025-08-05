import React, { useState, useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '../hooks/redux';
import { setFilters, clearFilters, fetchIncidents } from '../store/slices/incidentSlice';
import { Filter, X, Search } from 'lucide-react';

const IncidentFilters: React.FC = () => {
  const dispatch = useAppDispatch();
  const { filters } = useAppSelector((state) => state.incidents);

  const [localFilters, setLocalFilters] = useState(filters);
  const [isExpanded, setIsExpanded] = useState(false);

  const incidentTypes = ['Fire', 'Flood', 'Earthquake', 'Hurricane', 'Explosion', 'Other'];
  const severityLevels = ['Low', 'Medium', 'High', 'Critical'];

  useEffect(() => {
    setLocalFilters(filters);
  }, [filters]);

  const handleTypeToggle = (type: string) => {
    const newTypes = localFilters.types.includes(type)
      ? localFilters.types.filter(t => t !== type)
      : [...localFilters.types, type];
    
    setLocalFilters(prev => ({ ...prev, types: newTypes }));
  };

  const handleSeverityToggle = (severity: string) => {
    const newSeverities = localFilters.severities.includes(severity)
      ? localFilters.severities.filter(s => s !== severity)
      : [...localFilters.severities, severity];
    
    setLocalFilters(prev => ({ ...prev, severities: newSeverities }));
  };

  const handleDateChange = (field: 'startDate' | 'endDate', value: string) => {
    setLocalFilters(prev => ({ ...prev, [field]: value }));
  };

  const applyFilters = () => {
    dispatch(setFilters(localFilters));
    dispatch(fetchIncidents(localFilters));
  };

  const handleClearFilters = () => {
    const emptyFilters = { types: [], severities: [], startDate: '', endDate: '' };
    setLocalFilters(emptyFilters);
    dispatch(clearFilters());
    dispatch(fetchIncidents({}));
  };

  const hasActiveFilters = localFilters.types.length > 0 || 
                          localFilters.severities.length > 0 || 
                          localFilters.startDate || 
                          localFilters.endDate;

  const getTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      Fire: 'border-red-500 bg-red-50 text-red-700',
      Flood: 'border-blue-500 bg-blue-50 text-blue-700',
      Earthquake: 'border-yellow-600 bg-yellow-50 text-yellow-700',
      Hurricane: 'border-purple-500 bg-purple-50 text-purple-700',
      Explosion: 'border-red-600 bg-red-50 text-red-700',
      Other: 'border-gray-500 bg-gray-50 text-gray-700'
    };
    return colors[type] || colors.Other;
  };

  const getSeverityColor = (severity: string) => {
    const colors: { [key: string]: string } = {
      Critical: 'border-red-500 bg-red-50 text-red-700',
      High: 'border-orange-500 bg-orange-50 text-orange-700',
      Medium: 'border-yellow-500 bg-yellow-50 text-yellow-700',
      Low: 'border-green-500 bg-green-50 text-green-700'
    };
    return colors[severity] || colors.Low;
  };

  return (
    <div className="bg-white rounded-lg shadow-md">
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-600" />
            <h2 className="text-lg font-semibold text-gray-900">Filters</h2>
            {hasActiveFilters && (
              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                Active
              </span>
            )}
          </div>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-gray-500 hover:text-gray-700 transition-colors"
          >
            {isExpanded ? 'Collapse' : 'Expand'}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="p-4 space-y-6">
          {/* Incident Types */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Incident Types
            </label>
            <div className="flex flex-wrap gap-2">
              {incidentTypes.map(type => (
                <button
                  key={type}
                  onClick={() => handleTypeToggle(type)}
                  className={`px-3 py-1 rounded-full border text-sm font-medium transition-colors ${
                    localFilters.types.includes(type)
                      ? getTypeColor(type)
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Severity Levels */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Severity Levels
            </label>
            <div className="flex flex-wrap gap-2">
              {severityLevels.map(severity => (
                <button
                  key={severity}
                  onClick={() => handleSeverityToggle(severity)}
                  className={`px-3 py-1 rounded-full border text-sm font-medium transition-colors ${
                    localFilters.severities.includes(severity)
                      ? getSeverityColor(severity)
                      : 'border-gray-300 bg-white text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {severity}
                </button>
              ))}
            </div>
          </div>

          {/* Date Range */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Date Range
            </label>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">From</label>
                <input
                  type="datetime-local"
                  value={localFilters.startDate}
                  onChange={(e) => handleDateChange('startDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">To</label>
                <input
                  type="datetime-local"
                  value={localFilters.endDate}
                  onChange={(e) => handleDateChange('endDate', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex space-x-3 pt-4 border-t border-gray-200">
            <button
              onClick={applyFilters}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors"
            >
              <Search className="w-4 h-4" />
              <span>Apply Filters</span>
            </button>
            {hasActiveFilters && (
              <button
                onClick={handleClearFilters}
                className="flex items-center space-x-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 transition-colors"
              >
                <X className="w-4 h-4" />
                <span>Clear All</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default IncidentFilters;