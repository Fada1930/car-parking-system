const state = {
  cars: [],
  locations: [],
  stats: {},
  selectedIds: new Set(),
  theme: localStorage.getItem('parkpro-theme') || 'dark'
};

const carTableBody = document.getElementById('carTableBody');
const totalRecords = document.getElementById('totalRecords');
const locationsCount = document.getElementById('locationsCount');
const brandsCount = document.getElementById('brandsCount');
const colorsCount = document.getElementById('colorsCount');
const searchInput = document.getElementById('searchInput');
const locationFilter = document.getElementById('locationFilter');
const brandFilter = document.getElementById('brandFilter');
const colorFilter = document.getElementById('colorFilter');
const resetFiltersBtn = document.getElementById('resetFiltersBtn');
const addBtn = document.getElementById('addBtn');
const exportBtn = document.getElementById('exportBtn');
const exportMenu = document.getElementById('exportMenu');
const modalBackdrop = document.getElementById('modalBackdrop');
const closeModalBtn = document.getElementById('closeModalBtn');
const cancelBtn = document.getElementById('cancelBtn');
const carForm = document.getElementById('carForm');
const modalTitle = document.getElementById('modalTitle');
const toastContainer = document.getElementById('toastContainer');
const activityList = document.getElementById('activityList');
const recentlyAddedList = document.getElementById('recentlyAddedList');
const toggleFiltersBtn = document.getElementById('toggleFiltersBtn');
const viewRecordsBtn = document.getElementById('viewRecordsBtn');
const viewRecordsBtnMobile = document.getElementById('viewRecordsBtnMobile');
const filterPanel = document.getElementById('filterPanel');
const recordsView = document.getElementById('recordsView');
const navItems = document.querySelectorAll('.nav-item');
const selectAll = document.getElementById('selectAll');
const themeToggle = document.getElementById('themeToggle');
const formProgress = document.getElementById('formProgress');
const searchSuggestions = document.getElementById('searchSuggestions');
const copyrightYear = document.getElementById('copyrightYear');
const menuToggle = document.getElementById('menuToggle');
const mobileDrawer = document.getElementById('mobileDrawer');
const closeDrawerBtn = document.getElementById('closeDrawerBtn');
const mobileAddBtn = document.getElementById('mobileAddBtn');
const mobileSearchBtn = document.getElementById('mobileSearchBtn');

function updateClock() {
  const now = new Date();
  document.getElementById('liveClock').textContent = now.toLocaleTimeString();
}

function showToast(message, type = 'success') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<strong>${type.toUpperCase()}</strong><div>${message}</div>`;
  toastContainer.appendChild(toast);
  setTimeout(() => toast.remove(), 3200);
  addActivity(`Notification • ${message}`);
}

function addActivity(message) {
  const item = document.createElement('div');
  item.className = 'activity-item';
  item.innerHTML = `<strong>${message}</strong><span>${new Date().toLocaleTimeString()}</span>`;
  activityList.prepend(item);
  if (activityList.children.length > 6) {
    activityList.removeChild(activityList.lastChild);
  }
}

function getBadgeClass(location) {
  const normalized = String(location || '').toLowerCase();
  if (normalized.includes('sw')) return 'badge sw';
  if (normalized.includes('code')) return 'badge code';
  if (normalized.includes('sob')) return 'badge sob';
  if (normalized.includes('nlt')) return 'badge nlt';
  if (normalized.includes('science')) return 'badge science';
  if (normalized.includes('education')) return 'badge education';
  return 'badge';
}

function animateValue(element, start, end, duration) {
  const startTime = performance.now();
  const step = (time) => {
    const progress = Math.min((time - startTime) / duration, 1);
    const value = Math.floor(progress * (end - start) + start);
    element.textContent = value.toLocaleString();
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function updateStats() {
  if (!state.stats) return;
  animateValue(totalRecords, 0, state.stats.total || 0, 800);
  animateValue(locationsCount, 0, state.stats.locations || 0, 800);
  animateValue(brandsCount, 0, state.stats.brands || 0, 800);
  animateValue(colorsCount, 0, state.stats.colors || 0, 800);
}

function openModal(car = null) {
  carForm.reset();
  document.getElementById('carId').value = '';
  updateFormProgress();
  modalTitle.textContent = 'Add Car Record';
  if (car) {
    document.getElementById('carId').value = car._id;
    document.getElementById('location').value = car.location || '';
    document.getElementById('time').value = car.time || '';
    document.getElementById('brand').value = car.brand || '';
    document.getElementById('model').value = car.model || '';
    document.getElementById('color').value = car.color || '';
    document.getElementById('registration').value = car.registration || '';
    document.getElementById('date').value = car.date || '';
    modalTitle.textContent = 'Edit Car Record';
    updateFormProgress();
  }
  modalBackdrop.classList.remove('hidden');
}

function closeModal() {
  modalBackdrop.classList.add('hidden');
}

function updateFormProgress() {
  const fields = ['location', 'time', 'brand', 'color', 'registration', 'date'];
  const filled = fields.filter((id) => document.getElementById(id).value.trim()).length;
  const percent = (filled / fields.length) * 100;
  formProgress.style.width = `${percent}%`;
}

function toggleFiltersPanel() {
  filterPanel.classList.toggle('hidden');
  const shouldShow = !filterPanel.classList.contains('hidden');
  document.querySelectorAll('.toggle-filters-btn').forEach((btn) => {
    btn.classList.toggle('active', shouldShow);
  });
}

function setActiveNav(action) {
  navItems.forEach((item) => {
    item.classList.toggle('active', item.getAttribute('data-action') === action);
  });
}

function closeAllPanels() {
  if (!recordsView.classList.contains('hidden')) {
    recordsView.classList.add('hidden');
    viewRecordsBtn.innerHTML = '<i class="fas fa-list-ul"></i> Show all records';
    viewRecordsBtnMobile.innerHTML = '<i class="fas fa-list-ul"></i> Show all parking records';
  }
  if (!filterPanel.classList.contains('hidden')) {
    toggleFiltersPanel();
  }
}

function openRecordsView() {
  if (recordsView.classList.contains('hidden')) {
    toggleRecordsView();
  }
}

function handleNavAction(action) {
  setActiveNav(action);

  if (action === 'dashboard') {
    closeAllPanels();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Back to dashboard overview', 'info');
    return;
  }

  if (action === 'vehicles') {
    openRecordsView();
    recordsView.scrollIntoView({ behavior: 'smooth', block: 'start' });
    showToast('Vehicle records are visible below', 'success');
    return;
  }

  if (action === 'filters') {
    openRecordsView();
    if (filterPanel.classList.contains('hidden')) {
      toggleFiltersPanel();
    }
    filterPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }

  if (action === 'settings') {
    showToast('Use the top-right theme button for display settings', 'info');
    themeToggle.focus();
    return;
  }
}

function setActiveNav(action) {
  navItems.forEach((item) => {
    item.classList.toggle('active', item.getAttribute('data-action') === action);
  });
}

function closeAllPanels() {
  if (!recordsView.classList.contains('hidden')) {
    recordsView.classList.add('hidden');
    viewRecordsBtn.innerHTML = '<i class="fas fa-list-ul"></i> Show all records';
    viewRecordsBtnMobile.innerHTML = '<i class="fas fa-list-ul"></i> Show all parking records';
  }
  if (!filterPanel.classList.contains('hidden')) {
    toggleFiltersPanel();
  }
}

function openRecordsView() {
  if (recordsView.classList.contains('hidden')) {
    toggleRecordsView();
  }
}

function handleNavAction(action) {
  setActiveNav(action);

  if (action === 'dashboard') {
    closeAllPanels();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showToast('Back to dashboard overview', 'info');
  }

  if (action === 'vehicles') {
    openRecordsView();
    recordsView.scrollIntoView({ behavior: 'smooth', block: 'start' });
    showToast('Vehicle records are visible below', 'success');
  }

  if (action === 'filters') {
    openRecordsView();
    if (filterPanel.classList.contains('hidden')) {
      toggleFiltersPanel();
    }
    filterPanel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  if (action === 'settings') {
    showToast('Use the top-right theme button for display settings', 'info');
    themeToggle.focus();
  }
}

function toggleRecordsView() {
  const isHidden = recordsView.classList.toggle('hidden');
  if (!isHidden) {
    viewRecordsBtn.innerHTML = '<i class="fas fa-list-ul"></i> Hide records';
    viewRecordsBtnMobile.innerHTML = '<i class="fas fa-list-ul"></i> Hide parking records';
  } else {
    viewRecordsBtn.innerHTML = '<i class="fas fa-list-ul"></i> Show all records';
    viewRecordsBtnMobile.innerHTML = '<i class="fas fa-list-ul"></i> Show all parking records';
  }
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error || 'Request failed');
  }
  return data;
}

function renderSkeleton() {
  carTableBody.innerHTML = Array.from({ length: 6 }, () => `
    <tr class="skeleton-row">
      <td><div class="skeleton-line"></div></td>
      <td><div class="skeleton-line"></div></td>
      <td><div class="skeleton-line"></div></td>
      <td><div class="skeleton-line"></div></td>
      <td><div class="skeleton-line"></div></td>
      <td><div class="skeleton-line"></div></td>
      <td><div class="skeleton-line"></div></td>
      <td><div class="skeleton-line"></div></td>
      <td><div class="skeleton-line"></div></td>
      <td><div class="skeleton-line"></div></td>
    </tr>
  `).join('');
}

async function loadCars() {
  renderSkeleton();
  const params = new URLSearchParams();
  const search = searchInput.value.trim();
  const location = locationFilter.value;
  const brand = brandFilter.value;
  const color = colorFilter.value;

  if (search) params.set('search', search);
  if (location) params.set('location', location);
  if (brand) params.set('brand', brand);
  if (color) params.set('color', color);

  const url = `/api/cars${params.toString() ? `?${params.toString()}` : ''}`;
  state.cars = await fetchJson(url);
  renderCars();
  initializeFilters();
}

async function loadStats() {
  state.stats = await fetchJson('/api/stats');
  updateStats();
}

async function loadLocations() {
  state.locations = await fetchJson('/api/locations');
  const options = state.locations.map((location) => `<option value="${location}">${location}</option>`).join('');
  locationFilter.innerHTML = `<option value="">All Locations</option>${options}`;
  populateSuggestions();
}

function populateSuggestions() {
  const suggestions = [...new Set([
    ...state.cars.map((car) => car.registration),
    ...state.cars.map((car) => car.location),
    ...state.cars.map((car) => car.brand)
  ].filter(Boolean))];
  searchSuggestions.innerHTML = suggestions.map((value) => `<option value="${value}"></option>`).join('');
}

function getRecentCars() {
  return [...state.cars]
    .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
    .slice(0, 4);
}

function renderRecentCars() {
  const recentCars = getRecentCars();
  if (!recentCars.length) {
    recentlyAddedList.innerHTML = '<div class="empty-state">No recent entries yet.</div>';
    return;
  }

  recentlyAddedList.innerHTML = recentCars.map((car) => `
    <div class="recent-item">
      <div class="recent-item-main">
        <strong>${car.brand} ${car.model || ''}</strong>
        <span>${car.registration}</span>
      </div>
      <div class="recent-item-meta">
        <span>${car.location}</span>
        <small>${car.date}</small>
      </div>
    </div>
  `).join('');
}

function renderCars() {
  if (!state.cars.length) {
    carTableBody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:24px">No parking records found.</td></tr>';
    return;
  }

  carTableBody.innerHTML = state.cars.map((car) => `
    <tr>
      <td><input type="checkbox" class="row-select" data-id="${car._id}" ${state.selectedIds.has(car._id) ? 'checked' : ''} /></td>
      <td>${car.no}</td>
      <td><span class="${getBadgeClass(car.location)}">${car.location}</span></td>
      <td>${car.time}</td>
      <td>${car.brand}</td>
      <td>${car.model || '-'}</td>
      <td>${car.color}</td>
      <td>${car.registration}</td>
      <td>${car.date}</td>
      <td>
        <div class="action-group">
          <button class="action-btn view-btn" data-id="${car._id}" data-view="true">View</button>
          <button class="action-btn edit-btn" data-id="${car._id}">Edit</button>
          <button class="action-btn delete-btn" data-id="${car._id}">Delete</button>
        </div>
      </td>
    </tr>
  `).join('');
  populateSuggestions();
  renderRecentCars();
}

function toggleTheme() {
  const isLight = document.body.classList.toggle('theme-light');
  state.theme = isLight ? 'light' : 'dark';
  localStorage.setItem('parkpro-theme', state.theme);
  themeToggle.innerHTML = isLight ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
}

async function handleSubmit(event) {
  event.preventDefault();
  const payload = {
    location: document.getElementById('location').value.trim(),
    time: document.getElementById('time').value.trim(),
    brand: document.getElementById('brand').value.trim(),
    model: document.getElementById('model').value.trim(),
    color: document.getElementById('color').value.trim(),
    registration: document.getElementById('registration').value.trim(),
    date: document.getElementById('date').value
  };

  const carId = document.getElementById('carId').value;
  try {
    if (carId) {
      await fetchJson(`/api/cars/${carId}`, {
        method: 'PUT',
        body: JSON.stringify(payload)
      });
      showToast('Record updated successfully', 'success');
    } else {
      await fetchJson('/api/cars', {
        method: 'POST',
        body: JSON.stringify(payload)
      });
      showToast('Record added successfully', 'success');
    }
    closeModal();
    await Promise.all([loadCars(), loadStats(), loadLocations()]);
  } catch (error) {
    showToast(error.message, 'error');
  }
}

async function deleteCar(id) {
  if (!window.confirm('Delete this car record?')) {
    return;
  }

  try {
    await fetchJson(`/api/cars/${id}`, { method: 'DELETE' });
    showToast('Record deleted successfully', 'warning');
    state.selectedIds.delete(id);
    await Promise.all([loadCars(), loadStats(), loadLocations()]);
  } catch (error) {
    showToast(error.message, 'error');
  }
}

function initializeFilters() {
  const brands = [...new Set(state.cars.map((car) => car.brand).filter(Boolean))].sort();
  const colors = [...new Set(state.cars.map((car) => car.color).filter(Boolean))].sort();
  const currentBrand = brandFilter.value;
  const currentColor = colorFilter.value;
  brandFilter.innerHTML = `<option value="">All Brands</option>${brands.map((brand) => `<option value="${brand}" ${currentBrand === brand ? 'selected' : ''}>${brand}</option>`).join('')}`;
  colorFilter.innerHTML = `<option value="">All Colors</option>${colors.map((color) => `<option value="${color}" ${currentColor === color ? 'selected' : ''}>${color}</option>`).join('')}`;
}

function downloadCsv() {
  const rows = state.cars.map((car) => [car.no, car.location, car.time, car.brand, car.model || '-', car.color, car.registration, car.date].join(','));
  const csv = ['No.,Location,Time,Brand,Model,Color,Registration,Date', ...rows].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'parking-records.csv';
  link.click();
  URL.revokeObjectURL(link.href);
  showToast('CSV export ready', 'info');
}

function handleExport(type) {
  if (type === 'excel') {
    window.location.href = '/api/export';
  } else if (type === 'csv') {
    downloadCsv();
  } else {
    window.print();
  }
}

async function bootstrap() {
  copyrightYear.textContent = new Date().getFullYear();
  document.body.classList.toggle('theme-light', state.theme === 'light');
  themeToggle.innerHTML = state.theme === 'light' ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
  updateClock();
  setInterval(updateClock, 1000);
  addActivity('System ready');
  await Promise.all([loadStats(), loadLocations(), loadCars()]);
}

searchInput.addEventListener('input', () => {
  loadCars();
});

[locationFilter, brandFilter, colorFilter].forEach((filter) => {
  filter.addEventListener('change', loadCars);
});

resetFiltersBtn.addEventListener('click', () => {
  searchInput.value = '';
  locationFilter.value = '';
  brandFilter.value = '';
  colorFilter.value = '';
  loadCars();
});

addBtn.addEventListener('click', () => openModal());
closeModalBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);
modalBackdrop.addEventListener('click', (event) => {
  if (event.target === modalBackdrop) closeModal();
});
carForm.addEventListener('submit', handleSubmit);

['location', 'time', 'brand', 'model', 'color', 'registration', 'date'].forEach((id) => {
  document.getElementById(id).addEventListener('input', updateFormProgress);
  document.getElementById(id).addEventListener('change', updateFormProgress);
});

carTableBody.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) {
    const checkbox = event.target.closest('input[type="checkbox"]');
    if (checkbox) {
      const id = checkbox.getAttribute('data-id');
      if (checkbox.checked) state.selectedIds.add(id); else state.selectedIds.delete(id);
    }
    return;
  }
  const id = button.getAttribute('data-id');
  if (button.classList.contains('edit-btn')) {
    const car = state.cars.find((record) => record._id === id);
    if (car) openModal(car);
  }
  if (button.classList.contains('delete-btn')) {
    deleteCar(id);
  }
  if (button.classList.contains('view-btn')) {
    showToast('Expanded details are ready in the premium table view', 'info');
  }
});

exportBtn.addEventListener('click', () => {
  exportMenu.classList.toggle('hidden');
});

menuToggle.addEventListener('click', () => mobileDrawer.classList.remove('hidden'));
closeDrawerBtn.addEventListener('click', () => mobileDrawer.classList.add('hidden'));
mobileDrawer.addEventListener('click', (event) => {
  if (event.target.classList.contains('drawer-overlay')) mobileDrawer.classList.add('hidden');
});
mobileAddBtn.addEventListener('click', () => {
  mobileDrawer.classList.add('hidden');
  openModal();
});
mobileSearchBtn.addEventListener('click', () => {
  mobileDrawer.classList.add('hidden');
  searchInput.focus();
});

document.querySelectorAll('[data-action]').forEach((btn) => {
  btn.addEventListener('click', (event) => {
    event.preventDefault();
    const action = btn.getAttribute('data-action');
    if (action === 'dashboard' || action === 'vehicles' || action === 'settings') {
      handleNavAction(action);
      return;
    }
    if (action === 'new') openModal();
const safeAdd = (el, ev, fn) => { if (el) el.addEventListener(ev, fn); };

document.querySelectorAll('[data-export]').forEach((btn) => {
  safeAdd(btn, 'click', () => handleExport(btn.getAttribute('data-export')));
});

safeAdd(toggleFiltersBtn, 'click', toggleFiltersPanel);
safeAdd(viewRecordsBtn, 'click', toggleRecordsView);
safeAdd(viewRecordsBtnMobile, 'click', toggleRecordsView);
document.querySelectorAll('.toggle-filters-btn').forEach((btn) => {
  safeAdd(btn, 'click', toggleFiltersPanel);
});
    if (action === 'search') {
      searchInput.focus();
      searchInput.select();
    }
  });
});

themeToggle.addEventListener('click', toggleTheme);

selectAll.addEventListener('change', () => {
  const checked = selectAll.checked;
  state.selectedIds = new Set();
  if (checked) {
    state.cars.forEach((car) => state.selectedIds.add(car._id));
  }
  renderCars();
});

document.addEventListener('keydown', (event) => {
  if (event.ctrlKey && event.key.toLowerCase() === 'n') {
    event.preventDefault();
    openModal();
  }
  if (event.ctrlKey && event.key.toLowerCase() === 'f') {
    event.preventDefault();
    searchInput.focus();
  }
});

document.addEventListener('DOMContentLoaded', bootstrap);
