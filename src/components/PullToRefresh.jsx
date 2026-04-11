import React, { useState } from 'react';
import { RefreshCw } from 'lucide-react';

export default function PullToRefresh({ onRefresh, children, className = "" }) {
  const [startY, setStartY] = useState(0);
  const [currentY, setCurrentY] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  const handleTouchStart = (e) => {
    if (window.scrollY <= 5) setStartY(e.touches[0].clientY);
  };

  const handleTouchMove = (e) => {
    if (startY > 0) {
      const y = e.touches[0].clientY;
      if (y > startY) setCurrentY(y - startY);
    }
  };

  const handleTouchEnd = async () => {
    if (currentY > 60 && !refreshing) {
      setRefreshing(true);
      await onRefresh();
      setRefreshing(false);
    }
    setStartY(0);
    setCurrentY(0);
  };

  return (
    <div 
      onTouchStart={handleTouchStart} 
      onTouchMove={handleTouchMove} 
      onTouchEnd={handleTouchEnd}
      style={{ transform: `translateY(${refreshing ? 50 : Math.min(currentY, 60)}px)`, transition: startY === 0 ? 'transform 0.3s' : 'none' }}
      className={`relative ${className}`}
    >
      <div className="absolute top-[-50px] left-0 right-0 flex justify-center opacity-70 z-50">
        <div className={`p-2 rounded-full bg-white/10 backdrop-blur border border-white/20 shadow-lg ${refreshing || currentY > 0 ? 'opacity-100' : 'opacity-0'} transition-opacity`}>
          <RefreshCw size={20} className={`text-ndfm-gold ${refreshing ? 'animate-spin' : ''}`} style={{ transform: !refreshing ? `rotate(${currentY * 2}deg)` : 'none' }} />
        </div>
      </div>
      {children}
    </div>
  );
}