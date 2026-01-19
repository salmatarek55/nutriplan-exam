// productScanner.js
import { createEmptyState, createEmptySpinner } from "../ui/components.js";

const productGrid = document.querySelector("#products-grid");
const productCount = document.querySelector("#products-count");
const searchInput = document.querySelector("#product-search-input");
const searchBtn = document.querySelector("#search-product-btn");
const categoriesContainer = document.querySelector("#product-categories");
const nutriScoreFilters = document.querySelectorAll(".nutri-score-filter");

let selectedCategory = null;
let lastAction = ""; 
let allProducts = []; 
let selectedNutriScore = ""; 
//////////////////////////////////////////////////
export function initProducts() {
    productGrid.innerHTML = "";
    const emptyMessage = createEmptyState("No products to display<br>Search for a product or browse by category");
    productGrid.appendChild(emptyMessage);
    loadCategories();  
}

///////////////////////////////////////////////
async function fetchJSON(url, skipResults = false) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
    const data = await res.json();
    return skipResults ? data : data.results || data;
  } catch (error) {
    console.error("Fetch error:", error);
    return null;
  }
}

///////////////////////////////////////////////////////
async function getProductsByCategory(category) {
  const normalizedCategory = category.toLowerCase().replace(/\s+/g, "-");
  const url = `https://nutriplan-api.vercel.app/api/products/category/${normalizedCategory}?page=1&limit=24`;
  return fetchJSON(url);
}
/////////////////////////////////////////////////
async function searchProducts(query) {
  lastAction = "search";
  const isBarcode = /^[0-9]+$/.test(query);

let data;
if (isBarcode) {
  data = await fetchJSON(`https://nutriplan-api.vercel.app/api/products/barcode/${query}`, true);
} else {
  data = await fetchJSON(`https://nutriplan-api.vercel.app/api/products/search?q=${query}&page=1&limit=24`);
}

if (!data) return [];
if (isBarcode) {
  return Array.isArray(data) ? data : [data];
}

if (data.results) {
  searchProducts.totalCount = data.total || data.results.length;
  return data.results;
}

return Array.isArray(data) ? data : [];

}
//////////////////////////////////////////////////////////////////////////////
async function fetchCategories() {
  const url = "https://nutriplan-api.vercel.app/api/products/categories";
  const data = await fetchJSON(url);
  if (!data) return [];
  if (Array.isArray(data)) return data;
  if (Array.isArray(data.categories)) return data.categories;
  return Object.values(data).flat();
}

////////////////////////////////////////////////////////
function createProductCard(product) {
  const nutriScore = product.nutritionGrade?.toUpperCase() || 'N/A';
  const nutriScoreColors = { A:'bg-green-500', B:'bg-lime-500', C:'bg-yellow-500', D:'bg-orange-500', E:'bg-red-500' };
  
  const novaGroup = product.novaGroup || 'N/A';
  const novaColors = { 1:'bg-green-500', 2:'bg-lime-500', 3:'bg-orange-500', 4:'bg-red-500' };

  const nutrients = product.nutrients || {};
  const calories = nutrients.calories || 0;
  const protein = (nutrients.protein || 0).toFixed(1);
  const carbs = (nutrients.carbs || 0).toFixed(1);
  const fat = (nutrients.fat || 0).toFixed(1);
  const sugars = (nutrients.sugar || 0).toFixed(1);

  const imageUrl = product.image || "https://via.placeholder.com/400x300?text=No+Image";
  const productName = product.name || "Unnamed Product";
  const brands = product.brand || "Unknown";
  const quantity = product.quantity || '';

  const card = document.createElement("div");
  card.innerHTML = `
    <div class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group" data-barcode="${product.barcode}">
      <div class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden">
        <img class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
             src="${imageUrl}" alt="${productName}" />
        ${nutriScore !== 'N/A' ? `<div class="absolute top-2 left-2 ${nutriScoreColors[nutriScore] || 'bg-gray-400'} text-white text-xs font-bold px-2 py-1 rounded uppercase">Nutri-Score ${nutriScore}</div>` : ''}
        ${novaGroup !== 'N/A' ? `<div class="absolute top-2 right-2 ${novaColors[novaGroup] || 'bg-gray-400'} text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center" title="NOVA ${novaGroup}">${novaGroup}</div>` : ''}
      </div>
      <div class="p-4">
        <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">${brands}</p>
        <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">${productName}</h3>
        <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
          <span><i class="fa-solid fa-weight-scale mr-1"></i>${quantity}</span>
          <span><i class="fa-solid fa-fire mr-1"></i>${calories} kcal/100g</span>
        </div>
        <div class="grid grid-cols-4 gap-1 text-center">
          <div class="bg-emerald-50 rounded p-1.5"><p class="text-xs font-bold text-emerald-700">${protein}g</p><p class="text-[10px] text-gray-500">Protein</p></div>
          <div class="bg-blue-50 rounded p-1.5"><p class="text-xs font-bold text-blue-700">${carbs}g</p><p class="text-xs text-gray-500">Carbs</p></div>
          <div class="bg-purple-50 rounded p-1.5"><p class="text-xs font-bold text-purple-700">${fat}g</p><p class="text-[10px] text-gray-500">Fat</p></div>
          <div class="bg-orange-50 rounded p-1.5"><p class="text-xs font-bold text-orange-700">${sugars}g</p><p class="text-[10px] text-gray-500">Sugar</p></div>
        </div>
      </div>
    </div>
  `;
  return card;
}

///////////////////////////////////////////////////////
function filterProductsByNutriScore(products, grade) {
  if (!grade) return products;
  return products.filter(product => {
    const productGrade = product.nutritionGrade?.toLowerCase();
    return productGrade === grade.toLowerCase();
  });
}
// //////////////////////////////////////////////////////////
function displayProducts(products) {
  productGrid.innerHTML = "";
  let filteredProducts = filterProductsByNutriScore(products, selectedNutriScore);

  if (!filteredProducts || filteredProducts.length === 0) {
    productGrid.appendChild(createEmptyState(
      selectedNutriScore 
        ? `No products found with Nutri-Score ${selectedNutriScore.toUpperCase()}`
        : "No products found"
    ));
    productCount.textContent = "";
    return;
  }
  for (let i = 0; i < filteredProducts.length; i++) {
    const product = filteredProducts[i];
    const card = createProductCard(product);
    card.addEventListener('click', () => openProductModal(product));
    productGrid.appendChild(card);
  }
  let totalCount = products.length; 
  let countText = "";

  if (lastAction === "search") {
    const query = searchInput.value.trim();
    countText = `Found ${totalCount} products for "${query}"`;
  } else if (lastAction === "category") {
    const categoryName = selectedCategory || "all categories";
    countText = `Found ${totalCount} products in ${categoryName}`;
  } else {
    countText = `Found ${totalCount} products`;
  }

  productCount.textContent = countText;
}
///////////////////////////////////////////////
async function loadProductsByCategory(category) {
  lastAction = "category";
  selectedCategory = category;
  productGrid.innerHTML = "";
  productGrid.appendChild(createEmptySpinner());

  const products = await getProductsByCategory(category);
  if (!products) {
    productGrid.innerHTML = "";
    productGrid.appendChild(createEmptyState("Failed to load products"));
    productCount.textContent = "";
    allProducts = [];
    return;
  }

  allProducts = products;
  setTimeout(() => displayProducts(products), 1500);
}
/////////////////////////////////////////////
async function loadProductsBySearch(query) {
  lastAction = "search";
  selectedCategory = null;
  productGrid.innerHTML = "";
  productGrid.appendChild(createEmptySpinner());

  const products = await searchProducts(query);
  if (!products || products.length === 0) {
    productGrid.innerHTML = "";
    productGrid.appendChild(createEmptyState("No products found"));
    productCount.textContent = "";
    allProducts = [];
    return;
  }

  allProducts = products;
  setTimeout(() => displayProducts(products), 1500);
}
////////////////////////////////////////////
function initNutriScoreFilters() {
  for (let i = 0; i < nutriScoreFilters.length; i++) {
    const btn = nutriScoreFilters[i];
    
    btn.addEventListener("click", () => {
      for (let j = 0; j < nutriScoreFilters.length; j++) {
        const b = nutriScoreFilters[j];
        const grade = b.dataset.grade;
        if (grade === "") {
          b.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-gray-100 text-gray-700 hover:bg-gray-200";
        } else if (grade === "a") {
          b.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-green-100 text-green-700 hover:bg-green-200";
        } else if (grade === "b") {
          b.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-lime-100 text-lime-700 hover:bg-lime-200";
        } else if (grade === "c") {
          b.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-yellow-100 text-yellow-700 hover:bg-yellow-200";
        } else if (grade === "d") {
          b.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-orange-100 text-orange-700 hover:bg-orange-200";
        } else if (grade === "e") {
          b.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-red-100 text-red-700 hover:bg-red-200";
        }
      }
      const grade = btn.dataset.grade;
      if (grade === "") {
        btn.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-emerald-600 text-white";
      } else if (grade === "a") {
        btn.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-green-600 text-white";
      } else if (grade === "b") {
        btn.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-lime-600 text-white";
      } else if (grade === "c") {
        btn.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-yellow-600 text-white";
      } else if (grade === "d") {
        btn.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-orange-600 text-white";
      } else if (grade === "e") {
        btn.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-red-600 text-white";
      }

      selectedNutriScore = grade;
      displayProducts(allProducts);
    });
  }
}
// /////////////////////////////////////
function initCategoryButtons() {
  const buttons = categoriesContainer.querySelectorAll(".product-category-btn");

  for (let i = 0; i < buttons.length; i++) {
    const btn = buttons[i];
    
    btn.addEventListener("click", () => {
      for (let j = 0; j < buttons.length; j++) {
        buttons[j].classList.remove("bg-emerald-600", "text-white");
      }
      btn.classList.add("bg-emerald-600", "text-white");

      const categoryName = btn.dataset.category;
      selectedNutriScore = "";
      resetNutriScoreButtons();
      loadProductsByCategory(categoryName);
    });
  }
}
//////////////////////////////////////////////////////////
function resetNutriScoreButtons() {
  for (let i = 0; i < nutriScoreFilters.length; i++) {
    const btn = nutriScoreFilters[i];
    const grade = btn.dataset.grade;

    if (grade === "") {
      btn.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-emerald-600 text-white";
    } else if (grade === "a") {
      btn.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-green-100 text-green-700 hover:bg-green-200";
    } else if (grade === "b") {
      btn.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-lime-100 text-lime-700 hover:bg-lime-200";
    } else if (grade === "c") {
      btn.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-yellow-100 text-yellow-700 hover:bg-yellow-200";
    } else if (grade === "d") {
      btn.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-orange-100 text-orange-700 hover:bg-orange-200";
    } else if (grade === "e") {
      btn.className = "nutri-score-filter px-4 py-2 rounded-lg text-sm font-bold transition-all bg-red-100 text-red-700 hover:bg-red-200";
    }
  }
}
///////////////////////////////////////////////

function renderCategoryButtons(categories) {
  categoriesContainer.innerHTML = "";
  if (!categories || categories.length === 0) {
    categoriesContainer.innerHTML = "<p class='text-gray-500 text-sm'>Failed to load categories</p>";
    return;
  }

  for (let i = 0; i < categories.length; i++) {
  const category = categories[i];

  const originalName = typeof category === "string"
    ? category
    : (category.name || category.category || category.id || "");

  const displayName = originalName.length > 12 ? originalName.slice(0, 12) + "…" : originalName;

  const btn = document.createElement("button");
  btn.className = "product-category-btn px-3 py-1 rounded-lg border border-gray-300 hover:bg-emerald-600 hover:text-white transition-colors";
  btn.dataset.category = originalName;
  btn.textContent = displayName;
  categoriesContainer.appendChild(btn);
}


  initCategoryButtons();
}
////////////////////////////////////////
async function loadCategories() {
  const categories = await fetchCategories();
  renderCategoryButtons(categories);
}
///////////////////////////////////////////
searchBtn.addEventListener("click", () => {
  const query = searchInput.value.trim();
  if (query) {
    selectedNutriScore = "";
    resetNutriScoreButtons();
    loadProductsBySearch(query);
  }
});

searchInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const query = searchInput.value.trim();
    if (query) {
      selectedNutriScore = "";
      resetNutriScoreButtons();
      loadProductsBySearch(query);
    }
  }
});
///////////////////////////////////////////////////
function openProductModal(product) {
  const existingModal = document.querySelector('#product-detail-modal');
  if (existingModal) existingModal.remove();

  const nutriScore = product.nutritionGrade?.toUpperCase() || '';
  const novaGroup = product.novaGroup || '';
  
  const nutriScoreColors = { 
    A: { bg: '#03974820', main: '#039748', label: 'Excellent' },
    B: { bg: '#84c21f20', main: '#84c21f', label: 'Good' },
    C: { bg: '#f9c70020', main: '#f9c700', label: 'Fair' },
    D: { bg: '#ee810020', main: '#ee8100', label: 'Poor' },
    E: { bg: '#e6312920', main: '#e63129', label: 'Very Poor' }
  };

  const novaColors = {
    1: { bg: '#03974820', main: '#039748', label: 'Unprocessed' },
    2: { bg: '#84c21f20', main: '#84c21f', label: 'Processed' },
    3: { bg: '#ee810020', main: '#ee8100', label: 'Processed' },
    4: { bg: '#e63e1120', main: '#e63e11', label: 'Ultra-processed' }
  };

  const nutrients = product.nutrients || {};
  const calories = nutrients.calories || 0;
  const protein = (nutrients.protein || 0).toFixed(1);
  const carbs = (nutrients.carbs || 0).toFixed(1);
  const fat = (nutrients.fat || 0).toFixed(1);
  const sugars = (nutrients.sugar || 0).toFixed(1);
  const saturatedFat = (nutrients.saturatedFat || 0).toFixed(1);
  const fiber = (nutrients.fiber || 0).toFixed(1);
  const salt = (nutrients.salt || 0).toFixed(2);

  const imageUrl = product.image || "https://via.placeholder.com/400x300?text=No+Image";
  const productName = product.name || "Unnamed Product";
  const brands = product.brand || "Unknown";
  const quantity = product.quantity || '';
  const ingredients = product.ingredients || 'Not available';
  const allergens = product.allergens || '';

  const modal = document.createElement('div');
  modal.id = 'product-detail-modal';
  modal.className = 'fixed inset-0 bg-black/50 flex items-center justify-center z-50';
  modal.innerHTML = `
    <div class="bg-white rounded-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
      <div class="p-6">
        <div class="flex items-start gap-6 mb-6">
          <div class="w-32 h-32 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
            <img src="${imageUrl}" alt="${productName}" class="w-full h-full object-contain">
          </div>
          <div class="flex-1">
            <p class="text-sm text-emerald-600 font-semibold mb-1">${brands}</p>
            <h2 class="text-2xl font-bold text-gray-900 mb-2">${productName}</h2>
            <p class="text-sm text-gray-500 mb-3">${quantity}</p>
            
            <div class="flex items-center gap-3 flex-wrap">
              ${nutriScore && nutriScoreColors[nutriScore] ? `
                <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg" style="background-color: ${nutriScoreColors[nutriScore].bg}">
                  <span class="w-8 h-8 rounded flex items-center justify-center text-white font-bold" style="background-color: ${nutriScoreColors[nutriScore].main}">
                    ${nutriScore}
                  </span>
                  <div>
                    <p class="text-xs font-bold" style="color: ${nutriScoreColors[nutriScore].main}">Nutri-Score</p>
                    <p class="text-[10px] text-gray-600">${nutriScoreColors[nutriScore].label}</p>
                  </div>
                </div>
              ` : ''}
              
              ${novaGroup && novaColors[novaGroup] ? `
                <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg" style="background-color: ${novaColors[novaGroup].bg}">
                  <span class="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold" style="background-color: ${novaColors[novaGroup].main}">
                    ${novaGroup}
                  </span>
                  <div>
                    <p class="text-xs font-bold" style="color: ${novaColors[novaGroup].main}">NOVA</p>
                    <p class="text-[10px] text-gray-600">${novaColors[novaGroup].label}</p>
                  </div>
                </div>
              ` : ''}
            </div>
          </div>
          <button class="close-product-modal text-gray-400 hover:text-gray-600">
            <i class="fas fa-xmark text-2xl"></i>
          </button>
        </div>
        
        <div class="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-5 mb-6 border border-emerald-200">
          <h3 class="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <i class="fas fa-chart-pie text-emerald-600"></i>
            Nutrition Facts <span class="text-sm font-normal text-gray-500">(per 100g)</span>
          </h3>
          
          <div class="text-center mb-4 pb-4 border-b border-emerald-200">
            <p class="text-4xl font-bold text-gray-900">${calories}</p>
            <p class="text-sm text-gray-500">Calories</p>
          </div>
          
          <div class="grid grid-cols-4 gap-4">
            <div class="text-center">
              <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div class="bg-emerald-500 h-2 rounded-full" style="width: ${Math.min(parseFloat(protein) * 2, 100)}%"></div>
              </div>
              <p class="text-lg font-bold text-emerald-600">${protein}g</p>
              <p class="text-xs text-gray-500">Protein</p>
            </div>
            <div class="text-center">
              <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div class="bg-blue-500 h-2 rounded-full" style="width: ${Math.min(parseFloat(carbs), 100)}%"></div>
              </div>
              <p class="text-lg font-bold text-blue-600">${carbs}g</p>
              <p class="text-xs text-gray-500">Carbs</p>
            </div>
            <div class="text-center">
              <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div class="bg-purple-500 h-2 rounded-full" style="width: ${Math.min(parseFloat(fat) * 1.5, 100)}%"></div>
              </div>
              <p class="text-lg font-bold text-purple-600">${fat}g</p>
              <p class="text-xs text-gray-500">Fat</p>
            </div>
            <div class="text-center">
              <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                <div class="bg-orange-500 h-2 rounded-full" style="width: ${Math.min(parseFloat(sugars) * 2, 100)}%"></div>
              </div>
              <p class="text-lg font-bold text-orange-600">${sugars}g</p>
              <p class="text-xs text-gray-500">Sugar</p>
            </div>
          </div>
          
          <div class="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-emerald-200">
            <div class="text-center">
              <p class="text-sm font-semibold text-gray-900">${saturatedFat}g</p>
              <p class="text-xs text-gray-500">Saturated Fat</p>
            </div>
            <div class="text-center">
              <p class="text-sm font-semibold text-gray-900">${fiber}g</p>
              <p class="text-xs text-gray-500">Fiber</p>
            </div>
            <div class="text-center">
              <p class="text-sm font-semibold text-gray-900">${salt}g</p>
              <p class="text-xs text-gray-500">Salt</p>
            </div>
          </div>
        </div>
        
        ${ingredients !== 'Not available' ? `
          <div class="bg-gray-50 rounded-xl p-5 mb-6">
            <h3 class="font-bold text-gray-900 mb-3 flex items-center gap-2">
              <i class="fas fa-list text-gray-600"></i>
              Ingredients
            </h3>
            <p class="text-sm text-gray-600 leading-relaxed">${ingredients}</p>
          </div>
        ` : ''}
        
        ${allergens ? `
          <div class="bg-red-50 rounded-xl p-5 mb-6 border border-red-200">
            <h3 class="font-bold text-red-700 mb-2 flex items-center gap-2">
              <i class="fas fa-triangle-exclamation"></i>
              Allergens
            </h3>
            <p class="text-sm text-red-600">${allergens}</p>
          </div>
        ` : ''}
        
        <div class="flex gap-3">
          <button class="add-product-to-log flex-1 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-all">
            <i class="fas fa-plus mr-2"></i>Log This Food
          </button>
          <button class="close-product-modal flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all">
            Close
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  const closeButtons = modal.querySelectorAll('.close-product-modal');
  closeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      modal.remove();
    });
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.remove();
    }
  });

  const addBtn = modal.querySelector('.add-product-to-log');
  addBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    addProductToLog(product);
    modal.remove();
  });
}
// ///////////////////////////////////////////////
function addProductToLog(product) {
  const log = JSON.parse(localStorage.getItem("foodLog")) || [];
  
  const logEntry = {
    id: Date.now().toString(),
    name: product.name || "Unnamed Product",
    brand: product.brand || "Unknown",
    image: product.image || "https://via.placeholder.com/400x300?text=No+Image",
    barcode: product.barcode,
    calories: product.nutrients?.calories || 0,
    protein: product.nutrients?.protein || 0,
    carbs: product.nutrients?.carbs || 0,
    fat: product.nutrients?.fat || 0,
    sugar: product.nutrients?.sugar || 0,
    fiber: product.nutrients?.fiber || 0,
    saturatedFat: product.nutrients?.saturatedFat || 0,
    salt: product.nutrients?.salt || 0,
    quantity: product.quantity || '',
    nutritionGrade: product.nutritionGrade || '',
    novaGroup: product.novaGroup || '',
    ingredients: product.ingredients || '',
    allergens: product.allergens || '',
    servings: 1,
    totalCalories: product.nutrients?.calories || 0,
    timestamp: new Date().toISOString()
  };
  
  log.push(logEntry);
  localStorage.setItem("foodLog", JSON.stringify(log));
  console.log("Product saved to log:", logEntry);
  
  showProductLoggedFeedback(logEntry);
  window.dispatchEvent(new Event('foodLogUpdated'));
}
// ////////////////////////////////////////////////////////////////////
function showProductLoggedFeedback(logEntry) {
  const oldEntry = document.querySelector(".product-logged-toast");
  if (oldEntry) oldEntry.remove();
  
  const modalContainer = document.createElement("div");
  modalContainer.className = "product-logged-toast fixed inset-0 bg-black/50 flex items-center justify-center z-50";
  
  const card = document.createElement("div");
  card.className = "bg-white rounded-2xl p-6 max-w-md w-full mx-4";
  const productImageHTML = logEntry.image && logEntry.image !== "https://via.placeholder.com/400x300?text=No+Image"
    ? `<img src="${logEntry.image}" alt="${logEntry.name}" class="w-16 h-16 object-contain rounded-xl">`
    : `<div class="w-16 h-16 rounded-xl bg-emerald-500 flex items-center justify-center">
         <i class="fas fa-utensils text-white text-xl"></i>
       </div>`;
  card.innerHTML = `
    <div class="flex items-center gap-4 mb-6">
      <div class="w-16 h-16 rounded-xl bg-emerald-500 flex items-center justify-center">
        <svg class="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
        </svg>
      </div>
      <div>
        <h3 class="text-xl font-bold text-gray-900">Product Logged!</h3>
        <p class="text-gray-500 text-sm">${logEntry.name}</p>
      </div>
    </div>
    
    <div class="bg-emerald-50 rounded-xl p-4">
      <p class="text-sm text-gray-600 mb-2">Successfully logged:</p>
      <div class="mt-3 pt-3 border-t border-emerald-200">
        <p class="text-center text-sm text-gray-700">
          <span class="font-semibold">${logEntry.totalCalories} calories</span> 
        </p>
      </div>
    </div>
  `;
  
  modalContainer.appendChild(card);
  document.body.appendChild(modalContainer);
  
  setTimeout(() => {
    modalContainer.style.transition = "opacity 0.5s ease-out";
    modalContainer.style.opacity = "0";
    setTimeout(() => {
      modalContainer.remove();
    }, 500);
  }, 3000);
}



