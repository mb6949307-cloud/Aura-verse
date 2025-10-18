import React from 'react';
import { AnimeTheme } from '../../types';

interface TabButtonProps {
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
    theme: AnimeTheme;
}

const TabButton: React.FC<TabButtonProps> = ({ active, onClick, children, theme }) => (
    <button
        onClick={onClick}
        className={`px-6 py-2 text-lg font-bold rounded-t-lg transition-all duration-300 border-b-4 ${active ? `${theme.accentColor} ${theme.borderColor.replace('border-', 'border-b-')}` : `text-gray-400 border-b-transparent hover:${theme.accentColor.replace('text-', 'text-opacity-70 text-')} `}`}
    >
        {children}
    </button>
);

export default TabButton;