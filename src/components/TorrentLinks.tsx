import React, { useState } from 'react';
import { AnimeTheme } from '../types';
import { MagnetIcon } from './icons';

export interface TorrentLink {
    fileName: string;
    quality: string;
    provider: string;
    magnetUrl: string;
}

interface TorrentLinksProps {
    links: TorrentLink[];
    theme: AnimeTheme;
}

const TorrentLinks: React.FC<TorrentLinksProps> = ({ links, theme }) => {
    const [copiedUrl, setCopiedUrl] = useState<string | null>(null);

    const handleCopy = (magnetUrl: string) => {
        navigator.clipboard.writeText(magnetUrl).then(() => {
            setCopiedUrl(magnetUrl);
            setTimeout(() => setCopiedUrl(null), 2000);
        });
    };

    return (
        <div className={`p-4 rounded-lg bg-black/20 border ${theme.borderColor}`}>
            <h3 className={`text-2xl font-bold mb-4 ${theme.accentColor}`}>Torrents</h3>
            <p className={`mb-4 text-sm ${theme.secondaryTextColor}`}>
                Disclaimer: Links are provided for informational purposes only. Please support official releases where possible.
            </p>
            <div className="space-y-3">
                {links && links.length > 0 ? (
                    links.map((link, index) => (
                        <div key={index} className={`p-3 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-black/20 border ${theme.borderColor}`}>
                            <div className="flex-1 overflow-hidden">
                                <p className={`font-semibold truncate ${theme.textColor}`} title={link.fileName}>{link.fileName}</p>
                                <div className="flex items-center gap-3 text-sm text-gray-400 mt-1">
                                    <span className={`px-2 py-0.5 rounded-full text-xs ${theme.highlightColor} ${theme.accentColor}`}>{link.quality}</span>
                                    <span>by {link.provider}</span>
                                </div>
                            </div>
                            <button
                                onClick={() => handleCopy(link.magnetUrl)}
                                className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg border ${theme.borderColor} ${theme.textColor} hover:bg-white/10 transition-all duration-300 btn-aura w-full sm:w-auto justify-center`}
                                style={{ '--aura-color': theme.auraColor } as React.CSSProperties}
                            >
                                <MagnetIcon className="w-4 h-4" />
                                {copiedUrl === link.magnetUrl ? 'Copied!' : 'Copy Magnet'}
                            </button>
                        </div>
                    ))
                ) : (
                    <p className={theme.secondaryTextColor}>No torrents found for this series. The spirits are quiet.</p>
                )}
            </div>
        </div>
    );
};

export default TorrentLinks;
