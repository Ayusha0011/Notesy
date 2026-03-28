import React, { useState, useEffect } from 'react';
import ActivityPlanner from './ActivityPlanner';

function ActivityPage() {
  const [token, setToken] = useState(null);

  useEffect(() => {
    const authToken = localStorage.getItem("token");
    if (authToken) {
      setToken(authToken);
    }
  }, []);

  return (
    <div>
      <ActivityPlanner token={token} />
    </div>
  );
}

export default ActivityPage;
