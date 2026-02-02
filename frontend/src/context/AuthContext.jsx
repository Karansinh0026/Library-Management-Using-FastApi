import { createContext, useState, useContext, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Check local storage for user/token if persisted
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            try {
                const parsedUser = JSON.parse(storedUser);
                console.log("Restoring user from storage:", parsedUser);
                if (!parsedUser.role || !parsedUser.id) {
                    console.warn("User object in storage is missing fields. Clearing.");
                    localStorage.removeItem('user');
                    setUser(null);
                } else {
                    setUser(parsedUser);
                }
            } catch (e) {
                console.error("Failed to parse user from storage", e);
                localStorage.removeItem('user');
            }
        }
        setLoading(false);
    }, []);

    const login = async (username, password) => {
        try {
            const response = await api.post('/login', { username, password });
            if (response.status === 200) {
                const userObj = response.data.user;
                setUser(userObj);
                localStorage.setItem('user', JSON.stringify(userObj));
                return true;
            }
        } catch (error) {
            console.error(error);
            return false;
        }
        return false;
    };

    const signup = async (userData) => {
        try {
            await api.post('/signup', userData);
            return true;
        } catch (error) {
            console.error(error);
            return false;
        }
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    return (
        <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
