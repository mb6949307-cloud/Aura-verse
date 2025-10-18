import React from 'react';
import { Quote, AnimeTheme } from '../../types';

interface QuotesDisplayProps {
    quotes: Quote[];
    theme: AnimeTheme;
}

const QuotesDisplay: React.FC<QuotesDisplayProps> = ({ quotes, theme }) => (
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

export default QuotesDisplay;