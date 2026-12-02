// Lunabloom moon calendar: eight moon phases, four moonlit seasons.
// One night is one turn. The moon phase sets how fast glow blooms grow,
// and the season names the stretch of nights the keeper is working through.

var Luna = window.Luna || {};
window.Luna = Luna;

Luna.MOON_PHASES = [
  "New Moon",
  "Waxing Crescent",
  "First Quarter",
  "Waxing Gibbous",
  "Full Moon",
  "Waning Gibbous",
  "Last Quarter",
  "Waning Crescent"
];

Luna.MOON_SEASONS = ["Frostmoon", "Dewmoon", "Bloomoon", "Harvestmoon"];
Luna.NIGHTS_PER_SEASON = 7;
Luna.MOON_PHASE_COUNT = 8;

function moonPhaseIndexForNight(nightCount) {
  const wrapped = nightCount % Luna.MOON_PHASE_COUNT;
  const safeIndex = wrapped < 0 ? wrapped + Luna.MOON_PHASE_COUNT : wrapped;
  return safeIndex;
};
Luna.moonPhaseIndexForNight = moonPhaseIndexForNight;

function moonPhaseLabelForNight(nightCount) {
  const phaseIndex = Luna.moonPhaseIndexForNight(nightCount);
  return Luna.MOON_PHASES[phaseIndex];
};
Luna.moonPhaseLabelForNight = moonPhaseLabelForNight;

function moonGlowMultiplierForNight(nightCount) {
  const phaseIndex = Luna.moonPhaseIndexForNight(nightCount);
  const fullMoonBoost = phaseIndex === 4 ? 2 : 1;
  const nearFullBoost = phaseIndex === 3 || phaseIndex === 5 ? 1.5 : 1;
  const combined = fullMoonBoost * nearFullBoost;
  return combined;
};
Luna.moonGlowMultiplierForNight = moonGlowMultiplierForNight;

function moonLitFractionForNight(nightCount) {
  const phaseIndex = Luna.moonPhaseIndexForNight(nightCount);
  const fractions = [0.02, 0.25, 0.5, 0.75, 1, 0.75, 0.5, 0.25];
  return fractions[phaseIndex];
};
Luna.moonLitFractionForNight = moonLitFractionForNight;

function seasonLabelForNight(nightCount) {
  const seasonIndex = Math.floor(nightCount / Luna.NIGHTS_PER_SEASON) % Luna.MOON_SEASONS.length;
  return Luna.MOON_SEASONS[seasonIndex];
};
Luna.seasonLabelForNight = seasonLabelForNight;

function seasonNightNumberForNight(nightCount) {
  return (nightCount % Luna.NIGHTS_PER_SEASON) + 1;
};
Luna.seasonNightNumberForNight = seasonNightNumberForNight;

function calendarWindowForNight(nightCount) {
  const windowCells = [];
  for (let offset = 0; offset < Luna.MOON_PHASE_COUNT; offset++) {
    const cellNight = nightCount + offset;
    const cellRecord = {
      night: cellNight,
      phase: Luna.moonPhaseLabelForNight(cellNight),
      lit: Luna.moonLitFractionForNight(cellNight),
      current: offset === 0,
      season: Luna.seasonLabelForNight(cellNight)
    };
    windowCells.push(cellRecord);
  }
  return windowCells;
};
Luna.calendarWindowForNight = calendarWindowForNight;
