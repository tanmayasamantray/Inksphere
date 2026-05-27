import { useEffect, useState } from 'react';
import { adminAPI } from '../../api';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const ModeratorRequests = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeAction, setActiveAction] = useState(null); // { id, status }
  const [adminComment, setAdminComment] = useState('');

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const { data } = await adminAPI.getModeratorRequests({ status: 'pending' });
      setRequests(data);
    } catch {
      toast.error('Failed to fetch requests');
    } finally {
      setLoading(false);
    }
  };

  const openAction = (id, status) => {
    setActiveAction({ id, status });
    setAdminComment('');
  };

  const handleAction = async () => {
    if (!activeAction) return;
    try {
      await adminAPI.handleModeratorRequest(activeAction.id, {
        status: activeAction.status,
        comment: adminComment,
      });
      setRequests(requests.filter((r) => r._id !== activeAction.id));
      toast.success(`Request ${activeAction.status}`);
      setActiveAction(null);
      setAdminComment('');
    } catch {
      toast.error('Failed to process request');
    }
  };

  if (loading) return <LoadingSpinner size="lg" />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-serif font-bold mb-8">Moderator Requests</h1>

      {requests.length === 0 ? (
        <p className="text-center text-dark-500 py-12">No pending requests.</p>
      ) : (
        <div className="space-y-4">
          {requests.map((request) => (
            <div key={request._id} className="card">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-lg">{request.user?.name}</h3>
                  <p className="text-dark-500 text-sm">{request.user?.email}</p>
                  <p className="text-dark-500 text-sm">
                    Current role: <span className="capitalize">{request.user?.role}</span>
                  </p>
                  <p className="text-dark-500 text-sm">
                    Member since: {new Date(request.user?.createdAt).toLocaleDateString()}
                  </p>
                  <p className="mt-2 text-dark-700">
                    <strong>Reason:</strong> {request.reason}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openAction(request._id, 'approved')}
                    className="btn-primary text-sm"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => openAction(request._id, 'rejected')}
                    className="btn-danger text-sm"
                  >
                    Reject
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Action Modal with Comment */}
      {activeAction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-xl p-6 w-full max-w-md">
            <h3 className="text-xl font-bold mb-2 capitalize">
              {activeAction.status === 'approved' ? 'Approve' : 'Reject'} Request
            </h3>
            <p className="text-dark-500 text-sm mb-4">
              Add a comment (optional) to explain your decision.
            </p>
            <textarea
              value={adminComment}
              onChange={(e) => setAdminComment(e.target.value)}
              className="input-field mb-4"
              rows={3}
              placeholder="Your comment to the user..."
            />
            <div className="flex gap-3">
              <button
                onClick={handleAction}
                className={activeAction.status === 'approved' ? 'btn-primary flex-1' : 'btn-danger flex-1'}
              >
                Confirm {activeAction.status === 'approved' ? 'Approval' : 'Rejection'}
              </button>
              <button
                onClick={() => setActiveAction(null)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModeratorRequests;
