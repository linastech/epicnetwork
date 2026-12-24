"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <div>
      <h3>Something went wrong</h3>
      <button className="btn" type="button" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
