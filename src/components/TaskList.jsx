export default function TaskList({ tasks, updateTask, deleteTask }) {
  return (
    <ul className="task-list">
      {tasks.map((item) => (
        <li key={item.id} className={item.completed ? "completed" : ""}>
          <div>
            <span>{item.text}</span>
            <small>
              {" "}
              ({item.priority}, {item.category})
            </small>
          </div>
          <div>
            <button
              type="button"
              onClick={() => updateTask({ ...item, completed: !item.completed })}
            >
              {item.completed ? "Undo" : "Complete"}
            </button>
            <button type="button" onClick={() => deleteTask(item.id)}>
              Delete
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}
