/**
 * State for the PO Folder Splitter's visual pipeline, ported from the real tool:
 *   idle → analyzing → splitting → routing → completed, with needs_confirmation (and failed) as exception states.
 *
 * Everything the preview shows comes from one PipelineState, changed only by PipelineEvents. In the real app the
 * sorter dispatches these as work finishes; here previewScript() plays the same events on a timer.
 * The demo data is fictional (customer, PO and folder names).
 */

export type PipelinePhase = 'idle' | 'analyzing' | 'splitting' | 'routing' | 'completed' | 'needs_confirmation' | 'failed';

export type MetaKey = 'customerName' | 'poNumber' | 'lineNumber' | 'partNumber';
export const META_KEYS: MetaKey[] = ['customerName', 'poNumber', 'lineNumber', 'partNumber'];
export const META_LABEL: Record<MetaKey, string> = { customerName: 'Customer', poNumber: 'PO #', lineNumber: 'LN #', partNumber: 'P/N' };

export type PillStatus = 'empty' | 'reading' | 'locked' | 'entered' | 'missing' | 'conflict' | 'confirmed';
export interface MetaPill { value: string; status: PillStatus; note?: string }

export type FileStatus = 'splitting' | 'ready' | 'routing' | 'uploaded' | 'needs_review';
export interface FileCard {
  id: string;
  filename: string;
  category: string;
  pages: number[];
  status: FileStatus;
  flag?: string;
}

export type FolderStatus = 'pending' | 'checking' | 'exists' | 'created' | 'failed';
export interface FolderNode { name: string; status: FolderStatus }

export interface PipelineState {
  phase: PipelinePhase;
  source: { name: string; pageCount: number; sizeMB: number; thumbs: string[]; readDone: number; readTotal: number } | null;
  meta: Record<MetaKey, MetaPill>;
  files: FileCard[];
  flags: { text: string; confirmed: boolean }[];
  route: FolderNode[];
  model?: string;
  result?: { url: string; uploaded: number; path: string };
  error?: string;
}

export type PipelineEvent =
  | { type: 'reset' }
  | { type: 'source'; name: string; pageCount: number; sizeMB: number; thumbs: string[] }
  | { type: 'reading'; done: number; total: number }
  | { type: 'analyzing'; model?: string }
  | { type: 'meta'; key: MetaKey; value: string; status: PillStatus; note?: string }
  | { type: 'files'; files: (Omit<FileCard, 'status'> & { review?: string })[]; status?: FileStatus }
  | { type: 'file_status'; filename: string; status: FileStatus; flag?: string; from?: FileStatus[] }
  | { type: 'route_plan'; nodes: string[] }
  | { type: 'folder'; index: number; status: FolderStatus }
  | { type: 'phase'; phase: PipelinePhase }
  | { type: 'completed'; url: string; uploaded: number; path: string };

// ---------- shared helpers (from the tool's shared package) ----------

const CATEGORY_LABEL: Record<string, string> = {
  Customer_PO: 'Customer PO',
  Traveler: 'Traveler',
  Material: 'Material',
  Services: 'Services',
  Hardware: 'Hardware',
  Inspection_Reports: 'Inspection Reports',
  First_Article_and_Inspection_Reports: 'First Article & Inspection',
  Non_Conformance_Reports: 'Non-Conformance',
  Shipping_Pack_List: 'Shipping / Pack List',
  Unclassified_Doc: 'Unclassified',
};
export const categoryLabel = (key: string): string => CATEGORY_LABEL[key] ?? key;

/** [1,2,3,5] → "1–3, 5" */
export function formatPageList(pages: number[]): string {
  const sorted = [...new Set(pages)].sort((a, b) => a - b);
  const runs: string[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const start = sorted[i];
    while (i + 1 < sorted.length && sorted[i + 1] === sorted[i] + 1) i++;
    runs.push(sorted[i] === start ? String(start) : `${start}–${sorted[i]}`);
  }
  return runs.join(', ');
}

// ---------- reducer ----------

const emptyMeta = (): Record<MetaKey, MetaPill> => ({
  customerName: { value: '', status: 'empty' },
  poNumber: { value: '', status: 'empty' },
  lineNumber: { value: '', status: 'empty' },
  partNumber: { value: '', status: 'empty' },
});

export const initialPipeline = (): PipelineState => ({ phase: 'idle', source: null, meta: emptyMeta(), files: [], flags: [], route: [] });

function hasOpenIssues(s: PipelineState): boolean {
  const meta = META_KEYS.filter((k) => s.meta[k].status === 'conflict' || (s.meta[k].status === 'missing' && k !== 'customerName') || (k !== 'customerName' && !s.meta[k].value.trim()));
  const files = s.files.filter((f) => f.status === 'needs_review');
  const flags = s.flags.filter((f) => !f.confirmed);
  return meta.length + files.length + flags.length > 0;
}

/** After any change during review: needs_confirmation while something is open, otherwise splitting (ready to route). */
function settle(s: PipelineState): PipelineState {
  if (s.phase !== 'splitting' && s.phase !== 'needs_confirmation') return s;
  return { ...s, phase: hasOpenIssues(s) ? 'needs_confirmation' : 'splitting' };
}

export function pipelineReducer(s: PipelineState, e: PipelineEvent): PipelineState {
  switch (e.type) {
    case 'reset':
      return initialPipeline();
    case 'source':
      return { ...initialPipeline(), meta: s.meta, source: { name: e.name, pageCount: e.pageCount, sizeMB: e.sizeMB, thumbs: e.thumbs, readDone: e.pageCount, readTotal: e.pageCount } };
    case 'reading':
      return { ...s, source: s.source ? { ...s.source, readDone: e.done, readTotal: e.total } : s.source };
    case 'analyzing':
      return {
        ...s, phase: 'analyzing', model: e.model, files: [], flags: [], route: [], result: undefined, error: undefined,
        meta: Object.fromEntries(META_KEYS.map((k) => [k, s.meta[k].status === 'entered' ? s.meta[k] : { value: '', status: 'reading' }])) as PipelineState['meta'],
      };
    case 'meta':
      return settle({ ...s, meta: { ...s.meta, [e.key]: { value: e.value, status: e.status, note: e.note } } });
    case 'files': {
      const prev = new Map(s.files.map((f) => [f.filename, f]));
      return settle({
        ...s,
        phase: s.phase === 'analyzing' || s.phase === 'idle' ? 'splitting' : s.phase,
        files: e.files.map(({ review, ...f }) => {
          const before = prev.get(f.filename);
          if (review && !(before?.status === 'ready' && before.flag === review)) return { ...f, flag: review, status: 'needs_review' as const };
          return { ...f, flag: review ?? f.flag, status: e.status ?? (before && before.status !== 'needs_review' ? before.status : 'splitting') };
        }),
      });
    }
    case 'file_status':
      return settle({
        ...s,
        files: s.files.map((f) => (f.filename === e.filename && (!e.from || e.from.includes(f.status)) ? { ...f, status: e.status, flag: e.flag ?? f.flag } : f)),
      });
    case 'route_plan': {
      const same = s.route.length === e.nodes.length && s.route.every((n, i) => n.name === e.nodes[i]);
      return same ? s : { ...s, route: e.nodes.map((name) => ({ name, status: 'pending' })) };
    }
    case 'folder':
      return { ...s, route: s.route.map((n, i) => (i === e.index ? { ...n, status: e.status } : n)) };
    case 'phase':
      return e.phase === 'routing'
        ? { ...s, phase: 'routing', error: undefined, route: s.route.map((n) => ({ ...n, status: 'pending' })), files: s.files.map((f) => (f.status === 'uploaded' ? f : { ...f, status: 'ready' })) }
        : settle({ ...s, phase: e.phase });
    case 'completed':
      return { ...s, phase: 'completed', result: { url: e.url, uploaded: e.uploaded, path: e.path } };
  }
}

/** Index of the active step in the stage rail: Scan, Analyze, Split, Route, Done. */
export function railStep(s: PipelineState): number {
  switch (s.phase) {
    case 'idle': return 0;
    case 'analyzing': return 1;
    case 'splitting':
    case 'needs_confirmation': return 2;
    case 'routing':
    case 'failed': return 3;
    case 'completed': return 4;
  }
}

/** Non-blocking flags for the summary card: document types worth a second look. */
export function notableFiles(files: Pick<FileCard, 'category' | 'filename'>[]): string[] {
  const out: string[] = [];
  if (files.some((f) => f.category === 'Non_Conformance_Reports')) out.push('Non-conformance report included');
  const unc = files.filter((f) => f.category === 'Unclassified_Doc').length;
  if (unc) out.push(`${unc} unclassified document${unc === 1 ? '' : 's'}`);
  return out;
}

/** A demo run of the whole pipeline: the same script as the tool's "Watch a preview", with fictional data. */
export function previewScript(): { at: number; event: PipelineEvent }[] {
  const po = 'P010428';
  const base = `${po}_Line-02_`;
  const files: Omit<FileCard, 'status'>[] = [
    { id: 'p1', filename: `${base}Customer_PO.pdf`, category: 'Customer_PO', pages: [1, 2, 3, 4, 5] },
    { id: 'p2', filename: `${base}Traveler.pdf`, category: 'Traveler', pages: [6, 7, 8] },
    { id: 'p3', filename: `${base}Material.pdf`, category: 'Material', pages: [9, 10] },
    { id: 'p4', filename: `${base}Services_01.pdf`, category: 'Services', pages: [11] },
    { id: 'p5', filename: `${base}Services_02.pdf`, category: 'Services', pages: [12, 13] },
    { id: 'p6', filename: `${base}Hardware.pdf`, category: 'Hardware', pages: [14] },
    { id: 'p7', filename: `${base}Non_Conformance_Reports.pdf`, category: 'Non_Conformance_Reports', pages: [15] },
    { id: 'p8', filename: `${base}Shipping_Pack_List.pdf`, category: 'Shipping_Pack_List', pages: [16, 17, 18] },
  ];
  const route = ['Sample Shop Drive', 'Customers', 'Northwind Aerospace', 'Purchase Orders', po, `${po} - Line 02, 4471020-2`];
  const out: { at: number; event: PipelineEvent }[] = [];
  let t = 0;
  const at = (dt: number, event: PipelineEvent) => { t += dt; out.push({ at: t, event }); };
  at(0, { type: 'reset' });
  at(200, { type: 'source', name: 'PO-folder-scan.pdf', pageCount: 18, sizeMB: 6.4, thumbs: [] });
  for (let p = 1; p <= 18; p++) at(70, { type: 'reading', done: p, total: 18 });
  at(600, { type: 'analyzing', model: 'Gemini' });
  at(3400, { type: 'meta', key: 'customerName', value: 'Northwind Aerospace', status: 'locked' });
  at(600, { type: 'meta', key: 'poNumber', value: po, status: 'locked' });
  at(500, { type: 'meta', key: 'lineNumber', value: '02', status: 'locked' });
  at(500, { type: 'meta', key: 'partNumber', value: '4471020-2', status: 'locked' });
  for (let k = 1; k <= files.length; k++) at(k === 1 ? 700 : 280, { type: 'files', files: files.slice(0, k), status: 'splitting' });
  for (const f of files) at(300, { type: 'file_status', filename: f.filename, status: 'ready' });
  at(500, { type: 'route_plan', nodes: route });
  at(1100, { type: 'phase', phase: 'routing' });
  route.forEach((_, i) => {
    at(260, { type: 'folder', index: i, status: 'checking' });
    at(380, { type: 'folder', index: i, status: i >= 4 ? 'created' : 'exists' });
  });
  for (const f of files) {
    at(250, { type: 'file_status', filename: f.filename, status: 'routing' });
    at(850, { type: 'file_status', filename: f.filename, status: 'uploaded' });
  }
  at(600, { type: 'completed', url: '#', uploaded: files.length, path: route.join(' / ') });
  return out;
}
