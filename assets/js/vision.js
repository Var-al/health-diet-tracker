(function () {
  "use strict";

  function fileToDataUrl(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error("Image read failed"));
      reader.readAsDataURL(file);
    });
  }

  function normalizeText(text) {
    return String(text || "")
      .toLowerCase()
      .replace(/\s+/g, "")
      .replace(/[()\[\],.。:：;；'"`~!@#$%^&*+\\/\\-]/g, "");
  }

  function findBestFoodMatch(name, foods) {
    const target = normalizeText(name);
    if (!target) return null;

    const exact = foods.find((f) => normalizeText(f.name) === target);
    if (exact) return exact;

    const contains = foods.find((f) => normalizeText(f.name).includes(target) || target.includes(normalizeText(f.name)));
    if (contains) return contains;

    return null;
  }

  function getOutputText(responseJson) {
    if (responseJson && typeof responseJson.output_text === "string" && responseJson.output_text) {
      return responseJson.output_text;
    }

    const output = Array.isArray(responseJson?.output) ? responseJson.output : [];
    for (const item of output) {
      const content = Array.isArray(item?.content) ? item.content : [];
      for (const block of content) {
        if ((block?.type === "output_text" || block?.type === "text") && typeof block.text === "string") {
          return block.text;
        }
      }
    }
    return "";
  }

  function parseJsonText(rawText) {
    if (!rawText) return null;
    try {
      return JSON.parse(rawText);
    } catch (error) {
      const matched = rawText.match(/\{[\s\S]*\}/);
      if (!matched) return null;
      try {
        return JSON.parse(matched[0]);
      } catch (secondError) {
        return null;
      }
    }
  }

  async function recognizeMealFromImage(params) {
    const apiKey = String(params?.apiKey || "").trim();
    if (!apiKey) {
      throw new Error("Please input OpenAI API Key first.");
    }

    const imageDataUrl = params?.imageDataUrl;
    if (!imageDataUrl) {
      throw new Error("Please upload an image first.");
    }

    const model = String(params?.model || "gpt-4.1-mini").trim();
    const baseUrl = String(params?.baseUrl || "https://api.openai.com/v1").replace(/\/$/, "");
    const foods = Array.isArray(params?.foods) ? params.foods : [];
    const foodNames = foods.map((f) => f.name).slice(0, 80).join(", ");

    const prompt = [
      "Identify major foods in this meal image and estimate edible grams for each item.",
      "Return simplified Chinese values where possible.",
      "If uncertain, still provide your best estimate with lower confidence.",
      "Prefer matching these known foods when possible: " + foodNames,
      "Output must be strict JSON object only, no markdown code block.",
      "JSON shape: {\"summary\":\"...\",\"items\":[{\"name\":\"...\",\"estimated_grams\":120,\"confidence\":0.82,\"notes\":\"...\"}]}"
    ].join("\n");

    const response = await fetch(baseUrl + "/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + apiKey
      },
      body: JSON.stringify({
        model,
        input: [
          {
            role: "user",
            content: [
              { type: "input_text", text: prompt },
              { type: "input_image", image_url: imageDataUrl, detail: "high" }
            ]
          }
        ],
        text: {
          format: {
            type: "json_object"
          }
        },
        max_output_tokens: 800
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error("Vision request failed: " + response.status + " " + errText.slice(0, 200));
    }

    const payload = await response.json();
    const rawText = getOutputText(payload);
    const parsed = parseJsonText(rawText);
    if (!parsed || !Array.isArray(parsed.items)) {
      throw new Error("Model response cannot be parsed. Please retry.");
    }

    const items = parsed.items
      .map((item) => {
        const detectedName = String(item.name || "").trim();
        const grams = Math.max(1, Number(item.estimated_grams || 0));
        const confidence = Math.min(1, Math.max(0, Number(item.confidence || 0)));
        if (!detectedName) return null;

        const matchedFood = findBestFoodMatch(detectedName, foods);
        const nutrition = matchedFood ? window.AppFoodDb.calcFoodNutrition(matchedFood, grams) : null;

        return {
          detectedName,
          grams,
          confidence,
          notes: String(item.notes || ""),
          matchedFoodId: matchedFood ? matchedFood.id : "",
          matchedFoodName: matchedFood ? matchedFood.name : "",
          nutrition
        };
      })
      .filter(Boolean);

    return {
      summary: String(parsed.summary || ""),
      items
    };
  }

  window.AppVision = {
    fileToDataUrl,
    recognizeMealFromImage
  };
})();
