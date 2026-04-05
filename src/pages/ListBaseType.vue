<template>
  <div class="px-4 py-8 w-[1200px] mx-auto">
    <FilterBar 
      :basePath="currentBasePath" 
      :baseSlug="currentBaseSlug"
      :allCategories="categoryStore.getAllCategories"
      :allCountries="countryStore.getAllCountries"
      :availableYears="availableYears"
      v-model:selectedCategory="selectedCategoryQuery"
      v-model:selectedCountry="selectedCountryQuery"
      v-model:selectedYear="selectedYearQuery"
    />

    <!-- Sort Controls -->
    <div class="flex flex-wrap gap-3 mt-4 mb-2 items-center text-sm text-gray-300">
      <span class="font-medium">Sắp xếp:</span>
      <select v-model="sortField" @change="fetchMovies" class="bg-gray-700 text-white rounded px-3 py-1.5 cursor-pointer">
        <option value="modified.time">Mới cập nhật</option>
        <option value="_id">Mới thêm</option>
        <option value="year">Năm</option>
      </select>
      <select v-model="sortType" @change="fetchMovies" class="bg-gray-700 text-white rounded px-3 py-1.5 cursor-pointer">
        <option value="desc">Giảm dần</option>
        <option value="asc">Tăng dần</option>
      </select>
      <select v-model="sortLang" @change="fetchMovies" class="bg-gray-700 text-white rounded px-3 py-1.5 cursor-pointer">
        <option value="">Tất cả ngôn ngữ</option>
        <option value="vietsub">Vietsub</option>
        <option value="thuyet-minh">Thuyết minh</option>
        <option value="long-tieng">Lồng tiếng</option>
      </select>
    </div>

    <div class="w-full flex gap-6 mt-4">
      <div class="grid grid-cols-4 gap-4 flex-[4]">
        <template v-if="movies && movies.length > 0">
          <MovieCardRecommended
            v-for="(item, index) in movies"
            :key="item.id || index"
            :movie="item"
            :trending="false"
          />
        </template>
        <p v-else class="text-center col-span-4 text-gray-400">Không có dữ liệu.</p>
      </div>

      <div class="flex-1">
        <h3 class="uppercase text-[#da966e] text-sm border-b-2 border-dashed border-gray-400 pb-2 mb-3">
          Bảng Xếp Hạng
        </h3>
        <template v-if="recommendedMoviesStore.getRecommended.length > 0">
          <Rank
            v-for="(item, index) in recommendedMoviesStore.getRecommended.slice(0, 8)"
            :key="item.id || index"
            :trendingMovie="item"
            :index="index"
          />
        </template>
        <p v-else class="text-gray-400">Không có dữ liệu.</p>
      </div>
    </div>

    <div class="flex justify-center mt-8">
      <nav role="navigation" aria-label="pagination" class="mx-auto flex w-full justify-center">
        <ul class="flex flex-row items-center gap-1">
          <li>
            <button
              @click="handlePageChange(currentPage - 1)"
              :class="{ 'opacity-50 pointer-events-none': currentPage === 1 }"
              class="px-2.5 py-1.5 sm:pl-2.5 gap-1 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 hover:bg-gray-200"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-left"><path d="m15 18-6-6 6-6"/></svg>
              <span class="hidden sm:block">Previous</span>
            </button>
          </li>

          <li v-for="(page, index) in renderPagination()" :key="index">
            <span v-if="page === 'ellipsis'" class="flex size-9 items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-more-horizontal"><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/></svg>
              <span class="sr-only">More pages</span>
            </span>
            <button
              v-else
              @click="handlePageChange(page)"
              :class="{ 'bg-[#da966e] text-white': currentPage === page, 'hover:bg-gray-200': currentPage !== page }"
              class="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 h-9 px-4 py-2"
            >
              {{ page }}
            </button>
          </li>

          <li>
            <button
              @click="handlePageChange(currentPage + 1)"
              :class="{ 'opacity-50 pointer-events-none': currentPage === totalPage }"
              class="px-2.5 py-1.5 sm:pr-2.5 gap-1 inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-all disabled:pointer-events-none disabled:opacity-50 hover:bg-gray-200"
            >
              <span class="hidden sm:block">Next</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right"><path d="m9 18 6-6-6-6"/></svg>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import axios from 'axios';
import FilterBar from '@/shared/FilterBar.vue';
import MovieCardRecommended from '@/shared/MovieCardRecommended.vue';
import Rank from '@/shared/Rank.vue';
import { useRecommendedMoviesStore } from '@/stores/RecommendedMovies/recommendedMovies.js';
import { useCategoryStore } from '@/stores/Category/category';
import { useCountryStore } from '@/stores/Country/country';

// Khởi tạo các hook của Vue Router
const route = useRoute();
const router = useRouter();

// Khởi tạo Pinia store
const recommendedMoviesStore = useRecommendedMoviesStore();
const categoryStore = useCategoryStore();
const countryStore = useCountryStore();

// State reactive cho danh sách phim và tổng số trang
const movies = ref([]);
const totalPage = ref(1);
const itemsPerPage = 20;

// Refs từ route
const typeParam = ref('');
const currentPage = ref(1);
const selectedCategoryQuery = ref('');
const selectedCountryQuery = ref('');
const selectedYearQuery = ref('');
const sortField = ref('modified.time');
const sortType = ref('desc');
const sortLang = ref('');

// Computed properties cho FilterBar props
const currentBasePath = computed(() => 'list');
const currentBaseSlug = computed(() => typeParam.value);

const availableYears = computed(() => {
  const y = new Date().getFullYear();
  return Array.from({ length: 21 }, (_, i) => y - i);
});


// Hàm fetch phim từ phimapi với đầy đủ params
const fetchMovies = async () => {
  try {
    const params = new URLSearchParams({
      page: currentPage.value,
      limit: itemsPerPage,
      sort_field: sortField.value,
      sort_type: sortType.value,
    });
    if (sortLang.value) params.append('sort_lang', sortLang.value);
    if (selectedCategoryQuery.value) params.append('category', selectedCategoryQuery.value);
    if (selectedCountryQuery.value) params.append('country', selectedCountryQuery.value);
    if (selectedYearQuery.value) params.append('year', selectedYearQuery.value);

    const res = await axios.get(`https://phimapi.com/v1/api/danh-sach/${typeParam.value}?${params}`);
    const data = res.data.data;
    movies.value = (data?.items || []).map(item => ({
      ...item,
      title: item.name,
      original_title: item.origin_name,
      backdrop_path: item.thumb_url || item.poster_url || null,
    }));
    totalPage.value = Math.ceil((data?.params?.pagination?.totalItems || 0) / itemsPerPage) || 1;
  } catch (err) {
    console.error('Lỗi khi fetch phim:', err);
    movies.value = [];
    totalPage.value = 1;
  }
};

// Theo dõi sự thay đổi của toàn bộ route (params và query)
watch(
  () => route,
  async (newRoute) => {
    currentPage.value = parseInt(newRoute.params.pageNumber) || 1;
    typeParam.value = newRoute.params.type || '';
    selectedCategoryQuery.value = newRoute.query.category || '';
    selectedCountryQuery.value = newRoute.query.country || '';
    selectedYearQuery.value = newRoute.query.year || '';
    sortField.value = newRoute.query.sort_field || 'modified.time';
    sortType.value = newRoute.query.sort_type || 'desc';
    sortLang.value = newRoute.query.sort_lang || '';
    fetchMovies();
  },
  { deep: true, immediate: true }
);

// Khi component mount, gọi action lấy phim đề cử và dữ liệu category/country stores
onMounted(async () => {
  await Promise.all([
    recommendedMoviesStore.getRecommendedMovies(),
    categoryStore.getCategory(),
    countryStore.getCountry(),
  ]);
});

// Hàm xử lý khi người dùng đổi trang
const handlePageChange = (page) => {
  if (page >= 1 && page <= totalPage.value) {
    const currentRouteName = route.name;
    let pathSegment = '';

    // Xây dựng đoạn đường dẫn dựa trên tên route hiện tại
    if (currentRouteName === 'ListBaseType') {
      pathSegment = `list/${typeParam.value}`;
    } else if (currentRouteName === 'ListBaseCategory') {
      pathSegment = `category/${categorySlugParam.value}`;
    } else if (currentRouteName === 'ListBaseCountry') {
      pathSegment = `country/${countrySlugParam.value}`;
    } else {
      // Trường hợp dự phòng nếu routeName không khớp (có thể là các tuyến đường cụ thể khác)
      // Cần đảm bảo logic này không gây lỗi nếu ListBaseType được sử dụng ở các route không mong muốn
      pathSegment = `${typeParam.value}`; // Giả định vẫn là một loại slug
    }

    router.push({
      path: `/${pathSegment}/page/${page}`,
      query: route.query, // Giữ nguyên tất cả các query parameters hiện tại
    });
  }
};

// Hàm tạo mảng các trang để render pagination
const renderPagination = () => {
  const pages = new Set();
  const delta = 2; // Số trang hiển thị xung quanh trang hiện tại

  // Luôn thêm trang đầu tiên và trang cuối cùng
  pages.add(1);
  if (totalPage.value > 1) {
    pages.add(totalPage.value);
  }

  // Thêm các trang xung quanh trang hiện tại
  for (let i = currentPage.value - delta; i <= currentPage.value + delta; i++) {
    if (i >= 1 && i <= totalPage.value) {
      pages.add(i);
    }
  }

  // Chuyển Set thành Array và sắp xếp
  let sortedPages = Array.from(pages).sort((a, b) => a - b);
  let finalPages = [];

  // Thêm dấu ba chấm vào giữa các nhóm trang
  for (let i = 0; i < sortedPages.length; i++) {
    finalPages.push(sortedPages[i]);
    if (i < sortedPages.length - 1 && sortedPages[i + 1] - sortedPages[i] > 1) {
      finalPages.push('ellipsis');
    }
  }

  return finalPages;
};
</script>

<style scoped>
/* Thêm CSS cụ thể cho component này nếu cần */
</style>
