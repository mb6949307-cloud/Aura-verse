import React, { useState, useRef, useEffect } from 'react';
import { AnimeData, AnimeTheme, User } from '../types';
import { LinkIcon, ShareIcon, SparklesIcon, StarIcon, PlayIcon, BookOpenIcon, MagnetIcon } from './icons';

// Import modular components
import TabButton from './details/TabButton';
import ArcSection from './details/ArcSection';
import WatchOrderDisplay from './details/WatchOrderDisplay';
import FanRatingsDisplay from './details/FanRatingsDisplay';
import CharacterDisplay from './details/CharacterDisplay';
import QuotesDisplay from './details/QuotesDisplay';
import GeminiChat from './details/GeminiChat';
import SourceInfoDisplay from './details/SourceInfoDisplay';
import TorrentLinks from './TorrentLinks';
import UserRating from './details/UserRating';
import CommentsSection from './details/CommentsSection';
import FanEdits from './FanEdits';

interface AnimeDetailsProps {
  data: AnimeData;
  theme: AnimeTheme;
  isOffline: boolean;
  onSelectRelated: (animeName: string) => void;
  onSetFavorite: () => void;
  user: User | null;
}

type Tab = 'guide' | 'watch-order' | 'more-info' | 'source' | 'community' | 'edits';

const getYouTubeEmbedUrl = (url: string): string | null => {
    if (!url) return null;
    let videoId: string | null = null;
    const patterns = [
        /(?:https?:\/\/)?(?:www\.)?youtube\.com\/(?:watch\?v=|embed\/|v\/)([\w-]{11})/,
        /(?:https?:\/\/)?(?:www\.)?youtu\.be\/([\w-]{11})/,
    ];
    for (const pattern of patterns) {
        const match = url.match(pattern);
        if (match && match[1]) {
            videoId = match[1];
            break;
        }
    }
    if (videoId) {
        return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
    }
    console.error("Could not extract YouTube video ID from URL:", url);
    return null;
};

const VideoPlayerModal: React.FC<{ url: string; onClose: () => void }> = ({ url, onClose }) => {
    const embedUrl = getYouTubeEmbedUrl(url);

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [onClose]);

    if (!embedUrl) {
        alert("Sorry, the provided video link is invalid.");
        onClose();
        return null;
    }

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className="relative w-full max-w-4xl aspect-video bg-black rounded-lg shadow-2xl" onClick={e => e.stopPropagation()}>
                <iframe
                    className="w-full h-full rounded-lg"
                    src={embedUrl}
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                ></iframe>
                <button
                    onClick={onClose}
                    className="absolute -top-3 -right-3 w-9 h-9 bg-black rounded-full text-white text-2xl flex items-center justify-center border-2 border-white/50 hover:bg-white hover:text-black transition-colors"
                    aria-label="Close video player"
                >
                    &times;
                </button>
            </div>
        </div>
    );
};


const AnimeDetails: React.FC<AnimeDetailsProps> = ({ data, theme, isOffline, onSelectRelated, onSetFavorite, user }) => {
    const [activeTab, setActiveTab] = useState<Tab>('guide');
    const [isCopied, setIsCopied] = useState(false);
    const [showChat, setShowChat] = useState(false);
    const [playingVideoUrl, setPlayingVideoUrl] = useState<string | null>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const handleShare = () => {
        navigator.clipboard.writeText(`Check out the Anime Verse guide for ${data.title}! https://aurasync.world`).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        });
    };

    useEffect(() => {
        const scrollContainer = scrollContainerRef.current;
        if (!scrollContainer) return;

        const bgElement = document.querySelector('.aura-background-blur') as HTMLElement;
        if (!bgElement) return;

        // Reset background position on new data
        bgElement.style.transform = 'scale(1.1) translateY(0px)';

        const handleScroll = () => {
            const scrollTop = scrollContainer.scrollTop;
            const parallaxOffset = scrollTop * 0.3; // Adjust multiplier for desired effect
            bgElement.style.transform = `scale(1.1) translateY(${parallaxOffset}px)`;
        };
        
        scrollContainer.addEventListener('scroll', handleScroll);
        
        return () => {
            scrollContainer.removeEventListener('scroll', handleScroll);
        };
    }, [data]); // Rerun effect when data changes

    const bookStyle = "bg-black/40 backdrop-blur-xl border-2 rounded-2xl shadow-2xl p-6 md:p-8 grimoire-enter";
    const scrollStyle = "bg-gradient-to-b from-gray-900/80 to-black/80 backdrop-blur-xl border-y-4 rounded-none shadow-2xl p-6 md:p-8 scroll-enter";

    return (
        <div 
          className={`relative w-full max-w-7xl mx-auto my-8 ${theme.uiStyle === 'grimoire' ? bookStyle : scrollStyle} ${theme.borderColor} details-glow`}
          style={{ '--aura-color': theme.auraColor, '--aura-color-edge': theme.auraColor.replace('0.3', '1').replace('0.4', '1') } as React.CSSProperties}
        >
            {isOffline && <div className="absolute top-4 right-4 px-3 py-1 text-sm bg-yellow-500/20 text-yellow-300 border border-yellow-500/50 rounded-full">Offline Mode</div>}
            
            <button onClick={() => setShowChat(true)} className={`fixed bottom-6 right-6 z-40 w-16 h-16 rounded-full flex items-center justify-center border-2 ${theme.borderColor} bg-black/50 backdrop-blur-md hover:scale-110 transition-transform btn-aura` } style={{ boxShadow: `0 0 20px ${theme.auraColor}`, '--aura-color': theme.auraColor } as React.CSSProperties} title="Ask Gemini Assistant">
                <SparklesIcon className={`w-8 h-8 ${theme.accentColor}`} />
            </button>

            {showChat && <GeminiChat animeTitle={data.title} theme={theme} onClose={() => setShowChat(false)} />}
            {playingVideoUrl && <VideoPlayerModal url={playingVideoUrl} onClose={() => setPlayingVideoUrl(null)} />}

            <header className="mb-8 text-left border-b-2 pb-6 border-dashed border-white/10">
                <div className="flex flex-col md:flex-row gap-8 items-start">
                    <div className="w-full md:w-64 h-96 flex-shrink-0 overflow-hidden rounded-lg shadow-lg border-2" style={{ borderColor: theme.auraColor, boxShadow: `0 0 25px -5px ${theme.auraColor}` }}>
                        <img src={data.imageUrl} alt={`${data.title} Poster`} className="w-full h-auto object-cover" />
                    </div>
                    <div className="flex-1">
                        <h1 className={`font-orbitron text-4xl lg:text-5xl font-bold ${theme.accentColor} drop-shadow-lg text-glow`} style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>{data.title}</h1>
                        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 my-4 text-lg">
                            <div className={`flex items-center gap-2 ${theme.textColor}`}><StarIcon className="w-5 h-5 text-yellow-400" /><span className="font-bold">{data.malRating}</span><span className={`${theme.secondaryTextColor} text-sm`}>/ 10</span></div>
                            <div className={`flex items-center gap-2 ${theme.textColor}`}><BookOpenIcon className="w-5 h-5" /><span className="font-semibold">{data.sourceMaterial}</span></div>
                            {data.nextSeasonDate && data.nextSeasonDate !== 'N/A' && (<div className={`flex items-center gap-2 ${theme.textColor} text-base`}><span className="font-semibold">Next:</span><span className={theme.secondaryTextColor}>{data.nextSeasonDate}</span></div>)}
                        </div>
                        <p className={`mt-4 max-w-3xl text-lg ${theme.secondaryTextColor}`}>{data.summary}</p>
                         <div className="flex flex-wrap justify-start gap-3 mt-6">
                            <a href={`https://hianime.to/search?keyword=${encodeURIComponent(data.title)}`} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${theme.borderColor} ${theme.textColor} hover:bg-white/10 transition-all duration-300 btn-aura`} style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>Watch Now <LinkIcon className="w-4 h-4" /></a>
                            <button onClick={() => setPlayingVideoUrl(data.openingUrl)} className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${theme.borderColor} ${theme.textColor} hover:bg-white/10 transition-all duration-300 btn-aura`} style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>Play Opening <PlayIcon className="w-5 h-5" /></button>
                            <button onClick={() => setPlayingVideoUrl(data.trailerUrl)} className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${theme.borderColor} ${theme.textColor} hover:bg-white/10 transition-all duration-300 btn-aura`} style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>Trailer</button>
                            <a href={`https://nyaa.si/?f=0&c=0_0&q=${encodeURIComponent(data.title)}`} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${theme.borderColor} ${theme.textColor} hover:bg-white/10 transition-all duration-300 btn-aura`} style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>
                                Nyaa.si <MagnetIcon className="w-4 h-4" />
                            </a>
                            <button onClick={handleShare} className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${theme.borderColor} ${theme.textColor} hover:bg-white/10 transition-all duration-300 relative disabled:opacity-70 disabled:cursor-not-allowed btn-aura`} disabled={isCopied} style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>{isCopied ? 'Copied!' : 'Share'}{!isCopied && <ShareIcon className="w-4 h-4" />}</button>
                            <button onClick={onSetFavorite} className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${theme.borderColor} ${theme.textColor} hover:bg-white/10 transition-all duration-300 btn-aura`} style={{ '--aura-color': theme.auraColor } as React.CSSProperties}><StarIcon className="w-4 h-4" /> Set Favorite</button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="border-b-2 border-white/10 mb-6 flex flex-wrap">
                <TabButton active={activeTab === 'guide'} onClick={() => setActiveTab('guide')} theme={theme}>Episode Guide</TabButton>
                <TabButton active={activeTab === 'watch-order'} onClick={() => setActiveTab('watch-order')} theme={theme}>Watch Order</TabButton>
                <TabButton active={activeTab === 'source'} onClick={() => setActiveTab('source')} theme={theme}>Source & Torrents</TabButton>
                <TabButton active={activeTab === 'community'} onClick={() => setActiveTab('community')} theme={theme}>Community</TabButton>
                <TabButton active={activeTab === 'edits'} onClick={() => setActiveTab('edits')} theme={theme}>Fan Edits</TabButton>
                <TabButton active={activeTab === 'more-info'} onClick={() => setActiveTab('more-info')} theme={theme}>More Info</TabButton>
            </div>
            
            <main ref={scrollContainerRef} className="max-h-[60vh] overflow-y-auto pr-4">
                {activeTab === 'guide' && (
                    <div>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mb-6 text-center text-sm">
                            <div className="flex items-center justify-center gap-2 p-2 rounded bg-yellow-400/10"><span className={`w-3 h-3 rounded-full bg-yellow-400`}></span> Canon</div>
                            <div className="flex items-center justify-center gap-2 p-2 rounded bg-sky-500/10"><span className="w-3 h-3 rounded-full bg-sky-500"></span> Anime Canon</div>
                            <div className="flex items-center justify-center gap-2 p-2 rounded bg-purple-500/10"><span className="w-3 h-3 rounded-full bg-purple-500"></span> Mixed</div>
                            <div className="flex items-center justify-center gap-2 p-2 rounded bg-gray-600/10"><span className="w-3 h-3 rounded-full bg-gray-600"></span> Filler</div>
                        </div>
                        {data.arcs.map(arc => <ArcSection key={arc.name} arc={arc} theme={theme} animeTitle={data.title} />)}
                    </div>
                )}
                {activeTab === 'watch-order' && (
                    <div className="p-1"><WatchOrderDisplay items={data.watchOrder} theme={theme} /></div>
                )}
                 {activeTab === 'source' && (
                    <div className="space-y-6">
                        <SourceInfoDisplay data={data} theme={theme} />
                        <TorrentLinks links={data.torrents} theme={theme} />
                    </div>
                )}
                {activeTab === 'community' && (
                     <div className="space-y-6">
                        <UserRating animeTitle={data.title} user={user} theme={theme} />
                        <CommentsSection animeTitle={data.title} user={user} theme={theme} />
                    </div>
                )}
                {activeTab === 'edits' && (
                    <FanEdits animeTitle={data.title} isAdmin={user?.isAdmin || false} theme={theme} initialEdits={data.fanEdits} />
                )}
                {activeTab === 'more-info' && (
                    <div>
                        <h3 className={`text-xl font-bold ${theme.accentColor}`}>Studio: <span className={theme.textColor}>{data.studio}</span></h3>
                        <FanRatingsDisplay ratings={data.fanRatings} theme={theme} />
                        <CharacterDisplay characters={data.characters} theme={theme} />
                        <QuotesDisplay quotes={data.quotes} theme={theme} />
                    </div>
                )}
            </main>

            <footer className="mt-8 pt-6 border-t-2 border-dashed border-white/10">
                <h3 className={`text-xl font-bold mb-4 ${theme.accentColor}`}>Related Anime</h3>
                <div className="flex flex-wrap gap-4">
                    {data.relatedAnime.map(name => (
                        <button key={name} onClick={() => onSelectRelated(name)} className={`px-4 py-2 rounded-full border ${theme.borderColor} ${theme.secondaryTextColor} hover:bg-white/10 hover:${theme.textColor} transition-all duration-300 btn-aura`} style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>{name}</button>
                    ))}
                </div>
            </footer>
        </div>
    );
};

export default AnimeDetails;