import React, { useState, useEffect, useRef } from 'react';
import './Card.css';
import './Rarities.css';
import { useTilt } from '../../hooks/useTilt';

export default function Card({ frontImage, backImage, rarity }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const { ref, style, isActive } = useTilt(isExpanded);
  const [isShrinking, setIsShrinking] = useState(false);
  const [expandOffset, setExpandOffset] = useState({ x: 0, y: 0, scale: 1 });
  const shrinkTimer = useRef(null);

  useEffect(() => {
    if (isExpanded && !isShrinking) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isExpanded, isShrinking]);

  const toggleExpand = (e) => {
    if (e && e.stopPropagation) e.stopPropagation();
    if (isExpanded && !isShrinking) {
      setIsShrinking(true);
      setExpandOffset(prev => ({ ...prev, x: 0, y: 0 })); // Move back to origin, keep scale for shrinking transition
      if (shrinkTimer.current) clearTimeout(shrinkTimer.current);
      shrinkTimer.current = setTimeout(() => {
        setIsShrinking(false);
        setIsExpanded(false);
        shrinkTimer.current = null;
      }, 800);
    } else if (!isExpanded) {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const screenCX = window.innerWidth / 2;
        const screenCY = window.innerHeight / 2;
        
        // Calculate physical scale for mobile
        let targetScale = 1.5; // Desktop default
        if (window.innerWidth <= 600) {
          const physicalWidthCSSPx = 223; // Approx 59mm in standard CSS pixels (1/96 inch)
          targetScale = physicalWidthCSSPx / rect.width;
        }

        setExpandOffset({ 
          x: screenCX - cx, 
          y: screenCY - cy,
          scale: targetScale
        });
      }
      setIsExpanded(true);
      setIsShrinking(false);
      if (shrinkTimer.current) {
        clearTimeout(shrinkTimer.current);
        shrinkTimer.current = null;
      }
    }
  };

  const cardZIndex = isExpanded || isShrinking ? 99999 : undefined;

  return (
    <>
      <div 
        className={`backdrop-overlay ${isExpanded ? 'visible' : ''} ${isShrinking ? 'shrinking' : ''}`}
        onClick={toggleExpand}
      ></div>
      
      <div 
        className="card-wrapper" 
        onClick={toggleExpand}
        style={{ cursor: 'pointer' }}
      >
        <div 
          className={`card ${isActive ? 'active interacting' : ''} ${isExpanded ? 'card-expanded' : ''} ${isShrinking ? 'card-shrinking' : ''}`} 
          data-rarity={rarity}
          style={{
            ...style,
            '--expand-x': `${expandOffset.x}px`,
            '--expand-y': `${expandOffset.y}px`,
            '--expand-scale': expandOffset.scale,
            zIndex: cardZIndex
          }}
          ref={ref}
        >
          <div className="card__translater">
            <div className="card__rotator" aria-label="Card">
              <img 
                className="card__back" 
                src={backImage || "/yugioh-back.jpg"} 
                alt="Card Back" 
              />
              <div className="card__front">
                <img 
                  src={frontImage} 
                  alt="Card Front" 
                />
                <div className="card__shine"></div>
                <div className="card__glare"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
