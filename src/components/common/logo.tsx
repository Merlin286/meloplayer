
import { Music2 } from 'lucide-react';
import type React from 'react';

interface LogoProps {
  className?: string;
  iconSize?: number;
  textSize?: string;
}

const Logo: React.FC<LogoProps> = ({ className, iconSize = 28, textSize = "text-2xl" }) => {
  return (
    <div className={`flex items-center gap-2 group ${className}`}>
      <Music2
        size={iconSize}
        className="text-primary transition-transform duration-300 ease-in-out group-hover:rotate-[12deg]"
      />
      <span
        className={`font-headline ${textSize} bg-gradient-to-r from-primary to-accent text-transparent bg-clip-text transition-all duration-300 ease-in-out group-hover:tracking-wide`}
      >
        MeloPlayer
      </span>
    </div>
  );
};

export default Logo;
