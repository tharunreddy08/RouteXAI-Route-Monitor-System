import { Ambulance, Wifi, WifiOff } from 'lucide-react';
import { ConnectionStatus } from '../types';

interface HeaderProps {
  connectionStatus: ConnectionStatus;
}

export default function Header({ connectionStatus }: HeaderProps) {
  return (
    <header className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Ambulance className="w-10 h-10 animate-pulse" />
            <div>
              <h1 className="text-2xl font-bold">Smart Emergency Route System</h1>
              <p className="text-blue-100 text-sm">Real-time Obstacle Detection & Route Optimization</p>
            </div>
          </div>

          <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${
            connectionStatus.connected
              ? 'bg-green-500/20 border border-green-400'
              : 'bg-red-500/20 border border-red-400'
          }`}>
            {connectionStatus.connected ? (
              <>
                <Wifi className="w-5 h-5 animate-pulse" />
                <div className="text-sm">
                  <div className="font-semibold">Connected</div>
                  <div className="text-xs opacity-90">{connectionStatus.port}</div>
                </div>
              </>
            ) : (
              <>
                <WifiOff className="w-5 h-5" />
                <div className="text-sm">
                  <div className="font-semibold">Disconnected</div>
                  <div className="text-xs opacity-90">Waiting for {connectionStatus.port}...</div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
