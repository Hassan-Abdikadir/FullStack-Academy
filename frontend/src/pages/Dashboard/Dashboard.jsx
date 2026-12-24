import React from 'react';
import Navbar from "../../layouts/Navbar";

const Dashboard = ({ user, onLogout }) => {
    return (
        <div style={{ minHeight: '100vh', width: '100%' }}>
            <Navbar user={user} onLogout={onLogout} />
        </div>
    );
};

export default Dashboard;
