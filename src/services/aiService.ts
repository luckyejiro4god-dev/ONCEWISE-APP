import { Decision, AiAskResponse, ConflictRecord } from '../types';

export async function askInstitutionalMemory(
  question: string,
  records: Decision[],
  orgName: string
): Promise<AiAskResponse> {
  try {
    const res = await fetch('/api/ai/ask', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ question, records, orgName })
    });

    if (!res.ok) {
      throw new Error(`AI Ask request failed with status ${res.status}`);
    }

    const data: AiAskResponse = await res.json();
    return data;
  } catch (err: any) {
    console.error('Error asking memory:', err);
    // Fallback response grounded in local records if network fails
    const qLower = question.toLowerCase();
    const matched = records.filter(
      (r) =>
        r.title.toLowerCase().includes(qLower) ||
        r.summary.toLowerCase().includes(qLower) ||
        r.reasonForDecision.toLowerCase().includes(qLower) ||
        r.department.toLowerCase().includes(qLower)
    );

    if (matched.length === 0) {
      return {
        answer: 'No verified information was found in ONCEWISE.',
        foundVerifiedInfo: false,
        evidenceUsed: []
      };
    }

    const top = matched[0];
    return {
      answer: `According to ONCEWISE verified record "${top.title}" (Ref: ${top.id}, Department: ${top.department}): ${top.reasonForDecision} (Approved by ${top.approvingAuthority}, Effective: ${top.effectiveDate}).`,
      foundVerifiedInfo: true,
      evidenceUsed: matched.slice(0, 2).map((r) => ({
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
    };
  }
}

export async function scanForConflicts(decisions: Decision[]): Promise<Partial<ConflictRecord>[]> {
  try {
    const res = await fetch('/api/ai/analyze-conflicts', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ decisions })
    });

    if (!res.ok) {
      throw new Error(`Conflict analysis request failed with status ${res.status}`);
    }

    const data = await res.json();
    return data.conflicts || [];
  } catch (err) {
    console.error('Error scanning conflicts:', err);
    return [];
  }
}

export async function suggestAffectedGroups(
  title: string,
  summary: string,
  context: string,
  departments: string[]
): Promise<{ affectedDepartments: string[]; affectedRoles: string[]; affectedGroups: string[] }> {
  try {
    const res = await fetch('/api/ai/suggest-affected-groups', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ title, summary, context, departments })
    });

    if (!res.ok) {
      throw new Error('Failed to suggest groups');
    }

    return await res.json();
  } catch (err) {
    console.error('Error suggesting groups:', err);
    return {
      affectedDepartments: [departments[0] || 'Administration'],
      affectedRoles: ['Department Staff'],
      affectedGroups: ['All Members']
    };
  }
}
