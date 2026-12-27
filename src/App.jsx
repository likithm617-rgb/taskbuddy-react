import { useEffect, useState } from "react";
import TaskForm from "./components/TaskForm";
import TaskList from "./components/TaskList";
import ProgressTracker from "./components/ProgressTracker";
import "./style.css";

const STORAGE_KEY = "tasks";

export default function App() {
  const [tasks, setTasks] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (newTask) => {
    setTasks((prev) => [...prev, newTask]);
  };

  const updateTask = (updatedTask, index) => {
    setTasks((prev) =>
      prev.map((item, idx) => (idx === index ? updatedTask : item))
    );
  };

  const deleteTask = (index) => {
    setTasks((prev) => prev.filter((_, idx) => idx !== index));
  };

  const clearTasks = () => {
    setTasks([]);
  };

  return (
    <div className="app">
      <header>
        <h1 className="title">TaskBuddy</h1>
        <p className="tagline">Your friendly task manager</p>
      </header>

      <TaskForm addTask={addTask} />
      <TaskList
        tasks={tasks}
        updateTask={updateTask}
        deleteTask={deleteTask}
      />
      <ProgressTracker tasks={tasks} />

      {tasks.length > 0 && (
        <button type="button" className="clear-btn" onClick={clearTasks}>
          Clear All Tasks
        </button>
      )}
    </div>
  );
}
