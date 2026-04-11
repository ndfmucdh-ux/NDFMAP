import React from 'react';
import BackButton from './BackButton';

export default function MobileHeader({ title }) {
  return (
    <div className="lg:hidden sticky top-0 z-40 bg-[rgba(23,20,17,0.92)] backdrop-blur-xl border-b border-white/10" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
      <div className="h-[56px] flex items-center justify-between px-4">
        <div className="w-20"><BackButton fallback="/" /></div>
        <h1 className="font-serif font-bold text-white text-[16px] truncate flex-1 text-center">{title}</h1>
        <div className="w-20"></div>
      </div>
    </div>
  );
}