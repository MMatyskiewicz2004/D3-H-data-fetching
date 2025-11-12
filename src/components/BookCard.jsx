import React from "react";

const BookCard = ({ id, image, title, price, url, selected, onToggleSelect, isOnLoan, onViewDetails }) => {
  const handleCardClick = (e) => {
    // Avoid toggling when clicking on actionable children like links or buttons
    const tag = e.target.tagName.toLowerCase();
    if (tag === "a" || tag === "button") return;
    onToggleSelect?.(id);
  };

  const handleViewDetails = (e) => {
    e.stopPropagation();
    onViewDetails?.(id);
  };

  return (
    <div className={`book-card${selected ? " selected" : ""}${isOnLoan ? " on-loan" : ""}`} onClick={handleCardClick}>
      {isOnLoan && <div className="loan-badge">On Loan</div>}
      <img src={image} alt={title} className="book-image" />
      <h3 className="book-title">{title}</h3>
      {price && <p className="book-price">${price.toFixed(2)}</p>}
      <a href={url} target="_blank" rel="noopener noreferrer">
        Learn more
      </a>
      <button type="button" className="view-details-btn" onClick={handleViewDetails}>
        View Details
      </button>
    </div>
  );
};

export default BookCard;
