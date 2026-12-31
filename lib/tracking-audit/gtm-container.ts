import { fetchText } from "./fetch-public";
import { emptyContainer, parseGtmContainer } from "./parse";
import type { GtmContainerInsight } from "./types";

export async function inspectContainers(ids: string[]): Promise<GtmContainerInsight[]> {
  const uniqueIds = [...new Set(ids)].slice(0, 3);
  return Promise.all(
    uniqueIds.map(async (id) => {
      const source = await fetchText(
        `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(id)}`,
        8000,
      );
      if (!source) return emptyContainer(id);
      return parseGtmContainer(id, source);
    }),
  );
}
