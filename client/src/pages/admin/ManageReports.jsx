import { useEffect, useState } from 'react';
import { reportsAPI } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const ManageReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('pending');

  useEffect(() => {
    fetchReports();
  }, [statusFilter]);

  const fetchReports = async () => {
    setLoading(true);
    try {
      const { data } = await reportsAPI.getAll({ status: statusFilter });
      setReports(data.reports);
    } catch {
      toast.error('Failed to fetch reports');
    } finally {
      setLoading(false);
    }
  };

  const handleAction = async (id, status) => {
    try {
      await reportsAPI.updateStatus(id, { status });
      setReports(reports.filter((r) => r._id !== id));
      toast.success(`Report marked as ${status}`);
    } catch {
      toast.error('Failed to update report');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-serif font-bold mb-8">Reported Content</h1>

      <div className="flex gap-2 mb-6">
        {['pending', 'reviewed', 'dismissed'].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`px-4 py-2 rounded-lg capitalize text-sm ${
              statusFilter === status
                ? 'bg-primary-600 text-white'
                : 'bg-dark-100 text-dark-700'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : reports.length === 0 ? (
        <p className="text-center text-dark-500 py-12">No {statusFilter} reports.</p>
      ) : (
        <div className="space-y-4">
          {reports.map((report) => (
            <div key={report._id} className="card">
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-medium capitalize">
                      {report.reason}
                    </span>
                    <span className="text-dark-400 text-sm">
                      {new Date(report.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="font-medium">
                    Article:{' '}
                    <Link
                      to={`/article/${report.article?.slug}`}
                      className="text-primary-600 hover:underline"
                    >
                      {report.article?.title}
                    </Link>
                  </p>
                  <p className="text-dark-500 text-sm">
                    Reported by: {report.reportedBy?.name}
                  </p>
                  {report.description && (
                    <p className="text-dark-600 mt-2">{report.description}</p>
                  )}
                </div>

                {statusFilter === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleAction(report._id, 'reviewed')}
                      className="btn-primary text-sm"
                    >
                      Mark Reviewed
                    </button>
                    <button
                      onClick={() => handleAction(report._id, 'dismissed')}
                      className="btn-secondary text-sm"
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageReports;
