import { GoogleGenAI } from "@google/genai";
import { DashboardStats, Employee } from "../types";

// Safely get API Key (default to empty string to prevent crash on init, handle error later)
const apiKey = process.env.API_KEY || '';

const ai = new GoogleGenAI({ apiKey });

export const generateAttendanceInsight = async (stats: DashboardStats, employees: Employee[]): Promise<string> => {
  if (!apiKey) return "API Key is missing. Cannot generate insights.";

  const prompt = `
    You are an HR AI assistant for Saggital Infra.
    Analyze the following attendance data for today:
    
    Summary Stats:
    - Checked In: ${stats.checkedIn}
    - Absent: ${stats.absent}
    - On Leave: ${stats.leave}
    - Pending Approval: ${stats.pending}
    
    Absent Employees details:
    ${employees.filter(e => e.status === 'Absent').map(e => `- ${e.name} (${e.department}, Manager: ${e.manager})`).join('\n')}
    
    Provide a concise, professional executive summary (max 3 sentences) regarding the workforce status today. 
    Highlight any anomalies like high absenteeism in a specific team.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text || "No insight generated.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Unable to retrieve AI insights at this moment. Please check your network or API key.";
  }
};