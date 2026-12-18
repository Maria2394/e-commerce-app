import React, { useEffect, useState } from 'react';
import './me.css';
import { useNavigate, Link } from 'react-router-dom';

const Me = () => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const navigate = useNavigate();

    useEffect(() => {
        const fetchUser = async () => {
            const token = localStorage.getItem('token');

           /* if (!token) {
                navigate('/');
                return;
            }*/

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

                const data = await response.json();

                /*if (!response.ok) {
                    localStorage.removeItem('token');
                    navigate('/');
                    return;
                }*/

                // Supports either { user: {...} } or a direct user object
                setUser(data.user || data);

            } catch (err) {
                setError('Unable to retrieve your account details.');
            } finally {
                setLoading(false);
            }
        };

        fetchUser();
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/');
    };

    if (loading) {
        return <p>Loading your account...</p>;
    }

    if (error) {
        return <p>{error}</p>;
    }

    if (!user) {
        return <p>Unable to load your account.</p>;
    }

    return (
        <div className="account-container">
            <div className="basket-container">
                <Link to="/cart" className="basket-button">Basket</Link>
            </div>
            <h1>My Account</h1>

            <div className="account-details">
                <h2>Personal Details</h2>

                <p>
                    <strong>Name:</strong> {user.name}
                </p>

                <p>
                    <strong>Email:</strong> {user.email}
                </p>
            </div>

            <button onClick={handleLogout}>
                Logout
            </button>
        </div>
    );
};

export default Me;


