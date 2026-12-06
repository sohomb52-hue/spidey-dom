import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import { playSound } from '../../utils/audio';

interface LikeButtonProps {
  id: string;
  initialLikes?: number;
  label?: string;
  className?: string;
  compact?: boolean;
}

export const LikeButton: React.FC<LikeButtonProps> = ({
  id,
  initialLikes = 616,
  label = 'Endorse',
  className = '',
  compact = false
}) => {
  const [liked, setLiked] = useState<boolean>(() => {
    try {
      return localStorage.getItem(`spidey_like_${id}`) === 'true';
    } catch {
      return false;
    }
  });

  const [likesCount, setLikesCount] = useState<number>(() => {
    try {
      const savedCount = localStorage.getItem(`spidey_like_count_${id}`);
      if (savedCount !== null) return parseInt(savedCount, 10);
      const isLiked = localStorage.getItem(`spidey_like_${id}`) === 'true';
      return isLiked ? initialLikes + 1 : initialLikes;
    } catch {
      return initialLikes;
    }
  });

  const handleToggleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    const newLiked = !liked;
    const newCount = newLiked ? likesCount + 1 : Math.max(0, likesCount - 1);

    setLiked(newLiked);
    setLikesCount(newCount);

    playSound(newLiked ? 'correct' : 'click');

    try {
      localStorage.setItem(`spidey_like_${id}`, String(newLiked));
      localStorage.setItem(`spidey_like_count_${id}`, String(newCount));
    } catch {
      // Ignore storage errors
    }
  };

  return (
    <div className={`inline-flex items-center gap-2 select-none ${className}`}>
      <button
        type="button"
        id={`like-btn-${id}`}
        onClick={handleToggleLike}
        aria-pressed={liked}
        title={liked ? 'Remove endorsement' : 'Endorse this entry'}
        className={`inline-flex items-center gap-2 border transition-colors duration-150 cursor-pointer ${
          compact ? 'px-3 py-1.5 text-xs min-h-[34px]' : 'px-3.5 py-2 text-xs min-h-[40px]'
        } ${
          liked
            ? 'border-[#ff3b2f] bg-[#dc2626]/22 text-[#ff3b2f]'
            : 'border-[#dc2626]/30 bg-[#050507]/55 text-[#f2efe6]/75 hover:border-[#ff3b2f] hover:text-[#f2efe6]'
        }`}
      >
        <Heart
          className={`w-3.5 h-3.5 transition-transform ${
            liked ? 'fill-[#ff3b2f] text-[#ff3b2f] scale-110' : 'text-current fill-none'
          }`}
        />
        <span className="font-medium tracking-wide">{liked ? 'Liked' : label}</span>
        <span className="spidey-mono text-[11px] opacity-85">
          {likesCount.toLocaleString()}
        </span>
      </button>
    </div>
  );
};
