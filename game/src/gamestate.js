// Lunabloom game state: nights, coins, seed satchel, harvest basket,
// and the rules that move a night forward or turn harvest into coins.

var Luna = window.Luna || {};
window.Luna = Luna;

Luna.STARTING_COINS = 60;
Luna.STARTING_SEEDS = { moonpetal: 3, starbell: 2, glowcap: 1, lunabloom: 0 };

function createGardenState() {
  const state = {
    night: 0,
    coins: Luna.STARTING_COINS,
    seeds: { moonpetal: 3, starbell: 2, glowcap: 1, lunabloom: 0 },
    harvest: {},
    beds: Luna.createEmptyBedGrid(),
    fireflies: Luna.createFireflySwarm(4242),
    moths: Luna.createMothPair(),
    tool: "seed",
    selectedSeed: "moonpetal",
    hoverPlot: -1,
    pointer: { x: 640, y: 360, inside: false },
    messages: ["Welcome, keeper. Plant by moonlight, water, and let the moths work."],
    nightsPlayed: 0
  };
  return state;
};
Luna.createGardenState = createGardenState;

function endNightForState(state, chimeBox) {
  const nightNotes = Luna.advanceNightForBeds(state.beds, state.night);
  const mothEvents = Luna.updateCritters(state.fireflies, state.moths, state.beds, state.night * 100);
  const wildSeedNote = Luna.maybeWakeWildSeed(state);
  const combinedNotes = nightNotes.concat(mothEvents);
  const withWildNote = wildSeedNote !== "" ? combinedNotes.concat([wildSeedNote]) : combinedNotes;
  const nightMessage = "Night " + (state.night + 1) + " ended under a " + Luna.moonPhaseLabelForNight(state.night) + ".";
  const allMessages = [nightMessage].concat(withWildNote);
  state.messages.length = 0;
  for (let messageIndex = 0; messageIndex < allMessages.length; messageIndex++) { state.messages.push(allMessages[messageIndex]); }
  const trimmed = state.messages.length > 3 ? state.messages.slice(state.messages.length - 3) : state.messages;
  state.messages.length = 0;
  for (let trimIndex = 0; trimIndex < trimmed.length; trimIndex++) { state.messages.push(trimmed[trimIndex]); }
  state.night += 1;
  state.nightsPlayed += 1;
  const chimed = chimeBox !== undefined && chimeBox !== null ? chimeBox.play("night") : 0;
  return state.night;
};
Luna.endNightForState = endNightForState;

function maybeWakeWildSeed(state) {
  const matureCount = Luna.countMatureBlooms(state.beds);
  const crossCount = state.beds.filter(function (plot) { return plot.glowCross; }).length;
  const wildReady = matureCount >= 2 && crossCount >= 1;
  const wildMessage = wildReady ? Luna.wakeLunabloomSeed(state.beds, state) : "";
  return wildMessage;
};
Luna.maybeWakeWildSeed = maybeWakeWildSeed;

function sellHarvestForState(state, chimeBox) {
  const harvestNames = Object.keys(state.harvest);
  let earnedCoins = 0;
  let soldCount = 0;
  for (let harvestIndex = 0; harvestIndex < harvestNames.length; harvestIndex++) {
    const speciesId = harvestNames[harvestIndex];
    const count = state.harvest[speciesId];
    earnedCoins += Luna.sellValueForSpecies(speciesId) * count;
    soldCount += count;
  }
  const emptyBasket = soldCount === 0;
  const saleMessage = emptyBasket ? "Harvest basket is empty — nothing to sell yet." : "Sold " + soldCount + " blooms for " + earnedCoins + " coins.";
  state.coins += earnedCoins;
  state.harvest = {};
  const appended = state.messages.concat([saleMessage]);
  const trimmed = appended.length > 3 ? appended.slice(appended.length - 3) : appended;
  state.messages.length = 0;
  for (let messageIndex = 0; messageIndex < trimmed.length; messageIndex++) { state.messages.push(trimmed[messageIndex]); }
  const chimed = emptyBasket === false && chimeBox !== undefined && chimeBox !== null ? chimeBox.play("sell") : 0;
  return earnedCoins;
};
Luna.sellHarvestForState = sellHarvestForState;

function buySeedPack(state, speciesId) {
  const price = Luna.seedPriceForSpecies(speciesId);
  const affordablePack = state.coins >= price;
  const boughtMessage = affordablePack ? "Bought a " + Luna.speciesRecordForId(speciesId).name + " seed pack for " + price + " coins." : "Not enough coins for " + Luna.speciesRecordForId(speciesId).name + " seeds.";
  const nextCoins = affordablePack ? state.coins - price : state.coins;
  const nextSeeds = affordablePack ? (state.seeds[speciesId] || 0) + 1 : (state.seeds[speciesId] || 0);
  state.coins = nextCoins;
  state.seeds[speciesId] = nextSeeds;
  return boughtMessage;
};
Luna.buySeedPack = buySeedPack;

function stateSummaryLine(state) {
  const summary = "Night " + (state.night + 1) + " · " + Luna.seasonLabelForNight(state.night) + " · " + Luna.moonPhaseLabelForNight(state.night) + " · " + state.coins + " coins · " + Luna.countPlantedBeds(state.beds) + " beds planted · " + Luna.countMatureBlooms(state.beds) + " mature";
  return summary;
};
Luna.stateSummaryLine = stateSummaryLine;
