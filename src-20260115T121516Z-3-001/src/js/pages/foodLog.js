import { showMealPage,showProductsPage } from "../pages/home.js";
import {highlightSidebarByPage} from "../main.js";
// foodlog.js - Complete Fixed Version
const DAILY_GOALS = {
  calories: 2000,
  protein: 50,
  carbs: 250,
  fat: 65
};

// Get today's date in format
function getTodayFormatted() {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const today = new Date();
  const dayName = days[today.getDay()];
  const monthName = months[today.getMonth()];
  const date = today.getDate();
  
  return `${dayName}, ${monthName} ${date}`;
}


// Get today's date 
function getTodayKey() {
  const today = new Date();
  return today.toISOString().split('T')[0];
}

// Clean invalid entries from localStorage
function cleanInvalidEntries() {
  const allLogs = JSON.parse(localStorage.getItem("foodLog")) || [];
  const validLogs = allLogs.filter(entry => {
    if (entry.date && !entry.timestamp) {
      entry.timestamp = new Date(entry.date).toISOString();
    }
    if (!entry.timestamp) {
      return false;
    }
    
    try {
      new Date(entry.timestamp).toISOString();
      return true;
    } catch (error) {
      return false;
    }
  });
  
  localStorage.setItem("foodLog", JSON.stringify(validLogs));
}
//////////////////////////////////////////////////////////
// Load today's food log from localStorage
function loadTodayLog() {
  const todayKey = getTodayKey();
  const allLogs = JSON.parse(localStorage.getItem("foodLog")) || [];
  
  return allLogs.filter(entry => {
    if (!entry.timestamp) {
      return false;
    }
    
    try {
      const entryDate = new Date(entry.timestamp).toISOString().split('T')[0];
      return entryDate === todayKey;
    } catch (error) {
      return false;
    }
  });
}
////////////////////////////////////////////////////
// Calculate today's totals
function calculateTotals(todayLog) {
  return todayLog.reduce((totals, entry) => {
    totals.calories += entry.calories || 0;
    totals.protein += entry.protein || 0;
    totals.carbs += entry.carbs || 0;
    totals.fat += entry.fat || 0;
    return totals;
  }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
}
////////////////////////////////////////////////
// Update single  progress bar
function updateSingleBar(type, value, goal) {
  const card = document.querySelector(`[data-nutrition="${type}"]`);
  if (!card) return;

  const percent = Math.min((value / goal) * 100, 100);
  const unit = type === "calories" ? "kcal" : "g";

  const progressText = card.querySelector("#value");
  const progressBar = card.querySelector("#bar");
  
  if (progressText) {
    progressText.textContent = `${Math.round(value)} / ${goal} ${unit}`;
  }
  
  if (progressBar) {
    progressBar.style.width = `${percent}%`;
  }
}
////////////////////////////////////////////////
// Update all progress bars
function updateProgressBars(totals) {
  updateSingleBar("calories", totals.calories, DAILY_GOALS.calories);
  updateSingleBar("protein", totals.protein, DAILY_GOALS.protein);
  updateSingleBar("carbs", totals.carbs, DAILY_GOALS.carbs);
  updateSingleBar("fat", totals.fat, DAILY_GOALS.fat);
}
////////////////////////////////////////////////
// Render logged items
function renderLoggedItems(todayLog) {
  const container = document.querySelector('#logged-items-list');
  const itemCount = document.querySelector('#title');
  const clearBtn = document.querySelector('#clear-foodlog');
  if (!container) return;

  if (todayLog.length === 0) {
    container.innerHTML = `
      <div class="text-center py-8 text-gray-500">
        <i class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"></i>
        <p class="font-medium">No meals logged today</p>
        <p class="text-sm">Add meals from the Meals page or scan products</p>
      </div>
      <div class="flex justify-center gap-3 mt-4">
        <button id="browse-recipes-btn" class="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-all">
          <i class="fa-solid fa-plus"></i> Browse Recipes
        </button>
        <button id="scan-product-btn" class="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all">
          <i class="fa-solid fa-barcode"></i> Scan Product
        </button>
      </div>
    `;
    if (itemCount) itemCount.textContent = 'Logged Items (0)';
    if (clearBtn) clearBtn.style.display = 'none';
    const browseBtn = document.querySelector('#browse-recipes-btn');
    const scanBtn = document.querySelector('#scan-product-btn');
     if (browseBtn) browseBtn.addEventListener('click', () => { 
     showMealPage();
     highlightSidebarByPage("Meals & Recipes");
    });
    if (scanBtn) scanBtn.addEventListener('click', () => { 
        showProductsPage();
       highlightSidebarByPage("Product Scanner");
    });
    return;
  }

  if (itemCount) itemCount.textContent = `Logged Items (${todayLog.length})`;
  if (clearBtn) clearBtn.style.display = 'block';

  container.innerHTML = todayLog.map((entry, index) => {
    const time = new Date(entry.timestamp).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
    const thumbnail = entry.thumbnail || 'https://via.placeholder.com/56';
    return `
      <div class="flex items-center justify-between bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all">
        <div class="flex items-center gap-4">
          <img src="${thumbnail}" alt="${entry.name}" class="w-14 h-14 rounded-xl object-cover">
          <div>
            <p class="font-semibold text-gray-900">${entry.name}</p>
            <p class="text-sm text-gray-500">
              ${entry.servings || 1} serving${(entry.servings || 1) > 1 ? 's' : ''} 
              <span class="mx-1">•</span> <span class="text-emerald-600">Recipe</span>
            </p>
            <p class="text-xs text-gray-400 mt-1">${time}</p>
          </div>
        </div>
        <div class="flex items-center gap-4">
          <div class="text-right">
            <p class="text-lg font-bold text-emerald-600">${Math.round(entry.calories || 0)}</p>
            <p class="text-xs text-gray-500">kcal</p>
          </div>
          <div class="hidden md:flex gap-2 text-xs text-gray-500">
            <span class="px-2 py-1 bg-blue-50 rounded">${Math.round(entry.protein || 0)}g P</span>
            <span class="px-2 py-1 bg-amber-50 rounded">${Math.round(entry.carbs || 0)}g C</span>
            <span class="px-2 py-1 bg-purple-50 rounded">${Math.round(entry.fat || 0)}g F</span>
          </div>
          <button class="remove-foodlog-item text-gray-400 hover:text-red-500 transition-all p-2" data-index="${index}">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        </div>
      </div>
    `;
  }).join('');

  document.querySelectorAll('.remove-foodlog-item').forEach(btn => {
    btn.addEventListener('click', e => deleteEntry(parseInt(e.currentTarget.dataset.index)));
  });
}
///////////////////////////////////////////////////
// Get weekly data
function getLast7DaysData() {
  const allLogs = JSON.parse(localStorage.getItem("foodLog")) || [];
  const last7Days = [];
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dateKey = date.toISOString().split('T')[0];
    
    const dayLogs = allLogs.filter(entry => {
      if (!entry.timestamp) return false;
      try {
        const entryDate = new Date(entry.timestamp).toISOString().split('T')[0];
        return entryDate === dateKey;
      } catch {
        return false;
      }
    });
    
    const totals = calculateTotals(dayLogs);
    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
    
    last7Days.push({
      date: dateKey,
      dayName: dayName,
      ...totals
    });
  }
  
  return last7Days;
}
////////////////////////////////////////////////
// Render weekly chart
function renderWeeklyChart() {
  const container = document.querySelector('#weekly-chart');
  if (!container) return;

  const weekData = getLast7DaysData();
  const allLogs = JSON.parse(localStorage.getItem("foodLog")) || [];

  container.innerHTML = `
    <div class="grid grid-cols-7 gap-2">
      ${weekData.map(day => {
        const dateObj = new Date(day.date);
        const dayNum = dateObj.getDate();

        const itemsCount = allLogs.filter(e => {
          if (!e.timestamp) return false;
          return new Date(e.timestamp).toISOString().split('T')[0] === day.date;
        }).length;

        const isToday = day.date === new Date().toISOString().split('T')[0];

        return `
          <div class="text-center ${isToday ? 'bg-indigo-100 rounded-xl' : ''}">
            <p class="text-xs text-gray-500 mb-1">${day.dayName}</p>
            <p class="text-sm font-medium text-gray-900">${dayNum}</p>
            <div class="mt-2 ${day.calories > 0 ? 'text-emerald-600' : 'text-gray-300'}">
              <p class="text-lg font-bold">${Math.round(day.calories)}</p>
              <p class="text-xs">kcal</p>
            </div>
            ${itemsCount > 0 ? `<p class="text-xs text-gray-400 mt-1">${itemsCount} items</p>` : ''}
          </div>
        `;
      }).join('')}
    </div>
  `;
}
/////////////////////////////////////////////
// Render weekly stats cards
function renderWeeklyStatsCards() {
  const container = document.querySelector('#weekly-stats-cards');
  if (!container) return;

  const weekData = getLast7DaysData();

  const weeklyAvgCalories = Math.round(weekData.reduce((s,d)=>s+d.calories,0)/7);

  const allLogs = JSON.parse(localStorage.getItem("foodLog")) || [];
  const totalItems = weekData.reduce((sum,day)=>{
    const items = allLogs.filter(e => e.timestamp && new Date(e.timestamp).toISOString().split('T')[0] === day.date);
    return sum + items.length;
  }, 0);

  const daysOnGoal = weekData.filter(day => {
    const percent = (day.calories / DAILY_GOALS.calories) * 100;
    return percent >= 80 && percent <= 110;
  }).length;

  container.innerHTML = `
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div class="bg-emerald-50 rounded-xl p-4 border border-emerald-200">
        <p class="text-sm text-gray-600 mb-1">Weekly Average</p>
        <p class="text-3xl font-bold text-emerald-600">${weeklyAvgCalories}</p>
        <p class="text-xs text-gray-500">kcal</p>
      </div>

      <div class="bg-blue-50 rounded-xl p-4 border border-blue-200">
        <p class="text-sm text-gray-600 mb-1">Total Items This Week</p>
        <p class="text-3xl font-bold text-blue-600">${totalItems}</p>
        <p class="text-xs text-gray-500">items</p>
      </div>

      <div class="bg-purple-50 rounded-xl p-4 border border-purple-200">
        <p class="text-sm text-gray-600 mb-1">Days On Goal</p>
        <p class="text-3xl font-bold text-purple-600">${daysOnGoal} / 7</p>
        <p class="text-xs text-gray-500">${Math.round((daysOnGoal/7)*100)}% success</p>
      </div>
    </div>
  `;
}

///////////////////////////////////////////////
// Delete single entry
function deleteEntry(index) {
  const todayKey = getTodayKey();
  const allLogs = JSON.parse(localStorage.getItem("foodLog")) || [];
  const todayLog = allLogs.filter(entry => {
    if (!entry.timestamp) return false;
    try {
      const entryDate = new Date(entry.timestamp).toISOString().split('T')[0];
      return entryDate === todayKey;
    } catch (error) {
      return false;
    }
  });
  
  todayLog.splice(index, 1);
  
  const otherDaysLogs = allLogs.filter(entry => {
    if (!entry.timestamp) return false;
    try {
      const entryDate = new Date(entry.timestamp).toISOString().split('T')[0];
      return entryDate !== todayKey;
    } catch (error) {
      return false;
    }
  });
  
  const updatedLogs = [...otherDaysLogs, ...todayLog];
  localStorage.setItem("foodLog", JSON.stringify(updatedLogs));
  
  refreshFoodLog();
}
///////////////////////////////////////////////////////////
// Clear all today's entries
function clearAllEntries() {
  if (!confirm('Are you sure you want to clear all logged meals?')) {
    return;
  }
  const todayKey = getTodayKey();
  const allLogs = JSON.parse(localStorage.getItem("foodLog")) || [];
  const otherDaysLogs = allLogs.filter(entry => {
    if (!entry.timestamp) return false;
    try {
      const entryDate = new Date(entry.timestamp).toISOString().split('T')[0];
      return entryDate !== todayKey;
    } catch (error) {
      return false;
    }
  });
  
  localStorage.setItem("foodLog", JSON.stringify(otherDaysLogs));
  refreshFoodLog();
}
////////////////////////////////////////////////////
// Refresh  food log display
function refreshFoodLog() {
  const todayLog = loadTodayLog();
  const totals = calculateTotals(todayLog);
  updateProgressBars(totals);
  renderLoggedItems(todayLog);
  renderWeeklyChart();
  renderWeeklyStatsCards();
}
/////////////////////////////////////////////////
// Initialize food log page
function initFoodLog() {
  cleanInvalidEntries();
  
  const dateElement = document.querySelector('#foodlog-date');
  if (dateElement) {
    dateElement.textContent = getTodayFormatted();
  }
  refreshFoodLog();
  const clearBtn = document.querySelector('#clear-foodlog');
  if (clearBtn) {
    clearBtn.addEventListener('click', clearAllEntries);
  }
  
}
////////////////////////////////////////////
window.addEventListener('storage', e => { 
    if(e.key==='foodLog') {
        refreshFoodLog();
    }});
    
window.addEventListener('foodLogUpdated', refreshFoodLog);
export { initFoodLog, refreshFoodLog };