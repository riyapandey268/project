import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize SQLite database
const db = new sqlite3.Database(':memory:');

// Create incidents table
db.serialize(() => {
  db.run(`
    CREATE TABLE incidents (
      id TEXT PRIMARY KEY,
      incidentType TEXT NOT NULL,
      severity TEXT NOT NULL,
      description TEXT NOT NULL,
      latitude REAL NOT NULL,
      longitude REAL NOT NULL,
      reporterName TEXT,
      timestamp TEXT NOT NULL
    )
  `);

  // Insert sample data
  const sampleIncidents = [
    {
      id: '1',
      incidentType: 'Fire',
      severity: 'Critical',
      description: 'Large warehouse fire spreading rapidly',
      latitude: 40.7128,
      longitude: -74.0060,
      reporterName: 'John Smith',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
    },
    {
      id: '2',
      incidentType: 'Flood',
      severity: 'High',
      description: 'Street flooding due to heavy rainfall',
      latitude: 40.7589,
      longitude: -73.9851,
      reporterName: 'Jane Doe',
      timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString()
    },
    {
      id: '3',
      incidentType: 'Earthquake',
      severity: 'Medium',
      description: 'Minor tremors reported in the area',
      latitude: 40.7505,
      longitude: -73.9934,
      reporterName: null,
      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString()
    }
  ];

  const stmt = db.prepare(`
    INSERT INTO incidents (id, incidentType, severity, description, latitude, longitude, reporterName, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  sampleIncidents.forEach(incident => {
    stmt.run(
      incident.id,
      incident.incidentType,
      incident.severity,
      incident.description,
      incident.latitude,
      incident.longitude,
      incident.reporterName,
      incident.timestamp
    );
  });

  stmt.finalize();
});

// API Routes

// GET /api/incidents - Fetch all incidents with optional filters
app.get('/api/incidents', (req, res) => {
  const { types, severities, startDate, endDate } = req.query;
  
  let query = 'SELECT * FROM incidents WHERE 1=1';
  const params = [];

  // Filter by incident types
  if (types) {
    const typeArray = types.split(',');
    const placeholders = typeArray.map(() => '?').join(',');
    query += ` AND incidentType IN (${placeholders})`;
    params.push(...typeArray);
  }

  // Filter by severities
  if (severities) {
    const severityArray = severities.split(',');
    const placeholders = severityArray.map(() => '?').join(',');
    query += ` AND severity IN (${placeholders})`;
    params.push(...severityArray);
  }

  // Filter by date range
  if (startDate) {
    query += ' AND timestamp >= ?';
    params.push(startDate);
  }

  if (endDate) {
    query += ' AND timestamp <= ?';
    params.push(endDate);
  }

  query += ' ORDER BY timestamp DESC';

  db.all(query, params, (err, rows) => {
    if (err) {
      console.error('Database error:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.json(rows);
  });
});

// POST /api/incidents - Submit a new incident
app.post('/api/incidents', (req, res) => {
  const { incidentType, severity, description, latitude, longitude, reporterName } = req.body;

  // Validate required fields
  if (!incidentType || !severity || !description || latitude === undefined || longitude === undefined) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  const id = Date.now().toString();
  const timestamp = new Date().toISOString();

  const stmt = db.prepare(`
    INSERT INTO incidents (id, incidentType, severity, description, latitude, longitude, reporterName, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  stmt.run(
    id,
    incidentType,
    severity,
    description,
    latitude,
    longitude,
    reporterName || null,
    timestamp,
    function(err) {
      if (err) {
        console.error('Database error:', err);
        return res.status(500).json({ error: 'Failed to create incident' });
      }

      const newIncident = {
        id,
        incidentType,
        severity,
        description,
        latitude,
        longitude,
        reporterName: reporterName || null,
        timestamp
      };

      res.status(201).json(newIncident);
    }
  );

  stmt.finalize();
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});