import { defineStore } from 'pinia';
import axios from 'axios';

const enrichWithTmdb = async (item) => {
  try {
    const detail = await axios.get(`https://phimapi.com/phim/${item.slug}`);
    const movie = detail.data.movie;
    if (!movie?.tmdb_id) return item;
    const tmdbType = movie.type === 'single' ? 'movie' : 'tv';
    const tmdbRes = await axios.get(`https://phimapi.com/tmdb/${tmdbType}/${movie.tmdb_id}`);
    const tmdb = tmdbRes.data;
    return {
      ...item,
      backdrop_path: tmdb?.backdrop_path
        ? `https://image.tmdb.org/t/p/original${tmdb.backdrop_path}`
        : (item.thumb_url || item.poster_url || null),
      poster_path: tmdb?.poster_path
        ? `https://image.tmdb.org/t/p/w500${tmdb.poster_path}`
        : (item.thumb_url || item.poster_url || null),
      overview: tmdb?.overview || movie.content || '',
      vote_average: tmdb?.vote_average || 7,
    };
  } catch (_) {
    return item;
  }
};

export const useRecommendedMoviesStore = defineStore('recommendedMovies', {
  state: () => ({
    recommended: [],
    loading: false,
    error: null
  }),
  actions: {
    async getRecommendedMovies() {
      this.loading = true;
      this.error = null;
      try {
        const res = await axios.get('https://phimapi.com/v1/api/danh-sach/phim-bo?page=1&sort_field=_id&sort_type=desc&limit=25');
        const items = (res.data.data?.items || []).map(item => ({
          ...item,
          title: item.name,
          original_title: item.origin_name,
          backdrop_path: item.thumb_url || item.poster_url || null,
          vote_average: 7,
        }));

        this.recommended = items;

        // Enrich top 5 với TMDB backdrop cho Hero Banner
        const top5 = await Promise.all(items.slice(0, 5).map(enrichWithTmdb));
        this.recommended = [...top5, ...items.slice(5)];
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },
    setRecommendedMovies(movies) {
      this.recommended = movies;
      this.loading = false;
      this.error = null;
    },
  },
  getters: {
    getRecommended: (state) => state.recommended,
    getLoading: (state) => state.loading,
    getError: (state) => state.error,
  }
});
