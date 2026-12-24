"use client";

import { useState } from "react";

export type CommentRow = {
  id: number;
  user_id: number;
  parent_id: number;
  message: string;
  likes: number;
  dislikes: number;
  created_at: string;
  username: string;
  page_link: string;
  profile_picture: string;
};

export function Comments({
  me,
  section,
  postId,
  comments,
}: {
  me: boolean;
  section: string;
  postId: number;
  comments: CommentRow[];
}) {
  const [reply, setReply] = useState<number | null>(null);
  const [text, setText] = useState("");
  const left = 450 - text.length;

  return (
    <div>
      {me ? (
        <form className="form" action="/api/comments" method="post" style={{ margin: "12px 0" }}>
          <input type="hidden" name="section" value={section} />
          <input type="hidden" name="post_id" value={postId} />
          <input type="hidden" name="parent_id" value={reply ?? 0} />
          <textarea
            name="message"
            maxLength={450}
            placeholder="Leave a comment"
            value={text}
            onChange={(e) => setText(e.target.value)}
            required
          />
          <div className="row2">
            <button className="btn" type="submit">
              Post
            </button>
            <button
              className="btn grey"
              type="button"
              onClick={() => {
                setText("");
                setReply(null);
              }}
            >
              Cancel
            </button>
            <span className="hint">{left}</span>
          </div>
        </form>
      ) : (
        <p className="hint">You need to Sign In to comment.</p>
      )}
      {comments.map((c) => (
        <div className="comment" key={c.id} style={{ marginLeft: c.parent_id ? 28 : 0 }}>
          <img src={c.profile_picture} alt="" />
          <div>
            <a href={`/u/${c.page_link}`}>
              <b>{c.username}</b>
            </a>
            <p>{c.message}</p>
            <div className="hint">
              {c.likes} likes
              {me && (
                <>
                  {" · "}
                  <button type="button" className="linkish" onClick={() => setReply(c.id)}>
                    Reply
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
