import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Incident, IncidentFilters, IncidentFormData } from '../../types/incident';

interface IncidentState {
  incidents: Incident[];
  loading: boolean;
  error: string | null;
  filters: IncidentFilters;
  selectedIncident: Incident | null;
  mapCenter: [number, number];
  currentBasemap: string;
}

const initialState: IncidentState = {
  incidents: [],
  loading: false,
  error: null,
  filters: {
    types: [],
    severities: [],
    startDate: '',
    endDate: ''
  },
  selectedIncident: null,
  mapCenter: [40.7128, -74.0060], // NYC
  currentBasemap: 'streets'
};

// Async thunks
export const fetchIncidents = createAsyncThunk(
  'incidents/fetchIncidents',
  async (filters: Partial<IncidentFilters>) => {
    const params = new URLSearchParams();
    
    if (filters.types?.length) {
      params.append('types', filters.types.join(','));
    }
    if (filters.severities?.length) {
      params.append('severities', filters.severities.join(','));
    }
    if (filters.startDate) {
      params.append('startDate', filters.startDate);
    }
    if (filters.endDate) {
      params.append('endDate', filters.endDate);
    }

    const response = await fetch(`http://localhost:3001/api/incidents?${params}`);
    if (!response.ok) {
      throw new Error('Failed to fetch incidents');
    }
    return response.json();
  }
);

export const createIncident = createAsyncThunk(
  'incidents/createIncident',
  async (incidentData: IncidentFormData) => {
    const response = await fetch('http://localhost:3001/api/incidents', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(incidentData),
    });

    if (!response.ok) {
      throw new Error('Failed to create incident');
    }
    return response.json();
  }
);

const incidentSlice = createSlice({
  name: 'incidents',
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<IncidentFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
    },
    clearFilters: (state) => {
      state.filters = {
        types: [],
        severities: [],
        startDate: '',
        endDate: ''
      };
    },
    setSelectedIncident: (state, action: PayloadAction<Incident | null>) => {
      state.selectedIncident = action.payload;
      if (action.payload) {
        state.mapCenter = [action.payload.latitude, action.payload.longitude];
      }
    },
    setMapCenter: (state, action: PayloadAction<[number, number]>) => {
      state.mapCenter = action.payload;
    },
    setCurrentBasemap: (state, action: PayloadAction<string>) => {
      state.currentBasemap = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch incidents
      .addCase(fetchIncidents.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchIncidents.fulfilled, (state, action) => {
        state.loading = false;
        state.incidents = action.payload;
      })
      .addCase(fetchIncidents.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to fetch incidents';
      })
      // Create incident
      .addCase(createIncident.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createIncident.fulfilled, (state, action) => {
        state.loading = false;
        state.incidents.unshift(action.payload);
      })
      .addCase(createIncident.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || 'Failed to create incident';
      });
  },
});

export const {
  setFilters,
  clearFilters,
  setSelectedIncident,
  setMapCenter,
  setCurrentBasemap,
  clearError
} = incidentSlice.actions;

export default incidentSlice.reducer;