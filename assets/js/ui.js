(function () {
  "use strict";

  const DAY_LABELS = {
    monday: "周一",
    tuesday: "周二",
    wednesday: "周三",
    thursday: "周四",
    friday: "周五",
    saturday: "周六",
    sunday: "周日"
  };

  const MEAL_LABELS = {
    breakfast: "早餐",
    lunch: "午餐",
    dinner: "晚餐",
    snack: "加餐"
  };

  function format1(value) {
    return Number(value || 0).toFixed(1);
  }

  function renderMessage(container, text, type) {
    if (!container) return;
    if (!text) {
      container.innerHTML = "";
      return;
    }
    container.innerHTML = `<div class="${type === "warn" ? "warning-box" : "ok-box"}">${text}</div>`;
  }

  function renderWarnings(container, warnings) {
    if (!container) return;
    if (!warnings || !warnings.length) {
      container.innerHTML = "";
      return;
    }
    container.innerHTML = `<div class="warning-box">${warnings.map((w) => `<div>${w}</div>`).join("")}</div>`;
  }

  function renderDailyTargetCards(container, target) {
    if (!container || !target) return;
    container.innerHTML = `
      <div class="metric-list">
        <div class="metric-item"><div class="small muted">BMR</div><div class="kpi">${format1(target.bmr)}</div></div>
        <div class="metric-item"><div class="small muted">TDEE</div><div class="kpi">${format1(target.tdee)}</div></div>
        <div class="metric-item"><div class="small muted">目标热量</div><div class="kpi">${format1(target.targetCalories)} kcal</div></div>
        <div class="metric-item"><div class="small muted">蛋白/碳水/脂肪</div><div>${format1(target.proteinGrams)}g / ${format1(target.carbGrams)}g / ${format1(target.fatGrams)}g</div></div>
      </div>
    `;
  }

  function renderMacroBars(container, target) {
    if (!container || !target) return;
    const data = [
      { key: "protein", label: "蛋白质", ratio: target.proteinRatio, grams: target.proteinGrams, cls: "protein" },
      { key: "carb", label: "碳水", ratio: target.carbRatio, grams: target.carbGrams, cls: "carb" },
      { key: "fat", label: "脂肪", ratio: target.fatRatio, grams: target.fatGrams, cls: "fat" }
    ];

    container.innerHTML = data
      .map(
        (m) => `
      <div class="macro-bar">
        <div class="row" style="justify-content: space-between">
          <strong>${m.label}</strong>
          <span class="muted">${(m.ratio * 100).toFixed(1)}% · ${format1(m.grams)}g</span>
        </div>
        <div class="macro-track"><div class="macro-fill ${m.cls}" style="width:${(m.ratio * 100).toFixed(1)}%"></div></div>
      </div>
    `
      )
      .join("");
  }

  function renderFoodList(container, foods, renderExtra) {
    if (!container) return;
    if (!foods.length) {
      container.innerHTML = `<div class="card muted">未找到匹配食物。</div>`;
      return;
    }
    container.innerHTML = foods
      .map((food) => {
        const nutrition = `${format1(food.per100gKcal)} kcal | 蛋白 ${format1(food.per100gProtein)}g | 碳水 ${format1(food.per100gCarb)}g | 脂肪 ${format1(food.per100gFat)}g`;
        return `
          <div class="food-item">
            <div class="row" style="justify-content: space-between">
              <strong>${food.name}</strong>
              <span class="pill">${food.category}</span>
            </div>
            <div class="small muted" style="margin-top:6px">每100g：${nutrition}</div>
            ${typeof renderExtra === "function" ? renderExtra(food) : ""}
          </div>
        `;
      })
      .join("");
  }

  window.AppUi = {
    DAY_LABELS,
    MEAL_LABELS,
    format1,
    renderMessage,
    renderWarnings,
    renderDailyTargetCards,
    renderMacroBars,
    renderFoodList
  };
})();
