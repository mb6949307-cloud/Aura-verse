
import React, { useState } from 'react';
import { SearchIcon } from './icons';

interface SearchBarProps {
  onSearch: (query: string) => void;
  isLoading: boolean;
  theme: {
    accentColor: string;
    borderColor: string;
    auraColor: string;
  };
}

const SearchBar: React.FC<SearchBarProps> = ({ onSearch, isLoading, theme }) => {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full max-w-2xl mx-auto">
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Enter an anime title..."
        disabled={isLoading}
        className={`w-full py-4 pl-6 pr-16 text-lg bg-black/30 backdrop-blur-sm rounded-full focus:outline-none transition-all duration-300 ${theme.borderColor} border-2 ${theme.accentColor.replace('text-', 'placeholder-')} placeholder-opacity-50 focus:ring-4 focus:ring-opacity-50`}
        style={{
          boxShadow: `0 0 20px ${theme.auraColor}`,
          '--tw-ring-color': theme.auraColor.replace('rgba(','').replace(')','').split(',').slice(0,3).join(',')
        } as React.CSSProperties}
      />
      <button
        type="submit"
        disabled={isLoading}
        className={`absolute inset-y-0 right-0 flex items-center justify-center w-16 h-16 rounded-full transition-colors duration-300 ${isLoading ? 'cursor-not-allowed' : 'hover:bg-white/10'}`}
      >
        {isLoading ? (
          <div className="w-6 h-6 border-2 border-t-transparent border-white rounded-full animate-spin"></div>
        ) : (
          <SearchIcon className={`w-7 h-7 ${theme.accentColor}`} />
        )}
      </button>
    </form>
  );
};

export default SearchBar;
