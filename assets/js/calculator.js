(function () {
  "use strict";

  const ACTIVITY_FACTORS = {
    sedentary: 1.2,
    light: 1.375,
    moderate: 1.55,
    high: 1.725,
    athlete: 1.9
  };

  const DEFAULT_MACRO_PRESETS = {
    fat_loss: { proteinRatio: 0.35, fatRatio: 0.25, carbRatio: 0.4 },
    maintain: { proteinRatio: 0.3, fatRatio: 0.25, carbRatio: 0.45 },
    muscle_gain: { proteinRatio: 0.3, fatRatio: 0.2, carbRatio: 0.5 }
  };

  const DEFAULT_PROFILE = {
    gender: "male",
    age: 28,
    heightCm: 175,
    weightKg: 72,
    activityLevel: "moderate",
    goal: "maintain",
    deficitRate: 0.15,
    surplusRate: 0.1
  };

  function round1(value) {
    return Math.round(value * 10) / 10;
  }

  function calculateBMR(profile) {
    const { gender, weightKg, heightCm, age } = profile;
    const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
    return gender === "female" ? base - 161 : base + 5;
  }

  function calculateTDEE(bmr, activityLevel) {
    return bmr * (ACTIVITY_FACTORS[activityLevel] || 1.2);
  }

  function calculateTargetCalories(tdee, goal, deficitRate, surplusRate) {
    if (goal === "fat_loss") return tdee * (1 - deficitRate);
    if (goal === "muscle_gain") return tdee * (1 + surplusRate);
    return tdee;
  }

  function normalizeMacroRatio(macroRatio) {
    const p = Number(macroRatio.proteinRatio || 0);
    const c = Number(macroRatio.carbRatio || 0);
    const f = Number(macroRatio.fatRatio || 0);
    const sum = p + c + f;
    if (Math.abs(sum - 1) > 0.0001) {
      return null;
    }
    return { proteinRatio: p, carbRatio: c, fatRatio: f };
  }

  function calculateMacros(targetCalories, macroRatio) {
    return {
      proteinGrams: targetCalories * macroRatio.proteinRatio / 4,
      carbGrams: targetCalories * macroRatio.carbRatio / 4,
      fatGrams: targetCalories * macroRatio.fatRatio / 9
    };
  }

  function validateProfile(profile) {
    const errors = [];
    if (!(profile.age >= 10 && profile.age <= 80)) errors.push("年龄需在 10-80 之间");
    if (!(profile.heightCm >= 120 && profile.heightCm <= 230)) errors.push("身高需在 120-230cm");
    if (!(profile.weightKg >= 30 && profile.weightKg <= 250)) errors.push("体重需在 30-250kg");
    if (!ACTIVITY_FACTORS[profile.activityLevel]) errors.push("活动等级无效");
    if (!["fat_loss", "maintain", "muscle_gain"].includes(profile.goal)) errors.push("目标无效");
    return errors;
  }

  function validateSafety(profile, tdee, targetCalories, deficitRate, surplusRate) {
    const warnings = [];
    if (profile.gender === "female" && targetCalories < 1200) {
      warnings.push("女性建议热量不低于 1200 kcal/天。");
    }
    if (profile.gender === "male" && targetCalories < 1500) {
      warnings.push("男性建议热量不低于 1500 kcal/天。");
    }
    if (profile.goal === "fat_loss" && deficitRate > 0.25) {
      warnings.push("热量赤字超过 25%，可能影响训练状态与恢复。");
    }
    if (profile.goal === "muscle_gain" && surplusRate > 0.2) {
      warnings.push("热量盈余超过 20%，脂肪增长风险上升。");
    }
    const actualGapRate = tdee > 0 ? Math.abs(targetCalories - tdee) / tdee : 0;
    if (actualGapRate > 0.3) {
      warnings.push("目标热量与 TDEE 偏离较大，请确认活动系数与目标设置。");
    }
    return warnings;
  }

  function calculateAll(profile, customMacroRatio) {
    const mergedProfile = { ...DEFAULT_PROFILE, ...profile };
    const profileErrors = validateProfile(mergedProfile);
    if (profileErrors.length) {
      return { errors: profileErrors };
    }

    const bmr = calculateBMR(mergedProfile);
    const tdee = calculateTDEE(bmr, mergedProfile.activityLevel);
    const targetCalories = calculateTargetCalories(
      tdee,
      mergedProfile.goal,
      Number(mergedProfile.deficitRate),
      Number(mergedProfile.surplusRate)
    );

    const macroRatio = customMacroRatio || DEFAULT_MACRO_PRESETS[mergedProfile.goal];
    const normalizedMacroRatio = normalizeMacroRatio(macroRatio);
    if (!normalizedMacroRatio) {
      return { errors: ["宏量营养比例必须相加等于 100%。"] };
    }

    const macros = calculateMacros(targetCalories, normalizedMacroRatio);
    const warnings = validateSafety(
      mergedProfile,
      tdee,
      targetCalories,
      Number(mergedProfile.deficitRate),
      Number(mergedProfile.surplusRate)
    );

    return {
      errors: [],
      warnings,
      profile: mergedProfile,
      dailyTarget: {
        bmr: round1(bmr),
        tdee: round1(tdee),
        targetCalories: round1(targetCalories),
        proteinRatio: normalizedMacroRatio.proteinRatio,
        carbRatio: normalizedMacroRatio.carbRatio,
        fatRatio: normalizedMacroRatio.fatRatio,
        proteinGrams: round1(macros.proteinGrams),
        carbGrams: round1(macros.carbGrams),
        fatGrams: round1(macros.fatGrams)
      }
    };
  }

  window.AppCalculator = {
    ACTIVITY_FACTORS,
    DEFAULT_MACRO_PRESETS,
    DEFAULT_PROFILE,
    calculateBMR,
    calculateTDEE,
    calculateTargetCalories,
    calculateMacros,
    validateProfile,
    validateSafety,
    calculateAll
  };
})();
