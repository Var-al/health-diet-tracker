(function () {
  "use strict";

  const DAYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"];
  const MEALS = ["breakfast", "lunch", "dinner", "snack"];

  function createEmptyWeeklyPlan() {
    return DAYS.reduce((acc, day) => {
      acc[day] = {
        breakfast: [],
        lunch: [],
        dinner: [],
        snack: []
      };
      return acc;
    }, {});
  }

  function normalizeWeeklyPlan(plan) {
    const base = createEmptyWeeklyPlan();
    if (!plan || typeof plan !== "object") return base;
    DAYS.forEach((day) => {
      MEALS.forEach((meal) => {
        const rawItems = plan?.[day]?.[meal];
        base[day][meal] = Array.isArray(rawItems) ? rawItems : [];
      });
    });
    return base;
  }

  function addMealItem(plan, day, mealType, foodId, grams) {
    const normalized = normalizeWeeklyPlan(plan);
    normalized[day][mealType].push({ foodId, grams: Number(grams) });
    return normalized;
  }

  function removeMealItem(plan, day, mealType, itemIndex) {
    const normalized = normalizeWeeklyPlan(plan);
    normalized[day][mealType].splice(itemIndex, 1);
    return normalized;
  }

  function calcMealTotal(items, foodMap) {
    return items.reduce(
      (sum, item) => {
        const food = foodMap[item.foodId];
        if (!food) return sum;
        const ratio = Number(item.grams) / 100;
        return {
          calories: sum.calories + food.per100gKcal * ratio,
          protein: sum.protein + food.per100gProtein * ratio,
          carb: sum.carb + food.per100gCarb * ratio,
          fat: sum.fat + food.per100gFat * ratio
        };
      },
      { calories: 0, protein: 0, carb: 0, fat: 0 }
    );
  }

  function calcDayTotal(dayPlan, foodMap) {
    return MEALS.reduce(
      (sum, mealType) => {
        const subtotal = calcMealTotal(dayPlan[mealType] || [], foodMap);
        return {
          calories: sum.calories + subtotal.calories,
          protein: sum.protein + subtotal.protein,
          carb: sum.carb + subtotal.carb,
          fat: sum.fat + subtotal.fat
        };
      },
      { calories: 0, protein: 0, carb: 0, fat: 0 }
    );
  }

  function calcWeekTotal(weeklyPlan, foodMap) {
    return DAYS.reduce(
      (sum, day) => {
        const dayTotal = calcDayTotal(weeklyPlan[day] || {}, foodMap);
        return {
          calories: sum.calories + dayTotal.calories,
          protein: sum.protein + dayTotal.protein,
          carb: sum.carb + dayTotal.carb,
          fat: sum.fat + dayTotal.fat
        };
      },
      { calories: 0, protein: 0, carb: 0, fat: 0 }
    );
  }

  function compareWithDailyTarget(dayTotal, dailyTarget) {
    if (!dailyTarget) {
      return { caloriesDiff: 0, proteinDiff: 0, carbDiff: 0, fatDiff: 0 };
    }
    return {
      caloriesDiff: dayTotal.calories - dailyTarget.targetCalories,
      proteinDiff: dayTotal.protein - dailyTarget.proteinGrams,
      carbDiff: dayTotal.carb - dailyTarget.carbGrams,
      fatDiff: dayTotal.fat - dailyTarget.fatGrams
    };
  }

  function calcWeeklyInsights(weeklyPlan, foodMap, dailyTarget) {
    const weekTotal = calcWeekTotal(weeklyPlan, foodMap);
    const avgCalories = weekTotal.calories / DAYS.length;
    let proteinHitDays = 0;

    if (dailyTarget?.proteinGrams) {
      DAYS.forEach((day) => {
        const total = calcDayTotal(weeklyPlan[day], foodMap);
        if (total.protein >= dailyTarget.proteinGrams) {
          proteinHitDays += 1;
        }
      });
    }

    return { weekTotal, avgCalories, proteinHitDays };
  }

  window.AppMealPlan = {
    DAYS,
    MEALS,
    createEmptyWeeklyPlan,
    normalizeWeeklyPlan,
    addMealItem,
    removeMealItem,
    calcMealTotal,
    calcDayTotal,
    calcWeekTotal,
    compareWithDailyTarget,
    calcWeeklyInsights
  };
})();
