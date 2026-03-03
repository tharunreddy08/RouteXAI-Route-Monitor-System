import Header from './components/Header';
import Dashboard from './components/Dashboard';
import Map from './components/Map';
import { useSocket } from './hooks/useSocket';

function App() {
  const { routeStatus, distance, connectionStatus, lastUpdate } = useSocket();

  return (
    <div className="min-h-screen bg-gray-50">
      <Header connectionStatus={connectionStatus} />
      <Dashboard
        routeStatus={routeStatus}
        distance={distance}
        timestamp={lastUpdate}
      />
      <Map routeStatus={routeStatus} />
    </div>
  );
}

export default App;
