import React, { useState } from 'react';

function MyComponent() {
  const [todos, setTodos] = useState(["Finish writing", "Finish coding in frontend"]);

  function addTask() {
    // Placeholder: setTodos([...todos, "New Task"]);
  }

  function handleAddedTask() {
    const newTask = document.getElementById("todinput").value;
    document.getElementById("todinput").value ="";
    setFoods([...todos, newTask]);
  }

  return (
    <div>
      <h2>To do List</h2>
      <ul>
        {todos.map((task, index) => (
          <li key={index}>{task}</li>
        ))}
      </ul>
      <input type ="text" id ="todoinput" placeholder ="Enter tasks to finish"/>
      <button onclick ={addTask}>Add Task</button>
    </div>
  );
}

export default MyComponent;
