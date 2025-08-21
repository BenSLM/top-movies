// Configuración global
const API_BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = 'eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiI4OTVhNDMwYTIwMTY1NDEyNGVhMDI2NzQ3ZjViNWRkZiIsIm5iZiI6MTczNzkxODU0MC42NTY5OTk4LCJzdWIiOiI2Nzk2ODg0Y2M3YjAxYjcyYzcyM2UzMTIiLCJzY29wZXMiOlsiYXBpX3JlYWQiXSwidmVyc2lvbiI6MX0.Csevj9lfONcQDeOoao5ZeREL0uZbfzw1bSiroiqhb6M';

// Estado de la aplicación
let currentPage = 1;
let currentFilter = 'popular';
let searchQuery = '';
let totalPages = 1;

// Elementos del DOM
const moviesContainer = document.getElementById('moviesContainer');
const loading = document.getElementById('loading');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const prevPageBtn = document.getElementById('prevPage');
const nextPageBtn = document.getElementById('nextPage');
const currentPageSpan = document.getElementById('currentPage');

// Función para la conexión a la API
const conexionApi = async (url) => {
  const options = {
    method: "GET",
    headers: {
      accept: "application/json",
      Authorization: `Bearer ${API_KEY}`,
    },
  };

  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      throw new Error(
        `Error en la conexión: ${response.status} - ${response.statusText}`
      );
    }

    const data = await response.json();
    return { success: true, data };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

// Función para mostrar/ocultar loading
const toggleLoading = (show) => {
  if (show) {
    loading.classList.remove('d-none');
    moviesContainer.classList.add('d-none');
  } else {
    loading.classList.add('d-none');
    moviesContainer.classList.remove('d-none');
  }
};

// Función para construir la URL de la API
const buildApiUrl = (filter, page = 1, search = '') => {
  if (search) {
    return `${API_BASE_URL}/search/movie?query=${encodeURIComponent(search)}&page=${page}`;
  }
  
  const endpoints = {
    popular: 'movie/popular',
    top_rated: 'movie/top_rated',
    upcoming: 'movie/upcoming',
    now_playing: 'movie/now_playing'
  };
  
  return `${API_BASE_URL}/${endpoints[filter]}?page=${page}`;
};

// Función para crear una tarjeta de película
const createMovieCard = (pelicula) => {
  const cardContainer = document.createElement("div");
  cardContainer.classList.add("col-6", "col-md-4", "col-lg-3", "mb-4");

  const cardContent = document.createElement("div");
  cardContent.classList.add("card", "h-100", "movie-card", "border-0", "bg-dark", "text-light");

  const cardPoster = document.createElement("img");
  cardPoster.src = pelicula.poster_path 
    ? `https://image.tmdb.org/t/p/w500/${pelicula.poster_path}`
    : 'https://via.placeholder.com/300x450/666/999?text=Sin+Imagen';
  cardPoster.classList.add("card-img-top", "rounded-top");
  cardPoster.alt = pelicula.title;
  cardPoster.style.height = "400px";
  cardPoster.style.objectFit = "cover";

  const cardBody = document.createElement("div");
  cardBody.classList.add("card-body", "d-flex", "flex-column");

  const cardTitle = document.createElement("h6");
  cardTitle.classList.add("card-title", "fw-bold");
  cardTitle.textContent = pelicula.title;

  const cardYear = document.createElement("p");
  cardYear.classList.add("card-text", "text-muted", "small");
  cardYear.textContent = pelicula.release_date ? new Date(pelicula.release_date).getFullYear() : 'Año no disponible';

  const cardRating = document.createElement("div");
  cardRating.classList.add("d-flex", "align-items-center", "mb-2");
  
  const starIcon = document.createElement("i");
  starIcon.classList.add("fas", "fa-star", "text-warning", "me-1");
  
  const ratingText = document.createElement("span");
  ratingText.classList.add("text-light", "small");
  ratingText.textContent = pelicula.vote_average ? pelicula.vote_average.toFixed(1) : 'N/A';
  
  cardRating.appendChild(starIcon);
  cardRating.appendChild(ratingText);

  const viewDetailsBtn = document.createElement("button");
  viewDetailsBtn.classList.add("btn", "btn-outline-primary", "btn-sm", "mt-auto");
  viewDetailsBtn.textContent = "Ver Detalles";
  viewDetailsBtn.onclick = () => showMovieDetails(pelicula);

  cardContainer.appendChild(cardContent);
  cardContent.appendChild(cardPoster);
  cardContent.appendChild(cardBody);
  cardBody.appendChild(cardTitle);
  cardBody.appendChild(cardYear);
  cardBody.appendChild(cardRating);
  cardBody.appendChild(viewDetailsBtn);

  return cardContainer;
};

// Función para mostrar detalles de la película
const showMovieDetails = async (pelicula) => {
  const modal = new bootstrap.Modal(document.getElementById('movieModal'));
  const modalBody = document.getElementById('movieModalBody');
  const modalTitle = document.getElementById('movieModalLabel');
  
  modalTitle.textContent = pelicula.title;
  
  // Mostrar loading en el modal
  modalBody.innerHTML = `
    <div class="text-center">
      <div class="spinner-border text-primary" role="status">
        <span class="visually-hidden">Cargando...</span>
      </div>
    </div>
  `;
  
  modal.show();
  
  // Obtener detalles adicionales de la película
  try {
    const detailsResult = await conexionApi(`${API_BASE_URL}/movie/${pelicula.id}`);
    
    if (detailsResult.success) {
      const details = detailsResult.data;
      
      modalBody.innerHTML = `
        <div class="row">
          <div class="col-md-4">
            <img src="${pelicula.poster_path ? `https://image.tmdb.org/t/p/w500/${pelicula.poster_path}` : 'https://via.placeholder.com/300x450/666/999?text=Sin+Imagen'}" 
                 class="img-fluid rounded" alt="${pelicula.title}">
          </div>
          <div class="col-md-8">
            <h4 class="mb-3">${pelicula.title}</h4>
            <p class="text-muted">${pelicula.release_date ? new Date(pelicula.release_date).toLocaleDateString('es-ES') : 'Fecha no disponible'}</p>
            <div class="mb-3">
              <span class="badge bg-warning text-dark me-2">
                <i class="fas fa-star me-1"></i>${pelicula.vote_average ? pelicula.vote_average.toFixed(1) : 'N/A'}
              </span>
              <span class="badge bg-secondary">${pelicula.vote_count || 0} votos</span>
            </div>
            <p class="mb-3">${details.overview || 'Sin descripción disponible.'}</p>
            <div class="mb-3">
              <strong>Géneros:</strong> 
              ${details.genres ? details.genres.map(g => g.name).join(', ') : 'No disponible'}
            </div>
            <div class="mb-3">
              <strong>Duración:</strong> ${details.runtime ? `${details.runtime} min` : 'No disponible'}
            </div>
            <div class="mb-3">
              <strong>Idioma original:</strong> ${details.original_language ? details.original_language.toUpperCase() : 'No disponible'}
            </div>
          </div>
        </div>
      `;
    } else {
      modalBody.innerHTML = `
        <div class="alert alert-danger">
          Error al cargar los detalles: ${detailsResult.error}
        </div>
      `;
    }
  } catch (error) {
    modalBody.innerHTML = `
      <div class="alert alert-danger">
        Error al cargar los detalles de la película.
      </div>
    `;
  }
};

// Función para cargar películas
const loadMovies = async (filter = currentFilter, page = 1, search = '') => {
  toggleLoading(true);
  
  try {
    const url = buildApiUrl(filter, page, search);
    const resultado = await conexionApi(url);
    
    if (resultado.success) {
      const movies = resultado.data.results;
      totalPages = resultado.data.total_pages;
      currentPage = page;
      
      // Limpiar contenedor
      moviesContainer.innerHTML = '';
      
      if (movies.length === 0) {
        moviesContainer.innerHTML = `
          <div class="col-12 text-center">
            <div class="alert alert-info">
              <i class="fas fa-info-circle me-2"></i>
              No se encontraron películas con los criterios especificados.
            </div>
          </div>
        `;
      } else {
        // Crear tarjetas para cada película
        movies.forEach(pelicula => {
          const card = createMovieCard(pelicula);
          moviesContainer.appendChild(card);
        });
      }
      
      // Actualizar paginación
      updatePagination();
    } else {
      moviesContainer.innerHTML = `
        <div class="col-12 text-center">
          <div class="alert alert-danger">
            <i class="fas fa-exclamation-triangle me-2"></i>
            Error al cargar las películas: ${resultado.error}
          </div>
        </div>
      `;
    }
  } catch (error) {
    moviesContainer.innerHTML = `
      <div class="col-12 text-center">
        <div class="alert alert-danger">
          <i class="fas fa-exclamation-triangle me-2"></i>
          Error inesperado: ${error.message}
        </div>
      </div>
    `;
  } finally {
    toggleLoading(false);
  }
};

// Función para actualizar la paginación
const updatePagination = () => {
  currentPageSpan.textContent = currentPage;
  
  prevPageBtn.disabled = currentPage <= 1;
  nextPageBtn.disabled = currentPage >= totalPages;
  
  prevPageBtn.classList.toggle('disabled', currentPage <= 1);
  nextPageBtn.classList.toggle('disabled', currentPage >= totalPages);
};

// Función para cambiar de página
const changePage = (direction) => {
  const newPage = direction === 'next' ? currentPage + 1 : currentPage - 1;
  
  if (newPage >= 1 && newPage <= totalPages) {
    if (searchQuery) {
      loadMovies(currentFilter, newPage, searchQuery);
    } else {
      loadMovies(currentFilter, newPage);
    }
  }
};

// Función para cambiar filtro
const changeFilter = (filter) => {
  currentFilter = filter;
  currentPage = 1;
  searchQuery = '';
  searchInput.value = '';
  
  // Actualizar botones activos
  document.querySelectorAll('[data-filter]').forEach(btn => {
    btn.classList.remove('active');
  });
  document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
  
  loadMovies(filter, 1);
};

// Función para buscar películas
const searchMovies = () => {
  const query = searchInput.value.trim();
  if (query) {
    searchQuery = query;
    currentPage = 1;
    loadMovies(currentFilter, 1, query);
  }
};

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
  // Botones de filtro
  document.querySelectorAll('[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => changeFilter(btn.dataset.filter));
  });
  
  // Botones de paginación
  prevPageBtn.addEventListener('click', () => changePage('prev'));
  nextPageBtn.addEventListener('click', () => changePage('next'));
  
  // Buscador
  searchBtn.addEventListener('click', searchMovies);
  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
      searchMovies();
    }
  });
  
  // Cargar películas iniciales
  loadMovies();
});
