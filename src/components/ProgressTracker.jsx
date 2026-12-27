export default function ProgressTracker({ tasks }) {
  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const percentage = totalCount === 0 ? 0 : (completedCount / totalCount) * 100;

  return (
    <div className="progress-tracker">
      <p>
        {completedCount} of {totalCount} tasks completed
      </p>
      <div className="progress-bar">
        <div className="progress" style={{ width: `${percentage}%` }} />
      </div>
    </div>
  );
}
