import React from 'react';

export const MucusStretchIcon = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    {/* Egg Shape */}
    <path d="M12 22C16.4183 22 20 18.4183 20 14C20 7.5 16 2 12 2C8 2 4 7.5 4 14C4 18.4183 7.58172 22 12 22Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    {/* Subtle shine/glare on the egg */}
    <path d="M8 12C8 9.5 9.5 7.5 12 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);