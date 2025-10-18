import React from 'react';
import { WatchOrderItem, AnimeTheme } from '../../types';

interface WatchOrderDisplayProps {
    items: WatchOrderItem[];
    theme: AnimeTheme;
}

const WatchOrderDisplay: React.FC<WatchOrderDisplayProps> = ({ items, theme }) => (
    <div className="mt-6">
        <h3 className={`text-xl font-bold mb-4 ${theme.accentColor}`}>Chronological Watch Order</h3>
        <div className="relative space-y-4 before:content-[''] before:absolute before:left-4 before:top-2 before:h-full before:w-0.5 before:bg-white/10">
            {items.map((item, index) => (
                <div key={index} className="pl-10 relative">
                    <div className={`absolute left-0 top-1 w-8 h-8 rounded-full flex items-center justify-center font-bold border-2 ${theme.borderColor}`} style={{backgroundColor: theme.auraColor}}>
                        {index + 1}
                    </div>
                    <div>
                        <p className={`font-bold ${theme.textColor}`}>{item.title} <span className={`text-sm font-normal px-2 py-0.5 rounded-full ${theme.highlightColor} ${theme.secondaryTextColor}`}>{item.type}</span></p>
                        <p className={`mt-1 text-sm ${theme.secondaryTextColor}`}>{item.details}</p>
                    </div>
                </div>
            ))}
        </div>
    </div>
);

export default WatchOrderDisplay;
