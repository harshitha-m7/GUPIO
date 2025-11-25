import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
  selectTasksByFilter,
  selectFilter,
  selectCurrentUserId,
  setFilter,
} from './tasksSlice';

const ASSIGNEES = [
  { id: 'u1', name: 'Harshitha' },
  { id: 'u2', name: 'Alex' },
  { id: 'u3', name: 'Jordan' },
];

const statusColors = {
  todo: 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/40',
  'in-progress': 'bg-blue-500/20 text-blue-300 border border-blue-500/40',
  done: 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40',
};

function App() {
  const dispatch = useDispatch();
  const tasks = useSelector(selectTasksByFilter);
  const filter = useSelector(selectFilter);
  const currentUserId = useSelector(selectCurrentUserId);
  const [selectedTask, setSelectedTask] = useState(null);

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    const form = e.target;
    const title = form.title.value.trim();
    const description = form.description.value.trim();
    const assigneeId = form.assigneeId.value;
    const dueDate = form.dueDate.value;

    if (!title || !assigneeId) {
      alert('Title and Assignee are required');
      return;
    }

    await dispatch(
      createTask({
        title,
        description,
        assigneeId,
        dueDate: dueDate || null,
      })
    );

    form.reset();
  };

  const handleStatusChange = async (task, newStatus) => {
    await dispatch(updateTask({ id: task._id, updates: { status: newStatus } }));
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Delete this task?')) return;
    await dispatch(deleteTask(taskId));
    setSelectedTask(null);
  };

  const getAssigneeName = (id) =>
    ASSIGNEES.find((u) => u.id === id)?.name || 'Unknown';

  return (
    <div className="min-h-screen px-4 py-6 sm:px-8 bg-slate-900 text-slate-50">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold">
              GUPIO Task Tracking Application
            </h1>
            <p className="text-sm text-slate-400">
              MERN Assignment – tasks, assignees & filters
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-slate-400">Current User</p>
            <p className="font-semibold">
              {getAssigneeName(currentUserId)} ({currentUserId})
            </p>
          </div>
        </header>

        <div className="grid md:grid-cols-3 gap-6">
          {/* Add Task */}
          <section className="md:col-span-1 bg-slate-800/60 border border-slate-700 rounded-2xl p-4 sm:p-5 shadow-lg">
            <h2 className="font-semibold mb-3">Add New Task</h2>
            <form className="space-y-3" onSubmit={handleCreateTask}>
              <div>
                <label className="block text-sm mb-1">Title *</label>
                <input
                  name="title"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-700 text-sm outline-none focus:border-emerald-500"
                  placeholder="e.g. Build Task API"
                />
              </div>

              <div>
                <label className="block text-sm mb-1">Description</label>
                <textarea
                  name="description"
                  rows={3}
                  className="w-full px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-700 text-sm outline-none focus:border-emerald-500"
                  placeholder="Short details about the task..."
                />
              </div>

              <div>
                <label className="block text-sm mb-1">Assignee *</label>
                <select
                  name="assigneeId"
                  defaultValue=""
                  className="w-full px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-700 text-sm outline-none focus:border-emerald-500"
                >
                  <option value="" disabled>
                    Select assignee
                  </option>
                  {ASSIGNEES.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.id})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm mb-1">Due Date</label>
                <input
                  type="date"
                  name="dueDate"
                  className="w-full px-3 py-2 rounded-lg bg-slate-900/60 border border-slate-700 text-sm outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-emerald-500 text-slate-900 font-semibold text-sm hover:bg-emerald-400 transition"
              >
                Create Task
              </button>
            </form>
          </section>

          {/* List + Detail */}
          <section className="md:col-span-2 space-y-4">
            {/* Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-800/60 border border-slate-700 rounded-2xl px-4 py-3">
              <div className="flex gap-2">
                <FilterButton
                  label="All"
                  active={filter === 'all'}
                  onClick={() => dispatch(setFilter('all'))}
                />
                <FilterButton
                  label="Assigned to me"
                  active={filter === 'mine'}
                  onClick={() => dispatch(setFilter('mine'))}
                />
                <FilterButton
                  label="Completed"
                  active={filter === 'completed'}
                  onClick={() => dispatch(setFilter('completed'))}
                />
              </div>
              <p className="text-xs text-slate-400">
                Showing <span className="font-semibold">{tasks.length}</span> tasks
              </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-4">
              {/* Task List */}
              <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-3 sm:p-4 max-h-[520px] overflow-y-auto">
                <h2 className="font-semibold mb-3">Tasks</h2>

                {tasks.length === 0 && (
                  <p className="text-sm text-slate-400">No tasks found.</p>
                )}

                <ul className="space-y-2">
                  {tasks.map((task) => (
                    <li
                      key={task._id}
                      className={`rounded-xl p-3 border border-slate-700 bg-slate-900/40 hover:border-emerald-500/60 cursor-pointer ${
                        selectedTask?._id === task._id ? 'ring-1 ring-emerald-500/60' : ''
                      }`}
                      onClick={() => setSelectedTask(task)}
                    >
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h3 className="font-semibold text-sm">{task.title}</h3>
                        <span
                          className={`text-[11px] px-2 py-0.5 rounded-full uppercase tracking-wide ${statusColors[task.status]}`}
                        >
                          {task.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 line-clamp-2">
                        {task.description || 'No description'}
                      </p>
                      <div className="flex items-center justify-between mt-2 text-[11px] text-slate-400">
                        <span>Assignee: {getAssigneeName(task.assigneeId)}</span>
                        {task.dueDate && (
                          <span>
                            Due{' '}
                            {new Date(task.dueDate).toLocaleDateString(undefined, {
                              day: '2-digit',
                              month: 'short',
                            })}
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Task Detail */}
              <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-3 sm:p-4 min-h-[220px]">
                <h2 className="font-semibold mb-3">Task Detail</h2>
                {!selectedTask && (
                  <p className="text-sm text-slate-400">
                    Select a task from the list to view and update its details.
                  </p>
                )}

                {selectedTask && (
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-semibold">{selectedTask.title}</h3>
                        <p className="text-xs text-slate-400">
                          ID: {selectedTask._id}
                        </p>
                      </div>
                      <span
                        className={`text-[11px] px-2 py-0.5 rounded-full uppercase tracking-wide ${statusColors[selectedTask.status]}`}
                      >
                        {selectedTask.status}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm text-slate-200">
                        {selectedTask.description || 'No description provided.'}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs text-slate-300">
                      <div>
                        <p className="text-slate-400">Assignee</p>
                        <p>{getAssigneeName(selectedTask.assigneeId)}</p>
                      </div>
                      <div>
                        <p className="text-slate-400">Due Date</p>
                        <p>
                          {selectedTask.dueDate
                            ? new Date(selectedTask.dueDate).toLocaleDateString()
                            : 'Not set'}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400">Created</p>
                        <p>
                          {selectedTask.createdAt
                            ? new Date(selectedTask.createdAt).toLocaleString()
                            : '-'}
                        </p>
                      </div>
                    </div>

                    <div className="border-t border-slate-700 pt-3 space-y-3">
                      <div>
                        <label className="block text-xs mb-1 text-slate-400">
                          Update Status
                        </label>
                        <div className="flex gap-2">
                          <StatusButton
                            label="Todo"
                            value="todo"
                            current={selectedTask.status}
                            onClick={() =>
                              handleStatusChange(selectedTask, 'todo')
                            }
                          />
                          <StatusButton
                            label="In Progress"
                            value="in-progress"
                            current={selectedTask.status}
                            onClick={() =>
                              handleStatusChange(selectedTask, 'in-progress')
                            }
                          />
                          <StatusButton
                            label="Done"
                            value="done"
                            current={selectedTask.status}
                            onClick={() =>
                              handleStatusChange(selectedTask, 'done')
                            }
                          />
                        </div>
                      </div>

                      <div className="flex justify-between gap-2">
                        <button
                          onClick={() => setSelectedTask(null)}
                          className="flex-1 py-2 rounded-xl border border-slate-600 text-xs hover:bg-slate-700"
                        >
                          Close
                        </button>
                        <button
                          onClick={() => handleDeleteTask(selectedTask._id)}
                          className="flex-1 py-2 rounded-xl bg-red-500/90 text-xs font-semibold text-slate-50 hover:bg-red-400"
                        >
                          Delete Task
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <footer className="mt-8 text-xs text-slate-500 flex items-center justify-between">
          <p>Built for GUPIO Full Stack (MERN) Assignment</p>
          <p>
            Filters powered by Redux selector:
            <span className="font-mono ml-1">selectTasksByFilter</span>
          </p>
        </footer>
      </div>
    </div>
  );
}

function FilterButton({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
        active
          ? 'bg-emerald-500 text-slate-900 border-emerald-400'
          : 'bg-slate-900/40 border-slate-700 text-slate-300 hover:border-emerald-500/60'
      }`}
    >
      {label}
    </button>
  );
}

function StatusButton({ label, value, current, onClick }) {
  const isActive = value === current;
  return (
    <button
      onClick={onClick}
      className={`flex-1 py-1.5 rounded-lg text-[11px] border ${
        isActive
          ? 'bg-emerald-500/90 text-slate-900 border-emerald-300'
          : 'bg-slate-900/40 border-slate-700 text-slate-200 hover:border-emerald-500/60'
      }`}
    >
      {label}
    </button>
  );
}

export default App;
