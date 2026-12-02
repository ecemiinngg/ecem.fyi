export default function FollowBox() {
  return (
    <aside className="follow-box" aria-labelledby="follow-title">
      <p className="follow-kicker">Yazılar</p>
      <h2 id="follow-title">Yeni yazılardan haberdar ol</h2>
      <p>Bülten yok. Yeni yazılar Medium’da, LinkedIn’de ve e-postayla duruyor.</p>
      <div className="follow-actions">
        <a className="follow-primary" href="https://medium.com/@eceminngg" target="_blank" rel="noopener noreferrer">
          Medium’da takip et
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <a href="https://www.linkedin.com/in/ecembircan" target="_blank" rel="noopener noreferrer">
          LinkedIn
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
        <a href="mailto:eceminngg@usehardal.com">eceminngg@usehardal.com</a>
      </div>
    </aside>
  );
}
