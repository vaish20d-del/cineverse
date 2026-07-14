import React, { useState } from "react";
import { Star } from "lucide-react";

interface RatingStarsProps {
  rating: number; // 1-10 scale
  maxStars?: number; // default 10
  interactive?: boolean;
  onChange?: (rating: number) => void;
  size?: number; // lucide icon size
}

export default function RatingStars({
  rating,
  maxStars = 10,
  interactive = false,
  onChange,
  size = 18,
}: RatingStarsProps) {
  const [hoveredRating, setHoveredRating] = useState<number | null>(null);

  const displayRating = hoveredRating !== null ? hoveredRating : rating;

  const handleClick = (val: number) => {
    if (interactive && onChange) {
      onChange(val);
    }
  };

  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: maxStars }).map((_, idx) => {
        const starValue = idx + 1;
        const isFilled = starValue <= displayRating;
        
        return (
          <button
            key={starValue}
            id={`star-${starValue}`}
            type="button"
            disabled={!interactive}
            onClick={() => handleClick(starValue)}
            onMouseEnter={() => interactive && setHoveredRating(starValue)}
            onMouseLeave={() => interactive && setHoveredRating(null)}
            className={`transition-all duration-150 ${
              interactive ? "hover:scale-125 cursor-pointer focus:outline-none" : "cursor-default"
            }`}
          >
            <Star
              size={size}
              className={`${
                isFilled
                  ? "fill-amber-400 text-amber-400 drop-shadow-[0_0_4px_rgba(250,204,21,0.5)]"
                  : "text-slate-600 hover:text-slate-500"
              }`}
            />
          </button>
        );
      })}
      
      {!interactive && rating > 0 && (
        <span className="ml-1 text-sm font-semibold text-amber-400 font-mono">
          {rating.toFixed(1)}
        </span>
      )}
    </div>
  );
}
