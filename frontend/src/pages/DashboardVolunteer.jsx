import React, { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { io } from 'socket.io-client';
import { API_BASE_URL } from '../config';

const DashboardVolunteer = () => {
  const { user } = useContext(AuthContext);
  const [matchedEvents, setMatchedEvents] = useState([]);
  const [allEvents, setAllEvents] = useState([]);
  const [appliedEvents, setAppliedEvents] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchEvents();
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

  const fetchEvents = async () => {
    try {
      const token = localStorage.getItem('token');
      // Fetch matching events
      const matchRes = await axios.get(`${API_BASE_URL}/api/events/match`, {
        headers: { 'x-auth-token': token }
      });
      setMatchedEvents(matchRes.data);

      // Fetch applied events
      const appliedRes = await axios.get(`${API_BASE_URL}/api/events/applied`, {
        headers: { 'x-auth-token': token }
      });
      setAppliedEvents(appliedRes.data);

      // Fetch notifications
      const notifRes = await axios.get(`${API_BASE_URL}/api/notifications`, {
        headers: { 'x-auth-token': token }
      });
      setNotifications(notifRes.data);

      // Fetch all events
      const allRes = await axios.get(`${API_BASE_URL}/api/events`);
      setAllEvents(allRes.data);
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

  const handleApply = async (eventId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.post(`${API_BASE_URL}/api/events/${eventId}/apply`, {}, {
        headers: { 'x-auth-token': token }
      });
      alert('Applied successfully!');
      fetchEvents();
    } catch(err) {
      alert(err.response?.data?.msg || 'Error applying');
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

  const appliedIds = new Set(appliedEvents.map((e) => e._id));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Welcome, {user?.name}</h1>

      <div className="mb-12">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold text-gray-800">Notifications</h2>
          <button
            onClick={handleMarkAllRead}
            className="text-sm text-indigo-600 hover:text-indigo-700"
            type="button"
          >
            Mark all read
          </button>
        </div>
        <div className="bg-white rounded-lg shadow p-4">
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
      </div>
      
      <div className="mb-12">
        <h2 className="text-2xl font-semibold text-indigo-600 mb-4">Recommended for You 🎯</h2>
        {matchedEvents.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matchedEvents.map(({ event, score }) => (
              <div key={event._id} className="bg-white rounded-lg shadow p-6 border-l-4 border-indigo-500">
                <h3 className="text-xl font-bold mb-2">{event.title}</h3>
                <p className="text-gray-600 mb-2">{event.description}</p>
                <div className="text-sm text-gray-500 mb-4">
                  <p>📍 {event.location}</p>
                  <p>📅 {new Date(event.date).toLocaleDateString()}</p>
                  <p>🛠 Match Score: {score}</p>
                </div>
                <button onClick={() => handleApply(event._id)} className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition">Apply Now</button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No matched events found right now. Add skills/location to improve recommendations.</p>
        )}
      </div>

      <div className="mb-12">
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">Your Applications</h2>
        {appliedEvents.length === 0 ? (
          <p className="text-gray-500">You haven’t applied to any events yet.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {appliedEvents.map((event) => (
              <div key={event._id} className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-bold mb-2">{event.title}</h3>
                <div className="text-sm text-gray-500">
                  <p>📍 {event.location}</p>
                  <p>📅 {new Date(event.date).toLocaleDateString()}</p>
                  <p>🏢 By {event.organization?.orgName || 'Unknown Org'}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="text-2xl font-semibold text-gray-800 mb-4">All Upcoming Events 🌍</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {allEvents.map(event => (
              <div key={event._id} className="bg-white rounded-lg shadow p-6">
                <h3 className="text-xl font-bold mb-2">{event.title}</h3>
                <p className="text-gray-600 mb-2">{event.description}</p>
                <div className="text-sm text-gray-500 mb-4">
                  <p>📍 {event.location}</p>
                  <p>📅 {new Date(event.date).toLocaleDateString()}</p>
                  <p>🏢 By {event.organization?.orgName || 'Unknown Org'}</p>
                </div>
                <button
                  onClick={() => handleApply(event._id)}
                  disabled={appliedIds.has(event._id)}
                  className={`px-4 py-2 rounded transition ${
                    appliedIds.has(event._id)
                      ? 'bg-gray-200 text-gray-600 cursor-not-allowed'
                      : 'bg-gray-800 text-white hover:bg-gray-900'
                  }`}
                >
                  {appliedIds.has(event._id) ? 'Applied' : 'Apply Now'}
                </button>
              </div>
            ))}
          </div>
      </div>
    </div>
  );
};

export default DashboardVolunteer;
