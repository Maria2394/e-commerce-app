
import React, { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';



const ProtectedRoute = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(null);

    useEffect(() => {
        const verifyToken = async () => {
            const token = localStorage.getItem('token');

            if (!token) {
                setIsAuthenticated(false);
                return;
            }

            try {
                const response = await fetch(
                    'http://localhost:5000/users/me',
                    {
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    }
                );

                if (!response.ok) {
                    localStorage.removeItem('token');
                    setIsAuthenticated(false);
                    return;
                }

                setIsAuthenticated(true);

            } catch (error) {
                console.error('Authentication error:', error);
                setIsAuthenticated(false);
            }
        };

        verifyToken();
    }, []);

    if (isAuthenticated === null) {
        return <p>Checking authentication...</p>;
    }

    return isAuthenticated
        ? <Outlet />
        : <Navigate to="/" replace />;
};

export default ProtectedRoute;
