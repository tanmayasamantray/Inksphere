import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminAPI } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import {
  HiUsers,
  HiDocumentText,
  HiChatAlt2,
  HiExclamationCircle,
  HiShieldCheck,
} from 'react-icons/hi';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data } = await adminAPI.getStats();
      setStats(data);
    } catch (error) {
      console.error('Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;
  if (!stats) return <p>Failed to load dashboard</p>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-serif font-bold">Admin Dashboard</h1>
        <div className="flex gap-3">
          <Link to="/admin/users" className="btn-secondary text-sm">Manage Users</Link>
          <Link to="/admin/reports" className="btn-secondary text-sm">Reports</Link>
          <Link to="/admin/moderator-requests" className="btn-primary text-sm">Mod Requests</Link>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="card text-center">
          <HiUsers className="text-primary-600 text-2xl mx-auto mb-2" />
          <p className="text-2xl font-bold">{stats.totalUsers}</p>
          <p className="text-dark-500 text-sm">Users</p>
        </div>
        <div className="card text-center">
          <HiDocumentText className="text-blue-600 text-2xl mx-auto mb-2" />
          <p className="text-2xl font-bold">{stats.totalArticles}</p>
          <p className="text-dark-500 text-sm">Articles</p>
        </div>
        <div className="card text-center">
          <HiChatAlt2 className="text-green-600 text-2xl mx-auto mb-2" />
          <p className="text-2xl font-bold">{stats.totalComments}</p>
          <p className="text-dark-500 text-sm">Comments</p>
        </div>
        <div className="card text-center">
          <HiExclamationCircle className="text-red-500 text-2xl mx-auto mb-2" />
          <p className="text-2xl font-bold">{stats.pendingReports}</p>
          <p className="text-dark-500 text-sm">Reports</p>
        </div>
        <div className="card text-center">
          <HiShieldCheck className="text-purple-600 text-2xl mx-auto mb-2" />
          <p className="text-2xl font-bold">{stats.pendingModRequests}</p>
          <p className="text-dark-500 text-sm">Mod Requests</p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Views (30 Days)</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={stats.viewsOverTime}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Line type="monotone" dataKey="count" stroke="#4c6ef5" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4">New Users (30 Days)</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats.userGrowth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" tick={{ fontSize: 11 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#5c7cfa" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* User Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Users by Role</h2>
          <div className="space-y-3">
            {stats.usersByRole.map((role) => (
              <div key={role._id} className="flex justify-between items-center">
                <span className="capitalize font-medium">{role._id}</span>
                <span className="bg-dark-100 px-3 py-1 rounded-full text-sm">
                  {role.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold mb-4">Top Articles</h2>
          <div className="space-y-3">
            {stats.topArticles.map((article) => (
              <div key={article._id} className="flex justify-between items-center">
                <span className="text-sm truncate max-w-[200px]">{article.title}</span>
                <span className="text-dark-500 text-sm">{article.views} views</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
