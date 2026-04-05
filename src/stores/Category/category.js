import { defineStore } from 'pinia';
import axios from 'axios';

export const useCategoryStore = defineStore('category', {
  state: () => ({
    categories: [],
    loading: false,
    error: null,
  }),
  actions: {
    async getCategory() {
      this.loading = true;
      this.error = null;
      try {
        const res = await axios.get('https://phimapi.com/the-loai');
        this.categories = (res.data || []).map(item => ({
          name: item.name,
          slug: item.slug,
        }));
      } catch (err) {
        this.error = err.message;
      } finally {
        this.loading = false;
      }
    },
  },
  getters: {
    getAllCategories: (state) => state.categories,
    getLoading: (state) => state.loading,
    getError: (state) => state.error,
  },
});
