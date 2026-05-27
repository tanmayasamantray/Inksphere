import { useEffect, useState } from 'react';
import { moderatorAPI, reportsAPI } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { HiExclamationCircle, HiCheckCircle } from 'react-icons/hi';

const ModeratorDashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const { data } = await moderatorAPI.getDashboard();
      setDashboard(data);
    } catch {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleReportAction = async (id, status) => {
    try {
      await reportsAPI.updateStatus(id, { status });
      setDashboard((prev) => ({
        ...prev,
        recentReports: prev.recentReports.filter((r) => r._id !== id),
        pendingReports: prev.pendingReports - 1,
      }));
      toast.success(`Report ${status}`);
    } catch {
      toast.error('Failed to update report');
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;
  if (!dashboard) return <p>Failed to load dashboard</p>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-serif font-bold mb-8">Moderator Dashboard</h1>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="card text-center">
          <HiExclamationCircle className="text-red-500 text-2xl mx-auto mb-2" />
          <p className="text-2xl font-bold">{dashboard.pendingReports}</p>
          <p className="text-dark-500 text-sm">Pending Reports</p>
        </div>
        <div className="card text-center">
          <HiCheckCircle className="text-green-600 text-2xl mx-auto mb-2" />
          <p className="text-2xl font-bold">{dashboard.reviewedToday}</p>
          <p className="text-dark-500 text-sm">Reviewed Today</p>
        </div>
      </div>

      {/* Recent Reports */}
      <div className="card">
        <h2 className="text-xl font-semibold mb-4">Recent Reports</h2>
        {dashboard.recentReports.length === 0 ? (
          <p className="text-dark-500">No pending reports. Great job!</p>
        ) : (
          <div className="space-y-4">
            {dashboard.recentReports.map((report) => (
              <div
                key={report._id}
                className="flex justify-between items-center border-b border-dark-100 pb-4"
              >
                <div>
                  <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-medium capitalize mr-2">
                    {report.reason}
                  </span>
                  <Link
                    to={`/article/${report.article?.slug}`}
                    className="text-primary-600 hover:underline"
                  >
                    {report.article?.title}
                  </Link>
                  <p className="text-dark-500 text-sm mt-1">
                    by {report.reportedBy?.name}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleReportAction(report._id, 'reviewed')}
                    className="btn-primary text-xs"
                  >
                    Review
                  </button>
                  <button
                    onClick={() => handleReportAction(report._id, 'dismissed')}
                    className="btn-secondary text-xs"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default ModeratorDashboard;
