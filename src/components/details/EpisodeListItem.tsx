import React from 'react';
import { Episode, EpisodeType, AnimeTheme } from '../../types';
import { MagnetIcon, StarIcon } from '../icons';

interface EpisodeListItemProps {
    episode: Episode;
    animeTitle: string;
    theme: AnimeTheme;
}

const getEpisodeTypeStyles = (type: EpisodeType) => {
    switch (type) {
        case 'canon':
            return `border-l-4 border-yellow-400 text-white font-bold bg-yellow-400/10 shadow-[0_0_15px_rgba(250,204,21,0.4)]`;
        case 'anime-canon':
            return `border-l-4 border-l-sky-500/50 text-sky-300/90`;
        case 'mixed-canon/filler':
            return `border-l-4 border-l-purple-500/50 text-purple-300/90`;
        case 'filler':
            return `border-l-4 border-l-gray-600/50 text-gray-500 opacity-70`;
        default:
            return `border-l-4 border-gray-500/30 text-gray-300`;
    }
};

const EpisodeListItem: React.FC<EpisodeListItemProps> = ({ episode, animeTitle, theme }) => {
    const formattedEpisodeNumber = episode.number.toString().padStart(2, '0');
    const searchQuery = `${animeTitle} - ${formattedEpisodeNumber}`;
    const nyaaUrl = `https://nyaa.si/?f=0&c=0_0&q=${encodeURIComponent(searchQuery)}`;

    return (
        <div className={`py-2 px-4 my-1 rounded-md transition-all duration-300 flex items-center justify-between gap-2 ${getEpisodeTypeStyles(episode.type)} hover:bg-white/5`}>
            <div className="flex items-center flex-1 overflow-hidden">
                <span className="font-mono text-sm">EP {episode.number}</span>
                <p className="ml-4 truncate flex-1">{episode.title}</p>
                {episode.imdbRating > 0 && (
                    <div className="flex items-center gap-1 ml-4 text-yellow-400 flex-shrink-0">
                        <StarIcon className="w-4 h-4" />
                        <span className="text-sm font-bold">{episode.imdbRating.toFixed(1)}</span>
                    </div>
                )}
            </div>
            <a
                href={nyaaUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={`Search for this episode on nyaa.si`}
                className={`p-2 rounded-full transition-colors duration-200 hover:bg-white/10 ${theme.secondaryTextColor} hover:${theme.textColor} flex-shrink-0`}
            >
                <MagnetIcon className="w-5 h-5" />
            </a>
        </div>
    );
};

export default EpisodeListItem;