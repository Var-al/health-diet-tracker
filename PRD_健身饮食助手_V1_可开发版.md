# 健身饮食热量与营养分配助手（Web）PRD（可开发版）

- 版本：V1.0（MVP）
- 文档日期：2026-04-07
- 部署形态：纯前端（HTML + CSS + JavaScript）
- 目标目录：`E:\keep`

## 1. 项目目标
1. 基于用户身体信息计算 BMR（基础代谢）与 TDEE（日常总消耗）。
2. 按目标（减脂 / 增肌 / 维持）给出每日热量建议。
3. 输出碳水、蛋白质、脂肪的目标比例与克数。
4. 支持一周便当热量与三大营养素统计。
5. 内置常见食物营养库，并支持按克数换算。
6. 提供完整“计算说明页”，可解释计算逻辑与限制。

## 2. 用户与场景
- 健身训练人群：控制体脂、提升肌肉量。
- 上班族备餐人群：规划一周便当。
- 饮食初学者：需要清晰且可执行的数字建议。

典型流程：
1. 录入身体数据。
2. 选择活动量和目标。
3. 获取每日目标热量与营养分配。
4. 在便当页添加食物并跟踪是否达标。

## 3. 功能范围（V1）
1. 用户信息录入与校验。
2. BMR/TDEE 计算。
3. 目标热量计算（减脂/增肌/维持）。
4. 三大营养素比例与克数计算。
5. 食物库搜索与克数换算。
6. 一周便当计划（按天、按餐次）。
7. 说明页（公式、边界、免责声明）。
8. 本地持久化（LocalStorage）。
9. 结果导出（复制文本/打印）。

## 4. 业务规则与算法

### 4.1 BMR 公式（Mifflin-St Jeor）
- 男：`BMR = 10*体重(kg) + 6.25*身高(cm) - 5*年龄 + 5`
- 女：`BMR = 10*体重(kg) + 6.25*身高(cm) - 5*年龄 - 161`

### 4.2 TDEE 公式
- `TDEE = BMR * 活动系数`
- 活动系数：
  - 久坐少动：1.2
  - 轻量活动（每周1-3次）：1.375
  - 中等活动（每周3-5次）：1.55
  - 高强度活动（每周6-7次）：1.725
  - 极高强度/体力劳动：1.9

### 4.3 目标热量
- 减脂：`targetCalories = TDEE * (1 - deficitRate)`，默认 `deficitRate=0.15`
- 维持：`targetCalories = TDEE`
- 增肌：`targetCalories = TDEE * (1 + surplusRate)`，默认 `surplusRate=0.10`

### 4.4 三大营养素模板（默认）
- 减脂：蛋白质 35%，脂肪 25%，碳水 40%
- 维持：蛋白质 30%，脂肪 25%，碳水 45%
- 增肌：蛋白质 30%，脂肪 20%，碳水 50%

### 4.5 热量换算
- 蛋白质：4 kcal/g
- 碳水：4 kcal/g
- 脂肪：9 kcal/g

### 4.6 克数换算
- `proteinGrams = targetCalories * proteinRatio / 4`
- `carbGrams = targetCalories * carbRatio / 4`
- `fatGrams = targetCalories * fatRatio / 9`

### 4.7 安全边界提示
- 女性低于 1200 kcal/天给出警告。
- 男性低于 1500 kcal/天给出警告。
- 热量赤字超过 25% 或盈余超过 20% 给出风险提示。

## 5. 数据模型（前端本地）

### 5.1 用户信息 `userProfile`
| 字段 | 类型 | 示例 | 说明 |
|---|---|---|---|
| gender | string | male/female | 性别 |
| age | number | 28 | 年龄 |
| heightCm | number | 175 | 身高 |
| weightKg | number | 72 | 体重 |
| activityLevel | string | moderate | 活动等级 |
| goal | string | fat_loss/muscle_gain/maintain | 目标 |
| deficitRate | number | 0.15 | 减脂比例（可选） |
| surplusRate | number | 0.10 | 增肌比例（可选） |
| macroPreset | string | default_fat_loss | 宏量预设 |

### 5.2 计算结果 `dailyTarget`
| 字段 | 类型 | 说明 |
|---|---|---|
| bmr | number | 基础代谢 |
| tdee | number | 总消耗 |
| targetCalories | number | 目标热量 |
| proteinRatio/carbRatio/fatRatio | number | 比例（0-1） |
| proteinGrams/carbGrams/fatGrams | number | 目标克数 |

### 5.3 食物库 `foodItem`
| 字段 | 类型 | 示例 |
|---|---|---|
| id | string | egg |
| name | string | 鸡蛋 |
| category | string | protein |
| per100gKcal | number | 144 |
| per100gProtein | number | 12.6 |
| per100gCarb | number | 1.1 |
| per100gFat | number | 9.9 |
| unitName | string | 个 |
| unitGrams | number | 50 |
| note | string | 约值，按可食部 |

### 5.4 一周餐单 `weeklyPlan`
```json
{
  "monday": {
    "breakfast": [{"foodId":"egg","grams":100}],
    "lunch": [],
    "dinner": [],
    "snack": []
  }
}
```

## 6. 页面信息架构与线框说明
1. 首页 `index.html`
- 顶部：项目说明 + “开始计算”按钮
- 中部：核心功能卡片（热量、营养分配、便当计划）
- 底部：免责声明入口

2. 用户与目标页 `profile.html`
- 左侧/上方：表单（年龄、身高、体重、性别、活动、目标）
- 右侧/下方：实时结果卡（BMR/TDEE/目标热量）
- 交互：输入变化即重新计算

3. 营养分配页 `macros.html`
- 环形图/条形图展示比例
- 数字卡展示每日蛋白/碳水/脂肪克数
- 自定义比例入口（总和必须 100%）

4. 食物库页 `foods.html`
- 搜索框 + 分类筛选
- 食物列表（每100g营养）
- 换算器（输入克数或份数）
- 按钮：加入某一天某一餐

5. 一周便当页 `meal-plan.html`
- 周视图（周一到周日）
- 每天四餐（早/午/晚/加餐）
- 当日统计：实际 vs 目标
- 周统计：平均热量、蛋白达标天数

6. 说明页 `explain.html`
- 公式说明
- 活动系数来源说明
- 误差来源
- 适用范围与风险提示

## 7. 功能模块与 JS 函数设计

### 7.1 `calculator.js`
- `calculateBMR(profile)` -> number
- `calculateTDEE(bmr, activityLevel)` -> number
- `calculateTargetCalories(tdee, goal, deficitRate, surplusRate)` -> number
- `calculateMacros(targetCalories, macroRatio)` -> `{proteinGrams, carbGrams, fatGrams}`
- `validateSafety(profile, targetCalories, deficitRate, surplusRate)` -> warning[]

### 7.2 `food-db.js`
- `getFoods()` -> food[]
- `searchFoods(keyword, category)` -> food[]
- `calcFoodNutrition(food, grams)` -> nutrition
- `calcNeededGramsForProtein(food, proteinTarget)` -> grams

### 7.3 `meal-plan.js`
- `addMealItem(day, mealType, foodId, grams)`
- `removeMealItem(day, mealType, itemIndex)`
- `calcMealTotal(items)` -> nutrition
- `calcDayTotal(dayPlan)` -> nutrition
- `calcWeekTotal(weeklyPlan)` -> nutrition
- `compareWithDailyTarget(dayTotal, dailyTarget)` -> diff

### 7.4 `storage.js`
- `saveProfile(profile)` / `loadProfile()`
- `saveDailyTarget(target)` / `loadDailyTarget()`
- `saveWeeklyPlan(plan)` / `loadWeeklyPlan()`
- `resetAllData()`

### 7.5 `ui.js`
- `renderProfileForm()`
- `renderDailyTargetCards()`
- `renderMacroChart()`
- `renderFoodList()`
- `renderWeeklyPlan()`
- `renderWarnings()`

## 8. 初始食物库清单（最低）
- 蛋白类：鸡蛋、鸡胸肉、牛肉、羊肉、鱼虾、豆腐、牛奶、酸奶
- 碳水类：米饭、燕麦、土豆、红薯、全麦面包、面条
- 脂肪类：橄榄油、坚果、牛油果、花生酱
- 蔬果类：西兰花、菠菜、生菜、番茄、香蕉、苹果

说明：
- 先使用静态 JSON（`data/foods.json`）实现。
- 数值统一按每100g可食部，保留1位小数。

## 9. 输入校验与错误处理
1. 年龄：`10-80`
2. 身高：`120-230 cm`
3. 体重：`30-250 kg`
4. 比例合法性：蛋白+碳水+脂肪必须=100%
5. 空值处理：显示明确提示，不执行计算
6. 数据异常：显示“请检查输入”，并保留上次有效结果

## 10. 目录结构建议
```text
E:\keep
├─ index.html
├─ profile.html
├─ macros.html
├─ foods.html
├─ meal-plan.html
├─ explain.html
├─ assets/
│  ├─ css/
│  │  └─ style.css
│  └─ js/
│     ├─ calculator.js
│     ├─ food-db.js
│     ├─ meal-plan.js
│     ├─ storage.js
│     └─ ui.js
└─ data/
   └─ foods.json
```

## 11. 埋点与统计（可选，V1.1）
- `event_profile_calculated`
- `event_goal_changed`
- `event_food_added`
- `event_weekly_plan_saved`

## 12. 验收标准（可测试）
1. 输入标准样例（男，28岁，175cm，72kg，中等活动）可返回有效 BMR/TDEE。
2. 目标切换后，热量与宏量克数在 100ms 内更新。
3. 食物换算器输入 150g 鸡胸肉可计算出对应营养值。
4. 一周任意一天新增食物后，周统计同步更新。
5. 安全边界触发时有明确警告文本。
6. 所有页面在 390px 宽移动端可正常浏览和操作。

## 13. 免责声明文案（页面可直接使用）
本工具用于一般健康管理与健身饮食参考，不构成医疗建议。计算结果基于通用公式与估算数据，可能因个体差异、烹饪方式、食材品牌产生偏差。若存在慢性病、代谢疾病、孕期、哺乳期或未成年情况，请先咨询医生或注册营养师。

## 14. 开发优先级（迭代建议）
1. 先完成：`profile + calculator + macros + explain`
2. 再完成：`foods + meal-plan`
3. 最后补充：导出、埋点、视觉优化

## 15. 交付物清单
1. PRD 文档（当前文件）
2. 页面原型草图（后续可补）
3. `foods.json` 初始数据（后续可补）
4. 前端代码脚手架（后续可补）
