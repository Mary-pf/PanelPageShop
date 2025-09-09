"use client";

import { useEffect, useState } from "react";

export default function Notification() {
  const [todos, setTodos] = useState([]);
  const [filter, setFilter] = useState("all");
  const [theme, setTheme] = useState("dark");
  const [inputValue, setInputValue] = useState("");

  // Load todos from localStorage on mount
  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem("todos")) || [];
    setTodos(saved);
  }, []);

  // Save todos to localStorage whenever todos change
  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos));
  }, [todos]);

  // Theme switcher
  const toggleTheme = () => {
    const newTheme = theme === "dark" ? "light" : "dark";
    setTheme(newTheme);
    document.body.className = newTheme;
  };

  // Add new todo
  const addTodo = () => {
    if (!inputValue.trim()) return;
    const newTodo = { item: inputValue.trim(), isCompleted: false };
    setTodos([...todos, newTodo]);
    setInputValue("");
  };

  // Toggle todo complete
  const toggleComplete = (index) => {
    const updated = [...todos];
    updated[index].isCompleted = !updated[index].isCompleted;
    setTodos(updated);
  };

  // Remove todo
  const removeTodo = (index) => {
    const updated = todos.filter((_, i) => i !== index);
    setTodos(updated);
  };

  // Clear completed todos
  const clearCompleted = () => {
    setTodos(todos.filter((todo) => !todo.isCompleted));
  };

  // Drag and Drop
  const handleDragStart = (e, index) => {
    e.dataTransfer.setData("dragIndex", index);
  };

  const handleDragOver = (e) => e.preventDefault();

  const handleDrop = (e, dropIndex) => {
    const dragIndex = e.dataTransfer.getData("dragIndex");
    if (dragIndex === null) return;

    const updated = [...todos];
    const [removed] = updated.splice(dragIndex, 1);
    updated.splice(dropIndex, 0, removed);
    setTodos(updated);
  };

  // Filter todos
  const filteredTodos = todos.filter((todo) => {
    if (filter === "active") return !todo.isCompleted;
    if (filter === "completed") return todo.isCompleted;
    return true;
  });

  return (
    <div>
      {/* استایل اینلاین */}
      <style jsx global>{`
        :root {
          --ff-sans: "Josefin Sans", sans-serif;
          --base-font: 1.6rem;
          --fw-normal: 400;
          --fw-bold: 700;
          --img-bg: url("/assets/images/bg-desktop-dark.jpg");
          --clr-primary: hsl(0, 0%, 98%);
          --clr-white: hsl(0, 0%, 100%);
          --clr-page-bg: hsl(235, 21%, 11%);
          --clr-card-bg: hsl(235, 24%, 19%);
          --clr-blue: hsl(220, 98%, 61%);
          --clr-green: hsl(192, 100%, 67%);
          --clr-pink: hsl(280, 87%, 65%);
          --clr-gb-1: hsl(236, 33%, 92%);
          --clr-gb-2: hsl(234, 39%, 75%);
          --clr-gb-3: hsl(234, 11%, 52%);
          --clr-gb-4: hsl(237, 12%, 36%);
          --clr-gb-5: hsl(233, 14%, 35%);
          --clr-gb-6: hsl(235, 19%, 24%);
          --clr-box-shadow: hsl(0, 0%, 0%, 0.1);
        }

        body.light {
          --img-bg: url("/assets/images/bg-desktop-light.jpg");
          --clr-primary: hsl(243, 12%, 30%);
          --clr-page-bg: hsl(0, 0%, 98%);
          --clr-card-bg: hsl(0, 0%, 100%);
          --clr-gb-1: hsl(240, 8%, 24%);
          --clr-gb-2: hsl(243, 12%, 30%);
          --clr-gb-3: hsl(252, 6%, 83%);
          --clr-gb-4: hsl(237, 10%, 64%);
          --clr-gb-5: hsl(252, 9%, 73%);
          --clr-gb-6: hsl(252, 21%, 94%);
        }

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
          direction: rtl;
          font-family: "Markazi Text", serif;
        }

        html {
          font-size: 62.5%;
          position: relative;
        }

        html,
        body {
          min-height: 100%;
        }

        body {
          font: var(--fw-normal) var(--base-font) var(--ff-sans);
          background: var(--clr-page-bg) var(--img-bg) no-repeat 0% 0% / 100vw
            30rem;
          padding-top: 8rem;
          width: min(85%, 54rem);
          margin: auto;
        }

        ul {
          list-style: none;
        }

        img {
          user-select: none;
        }

        input,
        button {
          font: inherit;
          border: 0;
          background: transparent;
        }

        button {
          display: flex;
          user-select: none;
        }

        input:focus,
        button:focus {
          outline: 0;
        }

        label {
          display: none;
        }

        .card {
          background-color: var(--clr-card-bg);
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 1.9rem 2rem;
          gap: 2rem;
        }

        header.card {
          background: transparent;
          padding: 0;
          align-items: flex-start;
        }

        header.card h1 {
          color: var(--clr-white);
          font-weight: 700;
          font-size: calc(var(--base-font) * 2);
        }

        .add {
          margin: 4rem 0 2.5rem 0;
          border-radius: 0.5rem;
        }

        .txt-container {
          flex: 1;
        }

        .txt-container .txt-input {
          width: 100%;
          padding: 0.7rem 0;
          color: var(--clr-gb-1);
        }

        .todos > * {
          transition: 0.4s ease;
        }

        .item {
          flex: 1;
          color: var(--clr-gb-2);
        }

        .item:hover {
          color: var(--clr-gb-1);
        }

        .todos .card.checked .item {
          text-decoration: line-through;
          color: var(--clr-gb-3);
        }

        .clear {
          cursor: pointer;
          opacity: 0;
          transition: opacity 0.5s ease;
        }

        .todos .card:hover .clear {
          opacity: 1;
        }

        .stat {
          border-radius: 0 0 0.5rem 0.5rem;
          border-top: 0.2rem solid var(--clr-gb-6);
          font-size: calc(var(--base-font) - 0.3rem);
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
        }

        .stat * {
          color: var(--clr-gb-4);
        }

        .filter {
          display: flex;
          justify-content: space-between;
          font-weight: var(--fw-bold);
        }

        .filter .on {
          color: var(--clr-blue);
        }

        footer {
          margin: 4rem 0;
          text-align: center;
          color: var(--clr-gb-5);
        }
      `}</style>

      {/* Header */}
      <header className="card">
        <h1>لیست وظایف</h1>
        <button id="theme-switcher" onClick={toggleTheme}>
          <img
            src={
              theme === "dark"
                ? "/assets/images/icon-sun.svg"
                : "/assets/images/icon-moon.svg"
            }
            alt="Change color theme"
          />
        </button>
      </header>

      <main>
        {/* Add todo */}
        <div className="card add">
          <div className="cb-container">
            <button id="add-btn" onClick={addTodo}>
              +
            </button>
          </div>
          <div className="txt-container">
            <label htmlFor="addt">افزودن</label>
            <input
              type="text"
              className="txt-input"
              placeholder="افزودن وظیفه جدید..."
              spellCheck="false"
              autoComplete="off"
              id="addt"
              dir="rtl"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addTodo()}
            />
          </div>
        </div>

        {/* Todo list */}
        <ul className={`todos ${filter}`} onDragOver={handleDragOver}>
          {filteredTodos.map((todo, index) => (
            <li
              key={index}
              className={`card ${todo.isCompleted ? "checked" : ""}`}
              draggable
              onDragStart={(e) => handleDragStart(e, index)}
              onDrop={(e) => handleDrop(e, index)}
            >
              <div className="cb-container">
                <input
                  type="checkbox"
                  className="cb-input"
                  checked={todo.isCompleted}
                  onChange={() => toggleComplete(index)}
                />
                <span className="check"></span>
              </div>
              <p className="item">{todo.item}</p>
              <button className="clear" onClick={() => removeTodo(index)}>
                <img src="/assets/images/icon-cross.svg" alt="Clear It" />
              </button>
            </li>
          ))}
        </ul>

        {/* Stats */}
        <div className="card stat">
          <p className="corner">
            <span id="items-left">
              {todos.filter((t) => !t.isCompleted).length}
            </span>{" "}
            مورد باقی مانده
          </p>
          <div className="filter">
            <button
              className={filter === "all" ? "on" : ""}
              onClick={() => setFilter("all")}
            >
              همه
            </button>
            <button
              className={filter === "active" ? "on" : ""}
              onClick={() => setFilter("active")}
            >
              فعال
            </button>
            <button
              className={filter === "completed" ? "on" : ""}
              onClick={() => setFilter("completed")}
            >
              تکمیل
            </button>
          </div>
          <div className="corner">
            <button id="clear-completed" onClick={clearCompleted}>
              حذف تکمیل شده ها
            </button>
          </div>
        </div>
      </main>

      <footer>
        <p>
          برای مرتب کردن وظایف میتوانید وظیفه موردنظر را بکشید و رها کنید - Drag
          And Drop
        </p>
      </footer>
    </div>
  );
}
