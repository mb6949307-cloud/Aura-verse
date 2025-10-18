import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimeData, AnimeTheme, User } from './types';
import { ANIME_THEMES, POPULAR_ANIME_LIST, GENRE_LIST, UPCOMING_ANIME_LIST } from './constants';
import { fetchAnimeGuide, fetchWeeklyUpdates } from './services/geminiService';
import SearchBar from './components/SearchBar';
import AnimeDetails from './components/AnimeDetails';
import ReloadPrompt from './components/ReloadPrompt';
import { InfoIcon, VolumeOffIcon, VolumeUpIcon, BookOpenIcon } from './components/icons';
import { useSound } from './hooks/useSound';
import UserProfile from './components/UserProfile';
import ChatWidget from './components/ChatWidget';
import StarfieldCanvas from './components/StarfieldCanvas';
import AboutModal from './components/AboutModal';

const useUserProfile = () => {
    const [favoriteThemeKey, setFavoriteThemeKey] = useState<string | null>(() => localStorage.getItem('animeverse-favorite-theme'));
    const [lastViewedThemeKey, setLastViewedThemeKey] = useState<string | null>(() => localStorage.getItem('animeverse-last-viewed'));

    const setFavorite = (key: string) => {
        setFavoriteThemeKey(key);
        localStorage.setItem('animeverse-favorite-theme', key);
    };

    const setLastViewed = (key: string) => {
        setLastViewedThemeKey(key);
        localStorage.setItem('animeverse-last-viewed', key);
    };

    return { favoriteThemeKey, lastViewedThemeKey, setFavorite, setLastViewed };
};


const getParticleElements = (theme: AnimeTheme) => {
    const themeKey = theme.name.toLowerCase().replace(/:/g, '').replace(' ', '-');
    switch (themeKey) {
        case 'naruto':
            return Array.from({ length: 15 }).map((_, i) => (
                <div key={i} className="particle" style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, animationDelay: `${Math.random() * 8}s` }}/>
            ));
        case 'bleach':
             return Array.from({ length: 50 }).map((_, i) => (
                <div key={i} className="particle" style={{ left: `${Math.random() * 100}%`, animationDelay: `${Math.random() * 15}s`, animationDuration: `${5 + Math.random() * 10}s` }}/>
            ));
        case 'dragon-ball':
            return Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="particle" style={{ left: `${10 + Math.random() * 80}%`, top: `${10 + Math.random() * 80}%`, animationDelay: `${Math.random() * 0.5}s` }}/>
            ));
        case 'one-piece':
            return Array.from({ length: 25 }).map((_, i) => {
                const isBreeze = i < 5;
                return <div key={i} className={`particle ${isBreeze ? 'breeze' : 'sparkle'}`} style={{ left: isBreeze ? '-50%' : `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, animationDelay: `${Math.random() * 12}s`, animationDuration: isBreeze ? `${8 + Math.random() * 8}s` : `${3 + Math.random() * 4}s` }}/>
            });
        case 'jujutsu-kaisen':
            return Array.from({ length: 10 }).map((_, i) => (
                <div key={i} className="particle" style={{ left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`, animationDelay: `${Math.random() * 10}s` }}/>
            ));
        default:
            return null;
    }
}

const AuraBackground: React.FC<{ theme: AnimeTheme }> = ({ theme }) => {
    const auraRef = useRef<HTMLDivElement>(null);
    const particleThemeName = theme.name.toLowerCase().replace(/:/g, '').replace(/ /g, '-');

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            if (auraRef.current) {
                const { clientX, clientY } = e;
                auraRef.current.style.transform = `translate(${clientX - auraRef.current.offsetWidth / 2}px, ${clientY - auraRef.current.offsetHeight / 2}px)`;
            }
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);

    return (
      <div className="fixed inset-0 -z-20 overflow-hidden">
        <StarfieldCanvas />
        <div className={`absolute inset-0 bg-gradient-to-br ${theme.bgGradient} opacity-90`}></div>
        <div 
          ref={auraRef}
          className="fixed w-96 h-96 rounded-full blur-3xl opacity-30 animate-pulse transition-transform duration-500 ease-out"
          style={{ backgroundColor: theme.auraColor, animationDuration: '6s' }}
        ></div>
        <div className={`particles particles-${particleThemeName}`}>
            {getParticleElements(theme)}
        </div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAzMiAzMiIgd2lkdGg9IjMyIiBoZWlnaHQ9IjMyIiBmaWxsPSJub25lIiBzdHJva2U9InJnYmEoMjU1LDI1NSwyOTNSwwLjA1kiPjxwYXRoIGQ9Ik0wIC41SDMybTAtMTB2MjFNMTYgMzJWMTYiLz48L3N2Zz4=')]"></div>
      </div>
    );
};

const WeeklyUpdates: React.FC<{ theme: AnimeTheme }> = ({ theme }) => {
    const [updates, setUpdates] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const getUpdates = async () => {
            setIsLoading(true);
            try {
                const result = await fetchWeeklyUpdates();
                setUpdates(result.split('\n').filter(line => line.trim() !== ''));
            } catch (error) {
                setUpdates([]);
            } finally {
                setIsLoading(false);
            }
        };
        getUpdates();
    }, []);

    if (isLoading) return <div className="h-24 mt-8 flex justify-center items-center"><div className="w-6 h-6 border-2 border-t-transparent border-white/50 rounded-full animate-spin"></div></div>;
    if (updates.length === 0) return null;

    return (
        <div className={`mt-10 p-4 border-t-2 ${theme.borderColor} border-dashed`}>
            <h3 className={`font-orbitron text-lg text-center mb-4 ${theme.accentColor}`}>Weekly Aura Updates</h3>
            <div className="text-left max-w-md mx-auto space-y-2 text-gray-300">
                {updates.map((line, index) => <p key={index}>{line}</p>)}
            </div>
        </div>
    );
};

const AnimeCard: React.FC<{ anime: typeof POPULAR_ANIME_LIST[0], onSearch: (query: string) => void }> = ({ anime, onSearch }) => {
    const theme = ANIME_THEMES[anime.themeKey] || ANIME_THEMES.default;
    return (
        <button
            onClick={() => onSearch(anime.name)}
            className={`p-4 rounded-lg text-left border bg-black/30 backdrop-blur-sm anime-card ${theme.borderColor}`}
            style={{ '--aura-color': theme.auraColor } as React.CSSProperties}
        >
            <h3 className={`text-xl font-bold font-orbitron ${theme.accentColor}`}>{anime.name}</h3>
            <p className={`mt-2 text-sm h-10 ${theme.secondaryTextColor}`}>{anime.description}</p>
            <div className={`mt-3 pt-3 border-t ${theme.borderColor} border-opacity-50 flex justify-between text-xs ${theme.textColor}`}>
                <span><BookOpenIcon className="w-4 h-4 inline -mt-1 mr-1" /> {anime.source}</span>
                <span>{anime.episodes} Episodes</span>
                <span>{anime.arcs} Arcs</span>
            </div>
        </button>
    );
};

const UpcomingCard: React.FC<{ anime: typeof UPCOMING_ANIME_LIST[0] }> = ({ anime }) => (
    <div 
        className="p-4 rounded-lg text-left border bg-black/40 backdrop-blur-sm relative overflow-hidden group transition-all duration-300 hover:border-indigo-400/50 border-indigo-500/30"
        style={{'--aura-color': 'rgba(129, 140, 248, 0.5)' } as React.CSSProperties}>
        <img src={anime.imageUrl} alt={anime.name} className="absolute inset-0 w-full h-full object-cover opacity-20 group-hover:opacity-30 transition-opacity duration-300 -z-10" />
        <div className="relative z-10">
            <h4 className="text-lg font-bold text-indigo-300">{anime.name}</h4>
            <p className="text-sm text-gray-400 mt-1 h-10 overflow-hidden">{anime.description}</p>
            <div className="mt-2 text-xs flex justify-between items-center">
                <span className="px-2 py-1 bg-indigo-500/20 text-indigo-300 rounded font-semibold">{anime.type} - {anime.studio}</span>
                <span className="font-semibold text-gray-300">{anime.releaseInfo}</span>
            </div>
        </div>
    </div>
);

const WelcomeScreen: React.FC<{ onSearch: (query: string) => void, isLoading: boolean, theme: AnimeTheme, onShowAbout: () => void }> = ({ onSearch, isLoading, theme, onShowAbout }) => {
    const [selectedGenre, setSelectedGenre] = useState('All');

    const filteredAnime = selectedGenre === 'All'
        ? POPULAR_ANIME_LIST
        : POPULAR_ANIME_LIST.filter(anime => anime.genres.includes(selectedGenre));
    
    return (
        <div className="text-center w-full">
            <h1 className="font-orbitron text-6xl md:text-8xl font-extrabold text-white drop-shadow-lg" style={{ textShadow: `0 0 20px ${theme.auraColor}` }}>
                Anime Verse
            </h1>
            <p className="mt-2 text-lg text-gray-400">Your Ultimate Anime & Donghua Companion</p>
            <p className="mt-4 mb-12 text-xl md:text-2xl text-gray-300">Canon, filler, watch orders, and community insights—all in one place.</p>
            <SearchBar onSearch={onSearch} isLoading={isLoading} theme={theme} />
            
            <div className="mt-12 max-w-6xl mx-auto">
                <div className="flex justify-center flex-wrap gap-2 mb-6">
                    {GENRE_LIST.map(genre => (
                        <button key={genre} onClick={() => setSelectedGenre(genre)} className={`px-4 py-1.5 text-sm rounded-full transition-colors duration-300 ${selectedGenre === genre ? `bg-indigo-500/80 text-white shadow-lg` : `bg-black/30 hover:bg-white/10 text-gray-300`}`}>
                            {genre}
                        </button>
                    ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {filteredAnime.map(anime => (
                        <AnimeCard key={anime.name} anime={anime} onSearch={onSearch} />
                    ))}
                </div>
            </div>

            <div className="mt-12 max-w-4xl mx-auto">
                <h3 className={`font-orbitron text-2xl text-center mb-6 ${theme.accentColor}`}>Highly Anticipated</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {UPCOMING_ANIME_LIST.map(anime => (
                        <UpcomingCard key={anime.name} anime={anime} />
                    ))}
                </div>
            </div>

            <WeeklyUpdates theme={theme} />

            <footer className="mt-12 pt-6 border-t border-dashed border-white/10 text-center text-gray-500 text-sm">
                <button onClick={onShowAbout} className="hover:text-white transition-colors">
                    About Anime Verse
                </button>
            </footer>
        </div>
    );
};

const SplashScreen: React.FC = () => (
    <div className="fixed inset-0 bg-black flex flex-col items-center justify-center z-50 splash-screen">
        <div className="text-center opacity-0 splash-content">
            <h1 className="font-orbitron text-5xl text-white">Anime Verse</h1>
            <p className="mt-4 text-xl text-gray-400">The Ultimate Anime & Donghua Companion</p>
        </div>
    </div>
);

const ThemedAuraLoader: React.FC<{ theme: AnimeTheme; message: string }> = ({ theme, message }) => {
    let loaderAnimation;
    let dialogue = "The sacred texts are vast and complex.";

    switch (theme.name) {
        case 'Naruto':
            loaderAnimation = <div className="loader-naruto"><div className="rasengan"></div></div>;
            dialogue = '"Believe it!" - Naruto is gathering chakra...';
            break;
        case 'Dragon Ball':
            loaderAnimation = (
                <div className="loader-dragon-ball relative flex items-center justify-center">
                    <div className="ki-charge">
                        {Array.from({ length: 20 }).map((_, i) => (
                            <div key={i} className="ki-spark" style={{
                                top: '50%', left: '50%',
                                height: `${Math.random() * 50 + 50}px`,
                                transformOrigin: 'top center',
                                '--angle': `${i * 18}deg`
                            } as React.CSSProperties}></div>
                        ))}
                    </div>
                </div>
            );
            dialogue = '"HAAAA..." - Charging Ki for a Kamehameha!';
            break;
        case 'Jujutsu Kaisen':
            loaderAnimation = (
                <div className="loader-jujutsu-kaisen">
                    <div className="cursed-energy">
                        <div className="spark" style={{ transform: 'rotate(45deg)' }}></div>
                        <div className="spark" style={{ transform: 'rotate(-45deg)', animationDelay: '-0.75s' }}></div>
                    </div>
                </div>
            );
            dialogue = '"Throughout heaven and earth..." - Unveiling a Domain Expansion...';
            break;
        default:
            loaderAnimation = (
                <div className="loader-default">
                    <div className="swirl swirl-1"></div>
                    <div className="swirl swirl-2"></div>
                    <div className="glow"></div>
                </div>
            );
            break;
    }

    return (
        <div className="themed-loader-container text-center" style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>
            <div className="loader-animation">{loaderAnimation}</div>
            <p className="mt-8 text-2xl font-orbitron">{message}</p>
            <p className="text-gray-400">{dialogue}</p>
        </div>
    );
};

const loadingMessages = [
    "✨ Summoning your anime timeline...",
    "⚡ Gathering aura data...",
    "🌀 Analyzing chakra flow...",
    "🔥 Consulting ancient scrolls...",
    "💫 Accessing the Soul Society's records...",
];

const App: React.FC = () => {
    const [showSplash, setShowSplash] = useState(true);
    const [animeData, setAnimeData] = useState<AnimeData | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastFailedQuery, setLastFailedQuery] = useState<string | null>(null);
    const [theme, setTheme] = useState<AnimeTheme>(ANIME_THEMES.default);
    const [loadingMessage, setLoadingMessage] = useState(loadingMessages[0]);
    const [isOffline, setIsOffline] = useState(false);
    const { favoriteThemeKey, lastViewedThemeKey, setFavorite, setLastViewed } = useUserProfile();
    const [isMuted, setIsMuted] = useState(true);
    const [user, setUser] = useState<User | null>(() => {
        const storedUser = localStorage.getItem('animeverse-user');
        return storedUser ? JSON.parse(storedUser) : null;
    });
    const [showAboutModal, setShowAboutModal] = useState(false);

    useSound(theme.audioSrc, isMuted);

    const handleLogin = (loggedInUser: User) => {
        setUser(loggedInUser);
        localStorage.setItem('animeverse-user', JSON.stringify(loggedInUser));
    };

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem('animeverse-user');
    };

    useEffect(() => {
        const initialThemeKey = favoriteThemeKey || lastViewedThemeKey;
        if (initialThemeKey && ANIME_THEMES[initialThemeKey]) {
            setTheme(ANIME_THEMES[initialThemeKey]);
        }
    }, [favoriteThemeKey, lastViewedThemeKey]);

    useEffect(() => {
        const timer = setTimeout(() => setShowSplash(false), 3000);
        return () => clearTimeout(timer);
    }, []);

    useEffect(() => {
        let interval: number;
        if (isLoading) {
            interval = window.setInterval(() => {
                setLoadingMessage(prev => loadingMessages[(loadingMessages.indexOf(prev) + 1) % loadingMessages.length]);
            }, 1500);
        }
        return () => window.clearInterval(interval);
    }, [isLoading]);
    
    const handleSearch = useCallback(async (query: string) => {
        setIsLoading(true);
        setError(null);
        setLastFailedQuery(null);
        setAnimeData(null);
        setIsOffline(false);

        const animeKey = POPULAR_ANIME_LIST.find(a => a.name.toLowerCase() === query.toLowerCase())?.themeKey || query.toLowerCase().replace(/:/g, '').split(' ')[0];
        const newTheme = ANIME_THEMES[animeKey] || ANIME_THEMES.default;
        setTheme(newTheme);
        setLastViewed(animeKey);
        setLoadingMessage(loadingMessages[0]);

        const cacheKey = `animeverse-cache-${query.toLowerCase()}`;
        const cachedItem = localStorage.getItem(cacheKey);
        if (cachedItem) {
            const { data, timestamp } = JSON.parse(cachedItem);
            if (Date.now() - timestamp < 86400000 * 7) { // 7 day cache
                setAnimeData(data);
                setIsOffline(true);
                setIsLoading(false);
                return;
            }
        }
        
        try {
            const data = await fetchAnimeGuide(query);
            setAnimeData(data);
            localStorage.setItem(cacheKey, JSON.stringify({ data, timestamp: Date.now() }));
        } catch (err) {
            setError((err as Error).message);
            setLastFailedQuery(query);
        } finally {
            setIsLoading(false);
        }
    }, [setLastViewed]);

    const handleSetFavorite = () => {
        if(animeData) {
            const animeKey = Object.keys(ANIME_THEMES).find(key => ANIME_THEMES[key].name.toLowerCase() === animeData.title.toLowerCase());
            if(animeKey) {
                setFavorite(animeKey);
                setTheme(ANIME_THEMES[animeKey]);
                alert(`${animeData.title} has been set as your Favorite Aura!`);
            }
        }
    }
    
    const handleReset = () => {
        setAnimeData(null);
        setError(null);
        setLastFailedQuery(null);
        const initialThemeKey = favoriteThemeKey || 'default';
        setTheme(ANIME_THEMES[initialThemeKey]);
        setIsOffline(false);
    }

    const handleRetry = () => {
        if (lastFailedQuery) {
            handleSearch(lastFailedQuery);
        }
    };

    if (showSplash) return <SplashScreen />;

    return (
        <>
            <AuraBackground theme={theme} />
            <div className="aura-background-blur" style={{ backgroundImage: animeData ? `url(${animeData.imageUrl})` : 'none', opacity: animeData ? 1 : 0 }}></div>
            <button 
                onClick={() => setIsMuted(!isMuted)} 
                className="fixed top-4 right-4 z-20 p-2 bg-black/30 rounded-full border border-white/20 hover:bg-white/10 transition-all btn-aura"
                style={{ '--aura-color': theme.auraColor } as React.CSSProperties}
                title={isMuted ? "Unmute Sound" : "Mute Sound"}
            >
                {isMuted ? <VolumeOffIcon className="w-6 h-6 text-white/70" /> : <VolumeUpIcon className="w-6 h-6 text-white" />}
            </button>
            <UserProfile user={user} onLogin={handleLogin} onLogout={handleLogout} theme={theme} />
            <div className="relative min-h-screen text-white flex flex-col items-center justify-center p-4 app-container">
                {animeData ? (
                    <div className="w-full">
                        <button onClick={handleReset} className="font-orbitron fixed top-4 left-4 px-4 py-2 bg-black/30 rounded-lg border border-white/20 hover:bg-white/10 transition-all z-20 btn-aura" style={{ '--aura-color': theme.auraColor } as React.CSSProperties}>
                          &larr; New Search
                        </button>
                        <AnimeDetails data={animeData} theme={theme} isOffline={isOffline} onSelectRelated={handleSearch} onSetFavorite={handleSetFavorite} user={user} />
                    </div>
                ) : (
                    <div className="w-full max-w-6xl">
                        {isLoading ? (
                            <ThemedAuraLoader theme={theme} message={loadingMessage} />
                        ) : error ? (
                             <div className="text-center p-8 bg-red-900/30 border-2 border-red-500/50 rounded-lg max-w-lg mx-auto">
                                <InfoIcon className="w-12 h-12 text-red-400 mx-auto mb-4" />
                                <h2 className="text-2xl font-bold text-red-300 mb-2">Summoning Failed</h2>
                                <p className="text-red-200 mb-6">{error}</p>
                                <div className="flex justify-center gap-4">
                                    {lastFailedQuery && (
                                        <button onClick={handleRetry} className="px-6 py-2 bg-red-500/50 text-white rounded-lg hover:bg-red-500/70 transition-colors btn-aura">
                                            Retry
                                        </button>
                                    )}
                                    <button onClick={handleReset} className="px-6 py-2 bg-gray-500/50 text-white rounded-lg hover:bg-gray-500/70 transition-colors btn-aura">
                                        New Search
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <WelcomeScreen onSearch={handleSearch} isLoading={isLoading} theme={theme} onShowAbout={() => setShowAboutModal(true)} />
                        )}
                    </div>
                )}
            </div>
            {!animeData && <ChatWidget theme={theme} />}
            {showAboutModal && <AboutModal theme={theme} onClose={() => setShowAboutModal(false)} />}
            <ReloadPrompt />
        </>
    );
};

export default App;
