export default function ProductDetailLoading() {
  return (
    <main className="container product-detail-page" aria-busy="true">
      <div className="skeleton-box" style={{ width: 220, height: 16, marginBottom: 28 }} />
      <section className="product-detail">
        <div className="gallery">
          <div className="gallery__main skeleton-box" />
        </div>
        <div className="product-info">
          <div className="skeleton-box" style={{ width: '70%', height: 36 }} />
          <div className="skeleton-box" style={{ width: '45%', height: 20 }} />
          <div className="skeleton-box" style={{ width: '100%', height: 56 }} />
          <div className="skeleton-box" style={{ width: '100%', height: 180 }} />
        </div>
      </section>
    </main>
  );
}
