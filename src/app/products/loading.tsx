export default function ProductsLoading() {
  return (
    <main className="container catalog-page" aria-busy="true">
      <section className="catalog-hero">
        <div className="skeleton-box" style={{ width: 140, height: 14 }} />
        <div className="skeleton-box" style={{ width: 260, height: 40 }} />
        <div className="skeleton-box" style={{ width: 'min(480px, 100%)', height: 20 }} />
      </section>

      <section className="product-grid">
        {Array.from({ length: 8 }).map((_, idx) => (
          <div key={idx} className="product-card">
            <div className="product-card__media skeleton-box" />
            <div className="product-card__body">
              <div className="skeleton-box" style={{ width: '75%', height: 18 }} />
              <div className="skeleton-box" style={{ width: '50%', height: 14 }} />
            </div>
          </div>
        ))}
      </section>
    </main>
  );
}
