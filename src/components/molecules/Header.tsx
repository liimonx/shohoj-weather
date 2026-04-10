import { useState, KeyboardEvent, useRef, useEffect } from 'react';
import { useLocationSearch } from '@hooks/useLocationSearch';
import { Button, Card, Icon, Navbar, Nav, NavItem } from '@shohojdhara/atomix';
// Removing Header.css import

interface HeaderProps {
  location: string;
  onLocationChange: (location: string) => void;
  onOpenSidebar: () => void;
}

export function Header({ location, onLocationChange, onOpenSidebar }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState(-1);
  const { data: locations = [] } = useLocationSearch(searchQuery);
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      onLocationChange(searchQuery.trim());
      setIsSearchOpen(false);
      setSearchQuery('');
      setFocusedIndex(-1);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      if (focusedIndex >= 0 && locations[focusedIndex]) {
        handleSelectLocation(locations[focusedIndex].name);
      } else {
        handleSearch();
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setFocusedIndex(prev => (prev < locations.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setFocusedIndex(prev => (prev > 0 ? prev - 1 : 0));
    } else if (e.key === 'Escape') {
      setIsSearchOpen(false);
      setFocusedIndex(-1);
    }
  };

  const handleSelectLocation = (loc: string) => {
    onLocationChange(loc);
    setIsSearchOpen(false);
    setSearchQuery('');
    setFocusedIndex(-1);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchOpen(false);
        setFocusedIndex(-1);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (isSearchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isSearchOpen]);

  return (
    <Navbar
      glass
      brand={
        <div className="u-flex u-items-center u-gap-3">
          <Icon name="CloudSun" size={40} className="u-text-primary u-opacity-90" />
          <h1 className="u-fs-2xl u-font-bold u-m-0 u-none u-block-sm">Shohoj Weather</h1>
        </div>
      }
      className="u-mb-6 u-rounded-lg"
    >
      <Nav alignment="end" className="u-items-center u-gap-3">
        <NavItem>
          <div className="u-relative" ref={searchRef}>
            <Button
              variant="outline"
              iconName="MapPin"
              iconPosition="start"
              className="u-px-4"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              aria-expanded={isSearchOpen}
              aria-haspopup="listbox"
              aria-controls="location-search-results"
              aria-label={`Current location: ${location}. Click to change.`}
            >
              <span className="u-none u-inline-md u-ms-1">{location}</span>
              <Icon name="CaretDown" size={14} className={`u-ms-2 ${isSearchOpen ? 'u-rotate-180' : ''}`} style={{ transition: 'transform 0.2s' }} />
            </Button>

            {isSearchOpen && (
              <Card glass className="u-absolute u-z-modal u-p-3 u-mt-2 u-shadow-lg" style={{ right: 0, top: '100%', minWidth: '300px' }}>
                <div className="u-flex u-gap-2 u-mb-2">
                  <div className="u-flex-1 u-relative">
                    <input
                      ref={inputRef}
                      type="text"
                      className="u-w-100 u-p-2 u-rounded u-border u-border-secondary-subtle u-bg-surface u-text-primary u-focus:u-border-primary u-focus:u-shadow-sm"
                      style={{ color: 'inherit' }}
                      placeholder="Search location..."
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                        setFocusedIndex(-1);
                      }}
                      onKeyDown={handleKeyDown}
                      aria-label="Search for a location"
                      aria-autocomplete="list"
                      aria-controls="location-search-results"
                      aria-activedescendant={focusedIndex >= 0 ? `location-option-${focusedIndex}` : undefined}
                    />
                  </div>
                  <Button onClick={handleSearch} variant="primary" size="sm" aria-label="Submit search">
                    <Icon name="MagnifyingGlass" size={16} />
                  </Button>
                </div>

                {locations.length > 0 && (
                  <div className="u-flex u-flex-column u-gap-1">
                    {locations.map((loc, index) => (
                      <button
                        key={`${loc.name}-${loc.country}`}
                        role="option"
                        id={`location-option-${index}`}
                        aria-selected={focusedIndex === index}
                        className={`u-w-100 u-flex u-justify-between u-items-center u-p-3 u-rounded u-border-0 u-text-left hover:u-bg-primary-subtle u-transition-colors ${focusedIndex === index ? 'u-bg-primary u-text-white hover:u-bg-primary-dark' : 'u-bg-surface-subtle u-text-primary'}`}
                        onClick={() => handleSelectLocation(loc.name)}
                        tabIndex={-1}
                        style={{ cursor: 'pointer' }}
                      >
                        <div className="u-flex u-flex-column">
                          <span className="u-font-bold u-text-sm">{loc.name}</span>
                          <span className="u-fs-xs u-opacity-70">{loc.country}</span>
                        </div>
                        <Icon name="MapPin" size={16} className={focusedIndex === index ? 'u-text-white' : 'u-text-primary'} />
                      </button>
                    ))}
                  </div>
                )}
              </Card>
            )}
          </div>
        </NavItem>
        
        <NavItem>
          <Button variant="ghost" onClick={onOpenSidebar} aria-label="Open saved locations panel">
            <Icon name="Bookmarks" size={24} />
          </Button>
        </NavItem>
      </Nav>
    </Navbar>
  );
}

