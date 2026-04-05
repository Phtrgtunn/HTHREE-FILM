import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

/**
 * Resolve ảnh từ phimapi - thêm domain nếu là relative path
 */
export function getImageUrl(url) {
  if (!url) return 'https://placehold.co/400x600/1a1a1a/fff?text=No+Image';
  if (url.startsWith('http')) return url;
  return `https://phimimg.com/${url.replace(/^\//, '')}`;
}
