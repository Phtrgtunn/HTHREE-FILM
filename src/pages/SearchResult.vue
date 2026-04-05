<template>
  <div class="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white py-8">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

      <!-- Search bar -->
      <div class="flex gap-3 mb-6">
        <input
          v-model="keyword"
          @keyup.enter="doSearch"
          type="text"
          placeholder="Tìm kiếm phim..."
          class="flex-1 bg-gray-700 text-white px-4 py-2.5 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-400"
        />
        <button @click="doSearch" class="bg-orange-500 hover:bg-orange-600 px-6 py-2.5 rounded-lg font-medium transition-colors">
          Tìm
        </button>
      </div>

      <!-- Filters -->
      <div class="flex flex-wrap gap-3 mb-6 text-sm">
        <select v-model="filters.sort_field" @change="doSearch" class="bg-gray-700 text-white rounded px-3 py-2">
          <option value="">Sắp xếp theo</option>
          <option value="modified.time">Mới cập nhật</option>
          <option value="_id">Mới thêm</option>
          <option value="year">Năm</option>
        </select>
        <select v-model="filters.sort_type" @change="doSearch" class="bg-gray-700 text-white rounded px-3 py-2">
          <option value="desc">Giảm dần</option>
          <option value="asc">Tăng dần</option>
        </select>
        <select v-model="filters.sort_lang" @change="doSearch" class="bg-gray-700 text-white rounded px-3 py-2">
          <option value="">Tất cả ngôn ngữ</option>
          <option value="vietsub">Vietsub</option>
          <option value="thuyet-minh">Thuyết minh</option>
          <option value="long-tieng">Lồng tiếng</option>
        </select>
        <select v-model="filters.category" @change="doSearch" class="bg-gray-700 text-white rounded px-3 py-2">
          <option value="">Tất cả thể loại</option>
          <option v-for="c in categoryStore.getAllCategories" :key="c.slug" :value="c.slug">{{ c.name }}</option>
        </select>
        <select v-model="filters.country" @change="doSearch" class="bg-gray-700 text-white rounded px-3 py-2">
          <option value="">Tất cả quốc gia</option>
          <option v-for="c in countryStore.getAllCountries" :key="c.slug" :value="c.slug">{{ c.name }}</option>
        </select>
        <select v-model="filters.year" @change="doSearch" class="bg-gray-700 text-white rounded px-3 py-2">
          <option value="">Tất cả năm</option>
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>

      <!-- Loading -->
      <div v-if="movieStore.getLoading" class="flex justify-center py-20">
        <svg class="animate-spin h-10 w-10 text-orange-400" fill="none" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" class="opacity-25"/>
          <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" class="opacity-75"/>
        </svg>
      </div>

      <!-- Results -->
      <template v-else>
        <p class="text-gray-400 mb-4 text-sm">
          Kết quả tìm kiếm cho: <span class="text-white font-medium">"{{ keyword }}"</span>
          — {{ movieStore.getMovies.length }} phim
        </p>
        <div v-if="movieStore.getMovies.length" class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <MovieCardRecommended
            v-for="item in movieStore.getMovies"
            :key="item.slug"
            :movie="{ ...item, backdrop_path: item.thumb_url || item.poster_url }"
          />
        </div>
        <div v-else class="text-center text-gray-400 py-20">
          Không tìm thấy phim nào cho từ khóa "{{ keyword }}"
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMovieStore } from '@/stores/Movie/movie';
import { useCategoryStore } from '@/stores/Category/category';
import { useCountryStore } from '@/stores/Country/country';
import MovieCardRecommended from '@/shared/MovieCardRecommended.vue';

const route = useRoute();
const router = useRouter();
const movieStore = useMovieStore();
const categoryStore = useCategoryStore();
const countryStore = useCountryStore();

const keyword = ref(route.query.q || '');
const filters = reactive({
  sort_field: route.query.sort_field || '',
  sort_type: route.query.sort_type || 'desc',
  sort_lang: route.query.sort_lang || '',
  category: route.query.category || '',
  country: route.query.country || '',
  year: route.query.year || '',
});

const years = computed(() => {
  const y = new Date().getFullYear();
  return Array.from({ length: 21 }, (_, i) => y - i);
});

const doSearch = () => {
  if (!keyword.value.trim()) return;
  router.push({ path: '/search', query: { q: keyword.value, ...filters } });
};

// Khi query thay đổi thì fetch
watch(() => route.query, (q) => {
  keyword.value = q.q || '';
  filters.sort_field = q.sort_field || '';
  filters.sort_type = q.sort_type || 'desc';
  filters.sort_lang = q.sort_lang || '';
  filters.category = q.category || '';
  filters.country = q.country || '';
  filters.year = q.year || '';
  if (keyword.value) movieStore.searchMovies(keyword.value, filters);
}, { immediate: true });

onMounted(() => {
  if (!categoryStore.getAllCategories.length) categoryStore.getCategory();
  if (!countryStore.getAllCountries.length) countryStore.getCountry();
});
</script>
