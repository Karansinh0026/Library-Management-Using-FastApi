import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
    const [formData, setFormData] = useState({
        username: '',
        password: '',
        first_name: '',
        last_name: '',
        role: 'member'
    });
    const { signup } = useAuth();
    const navigate = useNavigate();
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const success = await signup(formData);
        if (success) {
            navigate('/login');
        } else {
            setError('Registration failed. Username may be taken.');
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-100">
            <div className="w-full max-w-md rounded-lg bg-white p-8 shadow-md">
                <h2 className="mb-6 text-center text-2xl font-bold text-gray-800">Register</h2>
                {error && <p className="mb-4 text-center text-sm text-red-500">{error}</p>}
                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="mb-2 block text-sm font-bold text-gray-700">Username</label>
                        <input name="username" type="text" onChange={handleChange} className="w-full rounded-md border px-3 py-2 text-gray-700 focus:outline-none focus:border-blue-500" required />
                    </div>
                    <div className="mb-4">
                        <label className="mb-2 block text-sm font-bold text-gray-700">Password</label>
                        <input name="password" type="password" onChange={handleChange} className="w-full rounded-md border px-3 py-2 text-gray-700 focus:outline-none focus:border-blue-500" required />
                    </div>
                    <div className="mb-4 grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-2 block text-sm font-bold text-gray-700">First Name</label>
                            <input name="first_name" type="text" onChange={handleChange} className="w-full rounded-md border px-3 py-2 text-gray-700 focus:outline-none focus:border-blue-500" required />
                        </div>
                        <div>
                            <label className="mb-2 block text-sm font-bold text-gray-700">Last Name</label>
                            <input name="last_name" type="text" onChange={handleChange} className="w-full rounded-md border px-3 py-2 text-gray-700 focus:outline-none focus:border-blue-500" required />
                        </div>
                    </div>
                    <div className="mb-6">
                        <label className="mb-2 block text-sm font-bold text-gray-700">Role</label>
                        <select name="role" onChange={handleChange} className="w-full rounded-md border px-3 py-2 text-gray-700 focus:outline-none focus:border-blue-500">
                            <option value="member">Member</option>
                            <option value="librarian">Librarian</option>
                        </select>
                    </div>
                    <button type="submit" className="w-full rounded-md bg-blue-600 px-4 py-2 font-bold text-white hover:bg-blue-700 focus:outline-none">
                        Register
                    </button>
                </form>
                <div className="mt-4 text-center">
                    <p className="text-sm text-gray-600">
                        Already have an account?{' '}
                        <Link to="/login" className="font-bold text-blue-600 hover:text-blue-800">
                            Login
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Register;
