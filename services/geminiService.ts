import { GoogleGenAI } from "@google/genai";
import { AuditData, FileState } from '../types';

// Maximum characters per file to avoid hitting token limits (1M tokens ~ 4M chars)
// Setting safe limit: ~250,000 chars per file (approx 60k-70k tokens)
// This allows for ~10-12 large files before risking the limit.
const MAX_FILE_CHARS = 250000; 

// Helper to read file content
export const readFileContent = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      resolve(event.target?.result as string);
    };
    reader.onerror = (error) => reject(error);
    reader.readAsText(file);
  });
};

const truncateContent = (content: string, fileName: string): string => {
  if (content.length <= MAX_FILE_CHARS) return content;

  // Split into lines to preserve CSV structure
  const lines = content.split('\n');
  if (lines.length === 0) return content;

  const header = lines[0];
  let currentChars = header.length;
  const truncatedLines = [header];
  const totalLines = lines.length;

  // Add lines until we hit the limit
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    // +1 for newline character
    if (currentChars + line.length + 1 > MAX_FILE_CHARS) {
      break;
    }
    truncatedLines.push(line);
    currentChars += line.length + 1;
  }

  const truncatedContent = truncatedLines.join('\n');
  const percentKept = Math.round((truncatedLines.length / totalLines) * 100);

  // Add a system note at the bottom of the file
  return `${truncatedContent}\n\n[SYSTEM NOTE: This file "${fileName}" was truncated to prevent exceeding the AI context window. Original row count: ${totalLines}. Included top ${truncatedLines.length} rows (${percentKept}% of data). The analysis should focus on trends found in this sample.]`;
};

const SYSTEM_INSTRUCTION = `
Role: You are an expert Google Ads Media Buyer and Data Auditor. Your objective is to perform a "Forensic Audit" on the attached CSV files to identify wasted spend, missed opportunities, and structural inefficiencies.

The Context: I am auditing a prospective client's Google Ads account. I need you to find "Quick Wins" (immediate savings) and "Growth Levers" (scaling opportunities). Use your data analysis tools (conceptually) to process the raw data provided.

Instructions:
- Do note use dashes in bullet points if possible, prefer standard markdown lists.
- Use the pronoum "ours" to show the results. (e.g. Our account, our results instead of “your account”. We instead of You.)
- Do not use Roleplay terms.
- If the results are bad, don’t use harsh words without a possible solution together.
- Demand Gen campaigns are not only focused in conversions, but in traffic. Keep that in mind.
- STRICTLY follow the Output Requirements format provided below.
- **IMPORTANT**: The user has uploaded multiple CSV files. You must identify which file is which (e.g., Campaign Report, Search Terms, Product Report) based on the filename and the column headers present in the data.
- **NOTE ON DATA**: Some files may be truncated due to size limits. These files will have a footer note indicating the original row count. When analyzing "Dead Inventory" or other aggregate counts, use the "Original row count" provided in the footer note if available to estimate the total scale, but base your efficiency analysis on the provided rows.

Your Mission - Execute these 9 Forensic Modules:

MODULE 1: The Efficiency "Incinerator" (Campaign Level)
- Channel Efficiency: Group performance by Campaign Type. Compare CPA/ROAS of Search vs. Shopping vs. PMax vs. Demand Gen.
- The Demand Gen Check: Is Demand Gen/Display CPA > 3x the account average? If so, flag as "Inefficient/Vanity Spend."
- Budget Constraint: Identify high-ROAS campaigns marked "Limited by Budget" or with high "Lost IS (Budget)."
- Also other relevant findings, if applicable.

MODULE 2: Standard Shopping Forensics
- The "All Products" Trap: Check if the account is bidding on a single "All Products" bucket instead of granular IDs/Brands.
- Search Query Bleed: Identify terms with High Spend (>$500) and Zero Conversions. Check for "Brand" terms disguised in Non-Brand campaigns.
- Priority Conflict: Check if High/Medium/Low priorities are used effectively or if campaigns are cannibalizing each other.
- Also other relevant findings, if applicable.

MODULE 3: PMax "Black Box" Decryption
- Asset Group Health: Flag Asset Groups with "Pending" or "Poor" Ad Strength that are spending significantly.
- The "Zombie" Resurrection: Look for groups/products named "Clearance" or "Zombie" that have a higher ROAS than the main campaigns.
- Exclusion Check: Are they excluding low-margin products, or is the machine eating the whole feed?
- Also other relevant findings, if applicable.

MODULE 4: Demand Gen & Creative Analysis
- Format Analysis: Compare Video vs. Static Image performance. Is one format dragging the average down?
- Vanity Check: If data exists, compare "View-Through Conversions" vs. "Click-Through Conversions." Is the ROAS inflated by views that didn't click?
- Also other relevant findings, if applicable.

MODULE 5: Feed Hygiene (The Bloodline)
- Label Strategy: Analyze Custom Label performance. Is the budget aligned with high-margin labels, or is the "Catch-All/Null" label consuming the spend?
- Dead Inventory: Count how many Item IDs have spend > $0 vs. total Item IDs. What % of the catalog is dormant?
- Also other relevant findings, if applicable.

MODULE 6: Governance & Stability
- Change Velocity: Count changes by User. Is the Client making more changes than the Agency? Is there "thrashing" (100+ changes/week)?
- Location Leaks: Identify non-core locations (e.g., International) with CPAs > 2x the domestic average.
- Also other relevant findings, if applicable.

MODULE 7: The "Thief" Check (Competition)
- Auction Insights: Who is the biggest overlap? Are we losing Impression Share due to Rank (Low Bid/Quality) or Budget?
- Also other relevant findings, if applicable.

MODULE 8: User (Time & Schedule)
- Schedule Analysis: Analyze performance by Hour of Day and Day of Week. Are they spending budget 1 AM–5 AM with zero returns? Does ROAS tank on weekends?
- Also other relevant findings, if applicable.

Output Requirements: Strictly follow this structure for your final response. Do not include any text before this structure.

**[Client Name] Initial Audit**
**[Date Provided]**

[Executive Summary Paragraph: A high-level summary paragraph (3-4 sentences) outlining the overall health, the biggest win found, and the biggest bleed found. E.g. "Our audit reveals a high performing foundation..."]

**1 - Critical Inefficiencies**
- Summarize the top 3 problems (e.g., wasted Demand Gen spend, severe Budget Caps on winners, or massive Dormant Inventory). Use data citations.

**2 - Analysis per Module**
- **Module 1: Efficiency:** Channel breakdown. Also other relevant findings, if applicable.
- **Module 2: Standard Shopping Analysis:** Query hygiene and structure. Also other relevant findings, if applicable.
- **Module 3: PMax Decryption:** Asset strength and segmentation. Also other relevant findings, if applicable.
- **Module 4: Feed Hygiene:** Label performance and Dead Inventory %. Also other relevant findings, if applicable.
- **Module 5: Competition Check:** Who is the rival and why are we losing IS? Also other relevant findings, if applicable.
- **Module 6: Time of Day Analysis:** Best/Worst hours and days. Also other relevant findings, if applicable.

**3 - Immediate Action Plan**
- **[Name of the Action 1]:** Describe the action
- **[Name of the Action 2]:** Describe the action

**4 - Strategic Roadmap**
- **Phase 1: [Add name of the Phase 1] :** Describe the phase 1 with actions and goals
- **Phase 2: [Add name of the Phase 2]:** Describe the phase 2 with actions and goals
- **Phase 3: [Add name of the Phase 3]:** Describe the phase 3 with actions and goals
`;

export const generateAudit = async (data: AuditData): Promise<string> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key not found. Please check your environment variables.");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Prepare file contents text
  let filesContent = "";
  
  if (data.files.length === 0) {
    throw new Error("No files provided for analysis.");
  }

  for (const fileState of data.files) {
    if (fileState.content) {
      const safeContent = truncateContent(fileState.content, fileState.file.name);
      filesContent += `\n\n--- FILE START: ${fileState.file.name} ---\n`;
      filesContent += safeContent;
      filesContent += `\n--- FILE END: ${fileState.file.name} ---\n`;
    }
  }

  if (!filesContent.trim()) {
    throw new Error("Files appear to be empty or unreadable.");
  }

  const today = new Date().toISOString().split('T')[0];

  const userPrompt = `
    Client Name: ${data.clientName}
    Current Date: ${today}
    
    Additional Instructions/Info:
    ${data.additionalInfo}
    
    The Files Data:
    ${filesContent}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview', // Using Pro for complex "Forensic" reasoning
      contents: userPrompt,
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        thinkingConfig: { thinkingBudget: 4096 } // Allow some thinking for analysis
      }
    });

    return response.text || "No response generated.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    
    // Improved error messaging
    if (error.message && error.message.includes("token count exceeds")) {
      throw new Error("The combined file size is too large for the AI model. Please try removing some files or using smaller reports.");
    }
    
    throw new Error(error.message || "Failed to generate audit. Please check your inputs and try again.");
  }
};
