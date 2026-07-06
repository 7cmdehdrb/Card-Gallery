import React, { useState, useEffect } from 'react';
import './App.css';
import Card from './components/Card/Card';
import { fetchYgoCard, searchYgoCards } from './utils/api';

const DEFAULT_CARDS = [
  "Dark Magician", 
  "Elemental HERO Neos", 
  "Stardust Dragon", 
  "Number 39: Utopia", 
  "Odd-Eyes Pendulum Dragon", 
  "Decode Talker"
];

const LOCAL_STORAGE_KEY = 'my-ygo-cards';

function App() {
  const [cards, setCards] = useState([]);
  const [globalRarity, setGlobalRarity] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  useEffect(() => {
    const loadCards = async () => {
      setIsLoading(true);
      const savedCards = localStorage.getItem(LOCAL_STORAGE_KEY);
      
      if (savedCards) {
        let parsed = JSON.parse(savedCards);
        // Retrofit legacy saves to ensure defaults are undeletable
        parsed = parsed.map(c => {
          if (DEFAULT_CARDS.includes(c.name)) {
            return { ...c, isUndeletable: true };
          }
          return { ...c, isUndeletable: false };
        });
        setCards(parsed);
      } else {
        const loadedCards = await Promise.all(
          DEFAULT_CARDS.map(async (name) => {
            const urls = await fetchYgoCard(name);
            return { name, url: urls[0], isUndeletable: true };
          })
        );
        setCards(loadedCards);
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(loadedCards));
      }
      setIsLoading(false);
    };
    loadCards();
  }, []);

  const saveCards = (newCards) => {
    setCards(newCards);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newCards));
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    
    setIsSearching(true);
    const results = await searchYgoCards(searchTerm);
    setSearchResults(results);
    setIsSearching(false);
  };

  const addCard = (card) => {
    const newCards = [card, ...cards];
    saveCards(newCards);
  };

  const removeCard = (index) => {
    const newCards = [...cards];
    newCards.splice(index, 1);
    saveCards(newCards);
  };

  const moveCardLeft = (index) => {
    if (index === 0) return;
    const newCards = [...cards];
    const temp = newCards[index - 1];
    newCards[index - 1] = newCards[index];
    newCards[index] = temp;
    saveCards(newCards);
  };

  const moveCardRight = (index) => {
    if (index === cards.length - 1) return;
    const newCards = [...cards];
    const temp = newCards[index + 1];
    newCards[index + 1] = newCards[index];
    newCards[index] = temp;
    saveCards(newCards);
  };

  return (
    <div className="app-container">
      <header className="header">
        <h1>Yu-Gi-Oh! 3D Gallery</h1>
        <p>Interactive 3D Holographic Card Showcase. Click a card to inspect!</p>
      </header>

      <div className="global-settings">
        <label>Global Holographic Rarity:</label>
        <select value={globalRarity} onChange={(e) => setGlobalRarity(e.target.value)}>
          <option value="">None (Regular)</option>
          <optgroup label="Pokemon Rarities">
            <option value="holo">Regular Holo</option>
            <option value="reverse-holo">Reverse Holo</option>
            <option value="cosmos">Cosmos Holo</option>
            <option value="v">V-Regular</option>
            <option value="vmax">V-MAX</option>
            <option value="vstar">V-STAR</option>
            <option value="secret">Secret Rare (Pokemon)</option>
            <option value="amazing">Amazing Rare</option>
            <option value="radiant">Radiant Holo</option>
            <option value="rainbow">Rainbow Holo</option>
            <option value="trainer-gallery">Trainer Gallery</option>
            <option value="shiny">Shiny Rare</option>
          </optgroup>
          <optgroup label="Yu-Gi-Oh! Rarities">
            <option value="ygo-secret">Secret Rare (Diagonal)</option>
            <option value="ygo-ultimate">Ultimate Rare (Embossed)</option>
            <option value="ygo-ghost">Ghost Rare (Pale/3D)</option>
            <option value="ygo-prismatic">Prismatic Secret Rare</option>
            <option value="ygo-gold">Gold Rare</option>
          </optgroup>
          <optgroup label="MTG Rarities">
            <option value="mtg-foil">Traditional Foil</option>
          </optgroup>
        </select>
      </div>

      <section className="search-section">
        <form onSubmit={handleSearch} className="search-form">
          <input 
            type="text" 
            placeholder="Search for a card by name..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <button type="submit" disabled={isSearching}>
            {isSearching ? 'Searching...' : 'Search'}
          </button>
        </form>
        
        {searchResults.length > 0 && (
          <div className="search-results-container">
            <div className="search-results-header">
              <span>Results (Click to add)</span>
              <button onClick={() => setSearchResults([])}>Close</button>
            </div>
            <div className="search-results">
              {searchResults.map((card) => (
                <div key={card.id} className="search-item" onClick={() => addCard(card)}>
                  <img src={card.url} alt={card.name} />
                  <span>{card.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <main className="gallery-content">
        {isLoading ? (
          <div className="loading">Loading legendary monsters...</div>
        ) : cards.length === 0 ? (
          <div className="loading">Your showcase is empty. Search to add cards!</div>
        ) : (
          <div className="card-grid">
            {cards.map((c, i) => (
              <div key={`${c.name}-${i}`} className="grid-item">
                <div className="card-container">
                  <div className="card-controls-overlay">
                    <button 
                      className="control-btn move-btn" 
                      onClick={(e) => { e.stopPropagation(); moveCardLeft(i); }}
                      disabled={i === 0}
                      aria-label="Move left"
                    >
                      &#8592;
                    </button>
                    {!c.isUndeletable ? (
                      <button 
                        className="control-btn delete-btn-new" 
                        onClick={(e) => { e.stopPropagation(); removeCard(i); }}
                        aria-label="Remove card"
                      >
                        &times;
                      </button>
                    ) : (
                      <div className="control-placeholder"></div>
                    )}
                    <button 
                      className="control-btn move-btn" 
                      onClick={(e) => { e.stopPropagation(); moveCardRight(i); }}
                      disabled={i === cards.length - 1}
                      aria-label="Move right"
                    >
                      &#8594;
                    </button>
                  </div>
                  <Card 
                    frontImage={c.url} 
                    backImage="/yugioh-back.jpg" 
                    rarity={globalRarity} 
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
