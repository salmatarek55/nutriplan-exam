
const nutritionContainer = document.querySelector("#nutrition-facts-container");
// fetch meal
export async function getMealById(id) {
  try{
    const res = await fetch(`https://nutriplan-api.vercel.app/api/meals/${id}`);
    if(!res.ok) {
        throw new Error(`HTTP Error:${res.status}`);
    };
    const data = await res.json();
    return data.result || null;
  }
  catch{
    console.log("failed to fetch this meal by its ID");
    return null;
  }
}

////////////////////////////////////////////////////////////
// fetch Nutrition
const apiKey = `1GaRpbPpZl4za7Dk77Zn8i3E78zYQ5lPW3IK0fAa`;
export async function analyzeNutrients(body) {
  try {
    const res = await fetch(
      `https://nutriplan-api.vercel.app/api/nutrition/analyze`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify(body),
      }
    );

    if (!res.ok) throw Error(`Error: ${res.status}`);

    const data = await res.json();
    console.log(data);
    return data.data;    
  } catch (error) {
    console.error("Nutrition API failed", error);
    return null; 
  }
}

/////////////////////////////////////////////////////
//  to calculate percentage
function calcPercent(value, dailyValue) {
  if (!value || !dailyValue) {
    return 0;
  }
  return Math.min(Math.round((value / dailyValue) * 100), 100);
}

////////////////////////////
let currentMeal = null;
let currentNutrition = null;
 function renderMeal(meal, nutrition){
    currentMeal=meal;
    currentNutrition=nutrition;
                   //hero section
    const heroImg = document.querySelector("#hero-section img");
    const heroTitle = document.querySelector("#hero-section h1");
    const heroType = document.querySelector("#hero-section #category-area");
    if (heroImg) {
      heroImg.src = meal.thumbnail;
      heroImg.alt = meal.name;
    }
    if (heroTitle){ 
        heroTitle.textContent = meal.name;
    }
  if (heroType){
    heroType.innerHTML = `
      <span class="px-3 py-1 bg-emerald-500 text-white text-sm font-semibold rounded-full">${meal.category}</span>
      <span class="px-3 py-1 bg-blue-500 text-white text-sm font-semibold rounded-full">${meal.area}</span>`;}
            ////////////////////////////
    if (nutrition && nutrition.perServing) {
       const heroServings = document.querySelector("#hero-servings");
       const heroCalories = document.querySelector("#hero-calories");
       if (heroServings) {
        heroServings.textContent = `${nutrition.perServing.servings} servings`;
      }
       if (heroCalories) {
        heroCalories.textContent = `${nutrition.perServing.calories} cal/serving`;
    }
  }
            ////////////////////////////////////////////////////
    //ingredients section
    const ingredientContainer =document.querySelector("#ingredient-Container"); 
     if(ingredientContainer){
        ingredientContainer.innerHTML="";
     if (!meal.ingredients || meal.ingredients.length === 0) {
          ingredientContainer.innerHTML = "<p>No ingredients found</p>";
          return;
     }else{
      for (let i = 0; i < meal.ingredients.length; i++) {
        const item = meal.ingredients[i];
        const div = document.createElement("div");
        div.className =
          "flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors";
        div.innerHTML = `
         <input type="checkbox" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300"/>
         <span class="text-gray-700">
           <span class="font-medium text-gray-900">${item.measure}</span>
            ${item.ingredient}
         </span>`;
       ingredientContainer.appendChild(div);
                      
    }}}
                 //////////////
    // instructions
    const instructionsContainer = document.querySelector("#instructions-container .space-y-4");
    if(instructionsContainer){
        instructionsContainer.innerHTML = "";
        for (let i = 0; i < meal.instructions.length; i++) {
           const step = meal.instructions[i];
           const div = document.createElement("div");
            div.className =
              "flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors";
            div.innerHTML = `
              <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">${i + 1} </div>
              <p class="text-gray-700 leading-relaxed pt-2">${step}</p>`;
            instructionsContainer.appendChild(div);
     }}
                       ///////////   
    // youtube video
    const iframe = document.querySelector("iframe");
       if (meal.youtube) {
           iframe.src =`https://www.youtube.com/embed/${meal.youtube.split("v=")[1]}`
           iframe.parentElement.style.display = "block";
      } else {
          iframe.parentElement.innerHTML =
         "<p class='text-gray-500 text-center'>No video available for this meal</p>";
  }      
                  /////////////////////////////////////////////

 if (nutrition && nutrition.perServing && nutritionContainer) {
    const per = nutrition.perServing;
    const proteinPercent = calcPercent(per.protein, 50);
    const carbsPercent   = calcPercent(per.carbs, 275);
    const fatPercent     = calcPercent(per.fat, 78);
    const fiberPercent   = calcPercent(per.fiber, 28);
  const sugarPercent   = calcPercent(per.sugar, 50);
    nutritionContainer.innerHTML = `
      <p class="text-sm text-gray-500 mb-4">Per serving</p>
      <div class="text-center py-4 mb-4 bg-linear-to-br from-emerald-50 to-teal-50    rounded-xl"> 
        <p class="text-sm text-gray-600">Calories per serving</p>
        <p class="text-4xl font-bold text-emerald-600">${per.calories}</p>
        <p class="text-xs text-gray-500 mt-1">Total: ${per.totalCalories} cal</p>
      </div>

    <div class="space-y-4">
      <div class="flex items-center justify-between">
         <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
            <span class="text-gray-700">Protein</span>
         </div>
         <span class="font-bold text-gray-900">${per.protein}g</span>
      </div>
      <div class="w-full bg-gray-100 rounded-full h-2">
            <div class="bg-emerald-500 h-2 rounded-full" style="width:${proteinPercent}%"></div>
       </div>
      <div class="flex items-center justify-between">
         <div class="flex items-center gap-2">
            <div class="w-3 h-3 rounded-full bg-blue-500"></div>
             <span class="text-gray-700">Carbs</span>
                      </div>
                      <span class="font-bold text-gray-900">${per.carbs}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-blue-500 h-2 rounded-full"
                        style="width:${carbsPercent}%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-purple-500"></div>
                        <span class="text-gray-700">Fat</span>
                      </div>
                      <span class="font-bold text-gray-900">${per.fat}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-purple-500 h-2 rounded-full"
                        style="width:${fatPercent}%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-orange-500"></div>
                        <span class="text-gray-700">Fiber</span>
                      </div>
                      <span class="font-bold text-gray-900">${per.fiber}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-orange-500 h-2 rounded-full"
                        style="width:${fiberPercent}%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-pink-500"></div>
                        <span class="text-gray-700">Sugar</span>
                      </div>
                      <span class="font-bold text-gray-900">${per.sugar}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-pink-500 h-2 rounded-full"
                        style="width:${sugarPercent}%"
                      ></div>
                    </div>
                  </div>`;
  } else if(nutritionContainer) {
    nutritionContainer.innerHTML = "<p class='text-gray-500'>Nutrition info not available</p>";
  }

 }
/////////////////////////////////////////////////////////////////////////////////////////////////////////////
export async function loadMealDetails(id) {
  if (!id) return;
  const meal = await getMealById(id);
  if (!meal) {
    const detailsSection = document.querySelector("#meal-details");
    if (detailsSection)
      detailsSection.innerHTML =
        "<p class='text-red-500 font-bold'>Failed to load meal details</p>";
    return;
  }

   const body = {
    recipeName: meal.name,
    ingredients: meal.ingredients.map((ing) => `${ing.measure} ${ing.ingredient}`),
   };
   const nutrition = await analyzeNutrients(body);

 renderMeal(meal,nutrition);
}

/////////////////////////////////////////////

                                // log button
function createLogCard(meal,nutrition){
    const per = nutrition.perServing;
    const card = `<div class="bg-white rounded-2xl p-6 max-w-md w-full mx-4">
                <div class="flex items-center gap-4 mb-6">
                    <img src="${meal.thumbnail}" alt="${meal.name}" class="w-16 h-16 rounded-xl object-cover">
                    <div>
                        <h3 class="text-xl font-bold text-gray-900">Log This Meal</h3>
                        <p class="text-gray-500 text-sm">${meal.name})</p>
                    </div>
                </div>
                
                <div class="mb-6">
                    <label class="block text-sm font-semibold text-gray-700 mb-2">Number of Servings</label>
                    <div class="flex items-center gap-3">
                        <button id="decrease-servings" class="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                            <i class="text-gray-600" data-fa-i2svg=""><svg class="svg-inline--fa fa-minus" data-prefix="fas" data-icon="minus" role="img" viewBox="0 0 448 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M0 256c0-17.7 14.3-32 32-32l384 0c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 288c-17.7 0-32-14.3-32-32z"></path></svg></i>
                        </button>
                        <input type="number" id="meal-servings" value="1" min="0.5" max="10" step="0.5" class="w-20 text-center text-xl font-bold border-2 border-gray-200 rounded-lg py-2">
                        <button id="increase-servings" class="w-10 h-10 rounded-lg bg-gray-100 hover:bg-gray-200 flex items-center justify-center">
                            <i class="text-gray-600" data-fa-i2svg=""><svg class="svg-inline--fa fa-plus" data-prefix="fas" data-icon="plus" role="img" viewBox="0 0 448 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M256 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 160-160 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l160 0 0 160c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160 160 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-160 0 0-160z"></path></svg></i>
                        </button>
                    </div>
                </div>
                
                
                <div class="bg-emerald-50 rounded-xl p-4 mb-6">
                    <p class="text-sm text-gray-600 mb-2">Estimated nutrition per serving:</p>
                    <div class="grid grid-cols-4 gap-2 text-center">
                        <div>
                            <p class="text-lg font-bold text-emerald-600" id="modal-calories">${per.calories}</p>
                            <p class="text-xs text-gray-500">Calories</p>
                        </div>
                        <div>
                            <p class="text-lg font-bold text-blue-600" id="modal-protein">${per.protein}g</p>
                            <p class="text-xs text-gray-500">Protein</p>
                        </div>
                        <div>
                            <p class="text-lg font-bold text-amber-600" id="modal-carbs">${per.carbs}g</p>
                            <p class="text-xs text-gray-500">Carbs</p>
                        </div>
                        <div>
                            <p class="text-lg font-bold text-purple-600" id="modal-fat">${per.fat}g</p>
                            <p class="text-xs text-gray-500">Fat</p>
                        </div>
                    </div>
                </div>
                
                
                <div class="flex gap-3">
                    <button id="cancel-log-meal" class="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all">
                        Cancel
                    </button>
                    <button id="confirm-log-meal" class="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition-all">
                        <i class="mr-2" data-fa-i2svg=""><svg class="svg-inline--fa fa-clipboard-list" data-prefix="fas" data-icon="clipboard-list" role="img" viewBox="0 0 384 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M311.4 32l8.6 0c35.3 0 64 28.7 64 64l0 352c0 35.3-28.7 64-64 64L64 512c-35.3 0-64-28.7-64-64L0 96C0 60.7 28.7 32 64 32l8.6 0C83.6 12.9 104.3 0 128 0L256 0c23.7 0 44.4 12.9 55.4 32zM248 112c13.3 0 24-10.7 24-24s-10.7-24-24-24L136 64c-13.3 0-24 10.7-24 24s10.7 24 24 24l112 0zM128 256a32 32 0 1 0 -64 0 32 32 0 1 0 64 0zm32 0c0 13.3 10.7 24 24 24l112 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-112 0c-13.3 0-24 10.7-24 24zm0 128c0 13.3 10.7 24 24 24l112 0c13.3 0 24-10.7 24-24s-10.7-24-24-24l-112 0c-13.3 0-24 10.7-24 24zM96 416a32 32 0 1 0 0-64 32 32 0 1 0 0 64z"></path></svg></i>
                        Log Meal
                    </button>
                </div>
            </div>`;
    return card;          
}
/////////////////////////////
const logMealBtn = document.querySelector("#log-meal-btn");
if(logMealBtn){
    logMealBtn.addEventListener("click",openLogCard);
}

function openLogCard(){
    if (!currentMeal || !currentNutrition) {
        return;
    }
  if(document.querySelector("#log-meal-modal")){
    return;
  }
  const modalContainer = document.createElement("div");
  modalContainer.id="log-meal-modal";
  modalContainer.className="fixed inset-0 bg-black/50 flex items-center justify-center z-50";
  modalContainer.innerHTML = createLogCard(currentMeal,currentNutrition);
  document.body.appendChild(modalContainer);
  modalContainer.addEventListener("click", (e) => {
    if (e.target === modalContainer) closeLogMealModal();
  });

  document.querySelector("#cancel-log-meal").addEventListener("click", closeLogMealModal);
  setupServingsControls();
    document.querySelector("#confirm-log-meal").addEventListener("click", () => {
        saveMealToLog();
        closeLogMealModal();           
        showMealLoggedFeedback();     
    });
}
////////////////////////////////////////////
let currentMealLog = {};
function setupServingsControls() {
  const input = document.querySelector("#meal-servings");
  const inc = document.querySelector("#increase-servings");
  const dec = document.querySelector("#decrease-servings");
  const base = currentNutrition.perServing;

  function update() {
    const s = parseFloat(input.value);
    const calories = Math.round(base.calories * s);
    const protein = Math.round(base.protein * s);
    const carbs = Math.round(base.carbs * s);
    const fat = Math.round(base.fat * s);  
    document.querySelector("#modal-calories").textContent = calories;
    document.querySelector("#modal-protein").textContent = protein + "g";
    document.querySelector("#modal-carbs").textContent = carbs + "g";
    document.querySelector("#modal-fat").textContent = fat + "g";
    currentMealLog = {
        mealId: currentMeal.id,
        name: currentMeal.name,
        thumbnail:currentMeal.thumbnail,
        servings: s,
        calories: calories,
        protein: protein,
        carbs: carbs,
        fat: fat,
        totalCalories: calories,
        timestamp: new Date().toISOString()
    };
  }
  inc.addEventListener("click", () => {
    input.value = (+input.value + 0.5).toFixed(1);
    update();
  });

  dec.addEventListener("click", () => {
    if (+input.value > 0.5) {
      input.value = (+input.value - 0.5).toFixed(1);
      update();
    }
  });
  update();
}
//////////////////////////////////////////////////

function showMealLoggedFeedback() {
  const oldEntry = document.querySelector(".meal-logged-toast");
  if (oldEntry) oldEntry.remove();
  
  const modalContainer = document.createElement("div");
  modalContainer.className = "meal-logged-toast fixed inset-0 bg-black/50 flex items-center justify-center z-50";
  const card = document.createElement("div");
  card.className = "bg-white rounded-2xl p-6 max-w-md w-full mx-4";
  card.innerHTML = `
    <div class="flex items-center gap-4 mb-6">
      <div class="w-16 h-16 rounded-xl bg-emerald-500 flex items-center justify-center">
        <svg class="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path>
        </svg>
      </div>
      <div>
        <h3 class="text-xl font-bold text-gray-900">Meal Logged!</h3>
        <p class="text-gray-500 text-sm">${currentMealLog.name}</p>
      </div>
    </div>
    
    <div class="bg-emerald-50 rounded-xl p-4">
      <p class="text-sm text-gray-600 mb-2">Successfully logged:</p>
      <div class="grid grid-cols-4 gap-2 text-center">
      <div class="mt-3 pt-3 border-t border-emerald-200">
        <p class="text-center text-sm text-gray-700">
          <span class="font-semibold">${currentMealLog.servings}servings • ${currentMealLog.totalCalories} calories</span> 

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
////////////////////////////////////////////
function closeLogMealModal() {
  const modal = document.querySelector("#log-meal-modal");
  if (modal) modal.remove();
}
/////////////////////////////////////////////

function saveMealToLog() {
  if (!currentMealLog.mealId) {
    console.error("No meal data to save");
    return;
  }
  
  const log = JSON.parse(localStorage.getItem("foodLog")) || [];
  log.push(currentMealLog);
  localStorage.setItem("foodLog", JSON.stringify(log));
  console.log("Meal saved to log:", currentMealLog);
 window.dispatchEvent(new Event('foodLogUpdated'));
}





