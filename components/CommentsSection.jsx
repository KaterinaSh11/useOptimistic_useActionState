import { useState, useOptimistic, useActionState } from "react";
import "./CommentsSection.css";

async function addCommentAction(_, formData) {
  const text = formData.get("text");

  await new Promise((rand) => setTimeout(rand, 1000));

  if (Math.random() < 0.4) {
    return { error: "Ошибка отправки", comment: null };
  }

  return {
    error: null,
    comment: {
      id: Date.now(),
      text,
    },
  };
}

export function CommentsSection() {
  const [comments, setComments] = useState([]);

  const [optimisticComments, addOptimisticComment] = useOptimistic(
    comments,
    (state, newComment) => [...state, newComment]
  );

  const [actionState, formAction, isPending] = useActionState(
    async (_, formData) => {
      const result = await addCommentAction(_, formData);

      if (result.comment) {
        setComments((prev) => [...prev, result.comment]);
      }

      return result;
    },
    { error: null }
  );

  function handleSubmit(formData) {
    const text = formData.get("text");

    addOptimisticComment({
      id: Date.now(),
      text,
      sending: true,
    });

    formAction(formData);
  }

  return (
    <div className="comments-section">
      <h3 className="comments-title">Комментарии</h3>

      <ul className="comments-list">
        {optimisticComments.map((item) => (
          <li key={item.id} className="comment-item">
            <span>{item.text}</span>
            {item.sending && (
              <span className="comment-sending">(отправка...)</span>
            )}
          </li>
        ))}
      </ul>

      <form action={handleSubmit} className="comment-form">
        <textarea name="text" placeholder="Введите комментарий" />
        <button disabled={isPending}>Отправить</button>
      </form>

      {actionState?.error && (
        <p className="comment-error">{actionState.error}</p>
      )}
    </div>
  );
}
