// =========== Loading Spinner Design ============
/*
<div class="flex items-center justify-center py-12">
    <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
</div>
*/



 export function createEmptySpinner(){
    const spinnerDiv = document.createElement ("div");
    spinnerDiv.innerHTML = `
        <div class="flex items-center justify-center py-12">
            <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
    `;
    return spinnerDiv;
 }

// =========== Empty State Design ============
/*
<div class="flex flex-col items-center justify-center py-12 text-center">
    <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <i class="fa-solid fa-search text-gray-400 text-2xl"></i>
    </div>
    <p class="text-gray-500 text-lg">No recipes found</p>
    <p class="text-gray-400 text-sm mt-2">Try searching for something else</p>
</div>
*/

export function createEmptyState(message){
    const emptyStateDiv = document.createElement ("div");
    emptyStateDiv.innerHTML = `
        <div class="flex flex-col items-center justify-center py-12 text-center">
            <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <i class="fa-solid fa-search text-gray-400 text-2xl"></i>
            </div>
            <p class="text-gray-500 text-lg">${message}</p>
            <p class="text-gray-400 text-sm mt-2">Try searching for something else</p>
        </div>
    `;
    return emptyStateDiv;
}
                ////////////////////////////////////

export const iconsList = {
  Beef: "fa-drumstick-bite",
  Chicken: "fa-drumstick-bite",
  Dessert: "fa-ice-cream",
  Lamb: "fa-bone",
  Miscellaneous: "fa-utensils",
  Pasta: "fa-bowl-food",
  Pork: "fa-bacon",
  Seafood: "fa-fish",
  Side: "fa-plate-wheat",
  Starter: "fa-bread-slice",
  Vegan: "fa-leaf",
  Vegetarian: "fa-carrot",
};


export function createCategoryCard(category){
   const categoryCard = document.createElement("div");
   categoryCard.className="category-card bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group";
   categoryCard.dataset.category = category.name;
   const iconName = iconsList[category.name] || "fa-utensils";
   categoryCard.innerHTML=`
            <div class="flex items-center gap-2.5">
                <div
                  class="text-white w-9 h-9 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm"
                >
                  <i class="fa-solid ${iconName}"></i>
                </div>
                <div>
                  <h3 class="text-sm font-bold text-gray-900">${category.name}</h3>
                </div>
              </div>`;
    return categoryCard;          
}
            /////////////////////////////////////////////

export function createRecipeCard(meal){
    const card = document.createElement("div");
    card.className="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group";
    card.dataset.mealId=meal.id;
    const area = meal.area  || "Unknown";
    const category = meal.category || "Unknown";
    const thumbnail = meal.thumbnail || "https://via.placeholder.com/300x200?text=No+Image";
    const name = meal.name || "Un known";
    const instruction =
          meal.instructions?.[0] || "Click to see full recipe";
     card.innerHTML=`
             <div class="relative h-48 overflow-hidden">
                <img
                  class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  src="${thumbnail}"
                  alt="${name}"
                  loading="lazy"
                />
                <div class="absolute bottom-3 left-3 flex gap-2">
                  <span
                    class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700"
                  >
                    ${category}
                  </span>
                  <span
                    class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white"
                  >
                    ${area}
                  </span>
                </div>
              </div>
              <div class="p-4">
                <h3
                  class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1"
                >
                  ${name}
                </h3>
                <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                    ${instruction}
                </p>
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-gray-900">
                    <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                    ${category}
                  </span>
                  <span class="font-semibold text-gray-500">
                    <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                    ${area}
                  </span>
                </div>
              </div>
            </div> `;
     return card;
}            

///////////////////////////////////////////////////////////////////////////
