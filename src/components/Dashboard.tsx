import { AlertTriangle, CheckCircle, Activity } from 'lucide-react';
import { RouteStatus } from '../types';

interface DashboardProps {
  routeStatus: RouteStatus;
  
  timestamp: string;
}

export default function Dashboard({ routeStatus, timestamp }: DashboardProps) {
  const isBlocked = routeStatus === 'BLOCKED';

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`rounded-xl shadow-lg p-6 transition-all duration-500 ${
          isBlocked
            ? 'bg-gradient-to-br from-red-500 to-red-600 animate-pulse'
            : 'bg-gradient-to-br from-green-500 to-green-600'
        }`}>
          <div className="flex items-center justify-between text-white">
            <div>
              <p className="text-sm font-medium opacity-90">Route Status</p>
              <h3 className="text-3xl font-bold mt-2">
                {routeStatus}
              </h3>
              {isBlocked && (
                <p className="text-sm mt-2 font-semibold animate-bounce">
                  Switching to alternate route...
                </p>
              )}
            </div>
            {isBlocked ? (
              <AlertTriangle className="w-16 h-16 opacity-80" />
            ) : (
              <CheckCircle className="w-16 h-16 opacity-80" />
            )}
          </div>
        </div>



        <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-lg p-6">
          <div className="text-white">
            <p className="text-sm font-medium opacity-90">Last Update</p>
            <h3 className="text-lg font-semibold mt-2">
              {new Date(timestamp).toLocaleTimeString()}
            </h3>
            <p className="text-xs mt-2 opacity-80">
              System monitoring active
            </p>
          </div>
        </div>
      </div>

      {isBlocked && (
        <div className="mt-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg animate-pulse">
          <div className="flex items-center">
            <AlertTriangle className="w-6 h-6 text-red-500 mr-3" />
            <div>
              <p className="font-bold text-red-800">Obstacle Detected!</p>
              <p className="text-sm text-red-700">The system has switched to an alternate route to avoid the obstruction.</p>
            </div>
          </div>
        </div>
      )}

      {!isBlocked && (
        <div className="mt-6 bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
          <div className="flex items-center">
            <CheckCircle className="w-6 h-6 text-green-500 mr-3" />
            <div>
              <p className="font-bold text-green-800">Route Clear</p>
              <p className="text-sm text-green-700">The emergency route is clear. Following optimal path.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
