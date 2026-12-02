export default function FollowBox() {
  return (
    <aside className="follow-box" aria-labelledby="follow-title">
      <p className="follow-kicker">Posts</p>
      <h2 id="follow-title">Get new posts</h2>
      <p>New writing shows up on Medium, LinkedIn, and by email.</p>
      <div className="follow-actions">
        <a className="follow-primary" href="https://medium.com/@eceminngg" target="_blank" rel="noopener noreferrer">
          Follow on Medium
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <a href="https://www.linkedin.com/in/ecembircan" target="_blank" rel="noopener noreferrer">
          LinkedIn
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <a href="mailto:eceminngg@usehardal.com">Email Ecem</a>
      </div>
    </aside>
  );
}
