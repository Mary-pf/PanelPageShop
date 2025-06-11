"use client";


import { useState } from "react";
import { Container, Form, Button, InputGroup, Card } from "react-bootstrap";
import { Send, Robot } from "react-bootstrap-icons";


const SmartChat = () => {
  const [messages, setMessages] = useState([
    { from: "bot", text: "سلام! چطور می‌تونم کمکتون کنم؟" },
  ]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (input.trim() === "") return;
    setMessages([...messages, { from: "user", text: input }]);
    setInput("");

    // شبیه‌سازی پاسخ ربات
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        { from: "bot", text: "پاسخ ربات به: " + input },
      ]);
    }, 1000);
  };

  return (
    <Container className="chat-container py-4" یه>
      <Card className="shadow rounded chat-box">
        <Card.Body>
          <div className="chat-messages">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={`message ${msg.from === "user" ? "user-message" : "bot-message"}`}
              >
                {msg.text}
                {msg.from === "bot" && <Robot className="me-2 mt-1" />}{" "}
              </div>
            ))}
          </div>
          <InputGroup className="" style={{ marginTop: "22rem" }}>
            <Button variant="primary" className="px-2" onClick={handleSend}>
              <Send />
            </Button>
            <Form.Control
              type="text"
              placeholder="پیام خود را بنویسید "
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              style={{ textAlign: "right" }}
            />
          </InputGroup>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default SmartChat;
