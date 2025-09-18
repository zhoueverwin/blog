// Simple in-memory cache for posts and other data
class Cache {
  constructor() {
    this.cache = new Map();
    this.timestamps = new Map();
    this.defaultTTL = 5 * 60 * 1000; // 5 minutes
  }

  set(key, value, ttl = this.defaultTTL) {
    this.cache.set(key, value);
    this.timestamps.set(key, Date.now() + ttl);
  }

  get(key) {
    const timestamp = this.timestamps.get(key);
    if (!timestamp || Date.now() > timestamp) {
      this.cache.delete(key);
      this.timestamps.delete(key);
      return null;
    }
    return this.cache.get(key);
  }

  has(key) {
    return this.get(key) !== null;
  }

  delete(key) {
    this.cache.delete(key);
    this.timestamps.delete(key);
  }

  clear() {
    this.cache.clear();
    this.timestamps.clear();
  }

  // Get cache size for debugging
  size() {
    return this.cache.size;
  }
}

// Create a singleton cache instance
export const cache = new Cache();

// Cache keys
export const CACHE_KEYS = {
  POSTS_LIST: 'posts_list',
  POST_BY_ID: (id) => `post_${id}`,
  POST_BY_SLUG: (slug) => `post_slug_${slug}`,
  AUTHOR_PROFILE: 'author_profile'
};

// Cache utility functions
export const cacheUtils = {
  // Cache posts list
  cachePostsList: (posts) => {
    cache.set(CACHE_KEYS.POSTS_LIST, posts, 2 * 60 * 1000); // 2 minutes
  },

  // Get cached posts list
  getCachedPostsList: () => {
    return cache.get(CACHE_KEYS.POSTS_LIST);
  },

  // Cache individual post
  cachePost: (post) => {
    if (post.id) {
      cache.set(CACHE_KEYS.POST_BY_ID(post.id), post, 10 * 60 * 1000); // 10 minutes
    }
    if (post.slug) {
      cache.set(CACHE_KEYS.POST_BY_SLUG(post.slug), post, 10 * 60 * 1000); // 10 minutes
    }
  },

  // Get cached post by ID
  getCachedPostById: (id) => {
    return cache.get(CACHE_KEYS.POST_BY_ID(id));
  },

  // Get cached post by slug
  getCachedPostBySlug: (slug) => {
    return cache.get(CACHE_KEYS.POST_BY_SLUG(slug));
  },

  // Invalidate post cache (when post is updated)
  invalidatePost: (post) => {
    if (post.id) {
      cache.delete(CACHE_KEYS.POST_BY_ID(post.id));
    }
    if (post.slug) {
      cache.delete(CACHE_KEYS.POST_BY_SLUG(post.slug));
    }
    // Also invalidate posts list since it might contain this post
    cache.delete(CACHE_KEYS.POSTS_LIST);
  },

  // Clear all cache
  clearAll: () => {
    cache.clear();
  }
};
