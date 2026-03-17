import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { io } from 'socket.io-client';
import { API_BASE_URL } from '../config';

const DashboardOrg = () => {
  const { user } = useContext(AuthContext);
  const [events, setEvents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [editingEventId, setEditingEventId] = useState(null);
  const [formData, setFormData] = useState({
    title: '', description: '', location: '', date: '', requiredSkills: ''
  });

  useEffect(() => {
    fetchMyEvents();
  }, []);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    const socket = io(API_BASE_URL, {
      auth: { token },
    });

    socket.on('notification:new', (n) => {
      setNotifications((prev) => {
        if (prev.some((x) => x._id === n._id)) return prev;
        return [n, ...prev];
      });
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const fetchMyEvents = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await axios.get(`${API_BASE_URL}/api/events/mine`, {
        headers: { 'x-auth-token': token }
      });
      setEvents(res.data);

      const notifRes = await axios.get(`${API_BASE_URL}/api/notifications`, {
        headers: { 'x-auth-token': token }
      });
      setNotifications(notifRes.data);
    } catch(err) {
      console.error(err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_BASE_URL}/api/notifications/read-all`,
        {},
        { headers: { 'x-auth-token': token } }
      );
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkRead = async (notificationId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(
        `${API_BASE_URL}/api/notifications/${notificationId}/read`,
        {},
        { headers: { 'x-auth-token': token } }
      );
      setNotifications((prev) => prev.map((n) => (n._id === notificationId ? { ...n, read: true } : n)));
    } catch (err) {
      console.error(err);
    }
  };

  const startEdit = (event) => {
    setEditingEventId(event._id);
    setFormData({
      title: event.title || '',
      description: event.description || '',
      location: event.location || '',
      date: event.date ? new Date(event.date).toISOString().slice(0, 10) : '',
      requiredSkills: Array.isArray(event.requiredSkills) ? event.requiredSkills.join(', ') : '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cancelEdit = () => {
    setEditingEventId(null);
    setFormData({ title: '', description: '', location: '', date: '', requiredSkills: '' });
  };

  const handleDelete = async (eventId) => {
    const ok = window.confirm('Delete this event? This cannot be undone.');
    if (!ok) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API_BASE_URL}/api/events/${eventId}`, {
        headers: { 'x-auth-token': token },
      });
      fetchMyEvents();
    } catch (err) {
      alert(err.response?.data?.msg || 'Error deleting event');
    }
  };

  const handleChange = e => setFormData({...formData, [e.target.name]: e.target.value});

  const handleCreateEvent = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const payload = {
        ...formData,
        requiredSkills: formData.requiredSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      };

      if (editingEventId) {
        await axios.put(`${API_BASE_URL}/api/events/${editingEventId}`, payload, {
          headers: { 'x-auth-token': token }
        });
        alert('Event Updated!');
      } else {
        await axios.post(`${API_BASE_URL}/api/events`, payload, {
          headers: { 'x-auth-token': token }
        });
        alert('Event Created!');
      }

      cancelEdit();
      fetchMyEvents();
    } catch(err) {
      alert(err.response?.data?.msg || 'Error saving event');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Organization Dashboard - {user?.name}</h1>

      <div className="bg-white shadow rounded-lg p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold">Notifications</h2>
          <button
            onClick={handleMarkAllRead}
            className="text-sm text-indigo-600 hover:text-indigo-700"
            type="button"
          >
            Mark all read
          </button>
        </div>
        {notifications.length === 0 ? (
          <p className="text-gray-500">No notifications yet.</p>
        ) : (
          <div className="space-y-3">
            {notifications.slice(0, 5).map((n) => (
              <button
                key={n._id}
                type="button"
                onClick={() => handleMarkRead(n._id)}
                className="w-full text-left flex items-start gap-3 rounded-md p-2 hover:bg-gray-50"
              >
                <div className={`mt-2 h-2 w-2 rounded-full ${n.read ? 'bg-gray-300' : 'bg-indigo-600'}`} />
                <div>
                  <p className="font-semibold text-gray-900">{n.title}</p>
                  <p className="text-sm text-gray-600">{n.message}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
      
      <div className="bg-white shadow rounded-lg p-6 mb-8">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold">{editingEventId ? 'Edit Event' : 'Post a New Event'}</h2>
          {editingEventId && (
            <button
              type="button"
              onClick={cancelEdit}
              className="text-sm text-gray-600 hover:text-gray-900"
            >
              Cancel
            </button>
          )}
        </div>
        <form onSubmit={handleCreateEvent} className="space-y-4">
          <input name="title" value={formData.title} onChange={handleChange} required className="w-full px-3 py-2 border rounded" placeholder="Event Title" />
          <textarea name="description" value={formData.description} onChange={handleChange} required className="w-full px-3 py-2 border rounded" placeholder="Description" rows="3"></textarea>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="location" value={formData.location} onChange={handleChange} required className="w-full px-3 py-2 border rounded" placeholder="Location City" />
            <input type="date" name="date" value={formData.date} onChange={handleChange} required className="w-full px-3 py-2 border rounded" />
          </div>
          <input name="requiredSkills" value={formData.requiredSkills} onChange={handleChange} required className="w-full px-3 py-2 border rounded" placeholder="Required Skills (comma separated, e.g. Tech, Medical)" />
          <button className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700">
            {editingEventId ? 'Save Changes' : 'Create Event'}
          </button>
        </form>
      </div>

      <div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Your Events</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {events.length === 0 ? <p>No events posted yet.</p> : events.map(event => (
            <div key={event._id} className="bg-white rounded-lg shadow p-6">
              <h3 className="text-xl font-bold mb-2">{event.title}</h3>
              <p className="text-gray-600 mb-2">{event.description}</p>
              <div className="text-sm text-gray-500 mb-4">
                <p>📍 {event.location}</p>
                <p>📅 {new Date(event.date).toLocaleDateString()}</p>
                <p>👥 Volunteers Applied: {event.participants?.length || 0}</p>
              </div>

              {event.participants?.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-semibold text-gray-800 mb-2">Applicants</p>
                  <div className="space-y-2">
                    {event.participants.slice(0, 3).map((p) => (
                      <div key={p._id || p} className="text-sm text-gray-600">
                        {p.name || 'Volunteer'}{p.email ? ` • ${p.email}` : ''}
                      </div>
                    ))}
                    {event.participants.length > 3 && (
                      <p className="text-xs text-gray-500">+{event.participants.length - 3} more</p>
                    )}
                  </div>
                </div>
              )}

              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => startEdit(event)}
                  className="px-3 py-2 rounded bg-gray-100 text-gray-800 hover:bg-gray-200 text-sm"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(event._id)}
                  className="px-3 py-2 rounded bg-red-50 text-red-700 hover:bg-red-100 text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default DashboardOrg;
