import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { SerialPort } from 'serialport';
import { ReadlineParser } from '@serialport/parser-readline';
import cors from 'cors';
import { createClient } from '@supabase/supabase-js';
import 'dotenv/config';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});
SerialPort.list().then(ports => {
  console.log("Available Ports:");
  ports.forEach(port => console.log(port.path));
});
app.use(cors());
app.use(express.json());

const PORT = 3001;
const SERIAL_PORT = 'COM6';
const BAUD_RATE = 9600;

const supabase = createClient(
  process.env.VITE_SUPABASE_URL,
  process.env.VITE_SUPABASE_ANON_KEY
);

async function logToSupabase(status, distance) {
  try {
    const { error } = await supabase
      .from('route_status_logs')
      .insert([
        {
          status,
          distance,
          timestamp: new Date().toISOString()
        }
      ]);

    if (error) {
      console.error('Error logging to Supabase:', error);
    } else {
      console.log(`Logged to Supabase: ${status}, ${distance}cm`);
    }
  } catch (err) {
    console.error('Failed to log to Supabase:', err);
  }
}

let serialPort;
let parser;
let isConnected = false;
let lastDistance = 0;
let lastStatus = 'CLEAR';

function initializeSerialPort() {
  try {
    serialPort = new SerialPort({
      path: SERIAL_PORT,
      baudRate: BAUD_RATE,
      autoOpen: false
    });

    parser = serialPort.pipe(new ReadlineParser({ delimiter: '\n' }));

    serialPort.open((err) => {
      if (err) {
        console.error('Error opening serial port:', err.message);
        isConnected = false;
        io.emit('connection_status', { connected: false, port: SERIAL_PORT });

        setTimeout(initializeSerialPort, 5000);
      } else {
        console.log(`Serial port ${SERIAL_PORT} opened successfully`);
        isConnected = true;
        io.emit('connection_status', { connected: true, port: SERIAL_PORT });
      }
    });

    parser.on('data', (data) => {
      const message = data.trim();
      console.log('Received from Arduino:', message);

      const distanceMatch = message.match(/\d+/);
      if (distanceMatch) {
        lastDistance = parseInt(distanceMatch[0]);
        io.emit('distance_update', {
          distance: lastDistance,
          timestamp: new Date().toISOString()
        });
      }

      if (message.includes('BLOCK_DETECTED')) {
        lastStatus = 'BLOCKED';
        io.emit('route_status', {
          status: 'BLOCKED',
          timestamp: new Date().toISOString()
        });
        console.log('Emitting BLOCKED status');
        logToSupabase('BLOCKED', lastDistance);
      } else if (message.includes('CLEAR_ROUTE')) {
        lastStatus = 'CLEAR';
        io.emit('route_status', {
          status: 'CLEAR',
          timestamp: new Date().toISOString()
        });
        console.log('Emitting CLEAR status');
        logToSupabase('CLEAR', lastDistance);
      }
    });

    serialPort.on('error', (err) => {
      console.error('Serial port error:', err.message);
      isConnected = false;
      io.emit('connection_status', { connected: false, port: SERIAL_PORT });
    });

    serialPort.on('close', () => {
      console.log('Serial port closed. Attempting to reconnect...');
      isConnected = false;
      io.emit('connection_status', { connected: false, port: SERIAL_PORT });
      setTimeout(initializeSerialPort, 5000);
    });

  } catch (error) {
    console.error('Failed to initialize serial port:', error.message);
    isConnected = false;
    setTimeout(initializeSerialPort, 5000);
  }
}

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.emit('connection_status', { connected: isConnected, port: SERIAL_PORT });
  socket.emit('route_status', {
    status: lastStatus,
    timestamp: new Date().toISOString()
  });
  socket.emit('distance_update', {
    distance: lastDistance,
    timestamp: new Date().toISOString()
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

app.get('/api/status', (req, res) => {
  res.json({
    connected: isConnected,
    port: SERIAL_PORT,
    baudRate: BAUD_RATE,
    lastStatus,
    lastDistance
  });
});

httpServer.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`Attempting to connect to ${SERIAL_PORT} at ${BAUD_RATE} baud...`);
  initializeSerialPort();
});
