const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// ================= FILES =================
const DATA_FILE = path.join(__dirname, 'data.json');

// Ensure files exist
function ensureFile(filePath) {
  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify([], null, 2));
  }
}

ensureFile(DATA_FILE);

// ================= HELPERS =================
function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function writeJson(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

function readData() {
  return readJson(DATA_FILE);
}

function writeData(data) {
  writeJson(DATA_FILE, data);
}

function generateTracking() {
  return 'DHLG' + Math.floor(100000 + Math.random() * 900000);
}

// ================= SHIPMENT SYSTEM =================

// CREATE SHIPMENT
app.post('/create-shipment', (req, res) => {
  const data = readData();
  const { sender, receiver, origin, destination, email, weight, type } = req.body;

  if (!sender || !receiver || !origin || !destination) {
    return res.status(400).json({ message: 'Missing required shipment fields' });
  }

  const newShipment = {
    trackingNumber: generateTracking(),
    sender,
    receiver,
    origin,
    destination,
    email: email || null,
    weight: weight || null,
    type: type || 'Express',
    status: 'Processing',
    location: 'Warehouse',
    date: new Date().toISOString()
  };

  data.push(newShipment);
  writeData(data);

  return res.json({
    message: 'Shipment created',
    trackingNumber: newShipment.trackingNumber
  });
});

// TRACK SHIPMENT
app.get('/track/:trackingNumber', (req, res) => {
  const data = readData();
  const shipment = data.find((item) => item.trackingNumber === req.params.trackingNumber);

  if (!shipment) {
    return res.status(404).json({ message: 'Tracking number not found' });
  }

  return res.json(shipment);
});

// GET ALL SHIPMENTS
app.get('/shipments', (_req, res) => {
  const data = readData();
  return res.json(data);
});

// UPDATE STATUS
app.put('/update-status/:trackingNumber', (req, res) => {
  const data = readData();
  const shipment = data.find((item) => item.trackingNumber === req.params.trackingNumber);

  if (!shipment) {
    return res.status(404).json({ message: 'Tracking number not found' });
  }

  const { status, location } = req.body;
  if (status) shipment.status = status;
  if (location) shipment.location = location;

  writeData(data);

  return res.json({
    message: 'Shipment updated successfully',
    shipment
  });
});

// ================= HOME =================
app.get('/', (_req, res) => {
  res.send('DHL Gold Express backend is running');
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'dhl-gold-express-backend' });
});

// ================= START SERVER =================
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});