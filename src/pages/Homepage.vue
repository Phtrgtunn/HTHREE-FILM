<template>
  <div class="bg-black min-h-screen text-white">
    <!-- Hero Banner Netflix Style -->
    <div class="relative h-[70vh] overflow-hidden -mt-16">
      <div class="absolute inset-0">
        <img 
          v-if="recommendedMoviesStore.getRecommended?.[0]"
          :src="recommendedMoviesStore.getRecommended[0].backdrop_path || 'https://image.tmdb.org/t/p/original/t6HIqrRAclMCA60NsSmeqe9RmNV.jpg'"
          class="w-full h-full object-cover"
          alt="Featured"
        />
        <div class="absolute inset-0 bg-gradient-to-r from-black via-black/60 to-transparent"></div>
        <div class="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent"></div>
      </div>

      <div class="relative z-10 h-full flex items-center container mx-auto px-4 sm:px-6 lg:px-8">
        <div class="max-w-2xl pt-16">
          <h1 class="text-4xl md:text-6xl font-bold mb-4 drop-shadow-2xl">
            {{ recommendedMoviesStore.getRecommended?.[0]?.title || 'Phim nổi bật' }}
          </h1>
          <p class="text-base md:text-lg mb-6 line-clamp-3 drop-shadow-lg">
            {{ recommendedMoviesStore.getRecommended?.[0]?.overview || 'Khám phá những bộ phim tuyệt vời...' }}
          </p>
          <div class="flex gap-3">
            <button class="flex items-center gap-2 bg-white text-black px-6 py-2 rounded font-bold hover:bg-white/80 transition">
              <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z"/>
              </svg>
              Phát
            </button>
          </div>
        </div>
      </div>
      <div class="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-black to-transparent"></div>
    </div>

    <!-- Movie Rows Netflix Style -->
    <div class="-mt-20 relative z-20 pb-10 container mx-auto px-4 sm:px-6 lg:px-8">
      <!-- Phim Đề Cử -->
      <section class="mb-10">
        <h2 class="text-xl md:text-2xl font-bold mb-4">🔥 Phim Đề Cử</h2>
        <div class="flex gap-3 overflow-x-auto scrollbar-hide pb-4">
          <div 
            v-for="(item, i) in recommendedMoviesStore.getRecommended?.slice(0, 15)"
            :key="`rec-${i}`"
            class="flex-none w-40 md:w-48 cursor-pointer hover:scale-105 transition-transform"
          >
            <MovieCardRecommended :movie="item" :trending="true" />
          </div>
        </div>
      </section>

      <!-- Phim Mới Cập Nhật -->
      <section class="mb-10" v-if="updateNew.length">
        <h2 class="text-xl md:text-2xl font-bold mb-4">🆕 Phim Mới Cập Nhật</h2>
        <div class="flex gap-3 overflow-x-auto scrollbar-hide pb-4">
          <div 
            v-for="(item, i) in updateNew"
            :key="`new-${i}`"
            class="flex-none w-40 md:w-48 cursor-pointer hover:scale-105 transition-transform"
          >
            <MovieCardRecommended :movie="item" />
          </div>
        </div>
      </section>

      <!-- Phim Bộ -->
      <section class="mb-10" v-if="series.length">
        <h2 class="text-xl md:text-2xl font-bold mb-4">📺 Phim Bộ Hot</h2>
        <div class="flex gap-3 overflow-x-auto scrollbar-hide pb-4">
          <div 
            v-for="(item, i) in series"
            :key="`series-${i}`"
            class="flex-none w-40 md:w-48 cursor-pointer hover:scale-105 transition-transform"
          >
            <MovieCardRecommended :movie="item" />
          </div>
        </div>
      </section>

      <!-- Phim Lẻ -->
      <section class="mb-10" v-if="movie.length">
        <h2 class="text-xl md:text-2xl font-bold mb-4">🎬 Phim Lẻ Mới</h2>
        <div class="flex gap-3 overflow-x-auto scrollbar-hide pb-4">
          <div 
            v-for="(item, i) in movie"
            :key="`movie-${i}`"
            class="flex-none w-40 md:w-48 cursor-pointer hover:scale-105 transition-transform"
          >
            <MovieCardRecommended :movie="item" />
          </div>
        </div>
      </section>

      <!-- Hoạt Hình -->
      <section class="mb-10" v-if="cartoon.length">
        <h2 class="text-xl md:text-2xl font-bold mb-4">🎨 Hoạt Hình</h2>
        <div class="flex gap-3 overflow-x-auto scrollbar-hide pb-4">
          <div
            v-for="(item, i) in cartoon"
            :key="`cartoon-${i}`"
            class="flex-none w-40 md:w-48 cursor-pointer hover:scale-105 transition-transform"
          >
            <MovieCardRecommended :movie="item" />
          </div>
        </div>
      </section>

      <!-- TV Shows -->
      <section class="mb-10" v-if="tvShows.length">
        <h2 class="text-xl md:text-2xl font-bold mb-4">📡 TV Shows</h2>
        <div class="flex gap-3 overflow-x-auto scrollbar-hide pb-4">
          <div
            v-for="(item, i) in tvShows"
            :key="`tv-${i}`"
            class="flex-none w-40 md:w-48 cursor-pointer hover:scale-105 transition-transform"
          >
            <MovieCardRecommended :movie="item" />
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import axios from 'axios';
import { toast } from 'vue3-toastify';
import MovieCardRecommended from '@/shared/MovieCardRecommended.vue';
import Advertiserment from '@/shared/Advertiserment.vue';
import NewMovieUpdate from '@/shared/NewMovieUpdate.vue';
import { useRecommendedMoviesStore } from '../stores/RecommendedMovies/recommendedMovies';

// State quản lý danh sách phim
const updateNew = ref([]);
const series = ref([]);
const movie = ref([]);
const cartoon = ref([]);
const tvShows = ref([]);

// Khởi tạo Pinia store
const recommendedMoviesStore = useRecommendedMoviesStore();

// Fetch dữ liệu khi component được mount
onMounted(async () => {
  try {
    // Lấy danh sách phim đề cử từ Pinia store
    if (!recommendedMoviesStore.getRecommended?.length) {
      await recommendedMoviesStore.getRecommendedMovies();
    }


    // Fetch dữ liệu phim mới, phim bộ, phim lẻ, hoạt hình, tv shows
    const [resUpdateNew, resSeries, resMovie, resCartoon, resTvShows] = await Promise.all([
      axios.get('https://phimapi.com/danh-sach/phim-moi-cap-nhat?page=1'),
      axios.get('https://phimapi.com/v1/api/danh-sach/phim-bo?page=1&sort_field=_id&sort_type=desc&limit=15'),
      axios.get('https://phimapi.com/v1/api/danh-sach/phim-le?page=1&sort_field=_id&sort_type=desc&limit=15'),
      axios.get('https://phimapi.com/v1/api/danh-sach/hoat-hinh?page=1&sort_field=_id&sort_type=desc&limit=15'),
      axios.get('https://phimapi.com/v1/api/danh-sach/tv-shows?page=1&sort_field=_id&sort_type=desc&limit=15'),
    ]);

    // Map data từ API để phù hợp với MovieCardRecommended
    const mapMovie = (item) => ({
      ...item,
      backdrop_path: item.thumb_url || item.poster_url || 'https://placehold.co/400x600/1a1a1a/fff?text=No+Image',
      title: item.name,
      original_title: item.origin_name
    });

    // API phim-moi-cap-nhat trả về cấu trúc khác
    updateNew.value = (resUpdateNew.data.items || []).map(mapMovie);
    series.value = (resSeries.data.data?.items || []).map(mapMovie);
    movie.value = (resMovie.data.data?.items || []).map(mapMovie);
    cartoon.value = (resCartoon.data.data?.items || []).map(mapMovie);
    tvShows.value = (resTvShows.data.data?.items || []).map(mapMovie);

  } catch (err) {
    console.error('❌ Lỗi khi tải dữ liệu:', err);
    toast.error('Không thể tải dữ liệu phim');
  }
});
</script>

<style scoped>
.scrollbar-hide::-webkit-scrollbar {
  display: none;
}

.scrollbar-hide {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>