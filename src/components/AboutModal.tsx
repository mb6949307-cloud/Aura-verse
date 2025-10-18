import React, { useEffect } from 'react';
import { AnimeTheme } from '../types';

interface AboutModalProps {
    theme: AnimeTheme;
    onClose: () => void;
}

const APP_VERSION = "1.0.0"; // From package.json
const APP_DESCRIPTION = "Anime Verse is a modern, AI-powered anime guide that helps you explore canon episodes, filler lists, and watch orders with immersive, themed visuals for every series.";

const AboutModal: React.FC<AboutModalProps> = ({ theme, onClose }) => {
    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);
    
    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div 
                className={`relative w-full max-w-lg rounded-2xl border-2 ${theme.borderColor} bg-black/50 p-8 shadow-2xl text-center`}
                style={{ boxShadow: `0 0 40px ${theme.auraColor}` }}
                onClick={e => e.stopPropagation()}
            >
                <h2 className={`font-orbitron text-3xl ${theme.accentColor} text-glow`} style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>
                    Anime Verse
                </h2>
                <p className={`mt-1 ${theme.secondaryTextColor}`}>Version {APP_VERSION}</p>
                
                <p className={`mt-6 text-lg ${theme.textColor}`}>
                    {APP_DESCRIPTION}
                </p>

                <p className={`mt-8 text-sm ${theme.secondaryTextColor}`}>
                    Created with passion by Malik Bilal.
                </p>

                <button 
                    onClick={onClose} 
                    className="absolute top-3 right-3 text-3xl text-white/50 hover:text-white transition-colors"
                    aria-label="Close about modal"
                >
                    &times;
                </button>
            </div>
        </div>
    );
};

export default AboutModal;
