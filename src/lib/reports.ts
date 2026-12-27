import type { CitizenReport, CitizenReportInput } from '../types';

const STORAGE_KEY = 'nineveh_afforestation_reports_v1';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export function isSupabaseConfigured(): boolean {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY && SUPABASE_URL.startsWith('http'));
}

function readLocalReports(): CitizenReport[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CitizenReport[]) : [];
  } catch {
    return [];
  }
}

function writeLocalReports(reports: CitizenReport[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(reports));
  } catch {
    // Ignore storage quota or privacy mode errors
  }
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `local-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export async function loadCitizenReports(): Promise<CitizenReport[]> {
  const localReports = readLocalReports();

  if (!isSupabaseConfigured()) {
    return localReports;
  }

  try {
    const url = `${SUPABASE_URL!.replace(/\/$/, '')}/rest/v1/citizen_reports?select=*&order=created_at.desc&limit=100`;
    const res = await fetch(url, {
      headers: {
        apikey: SUPABASE_ANON_KEY!,
        Authorization: `Bearer ${SUPABASE_ANON_KEY!}`,
      },
    });
    if (!res.ok) {
      throw new Error(`Supabase GET failed: ${res.status}`);
    }
    const remoteRows = (await res.json()) as CitizenReport[];
    const remoteTagged = remoteRows.map((row) => ({ ...row, source: 'supabase' as const }));
    const remoteIds = new Set(remoteTagged.map((r) => r.id));
    // Keep unsynced local reports visible alongside remote rows
    const merged = [...localReports.filter((r) => !remoteIds.has(r.id)), ...remoteTagged];
    return merged.sort((a, b) => b.created_at.localeCompare(a.created_at));
  } catch {
    return localReports;
  }
}

export async function submitCitizenReport(
  input: CitizenReportInput
): Promise<{ report: CitizenReport; syncedToSupabase: boolean }> {
  const now = new Date().toISOString();
  const baseReport: CitizenReport = {
    id: generateId(),
    district_name: input.district_name.trim(),
    site_type: input.site_type,
    water_nearby: input.water_nearby,
    description: input.description.trim(),
    lat: Number(input.lat.toFixed(6)),
    lng: Number(input.lng.toFixed(6)),
    status: 'pending',
    created_at: now,
    source: 'local',
  };

  if (isSupabaseConfigured()) {
    try {
      const url = `${SUPABASE_URL!.replace(/\/$/, '')}/rest/v1/citizen_reports`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          apikey: SUPABASE_ANON_KEY!,
          Authorization: `Bearer ${SUPABASE_ANON_KEY!}`,
          'Content-Type': 'application/json',
          Prefer: 'return=representation',
        },
        body: JSON.stringify({
          district_name: baseReport.district_name,
          site_type: baseReport.site_type,
          water_nearby: baseReport.water_nearby,
          description: baseReport.description,
          lat: baseReport.lat,
          lng: baseReport.lng,
          status: 'pending',
        }),
      });
      if (res.ok) {
        const rows = (await res.json()) as CitizenReport[];
        const saved: CitizenReport = {
          ...(rows[0] ?? baseReport),
          source: 'supabase',
        };
        const existing = readLocalReports();
        writeLocalReports([saved, ...existing].slice(0, 50));
        return { report: saved, syncedToSupabase: true };
      }
    } catch {
      // Fall through cleanly to localStorage fallback
    }
  }

  const existing = readLocalReports();
  writeLocalReports([baseReport, ...existing].slice(0, 50));
  return { report: baseReport, syncedToSupabase: false };
}

export function clearLocalReport(id: string): CitizenReport[] {
  const next = readLocalReports().filter((r) => r.id !== id);
  writeLocalReports(next);
  return next;
}
