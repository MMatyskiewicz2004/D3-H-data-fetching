import React, { useMemo, useState, useEffect, useRef } from "react";
import BookCard from "./components/BookCard";
import BookDetailsView from "./components/BookDetailsView";
import booksData from "../data/books.json";
import "./App.css";

function App() {
  const [bookList, setBookList] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [filterPublisher, setFilterPublisher] = useState('');
  const [currentView, setCurrentView] = useState('books'); // 'books' or 'loans'
  const [viewingBookId, setViewingBookId] = useState(null);
  const [similarBooks, setSimilarBooks] = useState([]);
  const [loadingSimilar, setLoadingSimilar] = useState(false);
  const [loans, setLoans] = useState(() => {
    // Initialize loans from localStorage synchronously
    try {
      const savedLoans = localStorage.getItem('bookLoans');
      if (savedLoans) {
        const parsedLoans = JSON.parse(savedLoans);
        if (Array.isArray(parsedLoans)) {
          return parsedLoans;
        }
      }
    } catch (error) {
      console.error('Error loading loans from localStorage:', error);
    }
    return [];
  });
  const isInitialMount = useRef(true);
  const [loanFormData, setLoanFormData] = useState({
    borrower: '',
    bookId: '',
    loanPeriod: ''
  });
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    publisher: '',
    publicationYear: '',
    language: '',
    pages: '',
    price: '',
    url: ''
  });

  // Load books from localStorage on component mount
  useEffect(() => {
    const savedBooks = localStorage.getItem('bookCatalog');
    if (savedBooks) {
      setBookList(JSON.parse(savedBooks));
    } else {
      // Load initial data from JSON file
      setBookList(booksData);
    }
  }, []);

  // Mark that initial mount is complete after first render
  useEffect(() => {
    isInitialMount.current = false;
  }, []);

  // Save books to localStorage whenever bookList changes
  useEffect(() => {
    if (bookList.length > 0) {
      localStorage.setItem('bookCatalog', JSON.stringify(bookList));
    }
  }, [bookList]);

  // Save loans to localStorage whenever loans changes (but skip initial mount)
  useEffect(() => {
    // Only save after initial mount is complete to prevent overwriting saved data
    if (!isInitialMount.current) {
      localStorage.setItem('bookLoans', JSON.stringify(loans));
    }
  }, [loans]);

  // Get unique publishers for filter dropdown
  const uniquePublishers = useMemo(() => {
    const publishers = [...new Set(bookList.map(book => book.publisher))];
    return publishers.sort();
  }, [bookList]);

  // Filter books based on publisher
  const filteredBooks = useMemo(() => {
    if (!filterPublisher) return bookList;
    return bookList.filter(book => book.publisher === filterPublisher);
  }, [bookList, filterPublisher]);

  // Get available books (not on loan)
  const availableBooks = useMemo(() => {
    const loanedBookIds = new Set(loans.map(loan => loan.bookId));
    return bookList.filter(book => !loanedBookIds.has(book.id));
  }, [bookList, loans]);

  // Get loaned books with book details
  const loanedBooksWithDetails = useMemo(() => {
    return loans.map(loan => {
      const book = bookList.find(b => b.id === loan.bookId);
      return {
        ...loan,
        bookTitle: book?.title || 'Unknown Book'
      };
    });
  }, [loans, bookList]);

  const viewingBook = useMemo(() => {
    if (!viewingBookId) return null;
    return bookList.find(book => book.id === viewingBookId) || null;
  }, [bookList, viewingBookId]);

  const handleToggleSelect = (id) => {
    setBookList((prev) => 
      prev.map(book => ({
        ...book,
        selected: book.id === id ? !book.selected : false
      }))
    );
    setSelectedId(prev => prev === id ? null : id);
  };

  const handleDelete = () => {
    if (selectedId) {
      setBookList((prev) => prev.filter((b) => b.id !== selectedId));
      setSelectedId(null);
    }
  };

  const handleEdit = () => {
    if (selectedId) {
      const bookToEdit = bookList.find(book => book.id === selectedId);
      if (bookToEdit) {
        setFormData({
          title: bookToEdit.title || '',
          author: bookToEdit.author || '',
          publisher: bookToEdit.publisher || '',
          publicationYear: bookToEdit.publicationYear || '',
          language: bookToEdit.language || '',
          pages: bookToEdit.pages || '',
          price: bookToEdit.price || '',
          url: bookToEdit.url || ''
        });
        setIsEditMode(true);
        setIsModalOpen(true);
      }
    }
  };

  const handleAddBook = (e) => {
    e.preventDefault();
    if (formData.title && formData.author) {
      const newBook = {
        id: isEditMode ? selectedId : Date.now().toString(),
        title: formData.title,
        author: formData.author,
        publisher: formData.publisher,
        publicationYear: parseInt(formData.publicationYear) || null,
        language: formData.language,
        pages: parseInt(formData.pages) || null,
        price: parseFloat(formData.price) || 0,
        image: formData.url || 'https://via.placeholder.com/200x300?text=No+Image',
        url: formData.url || '#',
        selected: false
      };

      if (isEditMode) {
        setBookList(prev => prev.map(book => 
          book.id === selectedId ? newBook : book
        ));
        setIsEditMode(false);
        setSelectedId(null);
      } else {
        setBookList(prev => [...prev, newBook]);
      }

      setFormData({ 
        title: '', 
        author: '',
        publisher: '',
        publicationYear: '',
        language: '',
        pages: '',
        price: '',
        url: '' 
      });
      closeModal();
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const openModal = () => {
    setIsEditMode(false);
    setFormData({ 
      title: '', 
      author: '',
      publisher: '',
      publicationYear: '',
      language: '',
      pages: '',
      price: '',
      url: '' 
    });
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setIsEditMode(false);
    setFormData({ 
      title: '', 
      author: '',
      publisher: '',
      publicationYear: '',
      language: '',
      pages: '',
      price: '',
      url: '' 
    });
  };

  const handleLoanFormChange = (e) => {
    const { name, value } = e.target;
    setLoanFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleLoanSubmit = (e) => {
    e.preventDefault();
    if (loanFormData.borrower && loanFormData.bookId && loanFormData.loanPeriod) {
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + (parseInt(loanFormData.loanPeriod) * 7));
      
      const newLoan = {
        id: Date.now().toString(),
        borrower: loanFormData.borrower,
        bookId: loanFormData.bookId,
        loanPeriod: parseInt(loanFormData.loanPeriod),
        dueDate: dueDate.toISOString()
      };

      setLoans(prev => [...prev, newLoan]);
      setLoanFormData({
        borrower: '',
        bookId: '',
        loanPeriod: ''
      });
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const isBookOnLoan = (bookId) => {
    return loans.some(loan => loan.bookId === bookId);
  };

  const handleViewDetails = (bookId) => {
    setViewingBookId(bookId);
  };

  const handleDismissDetails = () => {
    setViewingBookId(null);
  };

  useEffect(() => {
    if (!viewingBook) {
      setSimilarBooks([]);
      setLoadingSimilar(false);
      return;
    }

    const controller = new AbortController();

    const fetchSimilarBooks = async () => {
      const queryCandidates = [
        viewingBook.author,
        viewingBook.publisher,
        viewingBook.title,
        viewingBook.subtitle
      ]
        .filter(Boolean)
        .map((value) => value.trim())
        .filter((value, index, self) => value && self.indexOf(value) === index);

      if (queryCandidates.length === 0) {
        setSimilarBooks([]);
        setLoadingSimilar(false);
        return;
      }

      setLoadingSimilar(true);
      setSimilarBooks([]);

      for (const query of queryCandidates) {
        try {
          const response = await fetch(
            `https://api.itbook.store/1.0/search/${encodeURIComponent(query)}`,
            { signal: controller.signal }
          );

          if (!response.ok) {
            throw new Error(`Request failed with status ${response.status}`);
          }

          const data = await response.json();
          const results = Array.isArray(data?.books) ? data.books : [];

          const filtered = results.filter((item) => {
            if (viewingBook.isbn13 && item.isbn13) {
              return item.isbn13 !== viewingBook.isbn13;
            }
            return item.title !== viewingBook.title;
          });

          if (filtered.length > 0) {
            if (!controller.signal.aborted) {
              setSimilarBooks(filtered.slice(0, 6));
            }
            break;
          }
        } catch (error) {
          if (error.name !== "AbortError") {
            console.error("Error fetching similar books:", error);
          }
          if (!controller.signal.aborted) {
            setSimilarBooks([]);
          }
        }
      }

      if (!controller.signal.aborted) {
        setLoadingSimilar(false);
      }
    };

    fetchSimilarBooks();

    return () => controller.abort();
  }, [viewingBook]);

  return (
    <div className="app">
      {/* Header */}
      <header className="header">
        <h1>My Book Catalog</h1>
      </header>

      {/* Content Area */}
      <main className="content grid">
        {/* Left Column with controls */}
        <div className="left-column">
          <button 
            className="view-toggle-btn" 
            onClick={() => setCurrentView(currentView === 'books' ? 'loans' : 'books')}
          >
            {currentView === 'books' ? 'Loan Management' : 'Book Listing'}
          </button>
          
          {currentView === 'books' && (
            <>
              <div className="add-btn" onClick={openModal}>New</div>
              <div className="action-buttons">
                <button className="edit-btn" onClick={handleEdit} disabled={!selectedId}>Edit</button>
                <button className="delete-btn" onClick={handleDelete} disabled={!selectedId}>Delete</button>
              </div>
              
              {/* Filter Section */}
              <div className="filter-section">
                <label htmlFor="publisher-filter">filter by publisher:</label>
                <select 
                  id="publisher-filter"
                  value={filterPublisher}
                  onChange={(e) => setFilterPublisher(e.target.value)}
                  className="filter-select"
                >
                  <option value="">All</option>
                  {uniquePublishers.map(publisher => (
                    <option key={publisher} value={publisher}>{publisher}</option>
                  ))}
                </select>
              </div>
            </>
          )}
        </div>

        {/* Right Column */}
        {currentView === 'books' ? (
          viewingBook ? (
            <BookDetailsView
              book={viewingBook}
              onBack={handleDismissDetails}
              loadingSimilar={loadingSimilar}
              similarBooks={similarBooks}
            />
          ) : (
            <div className="cards-grid">
              {filteredBooks.map((book) => (
                <BookCard
                  key={book.id}
                  id={book.id}
                  image={book.image}
                  title={book.title}
                  price={book.price}
                  url={book.url}
                  selected={book.selected}
                  onToggleSelect={handleToggleSelect}
                  isOnLoan={isBookOnLoan(book.id)}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          )
        ) : (
          <div className="loan-management">
            <h2>Loan Management</h2>
            
            {/* Loan Form */}
            {availableBooks.length > 0 ? (
              <form className="loan-form" onSubmit={handleLoanSubmit}>
                <label>
                  <span>Borrower</span>
                  <input 
                    type="text" 
                    name="borrower"
                    value={loanFormData.borrower}
                    onChange={handleLoanFormChange}
                    placeholder="Borrower name..." 
                    required 
                  />
                </label>
                <label>
                  <span>Book</span>
                  <select 
                    name="bookId"
                    value={loanFormData.bookId}
                    onChange={handleLoanFormChange}
                    required
                  >
                    <option value="">Select a book...</option>
                    {availableBooks.map(book => (
                      <option key={book.id} value={book.id}>{book.title}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <span>Loan Period (weeks)</span>
                  <input 
                    type="number" 
                    name="loanPeriod"
                    value={loanFormData.loanPeriod}
                    onChange={handleLoanFormChange}
                    min="1"
                    max="4"
                    placeholder="1-4 weeks" 
                    required 
                  />
                </label>
                <div className="loan-form-actions">
                  <button type="submit" className="primary">Create Loan</button>
                </div>
              </form>
            ) : (
              <div className="no-books-message">
                <p>All books have been borrowed.</p>
              </div>
            )}

            {/* Loaned Books List */}
            <div className="loaned-books-section">
              <h3>Loaned Books</h3>
              {loanedBooksWithDetails.length > 0 ? (
                <div className="loaned-books-list">
                  {loanedBooksWithDetails.map(loan => (
                    <div key={loan.id} className="loaned-book-item">
                      <div className="loaned-book-info">
                        <p><strong>Borrower:</strong> {loan.borrower}</p>
                        <p><strong>Book:</strong> {loan.bookTitle}</p>
                        <p><strong>Due Date:</strong> {formatDate(loan.dueDate)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="no-loans-message">No books are currently on loan.</p>
              )}
            </div>
          </div>
        )}
      </main>

      {isModalOpen && (
        <div className="modal-overlay" onClick={(e) => { if (e.target.classList.contains("modal-overlay")) closeModal(); }}>
          <div className="modal">
            <h2>{isEditMode ? 'Edit Book' : 'Add Book'}</h2>
            <form onSubmit={handleAddBook}>
              <label>
                <span>Title</span>
                <input 
                  type="text" 
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="book title..." 
                  required 
                />
              </label>
              <label>
                <span>Author</span>
                <input 
                  type="text" 
                  name="author"
                  value={formData.author}
                  onChange={handleInputChange}
                  placeholder="Author" 
                  required 
                />
              </label>
              <label>
                <span>Publisher</span>
                <input 
                  type="text" 
                  name="publisher"
                  value={formData.publisher}
                  onChange={handleInputChange}
                  placeholder="Publisher" 
                />
              </label>
              <label>
                <span>Publication Year</span>
                <input 
                  type="number" 
                  name="publicationYear"
                  value={formData.publicationYear}
                  onChange={handleInputChange}
                  placeholder="2024" 
                />
              </label>
              <label>
                <span>Language</span>
                <input 
                  type="text" 
                  name="language"
                  value={formData.language}
                  onChange={handleInputChange}
                  placeholder="Language" 
                />
              </label>
              <label>
                <span>Pages</span>
                <input 
                  type="number" 
                  name="pages"
                  value={formData.pages}
                  onChange={handleInputChange}
                  placeholder="300" 
                />
              </label>
              <label>
                <span>Price ($)</span>
                <input 
                  type="number" 
                  step="0.01"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  placeholder="19.99" 
                />
              </label>
              <label>
                <span>Book Cover URL</span>
                <input 
                  type="text" 
                  name="url"
                  value={formData.url}
                  onChange={handleInputChange}
                  placeholder="https://example.com/book-cover.jpg" 
                />
              </label>
              <div className="modal-actions">
                <button type="submit" className="primary">{isEditMode ? 'UPDATE' : 'SAVE'}</button>
                <button type="button" onClick={closeModal}>CANCEL</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="footer">
        <p>© 2025 My Book Catalog</p>
      </footer>
    </div>
  );
}

export default App;