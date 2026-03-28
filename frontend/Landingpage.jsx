import React, { useEffect, useState } from "react";
import "./notesy.css"; // or use CSS module
import NotesyLogo from "./images/Notesy.png"; // make sure to import image if using webpack or Vite


/*
function NotesyLandingPage() {
  const [tasks, setTasks] = useState([]);
  const [taskInput, setTaskInput] = useState("");
  const [deadlineInput, setDeadlineInput] = useState("");
  const [showTodo, setShowTodo] = useState(false);
  const [time, setTime] = useState(new Date().toLocaleTimeString());

  // Clock update
  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Load tasks from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("tasks");
    if (saved) {
      const parsed = JSON.parse(saved);
      setTasks(parsed);
      parsed.forEach(scheduleReminder);
    }
  }, []);

  const saveTasks = (updatedTasks) => {
    localStorage.setItem("tasks", JSON.stringify(updatedTasks));
  };

  const addTask = () => {
    if (!taskInput || !deadlineInput) {
      alert("Please provide task and deadline.");
      return;
    }

    const newTask = {
      id: Date.now().toString(),
      text: taskInput,
      deadline: deadlineInput,
      completed: false,
    };

    const updatedTasks = [...tasks, newTask];
    setTasks(updatedTasks);
    saveTasks(updatedTasks);
    scheduleReminder(newTask);

    setTaskInput("");
    setDeadlineInput("");
  };

  const toggleComplete = (id) => {
    const updatedTasks = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    setTasks(updatedTasks);
    saveTasks(updatedTasks);
  };

  const scheduleReminder = (task) => {
    const timeLeft = new Date(task.deadline) - new Date();
    if (timeLeft > 0) {
      setTimeout(() => {
        const latest = JSON.parse(localStorage.getItem("tasks")) || [];
        const current = latest.find((t) => t.id === task.id);
        if (current && !current.completed) {
          alert(`!! Reminder: "${current.text}" is overdue!`);
        }
      }, timeLeft);
    }
  };

  return (
    <>
      <head>
        <title>Welcome to Notesy</title>
        <link rel="icon" href={NotesyLogo} type="image/png" />
      </head>

      <nav className="navbar" id="mynavbar">
        <div className="logo">Notesy</div>
        <ul className="nav-links">
          <li><a href="#">Home</a></li>
          <li><a href="#">MCQ</a></li>
          <li><a href="#">Flashcard</a></li>
          <li className="todo-wrapper">
            <a href="#" onClick={(e) => { e.preventDefault(); setShowTodo(!showTodo); }}>
              To-Do List
            </a>
            {showTodo && (
              <div className="todo-container" id="todoContainer">
                <div className="todo-header">
                  <h2>ToDo List 𓂃🖊</h2>
                </div>
                <div className="todo-input">
                  <input
                    type="text"
                    placeholder="Enter a task"
                    value={taskInput}
                    onChange={(e) => setTaskInput(e.target.value)}
                  />
                  <input
                    type="datetime-local"
                    value={deadlineInput}
                    onChange={(e) => setDeadlineInput(e.target.value)}
                  />
                  <button onClick={addTask}>Add Task</button>
                </div>
                <ul id="taskList">
                  {tasks.map((task) => (
                    <li key={task.id}>
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleComplete(task.id)}
                      />
                      <label>
                        {task.text} <br />
                        <small>Due: {new Date(task.deadline).toLocaleString()}</small>
                      </label>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </li>
          <li id="time">{time}</li>
        </ul>
      </nav>

      <main className="upload-section">
        <h2>Upload a File</h2>
        <input type="file" id="fileUpload" />
        <div className="button-group">
          <button>Generate Summary</button>
          <button>Generate Note</button>
        </div>
      </main>
    </>
  );
}

export default NotesyLandingPage;
*/