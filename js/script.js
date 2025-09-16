// Global variables
let cars = [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let compareList = JSON.parse(localStorage.getItem('compareList')) || [];
let darkMode = localStorage.getItem('darkMode') === 'true';

// Load cars from JSON
async function loadCars() {
  try {
    // Use relative path with fetch for local files may cause CORS issues in file:// protocol
    // So fallback to embedded data or handle error gracefully
    const response = await fetch('data/cars.json');
    if (!response.ok) {
      throw new Error('Network response was not ok');
    }
    cars = await response.json();
    updateProgressBar();
  } catch (error) {
    console.warn('Error loading cars:', error);
    // Fallback: load cars from embedded JSON data
    cars = [
      {
        "id": 1,
        "brand": "Toyota",
        "model": "Corolla",
        "year": 2020,
        "fuelConsumption": 6.5,
        "engineType": "Petrol",
        "price": 15000,
        "image": "https://cdn.pixabay.com/photo/2017/01/06/19/15/toyota-1952826_1280.jpg"
      },
      {
        "id": 2,
        "brand": "Honda",
        "model": "Civic",
        "year": 2019,
        "fuelConsumption": 7.0,
        "engineType": "Petrol",
        "price": 14000,
        "image": "https://cdn.pixabay.com/photo/2017/01/06/19/15/honda-1952827_1280.jpg"
      },
      {
        "id": 3,
        "brand": "Ford",
        "model": "Focus",
        "year": 2021,
        "fuelConsumption": 5.8,
        "engineType": "Diesel",
        "price": 16000,
        "image": "https://cdn.pixabay.com/photo/2016/11/29/03/53/ford-1868729_1280.jpg"
      },
      {
        "id": 4,
        "brand": "BMW",
        "model": "3 Series",
        "year": 2022,
        "fuelConsumption": 8.0,
        "engineType": "Petrol",
        "price": 35000,
        "image": "https://cdn.pixabay.com/photo/2017/01/06/19/15/bmw-1952828_1280.jpg"
      },
      {
        "id": 5,
        "brand": "Mercedes-Benz",
        "model": "C-Class",
        "year": 2021,
        "fuelConsumption": 7.5,
        "engineType": "Diesel",
        "price": 40000,
        "image": "https://cdn.pixabay.com/photo/2017/01/06/19/15/mercedes-1952829_1280.jpg"
      },
      {
        "id": 6,
        "brand": "Audi",
        "model": "A4",
        "year": 2020,
        "fuelConsumption": 6.2,
        "engineType": "Petrol",
        "price": 32000,
        "image": "https://cdn.pixabay.com/photo/2017/01/06/19/15/audi-1952830_1280.jpg"
      },
      {
        "id": 7,
        "brand": "Volkswagen",
        "model": "Golf",
        "year": 2019,
        "fuelConsumption": 5.5,
        "engineType": "Diesel",
        "price": 18000,
        "image": "https://cdn.pixabay.com/photo/2017/01/06/19/15/volkswagen-1952831_1280.jpg"
      },
      {
        "id": 8,
        "brand": "Nissan",
        "model": "Qashqai",
        "year": 2021,
        "fuelConsumption": 6.8,
        "engineType": "Petrol",
        "price": 22000,
        "image": "https://cdn.pixabay.com/photo/2017/01/06/19/15/nissan-1952832_1280.jpg"
      },
      {
        "id": 9,
        "brand": "Hyundai",
        "model": "Tucson",
        "year": 2022,
        "fuelConsumption": 7.2,
        "engineType": "Hybrid",
        "price": 25000,
        "image": "https://cdn.pixabay.com/photo/2017/01/06/19/15/hyundai-1952833_1280.jpg"
      },
      {
        "id": 10,
        "brand": "Kia",
        "model": "Sportage",
        "year": 2020,
        "fuelConsumption": 6.9,
        "engineType": "Petrol",
        "price": 21000,
        "image": "https://cdn.pixabay.com/photo/2017/01/06/19/15/kia-1952834_1280.jpg"
      }
    ];
    updateProgressBar();
  }
}

// Update progress bar
function updateProgressBar() {
  const progressFill = document.querySelector('.progress-fill');
  if (progressFill) {
    const loaded = cars.length;
    const total = 10; // Assuming 10 cars
    const percentage = (loaded / total) * 100;
    progressFill.style.width = `${percentage}%`;
  }
}

// Initialize page
document.addEventListener('DOMContentLoaded', () => {
  loadCars().then(() => {
    initPage();
  });
  initDarkMode();
  initScrollTop();
});

// Initialize page-specific functions
function initPage() {
  const page = window.location.pathname.split('/').pop();
  switch (page) {
    case 'index.html':
      initSlideshow();
      loadTopCars();
      break;
    case 'catalog.html':
      loadCarList();
      initSearch();
      initFilters();
      initSort();
      break;
    case 'compare.html':
      loadComparison();
      break;
    case 'favorites.html':
      loadFavorites();
      initExport();
      break;
    case 'contact.html':
      initFormValidation();
      break;
  }
}

// Slideshow functionality
function initSlideshow() {
  const slides = document.querySelector('.slides');
  const slideElements = document.querySelectorAll('.slide');
  let currentIndex = 0;

  function showSlide(index) {
    slides.style.transform = `translateX(-${index * 33.33}%)`;
    slideElements.forEach((slide, i) => {
      slide.classList.toggle('active', i === index);
    });
  }

  document.querySelector('.next').addEventListener('click', () => {
    currentIndex = (currentIndex + 1) % slideElements.length;
    showSlide(currentIndex);
  });

  document.querySelector('.prev').addEventListener('click', () => {
    currentIndex = (currentIndex - 1 + slideElements.length) % slideElements.length;
    showSlide(currentIndex);
  });

  // Auto slideshow
  setInterval(() => {
    currentIndex = (currentIndex + 1) % slideElements.length;
    showSlide(currentIndex);
  }, 5000);
}

// Load top 3 cars
function loadTopCars() {
  const topCars = cars.slice(0, 3);
  const container = document.getElementById('topCarsContainer');
  container.innerHTML = topCars.map(car => createCarCard(car)).join('');
}

// Load car list
function loadCarList(filteredCars = cars) {
  const container = document.getElementById('carList');
  container.innerHTML = filteredCars.map(car => createCarCard(car, true)).join('');
}

// Create car card HTML
function createCarCard(car, showAddToFav = false) {
  const isFavorite = favorites.some(fav => fav.id === car.id);
  const isInCompare = compareList.some(comp => comp.id === car.id);
  return `
    <div class="car-card">
      <img src="${car.image}" alt="${car.brand} ${car.model}" />
      <div class="info">
        <h3>${car.brand} ${car.model}</h3>
        <p>An: ${car.year}</p>
        <p>Consum: ${car.fuelConsumption} L/100km</p>
        <p>Motor: ${car.engineType}</p>
        <p>Preț: ${car.price}€</p>
        ${showAddToFav ? `<button onclick="addToFavorites(${car.id})">${isFavorite ? 'Elimină din favorite' : 'Adaugă la favorite'}</button>` : ''}
        <button onclick="addToCompare(${car.id})">${isInCompare ? 'Elimină din comparație' : 'Adaugă la comparație'}</button>
      </div>
    </div>
  `;
}

// Add to favorites
function addToFavorites(carId) {
  const car = cars.find(c => c.id === carId);
  const index = favorites.findIndex(fav => fav.id === carId);
  if (index > -1) {
    favorites.splice(index, 1);
    showToast('Mașina eliminată din favorite');
  } else {
    favorites.push(car);
    showToast('Mașina adăugată la favorite');
  }
  localStorage.setItem('favorites', JSON.stringify(favorites));
  loadCarList();
  if (window.location.pathname.includes('favorites.html')) {
    loadFavorites();
  }
}

// Add to compare
function addToCompare(carId) {
  const car = cars.find(c => c.id === carId);
  const index = compareList.findIndex(comp => comp.id === carId);
  if (index > -1) {
    compareList.splice(index, 1);
    showToast('Mașina eliminată din comparație');
  } else if (compareList.length < 3) {
    compareList.push(car);
    showToast('Mașina adăugată la comparație');
  } else {
    showToast('Poți compara maximum 3 mașini');
    return;
  }
  localStorage.setItem('compareList', JSON.stringify(compareList));
  loadCarList();
  if (window.location.pathname.includes('compare.html')) {
    loadComparison();
  }
}

// Load comparison
function loadComparison() {
  const container = document.getElementById('comparisonTableContainer');
  if (compareList.length === 0) {
    container.innerHTML = '<p>Nicio mașină selectată pentru comparație.</p>';
    return;
  }

  let tableHTML = '<table class="comparison-table"><thead><tr><th>Caracteristică</th>';
  compareList.forEach(car => {
    tableHTML += `<th>${car.brand} ${car.model}</th>`;
  });
  tableHTML += '</tr></thead><tbody>';

  const features = ['An', 'Consum (L/100km)', 'Motor', 'Preț (€)'];
  const values = [
    compareList.map(car => car.year),
    compareList.map(car => car.fuelConsumption),
    compareList.map(car => car.engineType),
    compareList.map(car => car.price)
  ];

  features.forEach((feature, index) => {
    tableHTML += `<tr><td>${feature}</td>`;
    values[index].forEach((value, carIndex) => {
      let className = '';
      if (feature === 'Preț (€)') {
        const minPrice = Math.min(...values[index]);
        const maxPrice = Math.max(...values[index]);
        if (value === minPrice) className = 'highlight-green';
        else if (value === maxPrice) className = 'highlight-red';
      } else if (feature === 'Consum (L/100km)') {
        const minConsumption = Math.min(...values[index]);
        if (value === minConsumption) className = 'highlight-green';
      }
      tableHTML += `<td class="${className}">${value}</td>`;
    });
    tableHTML += '</tr>';
  });

  tableHTML += '</tbody></table>';
  container.innerHTML = tableHTML;
}

// Load favorites
function loadFavorites() {
  const container = document.getElementById('favoritesList');
  if (favorites.length === 0) {
    container.innerHTML = '<p>Nicio mașină în favorite.</p>';
    return;
  }
  container.innerHTML = favorites.map(car => createCarCard(car, true)).join('');
}

// Export favorites
function initExport() {
  document.getElementById('exportBtn').addEventListener('click', () => {
    const dataStr = JSON.stringify(favorites, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    const exportFileDefaultName = 'favorites.json';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  });

  document.getElementById('exportCsvBtn').addEventListener('click', () => {
    let csv = 'Brand,Model,Year,Fuel Consumption,Engine Type,Price\n';
    favorites.forEach(car => {
      csv += `${car.brand},${car.model},${car.year},${car.fuelConsumption},${car.engineType},${car.price}\n`;
    });
    const dataUri = 'data:text/csv;charset=utf-8,'+ encodeURIComponent(csv);
    const exportFileDefaultName = 'favorites.csv';
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  });
}

// Search functionality
function initSearch() {
  const searchInput = document.getElementById('searchInput');
  searchInput.addEventListener('input', filterCars);
}

// Filters
function initFilters() {
  document.getElementById('filterPrice').addEventListener('change', filterCars);
  document.getElementById('filterYear').addEventListener('change', filterCars);
  document.getElementById('filterEngine').addEventListener('change', filterCars);
}

// Sort
function initSort() {
  document.getElementById('sortBy').addEventListener('change', (e) => {
    const value = e.target.value;
    if (!value) return;
    const [field, order] = value.split('-');
    sortCars(field, order);
  });
}

// Filter cars
function filterCars() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const priceFilter = document.getElementById('filterPrice').value;
  const yearFilter = document.getElementById('filterYear').value;
  const engineFilter = document.getElementById('filterEngine').value;

  let filtered = cars.filter(car => {
    const matchesSearch = car.brand.toLowerCase().includes(searchTerm) || car.model.toLowerCase().includes(searchTerm);
    const matchesPrice = !priceFilter || (
      priceFilter === '0-15000' && car.price < 15000 ||
      priceFilter === '15000-25000' && car.price >= 15000 && car.price <= 25000 ||
      priceFilter === '25000+' && car.price > 25000
    );
    const matchesYear = !yearFilter || (
      yearFilter === '2022+' && car.year >= 2022 ||
      yearFilter === '2020-2021' && car.year >= 2020 && car.year <= 2021 ||
      yearFilter === '2019-' && car.year <= 2019
    );
    const matchesEngine = !engineFilter || car.engineType === engineFilter;
    return matchesSearch && matchesPrice && matchesYear && matchesEngine;
  });

  loadCarList(filtered);
}

// Sort cars
function sortCars(field, order) {
  const sorted = [...cars].sort((a, b) => {
    let aVal = a[field];
    let bVal = b[field];
    if (order === 'desc') {
      [aVal, bVal] = [bVal, aVal];
    }
    return aVal > bVal ? 1 : aVal < bVal ? -1 : 0;
  });
  loadCarList(sorted);
}

// Form validation
function initFormValidation() {
  const form = document.getElementById('testDriveForm');
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (validateForm()) {
      showConfirmation();
    }
  });
}

function validateForm() {
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const model = document.getElementById('model').value.trim();
  const date = document.getElementById('date').value;

  let isValid = true;

  if (!name) {
    alert('Numele este obligatoriu');
    isValid = false;
  }

  if (!email || !/\S+@\S+\.\S+/.test(email)) {
    alert('Email valid este obligatoriu');
    isValid = false;
  }

  if (!model) {
    alert('Modelul este obligatoriu');
    isValid = false;
  }

  if (!date) {
    alert('Data este obligatorie');
    isValid = false;
  }

  return isValid;
}

function showConfirmation() {
  document.getElementById('confirmationMessage').style.display = 'block';
  document.getElementById('testDriveForm').reset();
}

// Dark mode
function initDarkMode() {
  const toggleBtn = document.createElement('button');
  toggleBtn.textContent = '🌙';
  toggleBtn.style.position = 'fixed';
  toggleBtn.style.top = '20px';
  toggleBtn.style.right = '20px';  // Changed from left to right
  toggleBtn.style.background = '#d2691e';
  toggleBtn.style.color = 'white';
  toggleBtn.style.border = 'none';
  toggleBtn.style.padding = '10px';
  toggleBtn.style.borderRadius = '50%';
  toggleBtn.style.cursor = 'pointer';
  document.body.appendChild(toggleBtn);

  if (darkMode) {
    document.body.classList.add('dark-mode');
    toggleBtn.textContent = '☀️';
  }

  toggleBtn.addEventListener('click', () => {
    darkMode = !darkMode;
    document.body.classList.toggle('dark-mode');
    toggleBtn.textContent = darkMode ? '☀️' : '🌙';
    localStorage.setItem('darkMode', darkMode);
  });
}

// Scroll to top
function initScrollTop() {
  const scrollTopBtn = document.getElementById('scrollTopBtn');
  window.addEventListener('scroll', () => {
    if (window.pageYOffset > 300) {
      scrollTopBtn.style.display = 'block';
    } else {
      scrollTopBtn.style.display = 'none';
    }
  });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

// Toast notifications
function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.classList.add('show'), 100);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => document.body.removeChild(toast), 300);
  }, 3000);
}
