import { useEffect, useRef } from 'react';
import { cacheUtils } from '@/utils/cache';
import { Post as PostEntity } from '@/api/supabaseEntities';

// Hook for prefetching post data on hover
export const usePrefetch = () => {
  const prefetchTimeoutRef = useRef(null);

  const prefetchPost = (postId, postSlug) => {
    // Clear any existing timeout
    if (prefetchTimeoutRef.current) {
      clearTimeout(prefetchTimeoutRef.current);
    }

    // Set a small delay to avoid prefetching on accidental hovers
    prefetchTimeoutRef.current = setTimeout(async () => {
      try {
        // Check if already cached
        const cachedById = postId ? cacheUtils.getCachedPostById(postId) : null;
        const cachedBySlug = postSlug ? cacheUtils.getCachedPostBySlug(postSlug) : null;

        if (cachedById || cachedBySlug) {
          return; // Already cached, no need to prefetch
        }

        // Prefetch the post
        if (postId) {
          const post = await PostEntity.findUnique(postId);
          if (post) {
            cacheUtils.cachePost(post);
          }
        } else if (postSlug) {
          const posts = await PostEntity.findMany({ slug: postSlug, status: "published" });
          if (posts.length > 0) {
            cacheUtils.cachePost(posts[0]);
          }
        }
      } catch (error) {
        console.warn('Prefetch failed:', error);
        // Silently fail - prefetching is not critical
      }
    }, 300); // 300ms delay
  };

  const cancelPrefetch = () => {
    if (prefetchTimeoutRef.current) {
      clearTimeout(prefetchTimeoutRef.current);
      prefetchTimeoutRef.current = null;
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (prefetchTimeoutRef.current) {
        clearTimeout(prefetchTimeoutRef.current);
      }
    };
  }, []);

  return { prefetchPost, cancelPrefetch };
};
