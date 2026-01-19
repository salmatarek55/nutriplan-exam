import { initFoodLog } from "../pages/foodLog.js";
import { createCategoryCard, createEmptySpinner, createEmptyState, createRecipeCard } 
from "../ui/components.js";
import { loadMealDetails } from "./mealDetails.js";
const recipeContainer = document.querySelector("#recipes-grid");
const categoriesContainer = document.querySelector("#categories-grid");
const recipeCounter = document.querySelector("#recipes-count");
const gridViewBtn = document.querySelector("#grid-view-btn");
const listViewBtn = document.querySelector("#list-view-btn");
const areaContainer = document.querySelector (".area-container");
const searchInput = document.querySelector("#search-input");
let selectedArea = "All Cuisines";
let selectedCategory = null;
/////////////////////////////////////////////////////////////////
 const mealPage =[
            document.querySelector("#search-filters-section"),
            document.querySelector("#meal-categories-section"),
            document.querySelector("#all-recipes-section")
        ]

// page meal_details /product / foodLog  
const otherPages =[
             document.querySelector("#meal-details"),
            document.querySelector("#products-section"),
            document.querySelector("#foodlog-section")
        ]

// hide all sections
function hideAll(){
        // hide  meal page
        for(let i=0;i<mealPage.length;i++){
            if(mealPage[i]){
                mealPage[i].style.display = "none";
            }
            
        }

        // hide other pages
        for(let i=0 ; i<otherPages.length; i++){
            if(otherPages[i]){
                otherPages[i].style.display="none";
            }
        }
    } 
// ////////////////////////////////////////////////////////////
export function displayPages(page){
    hideAll();
    if(Array.isArray(page)){
        for(let i=0;i<page.length;i++){
          if(page[i]){
             page[i].style.display="block";
        }
    }
    }else if(page){
        page.style.display="block";
    }
}

////////////////////////////////////////////////////
  //  display meal PageManager 
 export function showMealPage(){
       displayPages(mealPage);
     }
    
//////////////////////////////////////////////////////////////////  
    // display meal_details page

     export function showMealDetailsPage(){
      displayPages(otherPages[0]);
    }

    //////////////////////////////////////////////////////////////////  
    // display products page

       export function showProductsPage(){
       displayPages(otherPages[1]);
    }
//////////////////////////////////////////////////////////////////  
    // display foodLog page

     export function showFoodLogPage(){
       displayPages(otherPages[2]);
       initFoodLog();
    }    

//////////////////////////////////////////////////////////
// main fetch function
async function fetchJSON(url) {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP Error: ${res.status}`);
    const data = await res.json();
    return data.results || [];
  } catch (error) {
    console.error("Fetch error:", error);
    return [];
  }
}
//////////////////////////////////////////////////////////////////////////////////////
            //search

async function searchMeals({ name, ingredient, area = selectedArea, category = selectedCategory } = {}) {
  try{
    if (name) {
    const url = `https://nutriplan-api.vercel.app/api/meals/search?q=${name}&page=1&limit=25`;
    return fetchJSON(url);
  }
  if(ingredient || (area && area !== "All Cuisines") || category) {
    let url = `https://nutriplan-api.vercel.app/api/meals/filter?page=1&limit=25`;
     if (ingredient) {
        url += `&ingredient=${ingredient}`;
     }
    if (area && area !== "All Cuisines") {
       url += `&area=${area}`;
    }
    if (category) {
     url += `&category=${category}`;
   }
    return fetchJSON(url);
  }
    return fetchJSON(`https://nutriplan-api.vercel.app/api/meals/search?q=chicken&page=1&limit=25`);
  }
  catch(error){
    console.error("Search error:", error);
    throw error;  
}
  
}
////////////////////////////////////////////////////////////

// fetch categories
async function getCategories(){
    return fetchJSON("https://nutriplan-api.vercel.app/api/meals/categories");
}
//////////////////////////////////////////////////
// fetch areas

async function getAreas(){
    return fetchJSON("https://nutriplan-api.vercel.app/api/meals/areas");
}
////////////////////////////////////////////////////////////

// load categories
export async function loadCategories(){
    categoriesContainer.innerHTML="";
    categoriesContainer.appendChild(createEmptySpinner());
    const categories = await getCategories();
    categoriesContainer.innerHTML="";     
    if(!categories || categories.length==0){
        categoriesContainer.appendChild(createEmptyState("No categories found"));
        return;
    }

    for(let i=0;i<categories.length;i++){
        const card = createCategoryCard(categories[i]);
        card.addEventListener("click", async() => {
            selectedCategory = categories[i].name;
           await loadMeals();
       });
    categoriesContainer.appendChild(card);
    }
}
////////////////////////////////////////////////////////////////////
function displayMeals(recipes){
    recipeContainer.innerHTML="";
    if(!recipes||recipes.length===0){
        recipeContainer.appendChild(createEmptyState("No recipes found"));
        recipeCounter.textContent = "Showing 0 recipes";
        return;
    }

   for(let i=0;i<recipes.length;i++){
       const card = createRecipeCard(recipes[i]);
       card.addEventListener("click", async () => {
           showMealDetailsPage();
           loadMealDetails(recipes[i].id);
       });
       recipeContainer.appendChild(card);
   }

    recipeCounter.textContent = `Showing ${recipes.length} recipes`;
}
//////////////////////////////////////////////////////////////////
//load meals

export async function loadMeals(categoryName) {
     recipeContainer.innerHTML = "";
    recipeContainer.appendChild(createEmptySpinner());

    try {
        const meals = await searchMeals({ 
            name: searchInput.value,
            area: selectedArea,
            category: selectedCategory
        });

        if (!meals || meals.length === 0) {
            recipeContainer.innerHTML = "";
            recipeContainer.appendChild(createEmptyState("No recipes found"));
            recipeCounter.textContent = "Showing 0 recipes";
            return;
        }

        displayMeals(meals);

    } catch (error) {
        console.error("Failed to fetch meals:", error);
        recipeContainer.innerHTML = "";
        recipeContainer.appendChild(createEmptyState("Failed to fetch meals"));
        recipeCounter.textContent = "Showing 0 recipes";
    }
}
////////////////////////////////////////////////////////////////
 const defaultClass = "area-btn px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all";
const activeClass = "area-btn px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all";

//highlight active area button
function setActiveAreaButton(activeBtn) {
  const buttons = areaContainer.querySelectorAll("button");
  for(let i=0 ; i< buttons.length ;i++){
            if(buttons[i]===activeBtn){
                buttons[i].className= activeClass;
            }
            else{
                buttons[i].className= defaultClass;
            }
         }
}
/////////////////////////////////////////////////////////////////////
// create area buttons

function createAreaButton(name, active = false) {
  const btn = document.createElement("button");
  btn.textContent = name;
  btn.dataset.area = name;
  if(active){
    btn.className= activeClass;
  }
  else{
    btn.className=defaultClass;
  }
  btn.addEventListener("click", async () => {
    selectedArea = btn.dataset.area;
    setActiveAreaButton(btn);
    await loadMeals();
 }); 
  return btn;
}

////////////////////////////////////////////////////////////
// load areas

export async function loadAreas(){
  areaContainer.innerHTML = "";
  areaContainer.appendChild(createEmptySpinner());
    const areas = await getAreas();
    areaContainer.innerHTML = "";

    const allBtn = createAreaButton("All Cuisines", true);
    areaContainer.appendChild(allBtn);

    for (let i = 0; i < areas.length; i++) {
      const btn = createAreaButton(areas[i].name);
      areaContainer.appendChild(btn);
    }
  }


///////////////////////////////////////////////////////////////

// grid view button
gridViewBtn.addEventListener("click", () => {
  recipeContainer.classList.remove("grid-cols-2");
  recipeContainer.classList.add("grid-cols-4");

  gridViewBtn.classList.add("bg-white", "shadow-sm");
  listViewBtn.classList.remove("bg-white", "shadow-sm");
});
////////////////////////////////////////////////////////
// list view button
listViewBtn.addEventListener("click", () => {
  recipeContainer.classList.remove("grid-cols-4");
  recipeContainer.classList.add("grid-cols-2");

  listViewBtn.classList.add("bg-white", "shadow-sm");
  gridViewBtn.classList.remove("bg-white", "shadow-sm");
});

/////////////////////////////////////////////////////////////////////////////

export function initHome() {
  showMealPage();
  loadCategories();
  loadAreas();
  loadMeals();
}

////////////////////////////////////////////////////////////////
searchInput.addEventListener("input", async () => loadMeals());
