/**
 * NutriPlan - Main Entry Point
 */
import * as mealdb from "./api/mealdb.js";

let categories;
let recipes;
let favorites = JSON.parse(localStorage.getItem("favorites") || "[]");

async function startApp() {
  try {
    categories = await mealdb.getCategories();
    displayCategories();
  } catch (err) {
    console.error(err);
    document.querySelector("#categories-grid").innerHTML =
      `<p class="text-red-500 col-span-full text-center py-6">Failed to load categories. Please refresh the page.</p>`;
  }

  await loadRecipes(() => mealdb.getRecipes(searchInput.value || "chicken"));

  displayMealDetails();
  setupNavListeners();
  setupBackButton();

  document.querySelector("#app-loading-overlay").classList.add("hidden");
}

function showRecipesLoading() {
  document.querySelector("#recipes-grid").innerHTML = `
    <div class="col-span-full flex items-center justify-center py-12">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
    </div>`;
}

function showRecipesError(message) {
  document.querySelector("#recipes-grid").innerHTML = `
    <div class="col-span-full flex flex-col items-center justify-center py-12 text-center">
      <div class="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4">
        <i class="fa-solid fa-triangle-exclamation text-red-400 text-2xl"></i>
      </div>
      <p class="text-gray-500 text-lg">${message}</p>
      <p class="text-gray-400 text-sm mt-2">Try again in a moment</p>
    </div>`;
  document.querySelector("#recipes-count").textContent = "Showing 0 recipes";
}

async function loadRecipes(fetchFn) {
  showRecipesLoading();
  try {
    const data = await fetchFn();
    if (!data.meals) {
      showRecipesError("No recipes found");
      return;
    }
    recipes = data;
    displayRecipes();
  } catch (err) {
    console.error(err);
    showRecipesError("Failed to load recipes");
  }
}

function displayCategories() {
  let cartona = "";
  for (let i = 0; i < categories.categories.length; i++) {
    cartona += `
    <div
              class="category-card bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-3 border border-emerald-200 hover:border-emerald-400 hover:shadow-md cursor-pointer transition-all group"
              data-category="${categories.categories[i].strCategory}"
            >
              <div class="flex items-center gap-2.5">
                <div
                  class="text-white w-9 h-9 bg-gradient-to-br from-emerald-400 to-green-500 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm"
                >
                  <i class="fa-solid fa-drumstick-bite"></i>
                </div>
                <div>
                  <h3 class="text-sm font-bold text-gray-900">${categories.categories[i].strCategory}</h3>
                </div>
              </div>
            </div>
    `;
  }
  document.querySelector("#categories-grid").innerHTML = cartona;
}

function displayRecipes() {
  let cartona = "";
  for (let i = 0; i < recipes.meals.length; i++) {
    const meal = recipes.meals[i];
    const isFav = favorites.includes(meal.idMeal);
    cartona += `
    <div
              class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group relative"
              data-meal-id="${meal.idMeal}"
            >
              <button
                class="favorite-btn absolute top-3 right-3 z-10 w-8 h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors"
                data-meal-id="${meal.idMeal}"
              >
                <i class="fa-${isFav ? "solid" : "regular"} fa-heart ${isFav ? "text-red-500" : "text-gray-400"}"></i>
              </button>
              <div class="relative h-48 overflow-hidden">
                <img
                  class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  src="${meal.strMealThumb}"
                  alt="${meal.strMeal}"
                  loading="lazy"
                />
                <div class="absolute bottom-3 left-3 flex gap-2">
                  <span class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700">
                    ${meal.strCategory || "N/A"}
                  </span>
                  <span class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white">
                    ${meal.strArea || "N/A"}
                  </span>
                </div>
              </div>
              <div class="p-4">
                <h3 class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1">
                  ${meal.strMeal}
                </h3>
                <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                  ${meal.strInstructions || "No description available"}
                </p>
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-gray-900">
                    <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                    ${meal.strCategory || "N/A"}
                  </span>
                  <span class="font-semibold text-gray-500">
                    <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                    ${meal.strArea || "N/A"}
                  </span>
                </div>
              </div>
            </div>
    `;
  }
  document.querySelector("#recipes-grid").innerHTML = cartona;
  document.querySelector("#recipes-count").textContent =
    `Showing ${recipes.meals.length} recipes`;
}

let searchInput = document.querySelector("#search-input");
searchInput.addEventListener("input", async () => {
  const term = searchInput.value.trim();
  await loadRecipes(() => mealdb.getRecipes(term || "chicken"));
});

document
  .querySelector("#categories-grid")
  .addEventListener("click", async (e) => {
    const card = e.target.closest(".category-card");
    if (!card) return;
    const categoryName = card.dataset.category;
    await loadRecipes(() => mealdb.getRecipesByCategory(categoryName));
  });

document.querySelector("#recipes-grid").addEventListener("click", (e) => {
  const favBtn = e.target.closest(".favorite-btn");
  if (!favBtn) return;
  e.stopPropagation();

  const mealId = favBtn.dataset.mealId;
  if (favorites.includes(mealId)) {
    favorites = favorites.filter((id) => id !== mealId);
  } else {
    favorites.push(mealId);
  }
  localStorage.setItem("favorites", JSON.stringify(favorites));
  displayRecipes();
});

function displayMealDetails() {
  document
    .querySelector("#recipes-grid")
    .addEventListener("click", async (e) => {
      const card = e.target.closest(".recipe-card");
      if (!card) return;
      if (e.target.closest(".favorite-btn")) return;

      const mealId = card.dataset.mealId;

      try {
        const data = await mealdb.getMealDetails(mealId);
        const meal = data.meals[0];
        renderMealDetails(meal);
        showPage("details");
      } catch (err) {
        console.error(err);
        alert("Failed to load recipe details. Please try again.");
      }
    });
}

function renderMealDetails(meal) {
  document.querySelector("#meal-details h1").textContent = meal.strMeal;

  const heroImg = document.querySelector("#meal-details img");
  heroImg.src = meal.strMealThumb;
  heroImg.alt = meal.strMeal;

  let ingredientsHtml = "";
  let count = 0;
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ingredient && ingredient.trim() !== "") {
      count++;
      ingredientsHtml += `
        <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors">
          <input type="checkbox" class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300" />
          <span class="text-gray-700">
            <span class="font-medium text-gray-900">${measure || ""}</span> ${ingredient}
          </span>
        </div>`;
    }
  }
  document.querySelector("#ingredients-list").innerHTML = ingredientsHtml;

  const steps = meal.strInstructions
    .split("\r\n")
    .join("\n")
    .split("\n")
    .map((s) => s.trim())
    .filter((s) => s !== "");

  let stepsHtml = "";
  steps.forEach((step, i) => {
    stepsHtml += `
      <div class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors">
        <div class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0">
          ${i + 1}
        </div>
        <p class="text-gray-700 leading-relaxed pt-2">${step}</p>
      </div>`;
  });
  document.querySelector("#instructions-list").innerHTML = stepsHtml;
}

function setupBackButton() {
  document.querySelector("#back-to-meals-btn").addEventListener("click", () => {
    showPage("meals");
  });
}

const pageSections = {
  meals: [
    "#search-filters-section",
    "#meal-categories-section",
    "#all-recipes-section",
  ],
  products: ["#products-section"],
  foodlog: ["#foodlog-section"],
  details: ["#meal-details"],
};

function showPage(page) {
  Object.values(pageSections)
    .flat()
    .forEach((selector) => {
      const el = document.querySelector(selector);
      if (el) el.classList.add("hidden");
    });

  pageSections[page].forEach((selector) => {
    const el = document.querySelector(selector);
    if (el) el.classList.remove("hidden");
  });

  if (page !== "details") {
    document.querySelectorAll(".nav-link").forEach((link) => {
      const isActive = link.dataset.page === page;
      link.classList.toggle("bg-emerald-50", isActive);
      link.classList.toggle("text-emerald-700", isActive);
      link.classList.toggle("text-gray-600", !isActive);
    });
  }
}

function setupNavListeners() {
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const page = link.dataset.page;
      if (page) showPage(page);
    });
  });
}

startApp();
