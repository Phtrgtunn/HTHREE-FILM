import { defineStore } from 'pinia';
import axios from 'axios';

export const useCountryStore = defineStore('country', {
  state: () => ({
    countries: [],
    loading: false,
    error: null,
  }),
  actions: {
    async getCountry() {
      this.loading = true;
      this.error = null;
      try {
        const res = await axios.get('https://phimapi.com/quoc-gia');
        this.countries = (res.data || []).map(item => ({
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
    getAllCountries: (state) => state.countries,
    getLoading: (state) => state.loading,
    getError: (state) => state.error,
  },
});
