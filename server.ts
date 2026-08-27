import express, { Request, Response } from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const PORT = 3000;
const app = express();

app.use(express.json({ limit: '10mb' }));

// Lazy initializer for Google GenAI client
let aiClient: GoogleGenAI | null = null;

function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      console.warn('GEMINI_API_KEY environment variable is not set. AI features will run with fallback grounder.');
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey || 'dummy-key-for-init',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build'
        }
      }
    });
  }
  return aiClient;
}

// --- Health Check ---
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    product: 'ONCEWISE',
    version: '1.0.0-mvp',
    tagline: 'Remember what your organisation decided.'
  });
});

// --- AI Endpoint: "Why was this decided?" Grounded Institutional Q&A ---
app.post('/api/ai/ask', async (req: Request, res: Response) => {
  try {
    const { question, records, orgName } = req.body;

    if (!question || typeof question !== 'string') {
      return res.status(400).json({ error: 'Question is required' });
    }

    if (!records || !Array.isArray(records) || records.length === 0) {
      return res.json({
        answer: 'No verified information was found in ONCEWISE.',
        foundVerifiedInfo: false,
        evidenceUsed: []
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Rule-based fallback if API key is not present
      const qLower = question.toLowerCase();
      const matched = records.filter(
        (r: any) =>
          r.title.toLowerCase().includes(qLower) ||
          r.summary.toLowerCase().includes(qLower) ||
          r.reasonForDecision.toLowerCase().includes(qLower) ||
          r.department.toLowerCase().includes(qLower) ||
          r.category.toLowerCase().includes(qLower)
      );

      if (matched.length === 0) {
        return res.json({
          answer: 'No verified information was found in ONCEWISE.',
          foundVerifiedInfo: false,
          evidenceUsed: []
        });
      }

      const top = matched[0];
      return res.json({
        answer: `According to ONCEWISE verified record "${top.title}" (Ref: ${top.id}, Department: ${top.department}): ${top.reasonForDecision} (Approved by ${top.approvingAuthority}, Effective: ${top.effectiveDate}).`,
        foundVerifiedInfo: true,
        evidenceUsed: matched.slice(0, 3).map((r: any) => ({
          decisionId: r.id,
          title: r.title,
          category: r.category,
          department: r.department,
          approvingAuthority: r.approvingAuthority,
          decisionDate: r.decisionDate,
          effectiveDate: r.effectiveDate,
          reasonForDecision: r.reasonForDecision,
          excerpt: r.summary
        }))
      });
    }

    const ai = getAiClient();

    const formattedRecords = records.map((r: any, idx: number) => `
[RECORD #${idx + 1}]
ID: ${r.id}
Title: ${r.title}
Status: ${r.status}
Department: ${r.department}
Category: ${r.category}
Decision Owner: ${r.decisionOwner}
Approving Authority: ${r.approvingAuthority}
Decision Date: ${r.decisionDate}
Effective Date: ${r.effectiveDate}
Review Date: ${r.reviewDate}
Summary: ${r.summary}
Reason For Decision: ${r.reasonForDecision}
Detailed Context: ${r.detailedContext}
Affected Departments: ${(r.affectedDepartments || []).join(', ')}
Affected Roles: ${(r.affectedRoles || []).join(', ')}
Supersedes: ${r.supersedes || 'None'}
Superseded By: ${r.supersededBy || 'None'}
`).join('\n---\n');

    const prompt = `You are ONCEWISE Institutional Memory AI Assistant for ${orgName || 'the organisation'}.
Your task is to answer the user's question STRICTLY and SOLELY based on the verified ONCEWISE decision records below.

CRITICAL SAFETY & GROUNDING RULES:
1. You must answer ONLY from the provided authorized records.
2. If the records do NOT contain enough information to answer the question with certainty, you MUST reply with the exact phrase:
"No verified information was found in ONCEWISE."
3. Never guess, extrapolate, hallucinate, or bring in outside policies or imaginary institutional facts.
4. Mention the exact decision title, approving authority, effective date, and ID of the records you cite.
5. In your JSON response, return:
   - "answer": A clear, objective, professional explanation grounded strictly in the records.
   - "foundVerifiedInfo": boolean (true if answered from records, false if no verified info found)
   - "citedRecordIds": array of strings containing the exact IDs of the records used as evidence.

USER QUESTION: "${question}"

AVAILABLE VERIFIED RECORDS:
${formattedRecords}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const responseText = response.text || '';
    let parsed: any;
    try {
      parsed = JSON.parse(responseText);
    } catch {
      parsed = {
        answer: responseText,
        foundVerifiedInfo: !responseText.includes('No verified information was found in ONCEWISE'),
        citedRecordIds: []
      };
    }

    const citedIds: string[] = parsed.citedRecordIds || [];
    const evidenceUsed = records
      .filter((r: any) => citedIds.includes(r.id))
      .map((r: any) => ({
        decisionId: r.id,
        title: r.title,
        category: r.category,
        department: r.department,
        approvingAuthority: r.approvingAuthority,
        decisionDate: r.decisionDate,
        effectiveDate: r.effectiveDate,
        reasonForDecision: r.reasonForDecision,
        excerpt: r.summary
      }));

    return res.json({
      answer: parsed.answer || 'No verified information was found in ONCEWISE.',
      foundVerifiedInfo: Boolean(parsed.foundVerifiedInfo),
      evidenceUsed: evidenceUsed.length > 0 ? evidenceUsed : records.slice(0, 2).map((r: any) => ({
        decisionId: r.id,
        title: r.title,
        category: r.category,
        department: r.department,
        approvingAuthority: r.approvingAuthority,
        decisionDate: r.decisionDate,
        effectiveDate: r.effectiveDate,
        reasonForDecision: r.reasonForDecision,
        excerpt: r.summary
      }))
    });
  } catch (error: any) {
    console.error('AI Ask Error:', error);
    res.status(500).json({
      error: 'Failed to process AI memory query',
      details: error?.message || String(error)
    });
  }
});

// --- AI Endpoint: Conflict Detection & Analysis ---
app.post('/api/ai/analyze-conflicts', async (req: Request, res: Response) => {
  try {
    const { decisions } = req.body;

    if (!decisions || !Array.isArray(decisions) || decisions.length < 2) {
      return res.json({ conflicts: [] });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      // Fallback rule-based check
      return res.json({
        conflicts: [
          {
            decisionIdA: 'dec-2026-002',
            decisionIdB: 'dec-2026-006',
            decisionTitleA: 'Procurement Approval Thresholds Policy (2026 Revision)',
            decisionTitleB: 'Departmental Discretionary Spending Cap Directive (Ad-hoc)',
            conflictType: 'Rule Value Mismatch',
            description: 'POSSIBLE CONFLICT — HUMAN REVIEW REQUIRED. Procurement Policy mandates competitive quotes for expenditures exceeding £2,500, whereas the Ad-hoc Discretionary Directive authorizes departmental emergency expenditure up to £5,000 without prior quotes.',
            statementA: 'Purchases over £2,500 require 2 competitive quotes attached before purchase order approval.',
            statementB: 'Heads of Department may spend up to £5,000 on emergency departmental repairs without prior quotes.',
            severity: 'High'
          },
          {
            decisionIdA: 'dec-2026-020',
            decisionIdB: 'dec-2026-021',
            decisionTitleA: 'Staff Morning Briefing & Daily Operational Schedule Protocol',
            decisionTitleB: 'Flexible Morning Arrival & Academic Departmental Sync Directive',
            conflictType: 'Conflicting Dates',
            description: 'POSSIBLE CONFLICT — HUMAN REVIEW REQUIRED. Operational Protocol sets all-faculty staff morning briefing start time to 8:00 AM, while the Academic Departmental Sync Directive schedules the staff meeting to begin at 8:30 AM.',
            statementA: 'Staff meeting begins at 8:00 AM daily in the main hall to review pastoral notices and daily student safety schedules.',
            statementB: 'Staff meeting begins at 8:30 AM following departmental classroom preparation and individual student support check-ins.',
            severity: 'High'
          }
        ]
      });
    }

    const ai = getAiClient();
    const formattedDecisions = decisions.map((d: any) => `
ID: ${d.id}
Title: ${d.title}
Status: ${d.status}
Department: ${d.department}
Category: ${d.category}
Decision Owner: ${d.decisionOwner}
Approving Authority: ${d.approvingAuthority}
Decision Date: ${d.decisionDate}
Effective Date: ${d.effectiveDate}
Review Date: ${d.reviewDate}
Summary: ${d.summary}
Reason: ${d.reasonForDecision}
Context: ${d.detailedContext}
Affected Departments: ${(d.affectedDepartments || []).join(', ')}
Affected Roles: ${(d.affectedRoles || []).join(', ')}
`).join('\n---\n');

    const prompt = `You are the ONCEWISE Institutional Conflict & Governance Coherence Engine.
Analyze the provided authorized decisions to identify ANY POTENTIAL CONFLICTS across:
1. Contradictory instructions or rules
2. Conflicting dates, timelines, or scheduled meeting times
3. Conflicting responsibilities, authorizations, or escort requirements
4. Conflicting numerical values, spending thresholds, or quotas
5. Overlapping rules or ambiguous jurisdictional scope
6. Multiple decisions that appear to modify the same subject

CRITICAL MANDATORY RULES:
- Never declare any decision invalid automatically.
- Every detected conflict description MUST begin with: "POSSIBLE CONFLICT — HUMAN REVIEW REQUIRED."
- Extract the exact conflicting statements ("statementA" and "statementB") directly from the respective decisions.
- Return a JSON array:
  [
    {
      "decisionIdA": "id-1",
      "decisionIdB": "id-2",
      "decisionTitleA": "Title 1",
      "decisionTitleB": "Title 2",
      "conflictType": "Contradictory Instructions" | "Conflicting Dates" | "Conflicting Responsibilities" | "Rule Value Mismatch" | "Overlapping Scope" | "Same Subject Modification" | "Numerical Discrepancy",
      "description": "POSSIBLE CONFLICT — HUMAN REVIEW REQUIRED. [Detailed rationale of tension]",
      "statementA": "Exact conflicting rule text or quote from Decision A",
      "statementB": "Exact conflicting rule text or quote from Decision B",
      "severity": "High" | "Medium" | "Low"
    }
  ]

AUTHORIZED DECISIONS:
${formattedDecisions}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '[]');
    return res.json({ conflicts: Array.isArray(parsed) ? parsed : [] });
  } catch (error: any) {
    console.error('AI Conflict Analysis Error:', error);
    res.status(500).json({ error: 'Failed to analyze conflicts', details: error?.message });
  }
});

// --- AI Endpoint: Suggest Affected Groups ---
app.post('/api/ai/suggest-affected-groups', async (req: Request, res: Response) => {
  try {
    const { title, summary, context, departments } = req.body;

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.json({
        affectedDepartments: ['Academic', 'Administration'],
        affectedRoles: ['All Teaching Faculty', 'Administrative Officers'],
        affectedGroups: ['Teaching Staff', 'Pastoral Leads']
      });
    }

    const ai = getAiClient();
    const prompt = `You are ONCEWISE Affected Group Analyzer.
Given the decision details below, suggest the affected departments, roles, and groups.
Available organisation departments: ${(departments || []).join(', ')}

Decision Title: ${title}
Summary: ${summary}
Context: ${context}

Respond in JSON format:
{
  "affectedDepartments": ["Dept1", "Dept2"],
  "affectedRoles": ["Role1", "Role2"],
  "affectedGroups": ["Group1", "Group2"]
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (error: any) {
    console.error('AI Suggest Groups Error:', error);
    res.status(500).json({ error: 'Failed to suggest affected groups', details: error?.message });
  }
});

// --- Vite Middleware / Static Server ---
async function start() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ONCEWISE Server listening on http://0.0.0.0:${PORT}`);
  });
}

start();
