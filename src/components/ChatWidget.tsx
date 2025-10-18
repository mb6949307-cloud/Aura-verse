
import React, { useState, useRef, useEffect } from 'react';
import { AnimeTheme } from '../types';
import { ChatBubbleIcon, SparklesIcon } from './icons';
import { askGeneralQuestion } from '../services/geminiService';

const ChatWidget: React.FC<{ theme: AnimeTheme }> = ({ theme }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState<{ role: 'user' | 'model'; text: string }[]>([
        { role: 'model', text: 'Hi! I\'m Aura, your anime assistant. How can I help you today?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages, isOpen]);

    const handleSend = async () => {
        if (!input.trim() || isLoading) return;
        const userMessage = { role: 'user' as const, text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        const response = await askGeneralQuestion(input);
        const modelMessage = { role: 'model' as const, text: response };
        setMessages(prev => [...prev, modelMessage]);
        setIsLoading(false);
    };
    
    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className={`fixed bottom-6 left-6 z-40 w-16 h-16 rounded-full flex items-center justify-center border-2 ${theme.borderColor} bg-black/50 backdrop-blur-md hover:scale-110 transition-transform btn-aura`}
                style={{ boxShadow: `0 0 20px ${theme.auraColor}`, '--aura-color': theme.auraColor } as React.CSSProperties}
                title="Ask Aura"
            >
                <ChatBubbleIcon className={`w-8 h-8 ${theme.accentColor}`} />
            </button>
        );
    }

    return (
        <div className={`fixed bottom-6 left-6 z-40 w-full max-w-md h-[70vh] flex flex-col rounded-2xl border-2 ${theme.borderColor} bg-black/50 backdrop-blur-xl p-4 shadow-2xl transition-all duration-500`}
             style={{ boxShadow: `0 0 40px ${theme.auraColor}` }}>
            <div className="flex items-center border-b-2 pb-3 mb-4" style={{ borderColor: theme.auraColor }}>
                <SparklesIcon className={`w-8 h-8 mr-3 ${theme.accentColor}`} />
                <h3 className={`font-orbitron text-2xl ${theme.accentColor}`}>Aura Assistant</h3>
                <button onClick={() => setIsOpen(false)} className="ml-auto text-3xl text-white/50 hover:text-white">&times;</button>
            </div>
            <div className="flex-1 overflow-y-auto pr-2 space-y-4">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs md:max-w-sm px-4 py-2 rounded-xl ${msg.role === 'user' ? `bg-indigo-600/50 ${theme.textColor}` : `bg-black/30 ${theme.secondaryTextColor}`}`}>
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
            <div className="mt-4">
                <form onSubmit={(e) => { e.preventDefault(); handleSend(); }} className="flex gap-2">
                    <input
                        type="text"
                        value={input}
                        onChange={e => setInput(e.target.value)}
                        placeholder="Ask about any anime..."
                        className={`flex-1 p-3 bg-black/30 rounded-lg focus:outline-none focus:ring-2 ${theme.borderColor} ${theme.textColor}`}
                    />
                    <button type="submit" disabled={isLoading} className={`px-5 py-2 rounded-lg ${theme.highlightColor.replace('bg-','bg-opacity-50 bg-')} hover:bg-opacity-100 transition-colors btn-aura`}>Send</button>
                </form>
            </div>
        </div>
    );
};
export default ChatWidget;