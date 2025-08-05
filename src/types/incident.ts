export interface Incident {
  id: string;
  incidentType: string;
  severity: string;
  description: string;
  latitude: number;
  longitude: number;
  reporterName?: string;
  timestamp: string;
}

export interface IncidentFilters {
  types: string[];
  severities: string[];
  startDate: string;
  endDate: string;
}

export interface IncidentFormData {
  incidentType: string;
  severity: string;
  description: string;
  latitude: number | null;
  longitude: number | null;
  reporterName: string;
}