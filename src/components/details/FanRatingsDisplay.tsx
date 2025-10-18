import React from 'react';
import { FanRatings, AnimeTheme } from '../../types';

interface FanRatingsDisplayProps {
    ratings: FanRatings;
    theme: AnimeTheme;
}

const FanRatingsDisplay: React.FC<FanRatingsDisplayProps> = ({ ratings, theme }) => (
    <div className="mt-4">
        <h3 className={`text-xl font-bold mb-3 ${theme.accentColor}`}>AI-Generated Fan Ratings</h3>
        <div className="space-y-3 text-lg">
            {Object.entries(ratings).map(([key, value]) => (
                <div key={key} className="grid grid-cols-4 items-center gap-2">
                    <span className="capitalize font-semibold col-span-1">{key}:</span>
                    <div className="w-full bg-black/30 rounded-full h-4 col-span-2">
                        <div
                            className="h-4 rounded-full"
                            // FIX: Ensure value is treated as a number for arithmetic operation.
                            style={{ width: `${Number(value) * 10}%`, backgroundColor: theme.auraColor.replace('0.3', '0.8').replace('0.4', '0.8') }}
                        ></div>
                    </div>
                     <span className={`font-bold ${theme.textColor} text-right`}>{value}/10</span>
                </div>
            ))}
        </div>
    </div>
);

export default FanRatingsDisplay;