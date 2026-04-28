import { useMemo, useState } from "react";

const formatStamp = (value) => {
  const date = new Date(value);
  const day = new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short"
  }).format(date);
  const time = new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit"
  }).format(date);

  return `${day}, ${time}`;
};

const ChatPanel = ({ currentUserId, messages, onSend }) => {
  const [content, setContent] = useState("");

  const normalizedMessages = useMemo(
    () =>
      messages.map((message) => ({
        ...message,
        isOwn: message.sender?._id === currentUserId
      })),
    [currentUserId, messages]
  );

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!content.trim()) {
      return;
    }

    onSend(content.trim());
    setContent("");
  };

  return (
    <section className="panel chat-panel">
      <div className="section-heading">
        <div>
          <h2>Project Chat</h2>
          <p className="muted">Visible only to project members, with live updates.</p>
        </div>
      </div>

      <div className="chat-thread">
        {normalizedMessages.length ? (
          normalizedMessages.map((message) => (
            <article
              key={message._id}
              className={`chat-bubble ${message.isOwn ? "chat-own" : "chat-other"}`}
            >
              <strong>{message.sender?.name}</strong>
              <p>{message.content}</p>
              <span className="small-text muted">{formatStamp(message.createdAt)}</span>
            </article>
          ))
        ) : (
          <p className="muted">No messages yet. Start the conversation.</p>
        )}
      </div>

      <form className="chat-form" onSubmit={handleSubmit}>
        <input
          className="input-field"
          placeholder="Write a project update..."
          value={content}
          onChange={(event) => setContent(event.target.value)}
        />
        <button className="primary-button" type="submit">
          Send
        </button>
      </form>
    </section>
  );
};

export default ChatPanel;
