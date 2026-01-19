/**
 * NutriPlan - Main Entry Point
 * 
 * This is the main entry point for the application.
 * Import your modules and initialize the app here.
 */


/////////////////////////////////////////////////////////
 import {initHome ,showMealPage, showProductsPage, showFoodLogPage} from "./pages/home.js";
import { getMealById } from "./pages/mealDetails.js";
import { initProducts } from '../js/pages/productScanner.js';




// when open application for first
initHome();

// 
export function highlightSidebarByPage(pageName) {
  const sidebarLinks = document.querySelectorAll("#sidebar .nav-link");
  for (let i = 0; i < sidebarLinks.length; i++) {
    const linkText = sidebarLinks[i].querySelector("span")?.textContent.trim();
    if (linkText === pageName) {
      sidebarLinks[i].className = "nav-link flex items-center gap-3 px-3 py-2.5 bg-emerald-50 text-emerald-700 rounded-lg transition-all";
    } else {
      sidebarLinks[i].className = "nav-link flex items-center gap-3 px-3 py-2.5 text-gray-600 hover:bg-gray-50 rounded-lg transition-all";
    }
  }
}

document.querySelector("#back-to-meals-btn").addEventListener("click" , () => showMealPage());
                                ////////////////////////////////////

// 2/sidebar links
const sidebarLinks = document.querySelectorAll("#sidebar .nav-link");
const linksArray = Array.from(sidebarLinks);

for (let i = 0; i < linksArray.length; i++) {
  linksArray[i].addEventListener("click", function(e) {
    e.preventDefault();
    for (let j = 0; j < sidebarLinks.length; j++) {
      sidebarLinks[j].className = "nav-link flex items-center gap-3 px-3 py-2.5 text-gray-600 hover:bg-gray-50 rounded-lg transition-all";
    }

    this.className = "nav-link flex items-center gap-3 px-3 py-2.5 bg-emerald-50 text-emerald-700 rounded-lg transition-all";
    const text = this.querySelector("span").textContent.trim();
    if (text === "Meals & Recipes") {
        showMealPage();
    }
    else if (text === "Product Scanner"){ 
       showProductsPage();
       initProducts();
    }
    else if (text === "Food Log") {
       showFoodLogPage();
    }
  });
}
                     ////////////////////////////////////
