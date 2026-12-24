import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
    const { user } = useAuth();
    const [socket, setSocket] = useState(null);
    const socketRef = useRef(null);

    useEffect(() => {
        // Derive the socket server URL from the env var (strip /api suffix)
        const SOCKET_URL =
            import.meta.env.VITE_API_URL
                ? import.meta.env.VITE_API_URL.replace('/api', '')
                : 'http://localhost:5000';

        const newSocket = io(SOCKET_URL, {
            withCredentials: true,
            autoConnect: false,              // We manually connect below
            reconnection: true,
            reconnectionAttempts: 10,
            reconnectionDelay: 2000,
            transports: ['websocket', 'polling'],
        });

        socketRef.current = newSocket;
        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, []);

    // Connect / disconnect based on auth state
    useEffect(() => {
        const s = socketRef.current;
        if (!s) return;

        if (user) {
            if (!s.connected) s.connect();

            const userId = user._id || user.id;

            // Join personal notification room
            s.emit('setup_user', userId);

            const handleConnect = () => {
                // Re-join personal room after reconnect
                s.emit('setup_user', userId);
            };

            s.on('connect', handleConnect);

            return () => {
                s.off('connect', handleConnect);
            };
        } else {
            // Logged out — disconnect cleanly
            s.disconnect();
        }
    }, [user]);

    return (
        <SocketContext.Provider value={{ socket }}>
            {children}
        </SocketContext.Provider>
    );
};
