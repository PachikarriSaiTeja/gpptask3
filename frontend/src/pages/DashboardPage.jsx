import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

function DashboardPage() {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        fetchUser();
    }, []);

    const fetchUser = async () => {
        try {
            const response = await api.get('/api/auth/me');
            setUser(response.data.data);
        } catch (error) {
            console.error('Failed to fetch user:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    if (loading) return <div style={{ padding: '20px' }}>Loading...</div>;

    return (
        <div style={{ padding: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '30px' }}>
                <h1>Dashboard</h1>
                <button onClick={handleLogout}>Logout</button>
            </div>

            {user && (
                <div>
                    <h2>Welcome, {user.fullName}!</h2>
                    <p>Email: {user.email}</p>
                    <p>Role: {user.role}</p>
                    {user.tenant && (
                        <div style={{ marginTop: '20px', padding: '15px', border: '1px solid #ddd', borderRadius: '5px' }}>
                            <h3>Tenant Information</h3>
                            <p>Organization: {user.tenant.name}</p>
                            <p>Subdomain: {user.tenant.subdomain}</p>
                            <p>Plan: {user.tenant.subscriptionPlan}</p>
                            <p>Max Users: {user.tenant.maxUsers}</p>
                            <p>Max Projects: {user.tenant.maxProjects}</p>
                        </div>
                    )}
                </div>
            )}

            <div style={{ marginTop: '30px' }}>
                <h3>Quick Links</h3>
                <ul>
                    <li><a href="/projects">Projects</a></li>
                    <li><a href="/users">Users</a></li>
                </ul>
            </div>
        </div>
    );
}

export default DashboardPage;
