import { Toaster } from 'react-hot-toast';
import DashboardLayout from './layouts/DashboardLayout';
import ISSMap from './components/Dashboard/ISSMap';
import NewsFeed from './components/Dashboard/NewsFeed';
import DashboardCharts from './components/Dashboard/DashboardCharts';
import AIChatbot from './components/Dashboard/AIChatbot';

function App() {
  return (
    <DashboardLayout>
      <Toaster position="top-right" reverseOrder={false} />
      
      <div className="space-y-8 pb-12">
        {/* Top Section: Map and Speed Chart */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ISS Tracker + Tiles */}
          <div className="lg:col-span-2">
            <ISSMap />
          </div>

          {/* Speed Trend Chart */}
          <div className="lg:col-span-1">
            <DashboardCharts />
          </div>
        </div>

        {/* Bottom Section: Breaking News */}
        <div className="w-full">
          <NewsFeed />
        </div>
      </div>
      
      {/* Floating Chatbot */}
      <AIChatbot />
    </DashboardLayout>
  );
}

export default App;
