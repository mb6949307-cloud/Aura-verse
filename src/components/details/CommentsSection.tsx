import React, { useState, useEffect } from 'react';
import { User, AnimeTheme } from '../../types';
import { UserCircleIcon } from '../icons';

interface CommentsSectionProps {
    animeTitle: string;
    user: User | null;
    theme: AnimeTheme;
}

type Comment = {
    username: string;
    text: string;
    timestamp: number;
};

const CommentsSection: React.FC<CommentsSectionProps> = ({ animeTitle, user, theme }) => {
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState('');

    useEffect(() => {
        const storedComments = localStorage.getItem(`animeverse-comments-${animeTitle}`);
        if (storedComments) {
            setComments(JSON.parse(storedComments));
        }
    }, [animeTitle]);

    const handleCommentSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!user || !newComment.trim()) return;

        const comment: Comment = {
            username: user.username,
            text: newComment.trim(),
            timestamp: Date.now(),
        };

        const updatedComments = [comment, ...comments];
        setComments(updatedComments);
        localStorage.setItem(`animeverse-comments-${animeTitle}`, JSON.stringify(updatedComments));
        setNewComment('');
    };
    
    return (
         <div className="mt-6">
            <h3 className={`text-xl font-bold mb-3 ${theme.accentColor}`}>Comments Section</h3>
            {user ? (
                 <form onSubmit={handleCommentSubmit} className="mb-6">
                    <textarea
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        placeholder="Share your thoughts..."
                        className={`w-full p-3 bg-black/30 rounded-lg focus:outline-none focus:ring-2 ${theme.borderColor} ${theme.textColor} h-24 resize-none`}
                    />
                    <button type="submit" disabled={!newComment.trim()} className={`mt-2 px-4 py-2 rounded-lg ${theme.highlightColor.replace('bg-','bg-opacity-50 bg-')} hover:bg-opacity-100 transition-colors btn-aura disabled:opacity-50 disabled:cursor-not-allowed`}>
                        Post Comment
                    </button>
                </form>
            ) : (
                <p className={`mb-6 p-3 text-center rounded-lg bg-black/20 border ${theme.borderColor} ${theme.secondaryTextColor}`}>
                    Please log in to post comments and rate this series.
                </p>
            )}
           
            <div className="space-y-4">
                {comments.length > 0 ? (
                    comments.map((comment) => (
                        <div key={comment.timestamp} className={`p-4 rounded-lg bg-black/20 border ${theme.borderColor}`}>
                            <div className="flex items-center gap-3 mb-2">
                                <UserCircleIcon className={`w-6 h-6 ${theme.accentColor}`} />
                                <span className={`font-bold ${theme.textColor}`}>{comment.username}</span>
                                <span className="text-xs text-gray-500">{new Date(comment.timestamp).toLocaleString()}</span>
                            </div>
                            <p className={theme.secondaryTextColor}>{comment.text}</p>
                        </div>
                    ))
                ) : (
                    <p className={theme.secondaryTextColor}>No comments yet. Be the first to share your thoughts!</p>
                )}
            </div>
        </div>
    );
};

export default CommentsSection;
