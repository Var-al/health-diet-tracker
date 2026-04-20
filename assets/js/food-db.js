(function () {
  "use strict";

  let cache = null;
  const FALLBACK_FOODS = [
    { id: "egg", name: "egg", category: "protein", per100gKcal: 144.0, per100gProtein: 12.6, per100gCarb: 1.1, per100gFat: 9.9, unitName: "unit", unitGrams: 50 },
    { id: "chicken_breast", name: "chicken breast", category: "protein", per100gKcal: 165.0, per100gProtein: 31.0, per100gCarb: 0.0, per100gFat: 3.6, unitName: "serving", unitGrams: 120 },
    { id: "shrimp", name: "shrimp", category: "protein", per100gKcal: 99.0, per100gProtein: 24.0, per100gCarb: 0.2, per100gFat: 0.3, unitName: "serving", unitGrams: 100 },
    { id: "tofu", name: "tofu", category: "protein", per100gKcal: 81.0, per100gProtein: 8.1, per100gCarb: 1.9, per100gFat: 4.8, unitName: "block", unitGrams: 100 },
    { id: "rice_cooked", name: "rice", category: "carb", per100gKcal: 116.0, per100gProtein: 2.6, per100gCarb: 25.9, per100gFat: 0.3, unitName: "bowl", unitGrams: 150 },
    { id: "oats", name: "oats", category: "carb", per100gKcal: 389.0, per100gProtein: 16.9, per100gCarb: 66.3, per100gFat: 6.9, unitName: "serving", unitGrams: 40 },
    { id: "potato", name: "potato", category: "carb", per100gKcal: 77.0, per100gProtein: 2.0, per100gCarb: 17.5, per100gFat: 0.1, unitName: "unit", unitGrams: 180 },
    { id: "sweet_potato", name: "sweet potato", category: "carb", per100gKcal: 86.0, per100gProtein: 1.6, per100gCarb: 20.1, per100gFat: 0.1, unitName: "unit", unitGrams: 180 },
    { id: "olive_oil", name: "olive oil", category: "fat", per100gKcal: 884.0, per100gProtein: 0.0, per100gCarb: 0.0, per100gFat: 100.0, unitName: "tbsp", unitGrams: 10 },
    { id: "almond", name: "almond", category: "fat", per100gKcal: 579.0, per100gProtein: 21.2, per100gCarb: 21.6, per100gFat: 49.9, unitName: "handful", unitGrams: 25 },
    { id: "broccoli", name: "broccoli", category: "veggie", per100gKcal: 34.0, per100gProtein: 2.8, per100gCarb: 6.6, per100gFat: 0.4, unitName: "serving", unitGrams: 100 },
    { id: "spinach", name: "spinach", category: "veggie", per100gKcal: 23.0, per100gProtein: 2.9, per100gCarb: 3.6, per100gFat: 0.4, unitName: "serving", unitGrams: 100 },
    { id: "tomato", name: "tomato", category: "veggie", per100gKcal: 18.0, per100gProtein: 0.9, per100gCarb: 3.9, per100gFat: 0.2, unitName: "unit", unitGrams: 120 },
    { id: "banana", name: "banana", category: "veggie", per100gKcal: 89.0, per100gProtein: 1.1, per100gCarb: 22.8, per100gFat: 0.3, unitName: "unit", unitGrams: 100 }
  ];

  const CATEGORY_LABELS = {
    all: "all",
    protein: "protein",
    carb: "carb",
    fat: "fat",
    veggie: "veggie"
  };

  async function getFoods() {
    if (cache) return [...cache];
    try {
      const response = await fetch("./data/foods.json", { cache: "no-store" });
      if (!response.ok) {
        throw new Error("foods.json fetch failed");
      }
      const data = await response.json();
      cache = Array.isArray(data) ? data : [];
    } catch (error) {
      cache = [...FALLBACK_FOODS];
    }
    return [...cache];
  }

  function searchFoods(foods, keyword, category) {
    const safeKeyword = (keyword || "").trim().toLowerCase();
    return foods.filter((food) => {
      const categoryMatch = category === "all" || food.category === category;
      const keywordMatch = !safeKeyword || String(food.name || "").toLowerCase().includes(safeKeyword);
      return categoryMatch && keywordMatch;
    });
  }

  function calcFoodNutrition(food, grams) {
    const ratio = Number(grams) / 100;
    return {
      calories: round1(food.per100gKcal * ratio),
      protein: round1(food.per100gProtein * ratio),
      carb: round1(food.per100gCarb * ratio),
      fat: round1(food.per100gFat * ratio)
    };
  }

  function calcNeededGramsForProtein(food, proteinTarget) {
    if (!food.per100gProtein) return 0;
    return round1((Number(proteinTarget) / food.per100gProtein) * 100);
  }

  function buildFoodMap(foods) {
    return foods.reduce((acc, item) => {
      acc[item.id] = item;
      return acc;
    }, {});
  }

  function round1(value) {
    return Math.round(value * 10) / 10;
  }

  window.AppFoodDb = {
    CATEGORY_LABELS,
    getFoods,
    searchFoods,
    calcFoodNutrition,
    calcNeededGramsForProtein,
    buildFoodMap
  };
})();
