import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createTask } from "./tasksSlice";

export default function TaskForm() {
  const dispatch = useDispatch();
  const currentUserId = useSelector((state) => state.tasks.currentUserId);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assigneeId, setAssigneeId] = useState("");
  const [dueDate, setDueDate] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !assigneeId) {
      alert("Title and Assignee are required");
      return;
    }

    dispatch(
      createTask({
        title,
        description,
        assigneeId,
        dueDate,
      })
    );

    setTitle("");
    setDescription("");
    setAssigneeId("");
    setDueDate("");
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        className="input"
        placeholder="Task title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
      />

      <textarea
        className="input"
        placeholder="Task description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />

      <select
        className="input"
        value={assigneeId}
        onChange={(e) => setAssigneeId(e.target.value)}
      >
        <option value="">Select assignee</option>
        <option value="u1">Harshitha</option>
        <option value="u2">User 2</option>
        <option value="u3">User 3</option>
      </select>

      <input
        type="date"
        className="input"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
      />

      <button className="btn-primary">Create Task</button>
    </form>
  );
}
