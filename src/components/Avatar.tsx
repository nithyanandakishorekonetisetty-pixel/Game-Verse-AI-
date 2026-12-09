import { useState } from 'react';
import { Gamepad2, User } from 'lucide-react';
import { ASSETS } from '../constants';

interface AvatarProps {
  kind: 'ai' | 'user';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES = {
  sm: 'w-8 h-8 rounded-lg',
  md: 'w-10 h-10 rounded-xl',
  lg: 'w-16 h-16 rounded-2xl',
};

export function Avatar({ kind, size = 'md', className = '' }: AvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const src = kind === 'ai' ? ASSETS.aiAvatar : ASSETS.userAvatar;
  const alt = kind === 'ai' ? 'GameVerse AI avatar' : 'Player avatar';

  const ringClass =
    kind === 'ai'
      ? 'ring-1 ring-[#38BDF8]/45 bg-gradient-to-br from-[#4F46E5] to-[#0EA5E9]'
      : 'ring-1 ring-[#4F46E5]/50 bg-[#151B3D]';

  return (
    <div
      className={`relative shrink-0 overflow-hidden ${SIZE_CLASSES[size]} ${ringClass} ${className}`}
    >
      {!imgFailed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#4F46E5] to-[#0EA5E9] text-white">
          {kind === 'ai' ? (
            <Gamepad2 className="h-1/2 w-1/2" />
          ) : (
            <User className="h-1/2 w-1/2" />
          )}
        </div>
      )}
    </div>
  );
}
