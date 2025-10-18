import React, { useState } from 'react';
import { AnimeTheme, Arc } from '../../types';
import { ChevronDownIcon } from '../icons';
import EpisodeListItem from './EpisodeListItem';

interface ArcSectionProps {
    arc: Arc;
    theme: AnimeTheme;
    animeTitle: string;
}

const ArcSection: React.FC<ArcSectionProps> = ({ arc, theme, animeTitle }) => {
    const [isOpen, setIsOpen] = useState(true);

    return (
        <section className="mb-6">
            <button 
                onClick={() => setIsOpen(!isOpen)} 
                aria-expanded={isOpen}
                className={`w-full text-left p-4 text-xl font-bold flex justify-between items-center transition-all duration-300 ${theme.accentColor} ${theme.highlightColor} hover:bg-white/10 ${isOpen ? 'rounded-t-lg' : 'rounded-lg'}`}
            >
                <span className="text-glow" style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>{arc.name}</span>
                <ChevronDownIcon className={`w-6 h-6 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
            </button>
            <div 
                className={`overflow-hidden transition-all duration-500 ease-in-out ${isOpen ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}`}
            >
                <div className={`p-4 bg-black/20 rounded-b-lg border-x-2 border-b-2 ${theme.borderColor}`}>
                    <blockquote className={`mb-4 px-4 py-2 border-l-4 ${theme.borderColor} bg-black/10 rounded-r-lg`}>
                        <p className={`italic ${theme.secondaryTextColor}`}>{arc.summary}</p>
                    </blockquote>
                    {arc.episodes.map(ep => <EpisodeListItem key={ep.number} episode={ep} animeTitle={animeTitle} theme={theme} />)}
                </div>
            </div>
        </section>
    );
};

export default ArcSection;