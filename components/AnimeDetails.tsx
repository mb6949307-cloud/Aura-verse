import React, { useState, useEffect, useRef } from 'react';
import { AnimeData, AnimeTheme, Arc, Episode, EpisodeType, FanRatings, Character, Quote, WatchOrderItem } from '../types';
import { ChevronDownIcon, LinkIcon, ShareIcon, SparklesIcon, StarIcon, PlayIcon, BookOpenIcon } from './icons';
import { askGeminiAboutAnime } from '../services/geminiService';

interface AnimeDetailsProps {
  data: AnimeData;
  theme: AnimeTheme;
  isOffline: boolean;
  onSelectRelated: (animeName: string) => void;
  onSetFavorite: () => void;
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

const EpisodeListItem: React.FC<{ episode: Episode }> = ({ episode }) => (
    <div className={`py-2 px-4 my-1 rounded-md transition-all duration-300 ${getEpisodeTypeStyles(episode.type)} hover:bg-white/5`}>
        <div className="flex justify-between items-center">
            <span className="font-mono text-sm">EP {episode.number}</span>
            <p className="text-right flex-1 ml-4">{episode.title}</p>
        </div>
    </div>
);

const TabButton: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode; theme: AnimeTheme }> = ({ active, onClick, children, theme }) => (
    <button
        onClick={onClick}
        className={`px-6 py-2 text-lg font-bold rounded-t-lg transition-all duration-300 border-b-4 ${active ? `${theme.accentColor} ${theme.borderColor.replace('border-', 'border-b-')}` : `text-gray-400 border-b-transparent hover:${theme.accentColor.replace('text-', 'text-opacity-70 text-')} `}`}
    >
        {children}
    </button>
);

const GeminiChat: React.FC<{ animeTitle: string; theme: AnimeTheme; onClose: () => void }> = ({ animeTitle, theme, onClose }) => {
    const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;
        const userMessage = { role: 'user' as const, text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        const response = await askGeminiAboutAnime(animeTitle, input);
        const modelMessage = { role: 'model' as const, text: response };
        setMessages(prev => [...prev, modelMessage]);
        setIsLoading(false);
    };
    
    const handleAuraSummary = () => {
        const prompt = `Summarize a major story arc from ${animeTitle} in 50 words with an energetic, "aura-styled" theme. For example: "The magic of rebirth surges..."`;
        setInput(prompt);
    };

    return (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-md z-50 flex items-center justify-center p-4" onClick={onClose}>
            <div className={`relative w-full max-w-2xl h-[80vh] flex flex-col rounded-2xl border-2 ${theme.borderColor} bg-black/50 p-4 shadow-2xl`}
                 style={{ boxShadow: `0 0 40px ${theme.auraColor}` }}
                 onClick={e => e.stopPropagation()}>
                <div className="flex items-center border-b-2 pb-3 mb-4" style={{ borderColor: theme.auraColor }}>
                    <SparklesIcon className={`w-8 h-8 mr-3 ${theme.accentColor}`} />
                    <h3 className={`font-orbitron text-2xl ${theme.accentColor}`}>Gemini Assistant</h3>
                    <button onClick={onClose} className="ml-auto text-3xl text-white/50 hover:text-white">&times;</button>
                </div>
                <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                    {messages.map((msg, index) => (
                        <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-md px-4 py-2 rounded-xl ${msg.role === 'user' ? `bg-indigo-600/50 ${theme.textColor}` : `bg-black/30 ${theme.secondaryTextColor}`}`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                    {isLoading && (
                        <div className="flex justify-start">
                             <div className="max-w-md px-4 py-2 rounded-xl bg-black/30">
                                <div className="flex items-center gap-2">
                                    <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                                    <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                                    <div className="w-2 h-2 bg-white/50 rounded-full animate-bounce"></div>
                                </div>
                            </div>
                        </div>
                    )}
                    <div ref={messagesEndRef} />
                </div>
                <div className="mt-4 flex gap-2">
                    <button onClick={handleAuraSummary} title="AI Story Mode" className={`p-3 rounded-lg ${theme.highlightColor.replace('bg-','bg-opacity-50 bg-')} hover:bg-opacity-100 transition-colors btn-aura`}>
                        <SparklesIcon className="w-5 h-5" />
                    </button>
                    <input
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && handleSend()}
                        placeholder={`Ask about ${animeTitle}...`}
                        className={`flex-1 p-3 bg-black/30 rounded-lg focus:outline-none focus:ring-2 ${theme.borderColor} ${theme.textColor}`}
                    />
                    <button onClick={handleSend} disabled={isLoading} className={`px-5 py-2 rounded-lg ${theme.highlightColor.replace('bg-','bg-opacity-50 bg-')} hover:bg-opacity-100 transition-colors btn-aura`}>Send</button>
                </div>
            </div>
        </div>
    );
};

const FanRatingsDisplay: React.FC<{ ratings: FanRatings; theme: AnimeTheme }> = ({ ratings, theme }) => (
    <div className="mt-4">
        <h3 className={`text-xl font-bold mb-3 ${theme.accentColor}`}>Fan Ratings</h3>
        <div className="space-y-3 text-lg">
            {Object.entries(ratings).map(([key, value]) => (
                <div key={key} className="grid grid-cols-4 items-center gap-2">
                    <span className="capitalize font-semibold col-span-1">{key}:</span>
                    <div className="w-full bg-black/30 rounded-full h-4 col-span-2">
                        <div
                            className="h-4 rounded-full"
                            style={{ width: `${Number(value) * 10}%`, backgroundColor: theme.auraColor.replace('0.3', '0.8').replace('0.4', '0.8') }}
                        ></div>
                    </div>
                     <span className={`font-bold ${theme.textColor} text-right`}>{value}/10</span>
                </div>
            ))}
        </div>
    </div>
);

const CharacterDisplay: React.FC<{ characters: Character[]; theme: AnimeTheme }> = ({ characters, theme }) => (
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

const QuotesDisplay: React.FC<{ quotes: Quote[]; theme: AnimeTheme }> = ({ quotes, theme }) => (
    <div className="mt-6 space-y-4">
         <h3 className={`text-xl font-bold ${theme.accentColor}`}>Iconic Quotes</h3>
        {quotes.map((quote, index) => (
            <blockquote key={index} className={`p-4 rounded-lg border-l-4 ${theme.borderColor} bg-black/20`}>
                <p className={`italic ${theme.textColor}`}>"{quote.text}"</p>
                <cite className={`block text-right mt-2 not-italic ${theme.secondaryTextColor}`}>- {quote.character}</cite>
            </blockquote>
        ))}
    </div>
);

const WatchOrderDisplay: React.FC<{ items: WatchOrderItem[]; theme: AnimeTheme }> = ({ items, theme }) => (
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

const AnimeDetails: React.FC<AnimeDetailsProps> = ({ data, theme, isOffline, onSelectRelated, onSetFavorite }) => {
    const [activeTab, setActiveTab] = useState<'guide' | 'order'>('guide');
    const [isCopied, setIsCopied] = useState(false);
    const [showChat, setShowChat] = useState(false);
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const handleShare = () => {
        navigator.clipboard.writeText(`Check out the AuraVerse guide for ${data.title}!`).then(() => {
            setIsCopied(true);
            setTimeout(() => setIsCopied(false), 2000);
        });
    };
    
    const ArcSection: React.FC<{ arc: Arc; theme: AnimeTheme }> = ({ arc, theme }) => {
        const [isOpen, setIsOpen] = useState(true);
        return (
            <section className="mb-6">
                <button onClick={() => setIsOpen(!isOpen)} className={`w-full text-left p-4 rounded-lg text-xl font-bold flex justify-between items-center transition-all duration-300 ${theme.accentColor} ${theme.highlightColor} hover:bg-white/10`}>
                    <span className="text-glow" style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>{arc.name}</span>
                    <ChevronDownIcon className={`w-6 h-6 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`} />
                </button>
                {isOpen && (
                    <div className={`mt-2 p-4 bg-black/20 rounded-b-lg border-x-2 border-b-2 ${theme.borderColor}`}>
                        <p className={`mb-4 px-2 ${theme.secondaryTextColor}`}>{arc.summary}</p>
                        {arc.episodes.map(ep => <EpisodeListItem key={ep.number} episode={ep} />)}
                    </div>
                )}
            </section>
        );
    };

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
                            <a href={`https://hianime.to/search?keyword=${encodeURIComponent(data.title)}`} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${theme.borderColor} ${theme.textColor} hover:bg-white/10 transition-all duration-300 btn-aura`} style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>Watch on HiAnime <LinkIcon className="w-4 h-4" /></a>
                            <a href={data.openingUrl} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${theme.borderColor} ${theme.textColor} hover:bg-white/10 transition-all duration-300 btn-aura`} style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>Play Opening <PlayIcon className="w-5 h-5" /></a>
                            <a href={data.trailerUrl} target="_blank" rel="noopener noreferrer" className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${theme.borderColor} ${theme.textColor} hover:bg-white/10 transition-all duration-300 btn-aura`} style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>Trailer</a>
                            <button onClick={handleShare} className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${theme.borderColor} ${theme.textColor} hover:bg-white/10 transition-all duration-300 relative disabled:opacity-70 disabled:cursor-not-allowed btn-aura`} disabled={isCopied} style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>{isCopied ? 'Copied!' : 'Share'}{!isCopied && <ShareIcon className="w-4 h-4" />}</button>
                            <button onClick={onSetFavorite} className={`flex items-center gap-2 px-4 py-2 rounded-lg border ${theme.borderColor} ${theme.textColor} hover:bg-white/10 transition-all duration-300 btn-aura`} style={{ '--aura-color': theme.auraColor } as React.CSSProperties}><StarIcon className="w-4 h-4" /> Set Favorite</button>
                        </div>
                    </div>
                </div>
            </header>

            <div className="border-b-2 border-white/10 mb-6">
                <TabButton active={activeTab === 'guide'} onClick={() => setActiveTab('guide')} theme={theme}>Episode Guide</TabButton>
                <TabButton active={activeTab === 'order'} onClick={() => setActiveTab('order')} theme={theme}>More Info</TabButton>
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
                        {data.arcs.map(arc => <ArcSection key={arc.name} arc={arc} theme={theme} />)}
                    </div>
                )}
                {activeTab === 'order' && (
                    <div className={`p-4 rounded-lg bg-black/20 border ${theme.borderColor}`}>
                        <WatchOrderDisplay items={data.watchOrder} theme={theme} />
                        <h3 className={`text-xl font-bold mt-6 ${theme.accentColor}`}>Studio: <span className={theme.textColor}>{data.studio}</span></h3>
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