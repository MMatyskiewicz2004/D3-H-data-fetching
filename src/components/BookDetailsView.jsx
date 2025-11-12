import React from "react";

const detailFields = [
  { label: "Author", key: "author" },
  { label: "Publisher", key: "publisher" },
  { label: "Published", key: "publicationYear" },
  { label: "Language", key: "language" },
  { label: "Pages", key: "pages" },
  { label: "ISBN-13", key: "isbn13" },
  { label: "Price", key: "price" },
];

const BookDetailsView = ({ book, onBack, loadingSimilar, similarBooks }) => {
  if (!book) return null;

  const formatValue = (value, key) => {
    if (value === null || value === undefined || value === "") {
      return "—";
    }

    if (key === "price") {
      if (typeof value === "number") {
        return `$${value.toFixed(2)}`;
      }
    }

    return value;
  };

  return (
    <div className="details-view">
      <div className="details-header">
        <div className="details-breadcrumb">
          <span>Book</span>
          <span className="separator">/</span>
          <span className="current">{book.title}</span>
        </div>
        <button type="button" className="details-back-btn" onClick={onBack}>
          Back
        </button>
      </div>

      <div className="details-main">
        <div className="details-cover">
          <img src={book.image} alt={book.title} />
        </div>
        <div className="details-info">
          <h2 className="details-title">{book.title}</h2>
          {book.subtitle && <p className="details-subtitle">{book.subtitle}</p>}

          <dl className="details-table">
            {detailFields.map(({ label, key }) => (
              <div className="details-row" key={key}>
                <dt>{label}:</dt>
                <dd>{formatValue(book[key], key)}</dd>
              </div>
            ))}
          </dl>

          {book.url && (
            <a
              href={book.url}
              target="_blank"
              rel="noopener noreferrer"
              className="details-link"
            >
              Visit book page
            </a>
          )}
        </div>
      </div>

      <section className="similar-section">
        <h3>Similar books</h3>
        {loadingSimilar ? (
          <p className="details-status">Loading similar books...</p>
        ) : similarBooks.length > 0 ? (
          <div className="similar-grid">
            {similarBooks.map((item, index) => (
              <article
                key={item.isbn13 || item.title || index}
                className="similar-card"
              >
                <div className="similar-cover">
                  <img
                    src={
                      item.image || "https://via.placeholder.com/140x180?text=No+Image"
                    }
                    alt={item.title}
                  />
                </div>
                <div className="similar-info">
                  <h4>{item.title}</h4>
                  {item.price && <p className="price">{item.price}</p>}
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View
                    </a>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="details-status">No similar books found.</p>
        )}
      </section>
    </div>
  );
};

export default BookDetailsView;


