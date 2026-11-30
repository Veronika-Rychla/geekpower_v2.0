/*
 * Extras and their sections live in content.extras and content.extra_sections,
 * apart from courses and lessons, ordered by `position`. Everyone in the org
 * reads the published ones (nothing is unlocked) and no progress is stored.
 *
 * Every query is scoped to one org: Extras carry it, sections are scoped
 * through their Extra.
 */

export type { ExtraMeta, ExtraSummary, EditableExtraSection } from "./types";
export { getExtras, getExtra } from "./list";
export { getExtraSectionBody } from "./access";
export { getExtraSummary, getEditableExtraSection } from "./editing";
export { getExtraSectionVersions } from "./versions";
