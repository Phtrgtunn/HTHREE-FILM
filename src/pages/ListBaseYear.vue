<template>
  <div class="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 text-white py-8">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

      <!-- Loading -->
      <div v-if="loading" class="flex justify-center items-center h-96">
        <svg class="animate-spin h-12 w-12 text-yellow-400" fill="none" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" class="opacity-25"/>
          <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" class="opacity-75"/>
        </svg>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="text-center text-red-400 py-12">{{ error }}</div>

      <template v-else>
        <!-- Header + Sort Controls -->
        <div class="flex flex-wrap items-center justify-between gap-3 mb-6">
          <h1 class="text-2xl font-bold text-yellow-400">Phim năm {{ year }}</h1>
          <div class="flex flex-wrap gap-2 text-sm">
            <select v-model="sortField" @change="fetchMovies" class="bg-gray-700 text-white rounded px-3 py-1.5">
              <option value="modified.time">Mới cập nhật</option>
              <option value="_id">Mới thêm</option>
              <option value="year">Năm</option>
            </select>
            <select v-model="sortType" @change="fetchMovies" class="bg-gray-700 text-white rounded px-3 py-1.5">
              <option value="desc">Giảm dần</option>
              <option value="asc">Tăng dần</option>
            </select>
            <select v-model="sortLang" @change="fetchMovies" class="bg-gray-700 text-white rounded px-3 py-1.5">
              <option value="">Tất cả ngôn ngữ</option>
              <option value="vietsub">Vietsub</option>
              <option value="thuyet-minh">Thuyết minh</option>
              <option value="long-tieng">Lồng tiếng</option>
            </select>
            <select v-model="selectedCategory" @change="fetchMovies" class="bg-gray-700 text-white rounded px-3 py-1.5">
              <option value="">Tất cả thể loại</option>
              <option v-for="c in categoryStore.getAllCategories" :key="c.slug" :value="c.slug">{{ c.name }}</option>
            </select>
            <select v-model="selectedCountry" @change="fetchMovies" class="bg-gray-700 text-white rounded px-3 py-1.5">
              <option value="">Tất cả quốc gia</option>
              <option v-for="c in countryStore.getAllCountries" :key="c.slug" :value="c.slug">{{ c.name }}</option>
            </select>
            <select v-model="typeList" @change="fetchMovies" class="bg-gray-700 text-white rounded px-3 py-1.5">
              <option value="phim-bo">Phim bộ</option>
              <option value="phim-le">Phim lẻ</option>
              <option value="hoat-hinh">Hoạt hình</option>
              <option value="tv-shows">TV Shows</option>
            </select>
          </div>
        </div>

        <div class="flex flex-col lg:flex-row gap-6">
          <!-- Movie Grid -->
          <div class="flex-[4] grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            <MovieCardRecommended
              v-for="(item, i) in movies"
              :key="item.slug || i"
              :movie="item"
            />
            <p v-if="!movies.length" class="col-span-full text-center text-gray-400">Không có phim.</p>
          </div>

          <!-- Sidebar Rank -->
          <div class="lg:w-64 bg-gray-900 p-4 rounded-xl">
            <h3 class="uppercase text-yellow-400 text-sm border-b-2 border-dashed border-gray-600 pb-2 mb-4">Bảng Xếp Hạng</h3>
            <Rank
              v-for="(item, i) in recommendedStore.getRecommended.slice(0, 8)"
              :key="item.slug || i"
              :trendingMovie="item"
              :index="i"
            />
          </div>
        </div>

        <!-- Pagination -->
        <div class="flex justify-center mt-10">
          <nav class="flex items-center gap-2">
            <button @click="changePage(currentPage - 1)" :disabled="currentPage === 1"
              class="px-3 py-1.5 rounded-full hover:bg-gray-700 disabled:opacity-40 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m15 18-6-6 6-6"/></svg>
            </button>
            <template v-for="p in paginationPages" :key="p">
              <span v-if="p === 'ellipsis'" class="px-2 text-gray-400">...</span>
              <button v-else @click="changePage(p)"
                :class="p === currentPage ? 'bg-yellow-400 text-black' : 'hover:bg-gray-700'"
                class="w-9 h-9 rounded-full text-sm font-medium transition-colors">
                {{ p }}
              </button>
            </template>
            <button @click="changePage(currentPage + 1)" :disabled="currentPage === totalPage"
              class="px-3 py-1.5 rounded-full hover:bg-gray-700 disabled:opacity-40 transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m9 18 6-6-6-6"/></svg>
            </button>
          </nav>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';
import MovieCardRecommended from '@/shared/MovieCardRecommended.vue';
import Rank from '@/shared/Rank.vue';
import { useRecommendedMoviesStore } from '@/stores/RecommendedMovies/recommendedMovies';
import { useCategoryStore } from '@/stores/Category/category';
import { useCountryStore } from '@/stores/Country/country';

const route = useRoute();
const router = useRouter();
const recommendedStore = useRecommendedMoviesStore();
const categoryStore = useCategoryStore();
const countryStore = useCountryStore();

const movies = ref([]);
const loading = ref(false);
const error = ref(null);
const totalPage = ref(1);
const LIMIT = 20;

const year = ref(route.params.year || new Date().getFullYear());
const currentPage = ref(parseInt(route.params.pageNumber) || 1);
const typeList = ref(route.query.type || 'phim-bo');
const sortField = ref(route.query.sort_field || 'modified.time');
const sortType = ref(route.query.sort_type || 'desc');
const sortLang = ref(route.query.sort_lang || '');
const selectedCategory = ref(route.query.category || '');
const selectedCountry = ref(route.query.country || '');

const fetchMovies = async () => {
  loading.value = true;
  error.value = null;
  try {
    const params = new URLSearchParams({
      page: currentPage.value,
      limit: LIMIT,
      sort_field: sortField.value,
      sort_type: sortType.value,
    });
    if (sortLang.value) params.append('sort_lang', sortLang.value);
    if (selectedCategory.value) params.append('category', selectedCategory.value);
    if (selectedCountry.value) params.append('country', selectedCountry.value);

    const res = await axios.get(`https://phimapi.com/v1/api/nam/${year.value}?${params}`);
    const data = res.data.data;
    movies.value = (data?.items || []).map(item => ({
      ...item,
      title: item.name,
      original_title: item.origin_name,
      backdrop_path: item.thumb_url || item.poster_url || null,
    }));
    totalPage.value = Math.ceil((data?.params?.pagination?.totalItems || 0) / LIMIT) || 1;
  } catch (err) {
    error.value = 'Không thể tải dữ liệu phim.';
    movies.value = [];
  } finally {
    loading.value = false;
  }
};

const changePage = (page) => {
  if (page < 1 || page > totalPage.value) return;
  router.push({
    path: `/nam/${year.value}/page/${page}`,
    query: {
      type: typeList.value,
      sort_field: sortField.value,
      sort_type: sortType.value,
      ...(sortLang.value && { sort_lang: sortLang.value }),
      ...(selectedCategory.value && { category: selectedCategory.value }),
      ...(selectedCountry.value && { country: selectedCountry.value }),
    }
  });
};

const paginationPages = computed(() => {
  const pages = new Set([1, totalPage.value]);
  for (let i = currentPage.value - 2; i <= currentPage.value + 2; i++) {
    if (i >= 1 && i <= totalPage.value) pages.add(i);
  }
  const sorted = Array.from(pages).sort((a, b) => a - b);
  const result = [];
  for (let i = 0; i < sorted.length; i++) {
    result.push(sorted[i]);
    if (i < sorted.length - 1 && sorted[i + 1] - sorted[i] > 1) result.push('ellipsis');
  }
  return result;
});

watch(() => route.params, (p) => {
  year.value = p.year;
  currentPage.value = parseInt(p.pageNumber) || 1;
  fetchMovies();
}, { immediate: true });

onMounted(async () => {
  await Promise.all([
    recommendedStore.getRecommended.length || recommendedStore.getRecommendedMovies(),
    categoryStore.getAllCategories.length || categoryStore.getCategory(),
    countryStore.getAllCountries.length || countryStore.getCountry(),
  ]);
});
</script>
