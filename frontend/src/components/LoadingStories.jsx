export default function LoadingStories() {
  return (
    <div className="row g-4 mt-1 placeholder-glow" role="status" aria-label="Loading news">
      {[1, 2, 3].map((n) => (
        <div className="col-md-6 col-lg-4" key={n}>
          <div className="story-image placeholder" />
          <span className="placeholder col-4" />
          <span className="placeholder placeholder-lg col-11 my-2" />
          <span className="placeholder col-8" />
        </div>
      ))}
    </div>
  )
}
