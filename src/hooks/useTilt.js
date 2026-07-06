import { useEffect, useRef, useState } from 'react';

export function useTilt(isExpanded = false) {
  const ref = useRef(null);
  const [isActive, setIsActive] = useState(false);
  const [style, setStyle] = useState({
    '--pointer-x': '50%',
    '--pointer-y': '50%',
    '--pointer-from-center': 0,
    '--pointer-from-top': 0.5,
    '--pointer-from-left': 0.5,
    '--rotate-x': '0deg',
    '--rotate-y': '0deg',
    '--card-opacity': 0,
    '--card-scale': 1,
    '--translate-x': '0px',
    '--translate-y': '0px'
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    let isTilting = false;
    let longPressTimer = null;
    let hasTilted = false;

    const resetStyle = () => {
      setStyle({
        '--pointer-x': '50%',
        '--pointer-y': '50%',
        '--pointer-from-center': 0,
        '--pointer-from-top': 0.5,
        '--pointer-from-left': 0.5,
        '--rotate-x': '0deg',
        '--rotate-y': '0deg',
        '--card-opacity': 0,
        '--card-scale': 1,
        '--translate-x': '0px',
        '--translate-y': '0px'
      });
    };

    const applyTilt = (clientX, clientY) => {
      const rect = el.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      
      const width = rect.width;
      const height = rect.height;
      
      const px = Math.max(0, Math.min(100, (x / width) * 100));
      const py = Math.max(0, Math.min(100, (y / height) * 100));
      
      const pxC = (x / width) - 0.5; // -0.5 to 0.5
      const pyC = (y / height) - 0.5; // -0.5 to 0.5
      
      const distanceToCenter = Math.sqrt(pxC * pxC + pyC * pyC) * 2;
      
      setStyle({
        '--pointer-x': `${px}%`,
        '--pointer-y': `${py}%`,
        '--pointer-from-center': Math.max(0, Math.min(1, distanceToCenter)),
        '--pointer-from-top': y / height,
        '--pointer-from-left': x / width,
        '--rotate-x': `${-pyC * 30}deg`, // tilt range
        '--rotate-y': `${pxC * 30}deg`,
        '--card-opacity': 1,
        '--card-scale': 1.05,
        '--translate-x': '0px',
        '--translate-y': '0px'
      });
    };

    const handlePointerDown = (e) => {
      if (e.pointerType === 'touch') {
        hasTilted = false;
        if (isExpanded) {
          isTilting = true;
          setIsActive(true);
        } else {
          // Long press to tilt in grid
          longPressTimer = setTimeout(() => {
            isTilting = true;
            setIsActive(true);
            if (navigator.vibrate) navigator.vibrate(50);
            applyTilt(e.clientX, e.clientY);
          }, 300);
        }
      } else {
        isTilting = true;
      }
    };

    const handlePointerMove = (e) => {
      if (e.pointerType === 'touch' && !isTilting) {
        // If they start moving before long press triggers, cancel long press (it's a scroll)
        clearTimeout(longPressTimer);
        return;
      }
      
      if (!isTilting) return;
      
      if (e.pointerType === 'touch') {
        hasTilted = true;
      }
      
      applyTilt(e.clientX, e.clientY);
    };

    const handlePointerUpOrCancel = (e) => {
      if (e.pointerType === 'touch') {
        clearTimeout(longPressTimer);
        isTilting = false;
        setIsActive(false);
        resetStyle();
        
        // Reset hasTilted after a short delay to block the upcoming click event
        setTimeout(() => {
          hasTilted = false;
        }, 100);
      }
    };

    // Use touchmove to prevent default scrolling when actively tilting via touch
    const handleTouchMove = (e) => {
      if (isTilting && !isExpanded) {
        e.preventDefault(); // Stop scrolling if we are tilting in grid
        if (e.touches.length > 0) {
          hasTilted = true;
          applyTilt(e.touches[0].clientX, e.touches[0].clientY);
        }
      }
    };

    const handleClick = (e) => {
      if (hasTilted) {
        // Prevent card expansion if the user was just long-press tilting
        e.preventDefault();
        e.stopPropagation();
      }
    };

    const handlePointerEnter = (e) => {
      if (e.pointerType === 'mouse') {
        setIsActive(true);
        isTilting = true;
      }
    };

    const handlePointerLeave = (e) => {
      if (e.pointerType === 'mouse') {
        setIsActive(false);
        isTilting = false;
        resetStyle();
      }
    };

    const handleContextMenu = (e) => {
      // Prevent long-press context menu on mobile
      e.preventDefault();
    };

    el.addEventListener('pointerdown', handlePointerDown);
    el.addEventListener('pointermove', handlePointerMove);
    el.addEventListener('pointerup', handlePointerUpOrCancel);
    el.addEventListener('pointercancel', handlePointerUpOrCancel);
    el.addEventListener('pointerenter', handlePointerEnter);
    el.addEventListener('pointerleave', handlePointerLeave);
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('click', handleClick);
    el.addEventListener('contextmenu', handleContextMenu);

    return () => {
      clearTimeout(longPressTimer);
      el.removeEventListener('pointerdown', handlePointerDown);
      el.removeEventListener('pointermove', handlePointerMove);
      el.removeEventListener('pointerup', handlePointerUpOrCancel);
      el.removeEventListener('pointercancel', handlePointerUpOrCancel);
      el.removeEventListener('pointerenter', handlePointerEnter);
      el.removeEventListener('pointerleave', handlePointerLeave);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('click', handleClick);
      el.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [isExpanded]); // Re-bind if expanded state changes

  return { ref, style, isActive };
}
