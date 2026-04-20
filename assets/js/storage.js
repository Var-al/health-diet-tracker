(function () {
  "use strict";

  const PREFIX = "fitness_assistant_v1_";

  function save(key, value) {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  }

  function load(key, fallbackValue) {
    try {
      const raw = localStorage.getItem(PREFIX + key);
      if (!raw) return fallbackValue;
      return JSON.parse(raw);
    } catch (error) {
      return fallbackValue;
    }
  }

  function resetAllData() {
    Object.keys(localStorage)
      .filter((k) => k.startsWith(PREFIX))
      .forEach((k) => localStorage.removeItem(k));
  }

  window.AppStorage = {
    saveProfile(profile) {
      save("profile", profile);
    },
    loadProfile() {
      return load("profile", null);
    },
    saveDailyTarget(target) {
      save("dailyTarget", target);
    },
    loadDailyTarget() {
      return load("dailyTarget", null);
    },
    saveWeeklyPlan(plan) {
      save("weeklyPlan", plan);
    },
    loadWeeklyPlan() {
      return load("weeklyPlan", null);
    },
    saveMacroRatio(ratio) {
      save("macroRatio", ratio);
    },
    loadMacroRatio() {
      return load("macroRatio", null);
    },
    resetAllData
  };
})();
