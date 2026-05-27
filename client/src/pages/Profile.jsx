import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersAPI } from '../api';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

const Profile = () => {
  const { user, loadUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
  });
  const [modReason, setModReason] = useState('');
  const [showModRequest, setShowModRequest] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await usersAPI.updateProfile(formData);
      await loadUser();
      setEditing(false);
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleModRequest = async (e) => {
    e.preventDefault();
    try {
      await usersAPI.requestModerator({ reason: modReason });
      toast.success('Request submitted! Admin will review it.');
      setShowModRequest(false);
      setModReason('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit request');
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-serif font-bold mb-8">Profile</h1>

      <div className="card mb-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-2xl font-bold">
            {user.name?.charAt(0)}
          </div>
          <div>
            <h2 className="text-xl font-semibold">{user.name}</h2>
            <p className="text-dark-500">{user.email}</p>
            <span className="bg-primary-100 text-primary-700 px-2 py-1 rounded-full text-xs font-medium capitalize">
              {user.role}
            </span>
          </div>
        </div>

        {editing ? (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="input-field"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Bio</label>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="input-field"
                rows={3}
              />
            </div>
            <div className="flex gap-2">
              <button type="submit" disabled={loading} className="btn-primary">
                {loading ? 'Saving...' : 'Save'}
              </button>
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <>
            {user.bio && <p className="text-dark-600 mb-4">{user.bio}</p>}
            <button onClick={() => setEditing(true)} className="btn-secondary">
              Edit Profile
            </button>
          </>
        )}
      </div>

      {/* Quick Links */}
      <div className="card mb-6">
        <h3 className="font-semibold mb-4">Quick Links</h3>
        <div className="space-y-2">
          {(user.role === 'writer' || user.role === 'reader') && (
            <>
              <Link to="/my-articles" className="block text-primary-600 hover:underline">
                My Articles
              </Link>
              <Link to="/write" className="block text-primary-600 hover:underline">
                Write New Article
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Request Moderator */}
      {(user.role === 'reader' || user.role === 'writer') && (
        <div className="card">
          <h3 className="font-semibold mb-2">Become a Moderator</h3>
          <p className="text-dark-500 text-sm mb-4">
            Apply to become a moderator and help keep the community safe.
          </p>

          {showModRequest ? (
            <form onSubmit={handleModRequest} className="space-y-3">
              <textarea
                value={modReason}
                onChange={(e) => setModReason(e.target.value)}
                className="input-field"
                rows={3}
                placeholder="Why would you like to become a moderator?"
                required
              />
              <div className="flex gap-2">
                <button type="submit" className="btn-primary text-sm">
                  Submit Request
                </button>
                <button
                  type="button"
                  onClick={() => setShowModRequest(false)}
                  className="btn-secondary text-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <button
              onClick={() => setShowModRequest(true)}
              className="btn-secondary text-sm"
            >
              Apply Now
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default Profile;
