import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  const [page, setPage] = useState("chat");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottom = useRef(null);

  useEffect(() => {
    try {
      setMessages(JSON.parse(localStorage.getItem("nova-messages") || "[]"));
    } catch {
      setMessages([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("nova-messages", JSON.stringify(messages));
    bottom.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage() {
    const text = input.trim();
    if (!text || loading) return;

    const history = [...messages, { role: "user", content: text }];
    setMessages(history);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Ошибка");

      setMessages([
        ...history,
        { role: "assistant", content: data.reply || "Нет ответа от AI." }
      ]);
    } catch {
      setMessages([
        ...history,
        { role: "assistant", content: "Не удалось подключиться к AI. Проверь настройки сервера." }
      ]);
    } finally {
      setLoading(false);
    }
  }

  function newChat() {
    setMessages([]);
    localStorage.removeItem("nova-messages");
  }

  const menu = [
    ["chat", "✦", "AI Chat"],
    ["image", "▧", "Image Studio"],
    ["code", "⌘", "Code Studio"],
    ["game", "◈", "Game Studio"],
    ["plans", "♧", "Тарифы"]
  ];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">N</div>
          <div><b>NOVA AI</b><small>YOUR AI WORKSPACE</small></div>
        </div>

        <button className="new-chat" onClick={newChat}>＋ Новый чат</button>

        <div className="menu-title">РАБОЧЕЕ ПРОСТРАНСТВО</div>

        {menu.map(([id, icon, name]) => (
          <button
            key={id}
            className={`menu-item ${page === id ? "active" : ""}`}
            onClick={() => setPage(id)}
          >
            <span>{icon}</span>{name}
          </button>
        ))}

        <div className="profile">
          <div className="avatar">N</div>
          <div><b>Мой аккаунт</b><small>Бесплатный план</small></div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <b>NOVA AI <span className="status-dot"></span></b>
          <button className="upgrade" onClick={() => setPage("plans")}>Улучшить план ↗</button>
        </header>

        {page === "chat" && (
          <section className="chat-page">
            {messages.length === 0 ? (
              <div className="welcome">
                <div className="welcome-symbol">✦</div>
                <div className="eyebrow">WELCOME TO NOVA</div>
                <h1>Твои идеи.<br/><span>Новые возможности.</span></h1>
                <p>Твой AI-помощник для общения, творчества и программирования.</p>

                <div className="suggestions">
                  {[
                    "Объясни сложную тему",
                    "Помоги написать код",
                    "Придумай идею проекта",
                    "Создай идею изображения"
                  ].map(item => (
                    <button key={item} onClick={() => setInput(item)}>
                      ✦ {item} <span>↗</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="messages">
                {messages.map((message, index) => (
                  <div className={`message ${message.role}`} key={index}>
                    <div className="message-avatar">
                      {message.role === "user" ? "Я" : "N"}
                    </div>
                    <div className="message-body">
                      <b>{message.role === "user" ? "Вы" : "NOVA AI"}</b>
                      <p>{message.content}</p>
                    </div>
                  </div>
                ))}
                {loading && <div className="typing">NOVA AI думает...</div>}
                <div ref={bottom}/>
              </div>
            )}

            <div className="composer-wrap">
              <div className="composer">
                <textarea
                  value={input}
                  onChange={event => setInput(event.target.value)}
                  onKeyDown={event => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Напиши сообщение NOVA AI..."
                  rows="1"
                />
                <button onClick={sendMessage} disabled={loading || !input.trim()}>
                  ↑
                </button>
              </div>
              <small>AI может ошибаться. Проверяй важную информацию.</small>
            </div>
          </section>
        )}

        {page === "image" && (
          <ToolPage title="Image Studio" icon="▧" text="Пространство для создания идей изображений." detail="Генерация изображений пока не подключена."/>
        )}

        {page === "code" && (
          <ToolPage title="Code Studio" icon="⌘" text="Помощник по программированию и разработке." detail="Опиши задачу в AI Chat, чтобы получить помощь с кодом."/>
        )}

        {page === "game" && (
          <ToolPage title="Game Studio" icon="◈" text="Создавай идеи, сценарии и концепции игр." detail="Автоматическая сборка игр пока не подключена."/>
        )}

        {page === "plans" && (
          <section className="other-page">
            <div className="eyebrow">NOVA MEMBERSHIP</div>
            <h1>Выбери свой план</h1>
            <div className="plans">
              {[
                ["FREE", "0 ₽", "Базовый доступ"],
                ["PLUS", "Скоро", "Расширенные возможности"],
                ["PRO", "Скоро", "Максимальные возможности"]
              ].map(([name, price, description]) => (
                <div className="plan-card" key={name}>
                  <b>{name}</b>
                  <h2>{price}</h2>
                  <p>{description}</p>
                  <button onClick={() => alert("Оплата пока не подключена.")}>
                    {name === "FREE" ? "Текущий план" : "Скоро"}
                  </button>
                </div>
              ))}
            </div>
            <p className="note">Платёжная система и управление подписками пока не подключены.</p>
          </section>
        )}
      </main>
    </div>
  );
}

function ToolPage({ title, icon, text, detail }) {
  return (
    <section className="other-page">
      <div className="eyebrow">NOVA WORKSPACE</div>
      <div className="tool-icon">{icon}</div>
      <h1>{title}</h1>
      <p>{text}</p>
      <div className="tool-detail">{detail}</div>
    </section>
  );
}

createRoot(document.getElementById("root")).render(<App />);
