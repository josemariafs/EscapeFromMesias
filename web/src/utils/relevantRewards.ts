import type { ItemRef, Task } from '../types';

export type RelevantRewardCategory = 'case' | 'secure';
export type RelevantRewardFilter = 'all' | RelevantRewardCategory;

export interface RelevantRewardMatch {
  category: RelevantRewardCategory;
  item: ItemRef;
  count: number;
}

const SECURE_CONTAINER_IDS = new Set([
  '544a11ac4bdc2d470e8b456a', // Alpha
  '5857a8b324597729ab0a0e7d', // Beta
  '59db794186f77448bc595262', // Epsilon
  '6ae8889b37e592dba70fb8c3', // Epsilon X
  '5857a8bc2459772bad15db29', // Gamma
  '665ee77ccf2d642e98220bca', // Gamma
  '68f8e04eae031982b00e7aaf', // Gamma
  '6aa2cdbc667ebebca605d8df', // Gamma (Balensaiga)
  '68f117b8121d878a2303eee0', // Gamma (Loui Peeton)
  '5c093ca986f7740a1867ab12', // Kappa
  '676008db84e242067d0dc4c9', // Kappa (Desecrated)
  '664a55d84a90fc2c8a6305c9', // Theta
]);

const CASE_ITEM_IDS = new Set([
  '5aafbde786f774389d0cbc0f', // Ammunition case
  '67600929bd0a0549d70993f6', // Ballistic plate case
  '590c60fc86f77412b13fddcf', // Document case
  '6a99780174a5ba1141063ea7', // Documents case
  '5e2af55f86f7746d4159f07c', // Grenade case
  '619cbf7d23893217ec30b689', // Injector case
  '59fb042886f7746c5005a7b2', // Item case
  '6a997ccf7343f4360100abe6', // Item case
  '67d3ed3271c17ff82e0a5b0b', // Key case
  '619cbf9e0a7c3a1a2731940a', // Keycard holder case
  '5b7c710788a4506dec015957', // Lucky Scav Junk box
  '5c127c4486f7745625356c13', // Magazine case
  '5aafbcd986f7745e590fff23', // Medicine case
  '6a997c025aec2a3abc08b152', // Medicine case
  '59fb016586f7746d0d4b423a', // Money case
  '5c093db286f7740a1b2617e3', // Mr. Holodilnick thermal bag
  '567143bf4bdc2d1a0f8b4567', // Pistol case
  '66bc98a01a47be227a5e956e', // Streamer item case
  '5c0a840b86f7742ffa4f2482', // T H I C C item case
  '5b6d9ce188a4501afc1b2b25', // T H I C C Weapon case
  '59fb023c86f7746d0d4b423c', // Weapon case
  '6a997c6e21aaf68dc6045d88', // Weapon case
  '5c093e3486f77430cb02e593', // Dogtag case
  '68dfc07da7cfeed3e60204e7', // Armored case
  '68fa8e253666e2fd5b00a626', // Armored case
  '6ae886501311b703c409831b', // UNTAR Ammo Case
  '6ae886f310f915f80e072689', // UNTAR Ballistic Plate Case
  '6ae886c3e51158fc900c7f1d', // UNTAR Magazine Case
  '6ae88620c2a3e0fedd05b0d6', // UNTAR Medicine Case
]);

const SECURE_CONTAINER_NAME_PATTERN = /secure container|contenedor seguro/i;
const CASE_NAME_PATTERN =
  /(^|[\s(])(case|container|junk box|cooler bag)([\s)]|$)|caja|contenedor|malet[ií]n|estuche|bolsa t[eé]rmica|junk box/i;

function classifyRewardItem(item: ItemRef): RelevantRewardCategory | null {
  if (SECURE_CONTAINER_IDS.has(item.id) || SECURE_CONTAINER_NAME_PATTERN.test(item.name)) {
    return 'secure';
  }
  if (CASE_ITEM_IDS.has(item.id) || CASE_NAME_PATTERN.test(item.name)) {
    return 'case';
  }
  return null;
}

export function getRelevantRewardMatches(task: Task): RelevantRewardMatch[] {
  const matches: RelevantRewardMatch[] = [];
  const seen = new Set<string>();
  for (const reward of task.finishRewards?.items ?? []) {
    if (seen.has(reward.item.id)) continue;
    const category = classifyRewardItem(reward.item);
    if (!category) continue;
    seen.add(reward.item.id);
    matches.push({ category, item: reward.item, count: reward.count });
  }
  return matches;
}

export interface RelevantRewardTask {
  task: Task;
  matches: RelevantRewardMatch[];
}

export function getRelevantRewardTasks(
  tasks: Task[],
  filter: RelevantRewardFilter,
  query: string,
): RelevantRewardTask[] {
  const q = query.trim().toLowerCase();
  const results: RelevantRewardTask[] = [];
  for (const task of tasks) {
    const matches = getRelevantRewardMatches(task).filter(
      (match) => filter === 'all' || match.category === filter,
    );
    if (matches.length === 0) continue;
    if (q) {
      const haystack = [
        task.name,
        task.trader.name,
        ...matches.map((match) => match.item.name),
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) continue;
    }
    results.push({ task, matches });
  }
  return results.sort((a, b) => a.task.name.localeCompare(b.task.name));
}
