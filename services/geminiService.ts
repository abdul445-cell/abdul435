
import { GoogleGenAI, Type } from "@google/genai";
import { Sale } from "../types";

export const getAIInsights = async (sales: Sale[]) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const salesSummary = sales.map(s => ({
    product: s.productName,
    cat: s.category,
    qty: s.quantity,
    total: s.total,
    date: s.date.split('T')[0]
  }));

  const prompt = `
    Analyze the following sales data and provide a concise business insight report in Indonesian.
    Identify:
    1. Top performing products/categories.
    2. Sales trends.
    3. Three actionable recommendations to increase revenue.
    
    Data: ${JSON.stringify(salesSummary)}
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        temperature: 0.7,
        topP: 0.95,
      },
    });

    return response.text;
  } catch (error) {
    console.error("AI Insights Error:", error);
    return "Maaf, sistem AI sedang tidak dapat memberikan analisis saat ini.";
  }
};
