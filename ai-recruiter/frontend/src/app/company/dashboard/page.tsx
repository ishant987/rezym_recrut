'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

export default function CompanyDashboard() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if user is logged in
    const accessToken = localStorage.getItem('accessToken');
    const userData = localStorage.getItem('user');

    if (!accessToken || !userData) {
      router.push('/company/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
    } catch (error) {
      router.push('/company/login');
    }

    setLoading(false);
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
    router.push('/');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <h1 className="text-2xl font-bold text-gray-900">AI Recruiter</h1>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-600">
                Welcome, {user.name}
              </span>
              <button
                onClick={handleLogout}
                className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 text-sm"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <div className="border-4 border-dashed border-gray-200 rounded-lg p-8">
            <div className="text-center">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                Welcome to Your AI Recruiting Dashboard
              </h2>
              <p className="text-gray-600 mb-8">
                Your AI recruiting platform is ready! Here you can manage interview templates,
                add candidates, schedule interviews, and view analytics.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                <div className="bg-white p-6 rounded-lg shadow-md">
                  <div className="text-3xl mb-4">📝</div>
                  <h3 className="text-lg font-semibold mb-2">Interview Templates</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Create and manage AI interview templates for different roles.
                  </p>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm w-full">
                    Manage Templates
                  </button>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                  <div className="text-3xl mb-4">👥</div>
                  <h3 className="text-lg font-semibold mb-2">Candidates</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    Add candidates, upload CVs, and schedule interviews.
                  </p>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm w-full">
                    Manage Candidates
                  </button>
                </div>

                <div className="bg-white p-6 rounded-lg shadow-md">
                  <div className="text-3xl mb-4">📊</div>
                  <h3 className="text-lg font-semibold mb-2">Reports & Analytics</h3>
                  <p className="text-gray-600 text-sm mb-4">
                    View interview results and candidate evaluations.
                  </p>
                  <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm w-full">
                    View Reports
                  </button>
                </div>
              </div>

              <div className="mt-8 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h3 className="text-lg font-semibold text-blue-900 mb-2">Next Steps</h3>
                <ul className="text-blue-800 text-sm space-y-1">
                  <li>• Set up your database connection</li>
                  <li>• Configure AI service API keys (OpenAI, Deepgram)</li>
                  <li>• Create your first interview template</li>
                  <li>• Add test candidates and run sample interviews</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}