import React, { useState, useEffect } from 'react';
import { User, AnimeTheme } from '../../types';
import { StarIcon } from '../icons';

interface UserRatingProps {
    animeTitle: string;
    user: User | null;
    theme: AnimeTheme;
}

type Ratings = {
    [username: string]: number;
};

const UserRating: React.FC<UserRatingProps> = ({ animeTitle, user, theme }) => {
    const [ratings, setRatings] = useState<Ratings>({});
    const [hoverRating, setHoverRating] = useState(0);

    useEffect(() => {
        const storedRatings = localStorage.getItem(`animeverse-ratings-${animeTitle}`);
        if (storedRatings) {
            setRatings(JSON.parse(storedRatings));
        }
    }, [animeTitle]);

    const handleRating = (rating: number) => {
        if (!user) {
            alert("Please log in to rate this anime.");
            return;
        }
        const newRatings = { ...ratings, [user.username]: rating };
        setRatings(newRatings);
        localStorage.setItem(`animeverse-ratings-${animeTitle}`, JSON.stringify(newRatings));
    };

    const userRating = user ? ratings[user.username] || 0 : 0;
    const ratingValues = Object.values(ratings);
    // Fix: Explicitly type the accumulator (a) and current value (b) in the reduce function.
    // This ensures TypeScript treats them as numbers for the addition operation, preventing a type error.
    const averageRating = ratingValues.length > 0 ? (ratingValues.reduce((a: number, b: number) => a + b, 0) / ratingValues.length).toFixed(1) : 'N/A';

    return (
        <div className="mt-6">
            <h3 className={`text-xl font-bold mb-3 ${theme.accentColor}`}>Community Rating</h3>
            <div className={`p-4 rounded-lg bg-black/20 border ${theme.borderColor} flex flex-col sm:flex-row items-center justify-between gap-4`}>
                <div className="text-center sm:text-left">
                    <p className={`text-3xl font-bold ${theme.textColor}`}>{averageRating} <span className="text-xl text-gray-400">/ 10</span></p>
                    <p className="text-sm text-gray-500">{ratingValues.length} {ratingValues.length === 1 ? 'vote' : 'votes'}</p>
                </div>
                <div className="flex items-center gap-1">
                    {[...Array(10)].map((_, i) => {
                        const ratingValue = i + 1;
                        return (
                            <button
                                key={ratingValue}
                                onClick={() => handleRating(ratingValue)}
                                onMouseEnter={() => setHoverRating(ratingValue)}
                                onMouseLeave={() => setHoverRating(0)}
                                disabled={!user}
                                className="disabled:cursor-not-allowed"
                                title={user ? `Rate ${ratingValue} stars` : "Log in to rate"}
                            >
                                <StarIcon
                                    className={`w-7 h-7 transition-colors ${
                                        (hoverRating || userRating) >= ratingValue
                                            ? 'text-yellow-400'
                                            : 'text-gray-600'
                                    }`}
                                />
                            </button>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default UserRating;
