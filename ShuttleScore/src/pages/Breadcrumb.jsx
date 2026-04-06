function Breadcrumb({ crumbs, navigate }) {
  return (
    <nav className="breadcrumb" aria-label="breadcrumb">
      {crumbs.map((crumb, i) => {
        const isLast = i === crumbs.length - 1
        return (
          <span key={i} className="bc-item">
            {i > 0 && <span className="bc-sep">›</span>}
            {!isLast && crumb.action ? (
              <span
                className="bc-link"
                onClick={() => navigate(crumb.action, crumb.id ?? null)}
              >
                {crumb.label}
              </span>
            ) : (
              <span className={`bc-current ${isLast ? 'bc-active' : ''}`}>
                {crumb.label}
              </span>
            )}
          </span>
        )
      })}
    </nav>
  )
}

export default Breadcrumb
