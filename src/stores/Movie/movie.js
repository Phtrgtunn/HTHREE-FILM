import { defineStore } from 'pinia';
import axios from 'axios';

export const useMovieStore = defineStore('movie', {
  state: () => ({
    movies: [],
    loading: false,
    error: null,
  }),
  actions: {
    async searchMovies(query, options = {}) {
      if (!query.trim()) {
        this.movies = [];
        this.error = null;
        return;
      }

      this.loading = true;
      this.error = null;

      try {
        const params = new URLSearchParams({ keyword: query.trim() });
        if (options.page) params.append('page', options.page);
        if (options.limit) params.append('limit', options.limit);
        if (options.sort_field) params.append('sort_field', options.sort_field);
        if (options.sort_type) params.append('sort_type', options.sort_type);
        if (options.sort_lang) params.append('sort_lang', options.sort_lang);
        if (options.category) params.append('category', options.category);
        if (options.country) params.append('country', options.country);
        if (options.year) params.append('year', options.year);

        const res = await axios.get(`https://phimapi.com/v1/api/tim-kiem?${params}`);
        const items = res.data.data?.items || [];

        this.movies = items.map(item => ({
          ...item,
          name: item.name,
          slug: item.slug || '',
          thumb_url: item.thumb_url || item.poster_url || '',
          year: item.year || '',
          genres: item.category?.map(c => c.name) || [],
        }));
      } catch (err) {
        this.error = err.message;
        this.movies = [];
      } finally {
        this.loading = false;
      }
    },
  },
  getters: {
    getMovies: (state) => state.movies,
    getLoading: (state) => state.loading,
    getError: (state) => state.error,
  },
});
