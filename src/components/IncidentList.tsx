import React from 'react';
import { useAppSelector, useAppDispatch } from '../hooks/redux';
import { setSelectedIncident } from '../store/slices/incidentSlice';
import { Incident } from '../types/incident';
import { Clock, MapPin, User, AlertTriangle } from 'lucide-react';

const IncidentList: React.FC = () => {
  const dispatch = useAppDispatch();
  const { incidents, loading, selectedIncident } = useAppSelector((state) => state.incidents);

  const handleIncidentClick = (incident: Incident) => {
    dispatch(setSelectedIncident(incident));
  };

  const formatTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Less than 1 hour ago';
    } else if (diffInHours < 24) {
      return `${diffInHours} hour${diffInHours > 1 ? 's' : ''} ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getSeverityBadgeClass = (severity: string) => {
    const classes = {
      Critical: 'bg-red-100 text-red-800 border-red-200',
      High: 'bg-orange-100 text-orange-800 border-orange-200',
      Medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      Low: 'bg-green-100 text-green-800 border-green-200'
    };
    return classes[severity as keyof typeof classes] || classes.Low;
  };

  const getIncidentTypeIcon = (type: string) => {
    // You could add specific icons for each type
    return <AlertTriangle className="w-4 h-4" />;
  };

  const isCriticalIncident = (incident: Incident) => {
    return incident.incidentType === 'Fire' && incident.severity === 'Critical';
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="p-4 border border-gray-200 rounded-lg">
              <div className="h-4 bg-gray-200 rounded w-1/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/2"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      <div className="p-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">
          Recent Incidents ({incidents.length})
        </h2>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {incidents.length === 0 ? (
          <div className="p-8 text-center text-gray-500">
            <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p>No incidents reported yet</p>
          </div>
        ) : (
          <div className="space-y-1">
            {incidents.map((incident) => {
              const isCritical = isCriticalIncident(incident);
              const isSelected = selectedIncident?.id === incident.id;
              
              return (
                <div
                  key={incident.id}
                  onClick={() => handleIncidentClick(incident)}
                  className={`p-4 border-l-4 cursor-pointer transition-all duration-200 hover:bg-gray-50 ${
                    isCritical 
                      ? 'border-l-red-500 bg-red-50 hover:bg-red-100 animate-pulse' 
                      : 'border-l-gray-200'
                  } ${
                    isSelected ? 'bg-blue-50 border-l-blue-500' : ''
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <div className={`flex items-center justify-center w-8 h-8 rounded-full ${
                        isCritical ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {getIncidentTypeIcon(incident.incidentType)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          <h3 className={`font-medium truncate ${
                            isCritical ? 'text-red-900' : 'text-gray-900'
                          }`}>
                            {incident.incidentType}
                          </h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getSeverityBadgeClass(incident.severity)}`}>
                            {incident.severity}
                          </span>
                        </div>
                        
                        <p className="text-sm text-gray-700 mb-2 line-clamp-2">
                          {incident.description}
                        </p>
                        
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <div className="flex items-center space-x-1">
                            <Clock className="w-3 h-3" />
                            <span>{formatTime(incident.timestamp)}</span>
                          </div>
                          
                          <div className="flex items-center space-x-1">
                            <MapPin className="w-3 h-3" />
                            <span>{incident.latitude.toFixed(3)}, {incident.longitude.toFixed(3)}</span>
                          </div>
                          
                          {incident.reporterName && (
                            <div className="flex items-center space-x-1">
                              <User className="w-3 h-3" />
                              <span>{incident.reporterName}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default IncidentList;