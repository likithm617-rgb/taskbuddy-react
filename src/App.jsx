import { useEffect, useState } from "react";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import ProgressTracker from "./components/ProgressTracker";
import "./style.css";

const API_BASE = import.meta.env.VITE_API_URL || "";
const TOKEN_KEY = "taskbuddy_token";
const LOCAL_KEY = "tasks";

export default function App() {
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_KEY) || "");
  const [userEmail, setUserEmail] = useState("");
  const [authMode, setAuthMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [tasks, setTasks] = useState(() => {
    if (API_BASE) return [];
    try {
      const saved = localStorage.getItem(LOCAL_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const authHeaders = token
    ? { "Content-Type": "application/json", Authorization: `Bearer ${token}` }
    : { "Content-Type": "application/json" };

  useEffect(() => {
    if (!API_BASE) {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(tasks));
    }
  }, [tasks]);

  useEffect(() => {
    if (!API_BASE || !token) return;
    fetch(`${API_BASE}/api/tasks`, { headers: authHeaders })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setTasks(data))
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        setToken("");
      });
  }, [token]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setAuthError("");
    const endpoint = authMode === "register" ? "/api/auth/register" : "/api/auth/login";
    const res = await fetch(`${API_BASE}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();
    if (!res.ok) {
      setAuthError(data.error || "Authentication failed");
      return;
    }
    localStorage.setItem(TOKEN_KEY, data.token);
    setToken(data.token);
    setUserEmail(data.user.email);
    setPassword("");
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setToken("");
    setUserEmail("");
    setTasks([]);
  };

  const addTask = async (newTask) => {
    if (!API_BASE) {
      setTasks((prev) => [...prev, { ...newTask, id: Date.now() }]);
      return;
    }
    const res = await fetch(`${API_BASE}/api/tasks`, {
      method: "POST",
      headers: authHeaders,
      body: JSON.stringify(newTask),
    });
    if (res.ok) {
      const created = await res.json();
      setTasks((prev) => [...prev, created]);
    }
  };

  const updateTask = async (updatedTask) => {
    if (!API_BASE) {
      setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
      return;
    }
    const res = await fetch(`${API_BASE}/api/tasks/${updatedTask.id}`, {
      method: "PATCH",
      headers: authHeaders,
      body: JSON.stringify(updatedTask),
    });
    if (res.ok) {
      const saved = await res.json();
      setTasks((prev) => prev.map((t) => (t.id === saved.id ? saved : t)));
    }
  };

  const deleteTask = async (id) => {
    if (!API_BASE) {
      setTasks((prev) => prev.filter((t) => t.id !== id));
      return;
    }
    const res = await fetch(`${API_BASE}/api/tasks/${id}`, {
      method: "DELETE",
      headers: authHeaders,
    });
    if (res.ok) {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    }
  };

  const clearTasks = async () => {
    if (!API_BASE) {
      setTasks([]);
      return;
    }
    const res = await fetch(`${API_BASE}/api/tasks`, {
      method: "DELETE",
      headers: authHeaders,
    });
    if (res.ok) setTasks([]);
  };

  if (API_BASE && !token) {
    return (
      <div className="app">
        <header>
          <h1 className="title">TaskBuddy</h1>
          <p className="tagline">Sign in to sync your tasks across devices</p>
        </header>
        <form onSubmit={handleAuth} className="task-form">
          <div id="inp">
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password (6+ chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button type="submit">
              {authMode === "register" ? "Create Account" : "Log In"}
            </button>
          </div>
          {authError && <p style={{ color: "#dc2626" }}>{authError}</p>}
          <button
            type="button"
            className="clear-btn"
            onClick={() => setAuthMode(authMode === "login" ? "register" : "login")}
          >
            {authMode === "login" ? "Need an account? Register" : "Have an account? Log In"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="app">
      <header>
        <h1 className="title">TaskBuddy</h1>
        <p className="tagline">
          Your friendly task manager{userEmail ? ` · ${userEmail}` : ""}
        </p>
        {API_BASE && (
          <button type="button" className="clear-btn" onClick={logout}>
            Log Out
          </button>
        )}
      </header>

      <TaskForm addTask={addTask} />
      <TaskList tasks={tasks} updateTask={updateTask} deleteTask={deleteTask} />
      <ProgressTracker tasks={tasks} />

      {tasks.length > 0 && (
        <button type="button" className="clear-btn" onClick={clearTasks}>
          Clear All Tasks
        </button>
      )}
    </div>
  );
}
