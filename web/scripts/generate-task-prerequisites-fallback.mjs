// Genera src/data/taskPrerequisitesFallback.json: mapa de requisitos previos
// (taskId -> taskIds) para las misiones en las que json.tarkov.dev deja
// `taskRequirements` vacío.
//
// Desde EFT 1.4 muchas misiones pasaron a desbloquearse por variables globales
// o diálogos (`otherRequirements`), por lo que la API ya no expone qué misiones
// son requisito. Este script combina:
//   1. La wiki de Escape from Tarkov (campo `previous` del infobox), que refleja
//      los cambios recientes (alternativas "A o B").
//   2. Los snapshots offline del repo (tasks-fallback-es.json y
//      tasks-fallback-seasonal-es.json), capturados antes de la migración y con
//      el grafo completo, para las misiones que la wiki aún no documenta.
//
// Uso: node web/scripts/generate-task-prerequisites-fallback.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(here, '../src/data');

const MODES = [
  { key: 'regular', apiMode: 'regular', snapshot: 'tasks-fallback-es.json' },
  { key: 'seasonal', apiMode: 'pvp-season', snapshot: 'tasks-fallback-seasonal-es.json' },
];

async function fetchJson(url, options) {
  const res = await fetch(url, options);
  if (!res.ok) throw new Error(`${url} -> HTTP ${res.status}`);
  return res.json();
}

function wikiTitleOf(task) {
  const match = (task.wikiLink ?? '').match(/escapefromtarkov\.fandom\.com\/wiki\/([^?#]+)/);
  if (!match) return null;
  return decodeURIComponent(match[1]).replace(/_/g, ' ');
}

function normalizeTitleKey(title) {
  return title.trim().toLowerCase().replace(/\s+/g, ' ');
}

function fallbackTitleKey(title) {
  // "Immunity (quest)" -> "immunity"
  return normalizeTitleKey(title.replace(/\s*\([^)]*\)\s*$/, ''));
}

async function loadWikiPrevious(liveTasksByMode) {
  const allTasks = Object.values(liveTasksByMode).flat();
  const titleToNames = new Map();
  const requestTitles = new Map(); // normalized key -> título original (con mayúsculas)
  for (const task of allTasks) {
    const title = wikiTitleOf(task);
    if (!title) continue;
    const key = normalizeTitleKey(title);
    if (!titleToNames.has(key)) titleToNames.set(key, new Set());
    titleToNames.get(key).add(task.normalizedName);
    if (!requestTitles.has(key)) requestTitles.set(key, title);
  }
  const titles = [...requestTitles.values()];

  const aliasToRequested = new Map();
  /** clave normalizada -> { content, title } */
  const pages = new Map();
  for (let i = 0; i < titles.length; i += 40) {
    const batch = titles.slice(i, i + 40);
    const url =
      'https://escapefromtarkov.fandom.com/api.php?action=query&prop=revisions&rvprop=content&rvslots=main' +
      '&format=json&formatversion=2&redirects=1&titles=' +
      encodeURIComponent(batch.join('|'));
    const json = await fetchJson(url, {
      headers: { 'User-Agent': 'Mozilla/5.0 (EscapeFromGorditos prerequisites script)' },
    });
    const query = json.query ?? {};
    for (const n of query.normalized ?? []) aliasToRequested.set(n.to, n.from);
    for (const r of query.redirects ?? []) {
      aliasToRequested.set(r.to, aliasToRequested.get(r.from) ?? r.from);
    }
    for (const page of query.pages ?? []) {
      const requested = aliasToRequested.get(page.title) ?? page.title;
      pages.set(normalizeTitleKey(requested), {
        title: requested,
        content: page.missing ? null : (page.revisions?.[0]?.slots?.main?.content ?? ''),
      });
      aliasToRequested.set(page.title, requested);
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  function resolveTitle(target) {
    const clean = target.split('#')[0].replace(/_/g, ' ').trim();
    if (!clean) return null;
    const key = normalizeTitleKey(clean);
    if (pages.has(key)) return key;
    const alias = aliasToRequested.get(clean);
    if (alias) {
      const aliasKey = normalizeTitleKey(alias);
      if (pages.has(aliasKey)) return aliasKey;
    }
    const fallbackKey = fallbackTitleKey(clean);
    if (pages.has(fallbackKey)) return fallbackKey;
    return null;
  }

  /** normalizedName -> { raw, links: normalizedName[] } | null */
  const wikiByTask = new Map();
  for (const [key, page] of pages) {
    if (page.content == null) continue;
    const content = page.content;
    const match = content.match(/^[ \t]*\|[ \t]*previous[ \t]*=[ \t]*(.*)$/mi);
    const raw = match ? match[1].trim() : '';
    const linkTargets = [...raw.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)].map((m) => m[1]);
    const names = new Set();
    for (const target of linkTargets) {
      const resolved = resolveTitle(target);
      if (!resolved) continue;
      for (const name of titleToNames.get(resolved) ?? []) names.add(name);
    }
    for (const name of titleToNames.get(key) ?? []) {
      wikiByTask.set(name, { raw, names: [...names] });
    }
  }
  return wikiByTask;
}

function detectCycleAndBreak(preRequires, protectedEdges, onRemove) {
  // preRequires: Map<taskId, Set<taskId>> (task -> prerequisites). Edge: task -> prereq.
  const tasks = [...preRequires.keys()];
  let removed = 0;
  for (let guard = 0; guard < 500; guard += 1) {
    const state = new Map(); // 0/undefined unvisited, 1 visiting, 2 done
    const stack = [];
    let cycle = null;
    const dfs = (id) => {
      state.set(id, 1);
      stack.push(id);
      for (const dep of [...(preRequires.get(id) ?? [])]) {
        const s = state.get(dep) ?? 0;
        if (s === 1) {
          const idx = stack.indexOf(dep);
          cycle = stack.slice(idx).concat(dep);
          return true;
        }
        if (s === 0 && preRequires.has(dep)) {
          if (dfs(dep)) return true;
        }
      }
      state.set(id, 2);
      stack.pop();
      return false;
    };
    for (const id of tasks) {
      if ((state.get(id) ?? 0) === 0 && dfs(id)) break;
    }
    if (!cycle) return removed;
    // Elige una arista del ciclo no protegida (task -> prereq).
    let edge = null;
    for (let i = 0; i < cycle.length - 1; i += 1) {
      const from = cycle[i];
      const to = cycle[i + 1];
      if (!protectedEdges.has(`${from}->${to}`)) {
        edge = [from, to];
        break;
      }
    }
    if (!edge) edge = [cycle[0], cycle[1]];
    preRequires.get(edge[0])?.delete(edge[1]);
    onRemove?.(edge, cycle);
    removed += 1;
  }
  throw new Error('No se pudieron romper todos los ciclos de requisitos');
}

async function main() {
  const liveTasksByMode = {};
  for (const mode of MODES) {
    const payload = await fetchJson(`https://json.tarkov.dev/${mode.apiMode}/tasks`);
    liveTasksByMode[mode.key] = Object.values(payload.data.tasks ?? {});
  }
  const wikiByTask = await loadWikiPrevious(liveTasksByMode);

  const overlay = {};
  for (const mode of MODES) {
    const liveTasks = liveTasksByMode[mode.key];
    const liveById = new Map(liveTasks.map((t) => [t.id, t]));
    const idByName = new Map();
    for (const t of liveTasks) {
      if (!idByName.has(t.normalizedName)) idByName.set(t.normalizedName, t.id);
    }

    const snapshot = JSON.parse(fs.readFileSync(path.join(dataDir, mode.snapshot), 'utf8'));
    const oldReqsByTaskId = new Map();
    for (const t of snapshot.tasks ?? []) {
      const ids = [
        ...new Set(
          (t.taskRequirements ?? [])
            .map((r) => r?.task?.id)
            .filter((id) => typeof id === 'string' && liveById.has(id)),
        ),
      ];
      if (ids.length) oldReqsByTaskId.set(t.id, ids);
    }

    const wikiOverrides = new Map(); // id -> ids
    for (const task of liveTasks) {
      if ((task.taskRequirements ?? []).length > 0) continue; // la API en vivo manda
      const wiki = wikiByTask.get(task.normalizedName);
      if (wiki && wiki.names.length > 0) {
        const ids = [
          ...new Set(
            wiki.names
              .map((name) => idByName.get(name))
              .filter((id) => id && id !== task.id && liveById.has(id)),
          ),
        ];
        if (ids.length > 0) wikiOverrides.set(task.id, ids);
      }
    }

    const requires = new Map();
    const protectedEdges = new Set();
    for (const task of liveTasks) {
      const liveIds = (task.taskRequirements ?? [])
        .map((r) => r?.task)
        .filter((id) => id && liveById.has(id));
      if (liveIds.length > 0) {
        requires.set(task.id, new Set(liveIds));
        for (const dep of liveIds) protectedEdges.add(`${task.id}->${dep}`);
      }
    }
    for (const [id, ids] of wikiOverrides) {
      if (!requires.has(id)) requires.set(id, new Set(ids));
      for (const dep of ids) protectedEdges.add(`${id}->${dep}`);
    }
    for (const task of liveTasks) {
      if (requires.has(task.id)) continue;
      const wiki = wikiByTask.get(task.normalizedName);
      const explicitNoTaskReq = wiki && wiki.names.length === 0 && /see requirements/i.test(wiki.raw);
      if (explicitNoTaskReq) continue;
      const oldIds = oldReqsByTaskId.get(task.id) ?? [];
      if (oldIds.length > 0) requires.set(task.id, new Set(oldIds));
    }

    const nameById = new Map(liveTasks.map((t) => [t.id, t.normalizedName]));
    const removed = detectCycleAndBreak(requires, protectedEdges, (edge) => {
      console.log(`[${mode.key}] ciclo: quitado ${nameById.get(edge[0])} -> ${nameById.get(edge[1])}`);
    });
    if (removed > 0) console.log(`[${mode.key}] aristas antiguas eliminadas por ciclo: ${removed}`);

    const map = {};
    for (const task of liveTasks) {
      if ((task.taskRequirements ?? []).length > 0) continue;
      const deps = requires.get(task.id);
      if (deps && deps.size > 0) map[task.id] = [...deps].sort();
    }
    overlay[mode.key] = map;
    console.log(
      `[${mode.key}] entradas overlay: ${Object.keys(map).length}, overrides wiki: ${wikiOverrides.size}`,
    );
  }

  const outFile = path.join(dataDir, 'taskPrerequisitesFallback.json');
  fs.writeFileSync(outFile, `${JSON.stringify(overlay)}\n`);
  console.log(`Wrote ${outFile}`);
}

await main();
