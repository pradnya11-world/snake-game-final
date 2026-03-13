import React from 'react';

interface ButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
  variant?: 'primary' | 'secondary';
}

const Button: React.FC<ButtonProps> = ({ onClick, children, className = '', variant = 'primary' }) => {
  const baseStyle = "px-8 py-3 rounded-full font-bold text-lg transition-all duration-300 transform hover:scale-105 active:scale-95 focus:outline-none";
  
  const variants = {
    primary: "bg-cyan-500 text-black shadow-[0_0_20px_rgba(6,182,212,0.6)] hover:shadow-[0_0_30px_rgba(6,182,212,0.8)] border-2 border-cyan-300",
    secondary: "bg-transparent text-cyan-400 border-2 border-cyan-500 shadow-[0_0_10px_rgba(6,182,212,0.3)] hover:bg-cyan-900/30"
  };

  return (
    <button 
      onClick={onClick} 
      className={`${baseStyle} ${variants[variant]} ${className}`}
    >
      {children}
    </button>
  );
};

export default Button;