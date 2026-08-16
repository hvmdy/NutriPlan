export async function getCategories() {
  const res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/categories.php`,
  );
  if (!res.ok) throw new Error("Failed to load categories");
  const data = await res.json();
  return data;
}

export async function getRecipes(searchTerm) {
  const res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/search.php?s=${searchTerm}`,
  );
  if (!res.ok) throw new Error("Failed to load recipes");
  const data = await res.json();
  return data;
}

export async function getRecipesByCategory(categoryTerm) {
  const res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/filter.php?c=${categoryTerm}`,
  );
  if (!res.ok) throw new Error("Failed to load category recipes");
  const data = await res.json();
  return data;
}

export async function getMealDetails(mealId) {
  const res = await fetch(
    `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`,
  );
  if (!res.ok) throw new Error("Failed to load meal details");
  const data = await res.json();
  return data;
}
