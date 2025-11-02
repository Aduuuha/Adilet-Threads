import Login from "./pages/login.jsx";
import Register from "./pages/Register.jsx";
import { BrowserRouter, Link, Route, Routes } from "react-router-dom";
import { AuthProvider } from "./hooks/useAuth.jsx";
import "./App.css";
import SessionManager from "./componets/SessionManager.jsx";
import ProtectedRoute from "./componets/ProtectedRoute.jsx";
import ThreadsFeed from "./pages/ThreadsPosts.jsx";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route
              path="/sessions"
              element={
                <ProtectedRoute>
                  <SessionManager />
                </ProtectedRoute>
              }
            />
            <Route
              path="/feed"
              element={
                <ProtectedRoute>
                  <ThreadsFeed />
                </ProtectedRoute>
              }
            />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
