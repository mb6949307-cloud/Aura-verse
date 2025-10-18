import React, { useState, useEffect, useRef } from 'react';
import { AnimeTheme } from '../../types';
import { SparklesIcon } from '../icons';
import { askGeminiAboutAnime } from '../../services/geminiService';

interface GeminiChatProps {
    animeTitle: string;
    theme: AnimeTheme;
    onClose: () => void;
}

const GeminiChat: React.FC<GeminiChatProps> = ({ animeTitle, theme, onClose }) => {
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

export default GeminiChat;