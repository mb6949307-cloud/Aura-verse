import React from 'react';
import { AnimeData, AnimeTheme } from '../../types';
import { BookOpenIcon, LinkIcon } from '../icons';

interface SourceInfoDisplayProps {
    data: AnimeData;
    theme: AnimeTheme;
}

const SourceInfoDisplay: React.FC<SourceInfoDisplayProps> = ({ data, theme }) => (
    <div className="mt-6">
        <h3 className={`text-xl font-bold mb-3 ${theme.accentColor}`}>Source Material Info</h3>
        <div className={`p-4 rounded-lg bg-black/20 border ${theme.borderColor}`}>
            <p className={`mb-4 ${theme.secondaryTextColor}`}>{data.sourceSummary}</p>
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <BookOpenIcon className={`w-6 h-6 ${theme.accentColor} flex-shrink-0`} />
                    <div>
                        <p className={`font-semibold ${theme.textColor}`}>Continue the Story:</p>
                        <p className={theme.secondaryTextColor}>{data.sourceStartPoint}</p>
                    </div>
                </div>
                {data.sourceReadUrl && data.sourceReadUrl !== 'N/A' && (
                    <a 
                        href={data.sourceReadUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border ${theme.borderColor} ${theme.textColor} hover:bg-white/10 transition-all duration-300 btn-aura`}
                        style={{ '--aura-color': theme.auraColor } as React.CSSProperties}
                    >
                        Read Official Source <LinkIcon className="w-4 h-4" />
                    </a>
                )}
            </div>
        </div>
    </div>
);

export default SourceInfoDisplay;
