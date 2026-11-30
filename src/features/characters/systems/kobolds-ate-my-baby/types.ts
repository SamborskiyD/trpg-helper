/** Full Kobolds Ate My Baby! character sheet as stored in `character_sheets.stats_json`. */
export type KoboldsSheet = {
  system: "kobolds-ate-my-baby";
  role: { name: string; shines: string };
  flavor: { name: string; advantage: string };
  job: { name: string; treat: string };
  /** The item rolled on the job's own gear chart (or the universal chart, for jobs that defer to it). */
  wrongPaw: string;
  /** The item rolled on the universal d666 chart every Kobold gets, regardless of job. */
  leftPaw: string;
  /** Human words this Kobold has picked up (count is rolled; the book leaves the words themselves to the player). */
  humanWords: string[];
};
