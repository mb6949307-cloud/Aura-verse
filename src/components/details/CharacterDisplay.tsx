import React from 'react';
import { Character, AnimeTheme } from '../../types';

interface CharacterDisplayProps {
    characters: Character[];
    theme: AnimeTheme;
}

const CharacterDisplay: React.FC<CharacterDisplayProps> = ({ characters, theme }) => (
    <div className="mt-6">
        <h3 className={`text-xl font-bold mb-4 ${theme.accentColor}`}>Key Characters</h3>
        <div className="flex overflow-x-auto space-x-4 pb-4 -mx-4 px-4">
            {characters.map(char => (
                <div key={char.name} className="flex-shrink-0 w-36 text-center">
                    <img src={char.imageUrl} alt={char.name} className={`w-36 h-48 object-cover rounded-lg border-2 ${theme.borderColor} mb-2`} />
                    <p className={`font-bold ${theme.textColor}`}>{char.name}</p>
                    <p className={`text-sm ${theme.secondaryTextColor}`}>{char.role}</p>
                </div>
            ))}
        </div>
    </div>
);

export default CharacterDisplay;