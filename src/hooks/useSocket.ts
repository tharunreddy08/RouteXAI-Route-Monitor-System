import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { RouteStatus, ConnectionStatus, RouteStatusData, DistanceData } from '../types';

const SOCKET_URL = 'http://localhost:3001';

export function useSocket() {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [routeStatus, setRouteStatus] = useState<RouteStatus>('CLEAR');
  const [distance, setDistance] = useState<number>(0);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    connected: false,
    port: 'COM6'
  });
  const [lastUpdate, setLastUpdate] = useState<string>(new Date().toISOString());

  useEffect(() => {
    const socketInstance = io(SOCKET_URL, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: Infinity
    });

    socketInstance.on('connect', () => {
      console.log('Connected to server');
    });

    socketInstance.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    socketInstance.on('connection_status', (data: ConnectionStatus) => {
      console.log('Connection status:', data);
      setConnectionStatus(data);
    });

    socketInstance.on('route_status', (data: RouteStatusData) => {
      console.log('Route status:', data);
      setRouteStatus(data.status);
      setLastUpdate(data.timestamp);

      if (data.status === 'BLOCKED') {
        playAlertSound();
      }
    });

    socketInstance.on('distance_update', (data: DistanceData) => {
      console.log('Distance update:', data);
      setDistance(data.distance);
    });

    setSocket(socketInstance);

    return () => {
      socketInstance.disconnect();
    };
  }, []);

  const playAlertSound = () => {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
  };

  return {
    socket,
    routeStatus,
    distance,
    connectionStatus,
    lastUpdate
  };
}
