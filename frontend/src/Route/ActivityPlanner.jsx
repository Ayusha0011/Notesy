import React, { useEffect, useState } from "react";

function ActivityPlanner() {
  const [activities, setActivities] = useState([]);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [user, setUser] = useState(null);

  const inMemoryStorage = {
    getItem: (key) => {
      return window.tempStorage?.[key] || null;
    },
    setItem: (key, value) => {
      if (!window.tempStorage) window.tempStorage = {};
      window.tempStorage[key] = value;
    },
    removeItem: (key) => {
      if (window.tempStorage) delete window.tempStorage[key];
    }
  };

  useEffect(() => {
    setLoading(true);
    const token = inMemoryStorage.getItem("token");
    const userData = inMemoryStorage.getItem("user");

    if (token && userData) {
      try {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        loadUserActivities(parsedUser.email || parsedUser.username);
      } catch {
        inMemoryStorage.removeItem("token");
        inMemoryStorage.removeItem("user");
      }
    } else {
      setUser(null);
      setActivities([
        { id: 1, title: "Welcome to the demo Notesy Planner!", date: "2025-09-02", completed: false },
        { id: 2, title: "Login to save your activities permanently.", date: "2025-09-03", completed: false },
      ]);
    }

    setLoading(false);
  }, []);

  const loadUserActivities = (userIdentifier) => {
    const savedActivities = inMemoryStorage.getItem(`activities_${userIdentifier}`);
    if (savedActivities) {
      setActivities(JSON.parse(savedActivities));
    }
  };

  const saveUserActivities = (updatedActivities, userIdentifier) => {
    inMemoryStorage.setItem(`activities_${userIdentifier}`, JSON.stringify(updatedActivities));
  };

  const generateId = () => {
    return Math.max(0, ...activities.map((a) => a.id || 0)) + 1;
  };

  const addActivity = async () => {
    if (!title.trim() || !date) {
      setError("Title and date are required");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const newActivity = {
        id: generateId(),
        title: title.trim(),
        date,
        completed: false,
        createdAt: new Date().toISOString(),
      };

      const updatedActivities = [...activities, newActivity];
      setActivities(updatedActivities);

      if (user) {
        saveUserActivities(updatedActivities, user.email || user.username);
      }

      setTitle("");
      setDate("");
      setError("");
    } catch (err) {
      setError(`Failed to add activity: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const toggleComplete = async (id, completed) => {
    setLoading(true);
    try {
      const updatedActivities = activities.map((a) =>
        a.id === id ? { ...a, completed: !completed } : a
      );
      setActivities(updatedActivities);

      if (user) {
        saveUserActivities(updatedActivities, user.email || user.username);
      }
    } catch (err) {
      setError(`Failed to update activity: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const deleteActivity = async (id) => {
    setLoading(true);
    try {
      const updatedActivities = activities.filter((a) => a.id !== id);
      setActivities(updatedActivities);

      if (user) {
        saveUserActivities(updatedActivities, user.email || user.username);
      }
    } catch (err) {
      setError(`Failed to delete activity: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  const simulateLogin = () => {
    const demoUser = { email: "demo@example.com", username: "demo" };
    setUser(demoUser);
    inMemoryStorage.setItem("token", "demo-token-123");
    inMemoryStorage.setItem("user", JSON.stringify(demoUser));
    setActivities([]);
    loadUserActivities(demoUser.email);
  };

  const logout = () => {
    setUser(null);
    inMemoryStorage.removeItem("token");
    inMemoryStorage.removeItem("user");
    setActivities([
      { id: 1, title: "Welcome to the demo Notesy Planner!", date: "2025-09-02", completed: false },
      { id: 2, title: "Login to save your activities permanently.", date: "2025-09-03", completed: false },
    ]);
  };

  const ActivityIcon = () => (
    <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
    </svg>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50/30">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="text-center mb-12 mt-20">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            My <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Activities</span>
          </h2>
          <p className="text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto">
            Plan, track, and manage your study activities efficiently
          </p>
        </div>

        {error && (
          <div className="max-w-2xl mx-auto mb-8">
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-xl flex items-center space-x-3">
              <span className="font-medium">{error}</span>
            </div>
          </div>
        )}

        <div className="max-w-2xl mx-auto mb-12">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Add New Activity</h3>
            <div className="space-y-4">
              <input
                placeholder="Activity Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={loading}
                className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                disabled={loading}
                className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all"
              />
              <button
                onClick={addActivity}
                disabled={loading || !title.trim() || !date}
                className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-semibold hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                {loading ? "Adding..." : "Add Activity"}
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto mt-15">
          <h3 className="text-2xl font-semibold text-gray-900 mb-6">Your Activities</h3>
          {loading && activities.length === 0 ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="text-gray-600 mt-4">Loading activities...</p>
            </div>
          ) : activities.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <ActivityIcon />
              </div>
              <p className="text-gray-600">No activities yet. Add your first activity above!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activities.map((a) => (
                <div key={a.id} className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow">
                  <div className="flex justify-between items-center">
                    <div className="flex-1">
                      <h4 className={`text-lg font-semibold ${a.completed ? "line-through text-gray-500" : "text-gray-900"}`}>
                        {a.title}
                      </h4>
                      <span className="text-gray-600">
                        {new Date(a.date).toLocaleDateString("en-US", {
                          weekday: "long",
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                        {a.createdAt && (
                          <div className="text-xs text-gray-500 mt-1">
                            Added: {new Date(a.createdAt).toLocaleDateString()}
                          </div>
                        )}
                      </span>
                    </div>
                    <div className="flex space-x-3">
                      <button
                        onClick={() => toggleComplete(a.id, a.completed)}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                          a.completed
                            ? "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                            : "bg-green-100 text-green-700 hover:bg-green-200"
                        }`}
                      >
                        {a.completed ? "Undo" : "Complete"}
                      </button>
                      <button
                        onClick={() => deleteActivity(a.id)}
                        className="px-4 py-2 rounded-lg bg-red-100 text-red-700 hover:bg-red-200 font-medium transition-colors"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ActivityPlanner;
