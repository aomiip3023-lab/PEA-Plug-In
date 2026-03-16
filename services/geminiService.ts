
import { GoogleGenAI, Type } from "@google/genai";

const API_KEY = process.env.API_KEY;

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: API_KEY! });
  }

  async analyzeIssue(description: string) {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analyze the following electricity consumer issue and suggest the most appropriate department and priority (LOW, MEDIUM, HIGH, CRITICAL). 
        
        Available Departments:
        - ENGINEERING: แผนกปฏิบัติการระบบไฟฟ้า (Fixing wires, power outages, physical infrastructure)
        - BILLING: แผนกบริหารรายได้ค่าไฟฟ้า (Bills, payments, excessive charges)
        - METERING: แผนกมิเตอร์และหม้อแปลง (Meter accuracy, meter replacement, transformer issues)
        - CUSTOMER_SERVICE: แผนกบริการลูกค้าสัมพันธ์ (General inquiries, new registration)

        Issue: "${description}"
        
        Return JSON format.`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              department: { type: Type.STRING, description: 'One of: ENGINEERING, BILLING, METERING, CUSTOMER_SERVICE' },
              priority: { type: Type.STRING, description: 'One of: LOW, MEDIUM, HIGH, CRITICAL' },
              summary: { type: Type.STRING, description: 'A short 1-sentence summary of the issue in Thai' },
              reason: { type: Type.STRING, description: 'Brief reasoning for the selection' }
            },
            required: ['department', 'priority', 'summary']
          }
        }
      });

      return JSON.parse(response.text);
    } catch (error) {
      console.error("Gemini Analysis Error:", error);
      return null;
    }
  }

  async generateSummaryReport(tickets: any[]) {
    try {
      const prompt = `Generate a executive summary report (in Thai) based on the following ticket data: ${JSON.stringify(tickets.map(t => ({subject: t.subject, status: t.status, dept: t.assignedDept})))}. Summarize trends and key focus areas for the Provincial Electricity Authority (PEA) management. Use formal Thai.`;
      
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt
      });

      return response.text;
    } catch (error) {
      return "ไม่สามารถสร้างรายงานสรุปได้ในขณะนี้";
    }
  }
}

export const gemini = new GeminiService();
