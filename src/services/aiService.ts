
const apiKey = process.env.GEMINI_API_KEY;

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms));

const fetchWithRetry = async (url: string, options: RequestInit, retries = 5) => {
  let delay = 1000;
  for (let i = 0; i < retries; i++) {
    try {
      const response = await fetch(url, options);
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return await response.json();
    } catch (e) {
      if (i === retries - 1) throw e;
      await sleep(delay);
      delay *= 2;
    }
  }
};

export const enhancePromptAPI = async (basePrompt: string, style: any, resolution: string) => {
  const systemPrompt = `You are an ELITE multimodal AI prompt engineer.
  Input Prompt: "${basePrompt}"
  Requested Style ID: "${style.id}" (${style.name})
  Output Quality: ${resolution}
  Follow these precise steps:
  1. INTENT & ENTITY RECOGNITION: Detect meaning even with broken grammar or mixed languages. 
  CRITICAL CHARACTER RULE: If pop-culture, anime, manhwa, game, or fictional character names are mentioned, DO NOT just pass their names. YOU MUST EXPLICITLY DESCRIBE THEIR CANONICAL PHYSICAL APPEARANCE.
  2. ADAPTIVE STYLING: If Requested Style ID is "auto":
     - If the prompt is about Anime/Manga characters -> FORCE ANIME, MANGA, or STUDIO GHIBLI STYLE.
     - If the prompt is about Korean Webtoons -> FORCE MANHWA STYLE.
     - If the prompt is a normal real-life scenario -> FORCE PHOTOREALISTIC, CINEMATIC, 8K STYLE.
  3. CULTURAL INTELLIGENCE: If Uzbek/regional context exists ("do'ppi", "choyxona"), apply authentic architecture and clothing.
  RULES: Return ONLY ONE FINAL PROMPT in ENGLISH. Keep under 90 words.`;

  try {
    const data = await fetchWithRetry(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: basePrompt }] }],
          systemInstruction: { parts: [{ text: systemPrompt }] }
        })
      }
    );
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || basePrompt;
  } catch (error) {
    return `${basePrompt}, ${style.suffix || ''}, ${resolution} resolution`.trim();
  }
};

export const extractPromptFromImageAPI = async (base64Image: string) => {
  const prompt = `Act as an expert AI image generation prompt engineer. Analyze this image in extreme detail. 
Write a highly detailed, comma-separated prompt that could be used in Midjourney or Imagen to recreate this exact image.
Return ONLY the final English prompt. No introductions, no explanations.`;

  const payload = {
    contents: [{
      parts: [
        { text: prompt },
        { inlineData: { mimeType: "image/jpeg", data: base64Image.split(',')[1] } }
      ]
    }]
  };
  
  try {
    const data = await fetchWithRetry(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
    );
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "Tasvirni o'qib bo'lmadi.";
  } catch(e) {
    throw new Error("Prompt extracting failed.");
  }
};

export const generateImageAPI = async (promptText: string, negPrompt: string, ar: string) => {
  let finalPrompt = promptText;
  if (negPrompt && negPrompt.trim()) {
     finalPrompt += ` \nNEGATIVE PROMPT: Do not include: ${negPrompt}`;
  }
  
  const parameters: any = { sampleCount: 1 };
  if (ar && ar !== '1:1') {
    parameters.aspectRatio = ar;
  }

  // Note: Using a standard stable model name that's likely supported
  const data = await fetchWithRetry(
    `https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-001:predict?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        instances: [{ prompt: finalPrompt }],
        parameters: parameters
      })
    }
  );
  if (!data.predictions || !data.predictions[0]) throw new Error("No image generated.");
  return `data:image/png;base64,${data.predictions[0].bytesBase64Encoded}`;
};

export const enhanceImageAPI = async (base64Image: string, mode: string) => {
  let strictEnhancePrompt = '';
  if (mode === 'face') strictEnhancePrompt = "Strictly restore and sharpen existing pixels of the face. DO NOT change identity.";
  else if (mode === 'restore') strictEnhancePrompt = "Only remove scratches, dust, and visual noise. Upscale resolution.";
  else if (mode === 'relight') strictEnhancePrompt = "Adjust the lighting to make it cinematic. DO NOT change shapes.";
  else if (mode === 'sketch') strictEnhancePrompt = "Transform this rough sketch into a photorealistic 8K masterpiece.";
  else strictEnhancePrompt = "Professional image upscaling algorithm. Increase resolution, fix blur.";

  const payload = {
    contents: [{
      parts: [
        { text: strictEnhancePrompt },
        { inlineData: { mimeType: "image/jpeg", data: base64Image.split(',')[1] } }
      ]
    }],
    generationConfig: { responseModalities: ['IMAGE'] }
  };
  const data = await fetchWithRetry(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
  );
  const b64 = data.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData)?.inlineData?.data;
  if (!b64) throw new Error("Image enhancement failed.");
  return `data:image/jpeg;base64,${b64}`;
};

export const colorizeMangaAPI = async (base64Image: string) => {
  const prompt = `EXACT PIXEL-FOR-PIXEL MATCH: The output's line art must be 100% identical to input. Add vibrant anime colors only.`;
  const payload = {
    contents: [{
      parts: [
        { text: prompt },
        { inlineData: { mimeType: "image/jpeg", data: base64Image.split(',')[1] } }
      ]
    }],
    generationConfig: { responseModalities: ['IMAGE'] }
  };
  const data = await fetchWithRetry(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
  );
  const b64 = data.candidates?.[0]?.content?.parts?.find((p: any) => p.inlineData)?.inlineData?.data;
  if (!b64) return base64Image; 
  return `data:image/jpeg;base64,${b64}`;
};

export const translateMangaTextAPI = async (base64Image: string) => {
  const prompt = `Read ALL text on this manga page and translate them to Uzbek language. Keep names same.`;
  const payload = {
    contents: [{
      parts: [
        { text: prompt },
        { inlineData: { mimeType: "image/jpeg", data: base64Image.split(',')[1] } }
      ]
    }],
  };
  try {
    const data = await fetchWithRetry(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) }
    );
    return data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "Matn topilmadi.";
  } catch(e) {
    return "Tarjima qilib bo'lmadi.";
  }
};
