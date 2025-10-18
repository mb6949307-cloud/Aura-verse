import React, { useState } from 'react';
import { User, AnimeTheme } from '../types';
import { UserCircleIcon } from './icons';

interface UserProfileProps {
    user: User | null;
    onLogin: (user: User) => void;
    onLogout: () => void;
    theme: AnimeTheme;
}

const UserProfile: React.FC<UserProfileProps> = ({ user, onLogin, onLogout, theme }) => {
    const [showModal, setShowModal] = useState(false);
    
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState(''); // Only for admin
    
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const resetFormState = () => {
        setUsername('');
        setPassword('');
        setError('');
        setSuccess('');
    };

    const handleOpenModal = () => {
        resetFormState();
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        resetFormState();
    };

    const handleSignUp = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!username.trim()) {
            setError('A username is required.');
            return;
        }
        if (username.toLowerCase() === 'malikbilal0') {
            setError('This username is reserved. Please choose another.');
            return;
        }

        try {
            const storedUsersRaw = localStorage.getItem('animeverse-users');
            const users = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];

            if (users.find((u: any) => u.username.toLowerCase() === username.toLowerCase())) {
                setError('Username already exists. Please try logging in.');
                return;
            }

            users.push({ username }); // Store only username
            localStorage.setItem('animeverse-users', JSON.stringify(users));
            
            onLogin({ username, isAdmin: false });
            handleCloseModal();
        } catch (err) {
            setError('An error occurred during sign up. Please try again.');
            console.error("Sign up error:", err);
        }
    };

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!username.trim()) {
            setError('Username is required.');
            return;
        }

        // Hardcoded admin login check
        if (username === 'MalikBilal0') {
            if (password === '00900') {
                onLogin({ username: 'MalikBilal0', isAdmin: true });
                handleCloseModal();
                return;
            } else {
                 setError('Invalid admin password.');
                 return;
            }
        }

        try {
            const storedUsersRaw = localStorage.getItem('animeverse-users');
            const users = storedUsersRaw ? JSON.parse(storedUsersRaw) : [];
            
            const foundUser = users.find((u: any) => u.username.toLowerCase() === username.toLowerCase());

            if (foundUser) {
                onLogin({ username: foundUser.username, isAdmin: !!foundUser.isAdmin });
                handleCloseModal();
            } else {
                setError('Username not found. Please sign up first.');
            }
        } catch (err) {
            setError('An error occurred during login. Please try again.');
            console.error("Login error:", err);
        }
    };

    return (
        <div className="fixed top-4 right-20 z-20">
            {user ? (
                <div className="flex items-center gap-3">
                    <span className="text-white hidden sm:inline">Welcome, {user.username}{user.isAdmin && ' (Admin)'}</span>
                    <button 
                        onClick={onLogout}
                        className="px-4 py-2 text-sm bg-black/30 rounded-full border border-white/20 hover:bg-red-500/20 transition-all btn-aura"
                        style={{ '--aura-color': 'rgba(239, 68, 68, 0.4)' } as React.CSSProperties}
                    >
                        Logout
                    </button>
                </div>
            ) : (
                <button
                    onClick={handleOpenModal}
                    className="p-2 bg-black/30 rounded-full border border-white/20 hover:bg-white/10 transition-all btn-aura"
                    style={{ '--aura-color': theme.auraColor } as React.CSSProperties}
                    title="Login / Sign Up"
                >
                    <UserCircleIcon className="w-6 h-6 text-white/70" />
                </button>
            )}

            {showModal && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={handleCloseModal}>
                    <div className={`relative w-full max-w-sm rounded-2xl border-2 ${theme.borderColor} bg-black/50 p-6 shadow-2xl`}
                         style={{ boxShadow: `0 0 40px ${theme.auraColor}` }}
                         onClick={e => e.stopPropagation()}>
                        
                        <h3 className={`font-orbitron text-2xl text-center mb-4 ${theme.accentColor}`}>Login or Sign Up</h3>
                        <p className="text-center text-sm text-gray-400 mb-4">Enter a username to login or create a new account.</p>
                        
                        <div className="h-6 text-center mb-2">
                           {error && <p className="text-red-400 text-sm">{error}</p>}
                        </div>

                        <form onSubmit={handleLogin} className="flex flex-col gap-4">
                            <input
                                type="text"
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                placeholder="Username"
                                className={`p-3 bg-black/30 rounded-lg focus:outline-none focus:ring-2 ${theme.borderColor} ${theme.textColor}`}
                            />
                            {username === 'MalikBilal0' && (
                                <input
                                    type="password"
                                    value={password}
                                    onChange={e => setPassword(e.target.value)}
                                    placeholder="Admin Password"
                                    className={`p-3 bg-black/30 rounded-lg focus:outline-none focus:ring-2 ${theme.borderColor} ${theme.textColor}`}
                                />
                            )}
                            <button type="submit" className={`w-full py-3 mt-2 rounded-lg ${theme.highlightColor.replace('bg-','bg-opacity-50 bg-')} hover:bg-opacity-100 transition-colors btn-aura`}>
                                Login
                            </button>
                        </form>
                        <p className="text-center text-gray-500 my-3">or</p>
                        <form onSubmit={handleSignUp} className="flex flex-col gap-4">
                             <button type="submit" className={`w-full py-3 rounded-lg bg-green-500/20 hover:bg-green-500/40 border border-green-500/30 transition-colors btn-aura`}>
                                Sign Up as "{username}"
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default UserProfile;
