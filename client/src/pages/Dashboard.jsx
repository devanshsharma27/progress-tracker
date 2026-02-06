import { useState } from 'react';
import Navbar from '../components/Navbar';
import SubjectManager from '../components/SubjectManager';
import Heatmap from '../components/Heatmap';

const Dashboard = () => {
  const [subjects, setSubjects] = useState([]);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const handleSubjectsChange = (newSubjects) => {
    setSubjects(newSubjects);
    setRefreshTrigger(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Your Learning Dashboard
          </h1>
          <p className="text-lg text-gray-600">
            Track your progress and build consistency every day
          </p>
        </div>

        <div className="space-y-6">
          {/* Heatmap Section */}
          <Heatmap subjects={subjects} refreshTrigger={refreshTrigger} />

          {/* Subject Manager Section */}
          <SubjectManager onSubjectsChange={handleSubjectsChange} />
        </div>

        {/* Footer */}
        <div className="mt-12 text-center text-sm text-gray-500 pb-8">
          <p>Built with ❤️ for learners who value consistency</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
