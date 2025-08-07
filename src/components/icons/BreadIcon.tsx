import React from 'react';

interface BreadIconProps {
  className?: string;
  size?: number;
}

export const BreadIcon: React.FC<BreadIconProps> = ({ 
  className = "h-6 w-6", 
  size = 24 
}) => {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Forma principal do pão */}
      <path
        d="M4 8C4 6.89543 4.89543 6 6 6H18C19.1046 6 20 6.89543 20 8V16C20 17.1046 19.1046 18 18 18H6C4.89543 18 4 17.1046 4 16V8Z"
        fill="currentColor"
        opacity="0.9"
      />
      
      {/* Textura do pão - linhas horizontais */}
      <path
        d="M6 9H18M6 11H18M6 13H18M6 15H18"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      
      {/* Brilho superior */}
      <path
        d="M6 8C6 7.44772 6.44772 7 7 7H17C17.5523 7 18 7.44772 18 8V9H6V8Z"
        fill="currentColor"
        opacity="0.3"
      />
      
      {/* Detalhes de textura */}
      <circle cx="8" cy="10" r="0.5" fill="currentColor" opacity="0.6" />
      <circle cx="12" cy="10" r="0.5" fill="currentColor" opacity="0.6" />
      <circle cx="16" cy="10" r="0.5" fill="currentColor" opacity="0.6" />
      <circle cx="8" cy="12" r="0.5" fill="currentColor" opacity="0.6" />
      <circle cx="12" cy="12" r="0.5" fill="currentColor" opacity="0.6" />
      <circle cx="16" cy="12" r="0.5" fill="currentColor" opacity="0.6" />
      <circle cx="8" cy="14" r="0.5" fill="currentColor" opacity="0.6" />
      <circle cx="12" cy="14" r="0.5" fill="currentColor" opacity="0.6" />
      <circle cx="16" cy="14" r="0.5" fill="currentColor" opacity="0.6" />
    </svg>
  );
};

export default BreadIcon; 