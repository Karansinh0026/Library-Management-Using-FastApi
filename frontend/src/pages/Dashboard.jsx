import { useState, useEffect } from 'react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [books, setBooks] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newBook, setNewBook] = useState({ name: '', author: '', quantity: 1 });
    const [message, setMessage] = useState('');

    const [borrowedBooks, setBorrowedBooks] = useState([]);

    useEffect(() => {
        console.log("Dashboard mounted. User:", user);
        fetchBooks();
        fetchBorrowedBooks();
    }, [user]);

    const fetchBorrowedBooks = async () => {
        try {
            const response = await api.get('/borrower_detail');
            console.log("Borrowed books response:", response.data);
            if (Array.isArray(response.data)) {
                setBorrowedBooks(response.data);
            } else {
                console.error("Borrowed books outcome is not an array:", response.data);
                setBorrowedBooks([]);
            }
        } catch (error) {
            console.error("Failed to fetch borrowed books", error);
            setBorrowedBooks([]);
        }
    };

    const fetchBooks = async () => {
        try {
            const response = await api.get('/getbooks');
            if (Array.isArray(response.data)) {
                setBooks(response.data);
            } else {
                setBooks([]);
            }
        } catch (error) {
            console.error("Failed to fetch books", error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const handleAddBook = async (e) => {
        e.preventDefault();
        try {
            await api.post('/addbooks', newBook);
            setIsAddModalOpen(false);
            setNewBook({ name: '', author: '', quantity: 1 });
            fetchBooks();
            setMessage("Book added successfully");
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error("Add book failed", error);
            setMessage("Failed to add book");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Are you sure?")) return;
        try {
            await api.delete(`/delete_book?id=${id}`);
            fetchBooks();
        } catch (error) {
            console.error("Delete failed", error);
        }
    };

    const handleBorrow = async (bookId) => {
        try {
            await api.post('/borrow_book', { book_id: bookId, user_id: user.id });
            fetchBooks();
            setMessage("Book borrowed successfully");
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error("Borrow failed", error);
            setMessage("Failed to borrow book (Maybe out of stock?)");
        }
    };

    // Safety check for user
    if (!user) {
        console.log("User is null in Dashboard render");
        return <div>Loading User Profile...</div>;
    }

    const handleReturn = async (borrowId) => {
        try {
            await api.post(`/return_book?id=${borrowId}`);
            fetchBorrowedBooks();
            fetchBooks(); // Update quantity
            setMessage("Book returned successfully");
            setTimeout(() => setMessage(''), 3000);
        } catch (error) {
            console.error("Return failed", error);
            setMessage("Failed to return book");
        }
    };

    // Filter borrowed books for current user if member
    let myBorrowedBooks = [];
    try {
        myBorrowedBooks = user?.role === 'member'
            ? borrowedBooks.filter(b => b.username === user.username)
            : borrowedBooks;
    } catch (e) {
        console.error("Error filtering borrowed books:", e);
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Navbar */}
            <nav className="bg-white shadow">
// ... existing navbar ...
            </nav>

            <main className="mx-auto max-w-7xl py-6 sm:px-6 lg:px-8">
                {message && (
                    <div className="mb-4 rounded bg-green-100 p-3 text-green-700">
                        {message}
                    </div>
                )}

                {/* Books Section */}
                <div className="mb-6 flex items-center justify-between">
                    <h2 className="text-2xl font-bold text-gray-900">Books Library</h2>
                    {user?.role === 'librarian' && (
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                        >
                            Add New Book
                        </button>
                    )}
                </div>

                {loading ? (
                    <p>Loading books...</p>
                ) : (
                    <>
                        <div className="mb-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                            {books.length > 0 ? books.map((book) => (
                                <div key={book.id} className="rounded-lg bg-white p-6 shadow hover:shadow-lg">
                                    <h3 className="mb-2 text-xl font-semibold text-gray-800">{book.name}</h3>
                                    <p className="mb-2 text-gray-600">Author: {book.author}</p>
                                    <p className="mb-4 text-sm font-medium text-gray-500">
                                        Quantity: <span className={book.quantity > 0 ? "text-green-600" : "text-red-500"}>{book.quantity}</span>
                                    </p>
                                    <div className="mt-4 flex space-x-2">
                                        {user?.role === 'member' && book.quantity > 0 && (
                                            <button
                                                onClick={() => handleBorrow(book.id)}
                                                className="rounded bg-green-500 px-3 py-1 text-sm text-white hover:bg-green-600"
                                            >
                                                Borrow
                                            </button>
                                        )}
                                        {user?.role === 'librarian' && (
                                            <button
                                                onClick={() => handleDelete(book.id)}
                                                className="rounded bg-red-500 px-3 py-1 text-sm text-white hover:bg-red-600"
                                            >
                                                Delete
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )) : (
                                <p>No books available.</p>
                            )}
                        </div>

                        {/* Borrowed Books Section */}
                        <div className="mb-6">
                            <h2 className="text-2xl font-bold text-gray-900">
                                {user?.role === 'member' ? 'My Borrowed Books' : 'All Borrowed Records'}
                            </h2>
                        </div>

                        <div className="overflow-hidden rounded-lg bg-white shadow">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Book</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Borrowed Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Return Date</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 bg-white">
                                    {myBorrowedBooks.length > 0 ? myBorrowedBooks.map((record) => (
                                        <tr key={record.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">{record.book_name}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">{record.username}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">{record.borrow_date}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {record.return_date ? <span className="text-green-600">{record.return_date}</span> : <span className="text-yellow-600">Not Returned</span>}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {!record.return_date && (
                                                    <button
                                                        onClick={() => handleReturn(record.id)}
                                                        className="text-indigo-600 hover:text-indigo-900"
                                                    >
                                                        Return
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-4 text-center">No borrowed records found.</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </>
                )}

                {/* Add Book Modal */}
                {isAddModalOpen && (
                    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50">
                        <div className="w-full max-w-md rounded-lg bg-white p-6">
                            <h3 className="mb-4 text-lg font-bold">Add New Book</h3>
                            <form onSubmit={handleAddBook}>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700">Name</label>
                                    <input
                                        type="text"
                                        className="w-full rounded border p-2"
                                        value={newBook.name}
                                        onChange={(e) => setNewBook({ ...newBook, name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700">Author</label>
                                    <input
                                        type="text"
                                        className="w-full rounded border p-2"
                                        value={newBook.author}
                                        onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                                        required
                                    />
                                </div>
                                <div className="mb-4">
                                    <label className="block text-sm font-medium text-gray-700">Quantity</label>
                                    <input
                                        type="number"
                                        min="1"
                                        className="w-full rounded border p-2"
                                        value={newBook.quantity}
                                        onChange={(e) => setNewBook({ ...newBook, quantity: parseInt(e.target.value) })}
                                        required
                                    />
                                </div>
                                <div className="flex justify-end space-x-2">
                                    <button
                                        type="button"
                                        onClick={() => setIsAddModalOpen(false)}
                                        className="rounded bg-gray-300 px-4 py-2 text-gray-700"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="rounded bg-blue-600 px-4 py-2 text-white"
                                    >
                                        Add Book
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
};

export default Dashboard;
