/**
 * TagAutocomplete Component
 * Multi-select tag input with autocomplete from existing tags
 * Allows creation of new tags and displays selected tags as removable chips
 */

'use client';

import * as React from 'react';
import { X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export interface TagAutocompleteProps {
  value: string[];
  onChange: (tags: string[]) => void;
  disabled?: boolean;
  placeholder?: string;
}

const TagAutocomplete = React.forwardRef<HTMLInputElement, TagAutocompleteProps>(
  ({ value = [], onChange, disabled, placeholder = 'Add tags...' }, ref) => {
    const [inputValue, setInputValue] = React.useState('');
    const [suggestions, setSuggestions] = React.useState<string[]>([]);
    const [allTags, setAllTags] = React.useState<string[]>([]);
    const [showSuggestions, setShowSuggestions] = React.useState(false);
    const [isLoading, setIsLoading] = React.useState(false);
    const containerRef = React.useRef<HTMLDivElement>(null);

    // Fetch existing tags on mount
    React.useEffect(() => {
      const fetchTags = async () => {
        try {
          setIsLoading(true);
          const response = await fetch('/api/content/tags');
          if (response.ok) {
            const data = await response.json();
            setAllTags(data.data || []);
          }
        } catch (error) {
          console.error('Error fetching tags:', error);
        } finally {
          setIsLoading(false);
        }
      };

      fetchTags();
    }, []);

    // Filter tags based on input
    React.useEffect(() => {
      if (inputValue.trim()) {
        const filtered = allTags
          .filter((tag) =>
            tag.toLowerCase().includes(inputValue.toLowerCase()) &&
            !value.includes(tag)
          )
          .slice(0, 5);
        setSuggestions(filtered);
      } else {
        setSuggestions([]);
      }
    }, [inputValue, allTags, value]);

    // Handle clicks outside to close suggestions
    React.useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
          setShowSuggestions(false);
        }
      };

      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const handleAddTag = (tag: string) => {
      const trimmedTag = tag.trim();
      if (trimmedTag && !value.includes(trimmedTag)) {
        onChange([...value, trimmedTag]);
        setInputValue('');
        setSuggestions([]);
        setShowSuggestions(false);
      }
    };

    const handleRemoveTag = (tagToRemove: string) => {
      onChange(value.filter((tag) => tag !== tagToRemove));
    };

    const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Enter' && inputValue.trim()) {
        event.preventDefault();
        handleAddTag(inputValue);
      } else if (event.key === 'Backspace' && !inputValue && value.length > 0) {
        handleRemoveTag(value[value.length - 1]);
      } else if (event.key === 'Escape') {
        setShowSuggestions(false);
      }
    };

    const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      setInputValue(event.target.value);
      setShowSuggestions(true);
    };

    return (
      <div ref={containerRef} className="relative w-full">
        <div className="min-h-[2.5rem] w-full rounded-md border border-input bg-background px-3 py-2
                        focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2
                        sm:min-h-[3rem]">
          <div className="flex flex-wrap gap-2">
            {value.map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="flex items-center gap-1 pr-1
                           sm:pr-1.5"
              >
                <span className="text-xs
                                 sm:text-sm">{tag}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  disabled={disabled}
                  aria-label={`Remove ${tag} tag`}
                  className="ml-1 rounded-sm hover:bg-secondary-foreground/20 focus:outline-none focus:ring-1 focus:ring-ring
                             sm:ml-1.5"
                >
                  <X className="h-3 w-3
                                 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                </button>
              </Badge>
            ))}
            <Input
              ref={ref}
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              onFocus={() => setShowSuggestions(true)}
              placeholder={value.length === 0 ? placeholder : ''}
              disabled={disabled || isLoading}
              className="min-w-[120px] flex-1 border-0 bg-transparent p-0 text-sm shadow-none focus-visible:ring-0 focus-visible:ring-offset-0
                         sm:min-w-[150px] sm:text-base"
            />
          </div>
        </div>

        {showSuggestions && suggestions.length > 0 && (
          <div className="absolute z-10 mt-1 w-full rounded-md border border-input bg-popover shadow-md
                          sm:mt-2">
            <ul className="max-h-60 overflow-auto p-1
                           sm:p-2"
                role="listbox"
                aria-label="Tag suggestions">
              {suggestions.map((tag) => (
                <li key={tag}>
                  <button
                    type="button"
                    onClick={() => handleAddTag(tag)}
                    className="w-full rounded-sm px-2 py-1.5 text-left text-sm hover:bg-accent focus:bg-accent focus:outline-none
                               sm:px-3 sm:py-2 sm:text-base"
                    role="option"
                    aria-selected="false"
                  >
                    {tag}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }
);

TagAutocomplete.displayName = 'TagAutocomplete';

export { TagAutocomplete };
