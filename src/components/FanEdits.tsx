import React, { useState } from 'react';
import { AnimeTheme } from '../types';
import { LinkIcon } from './icons';

export interface FanEdit {
    id: number;
    title: string;
    url: string;
    author: string;
}

interface FanEditsProps {
    animeTitle: string;
    isAdmin: boolean;
    theme: AnimeTheme;
    initialEdits: FanEdit[];
}

const FanEdits: React.FC<FanEditsProps> = ({ animeTitle, isAdmin, theme, initialEdits }) => {
    const [edits, setEdits] = useState(initialEdits);
    const [title, setTitle] = useState('');
    const [url, setUrl] = useState('');

    const handleAddEdit = (e: React.FormEvent) => {
        e.preventDefault();
        if (title.trim() && url.trim()) {
            const newEdit = {
                id: Date.now(),
                title,
                url,
                author: 'Admin'
            };
            setEdits([newEdit, ...edits]);
            setTitle('');
            setUrl('');
        }
    };

    return (
        <div className={`p-4 rounded-lg bg-black/20 border ${theme.borderColor}`}>
            <h3 className={`text-2xl font-bold mb-4 ${theme.accentColor}`}>Fan Edits for {animeTitle}</h3>

            {isAdmin && (
                <form onSubmit={handleAddEdit} className={`mb-8 p-4 border rounded-lg ${theme.borderColor} bg-black/20`}>
                    <h4 className="text-lg font-semibold mb-2">Admin: Add New Edit Link</h4>
                    <div className="flex flex-col gap-4">
                        <input
                            type="text"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                            placeholder="Edit Title"
                            className={`p-2 bg-black/30 rounded-lg focus:outline-none focus:ring-2 ${theme.borderColor} ${theme.textColor}`}
                        />
                        <input
                            type="url"
                            value={url}
                            onChange={e => setUrl(e.target.value)}
                            placeholder="https://example.com/video"
                            className={`p-2 bg-black/30 rounded-lg focus:outline-none focus:ring-2 ${theme.borderColor} ${theme.textColor}`}
                        />
                        <button type="submit" className={`px-4 py-2 rounded-lg ${theme.highlightColor.replace('bg-','bg-opacity-50 bg-')} hover:bg-opacity-100 transition-colors btn-aura self-start`}>
                            Add Link
                        </button>
                    </div>
                </form>
            )}

            <div className="space-y-4">
                {edits && edits.length > 0 ? (
                    edits.map(edit => (
                        <div key={edit.id} className={`p-3 rounded-lg flex items-center justify-between bg-black/20 border ${theme.borderColor}`}>
                            <div>
                                <h5 className={`font-semibold ${theme.textColor}`}>{edit.title}</h5>
                                <p className={`text-sm ${theme.secondaryTextColor}`}>by {edit.author}</p>
                            </div>
                            <a href={edit.url} target="_blank" rel="noopener noreferrer" className="p-2 rounded-full hover:bg-white/10 transition-colors">
                                <LinkIcon className={`w-6 h-6 ${theme.accentColor}`} />
                            </a>
                        </div>
                    ))
                ) : (
                    <p className={theme.secondaryTextColor}>No fan edits found for this anime yet.</p>
                )}
            </div>
        </div>
    );
};

export default FanEdits;
