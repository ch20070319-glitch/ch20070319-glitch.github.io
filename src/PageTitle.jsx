const sections = {
  collection: '01 / Bookshelf', fragments: '02 / Gallery', games: '03 / Games',
  music: '04 / Music', future: '05 / Projects', contact: '06 / About',
};

export function PageTitle({ id, title, description, children }) {
  return (
    <div className={'page-title ' + id}>
      <div className="page-heading">
        <div>
          <div className="eyebrow" lang="en">{sections[id]}</div>
          <h1 tabIndex={-1}>{title}</h1>
          {description && <p>{description}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}
