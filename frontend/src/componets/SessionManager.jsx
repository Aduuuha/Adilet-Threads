import { useState, useEffect } from "react";
import { sessionsAPI } from "../api/sessions";

const SessionManager = () => {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSessions();
  }, []);

  const loadSessions = async () => {
    try {
      const data = await sessionsAPI.getUserSessions();
      setSessions(data.sessions);
    } catch (error) {
      console.error("Failed to load sessions:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleTerminateSession = async (sessionId) => {
    try {
      await sessionsAPI.terminateSession(sessionId);
      await loadSessions(); // Перезагрузить список
    } catch (error) {
      console.error("Failed to terminate session:", error);
    }
  };

  const handleTerminateAllSessions = async () => {
    try {
      await sessionsAPI.terminateAllSessions();
      await loadSessions();
    } catch (error) {
      console.error("Failed to terminate all sessions:", error);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div className="session-manager">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold">Активные сессии</h2>
        <button
          onClick={handleTerminateAllSessions}
          className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
        >
          Завершить все сессии
        </button>
      </div>

      <div className="space-y-4">
        {sessions.map((session) => (
          <div key={session.id} className="border p-4 rounded-lg">
            <div className="flex justify-between items-start">
              <div>
                <div className="flex items-center space-x-2">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      session.isActive ? "bg-green-500" : "bg-gray-400"
                    }`}
                  ></span>
                  <span className="font-medium">
                    {session.device} • {session.browser}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-1">
                  {session.country} • {session.ipAddress}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Вход: {new Date(session.loginTime).toLocaleString()}
                </p>
                <p className="text-xs text-gray-500">
                  Активность: {new Date(session.lastActivity).toLocaleString()}
                </p>
              </div>

              {session.isActive && (
                <button
                  onClick={() => handleTerminateSession(session.sessionId)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded text-sm hover:bg-yellow-600"
                >
                  Завершить
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SessionManager;
