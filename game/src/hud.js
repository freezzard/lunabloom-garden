// Lunabloom rendering, interface side: the top HUD with the moon
// calendar strip, the seed satchel and tools on the left, the harvest
// basket along the bottom, and the watering can that follows the hand.

var Luna = window.Luna || {};
window.Luna = Luna;

function drawHudBar(ctx, state) {
  ctx.fillStyle = "rgba(10, 14, 34, 0.92)";
  ctx.fillRect(0, 0, 1280, 96);
  ctx.fillStyle = "#ffe98a";
  ctx.font = "bold 26px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("Lunabloom", 24, 38);
  ctx.fillStyle = "#9aa7e8";
  ctx.font = "15px Georgia, serif";
  ctx.fillText("Moonlit Garden Keeper", 24, 62);
  ctx.fillStyle = "#eafcff";
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText("Night " + (state.night + 1), 268, 40);
  ctx.fillStyle = "#ffd166";
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillText(state.coins + " coins", 268, 66);
  const seasonText = Luna.seasonLabelForNight(state.night) + " · night " + Luna.seasonNightNumberForNight(state.night) + " of 7";
  ctx.fillStyle = "#cdd8ff";
  ctx.font = "16px Georgia, serif";
  ctx.fillText(seasonText, 430, 40);
  ctx.fillText("Mature blooms: " + Luna.countMatureBlooms(state.beds) + " / " + Luna.countPlantedBeds(state.beds) + " planted", 430, 66);
  Luna.drawCalendarStrip(ctx, state.night);
};
Luna.drawHudBar = drawHudBar;

function drawCalendarStrip(ctx, nightCount) {
  const cells = Luna.calendarWindowForNight(nightCount);
  const stripX = 700;
  const stripY = 14;
  ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
  ctx.fillRect(stripX - 8, stripY - 4, 400, 76);
  ctx.fillStyle = "#9aa7e8";
  ctx.font = "bold 12px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("MOON CALENDAR — next 8 nights", stripX, stripY + 12);
  for (let cellIndex = 0; cellIndex < cells.length; cellIndex++) {
    const cell = cells[cellIndex];
    const cellX = stripX + cellIndex * 49;
    const cellY = stripY + 34;
    const litR = 6 + cell.lit * 8;
    ctx.fillStyle = cell.current ? "#ffd166" : "#8a94c8";
    ctx.beginPath();
    ctx.arc(cellX + 16, cellY, litR, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = cell.current ? "#ffe98a" : "#7c86b8";
    ctx.font = "11px Georgia, serif";
    ctx.textAlign = "center";
    const shortPhase = cell.phase.split(" ")[0];
    ctx.fillText(shortPhase, cellX + 16, cellY + 26);
  }
};
Luna.drawCalendarStrip = drawCalendarStrip;

function drawSeedPanel(ctx, state) {
  ctx.fillStyle = "rgba(10, 14, 34, 0.92)";
  ctx.fillRect(12, 108, 224, 532);
  ctx.fillStyle = "#ffe98a";
  ctx.font = "bold 17px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("Seed satchel", 28, 138);
  const shopList = Luna.shopSpeciesList();
  for (let seedIndex = 0; seedIndex < shopList.length; seedIndex++) {
    const record = shopList[seedIndex];
    const slotY = 158 + seedIndex * 78;
    const selectedSeed = state.selectedSeed === record.id && state.tool === "seed";
    ctx.fillStyle = selectedSeed ? "rgba(255, 209, 102, 0.22)" : "rgba(255, 255, 255, 0.05)";
    ctx.fillRect(24, slotY, 200, 66);
    ctx.strokeStyle = selectedSeed ? "#ffd166" : "#3a4470";
    ctx.lineWidth = selectedSeed ? 3 : 1;
    ctx.strokeRect(24, slotY, 200, 66);
    ctx.fillStyle = record.petal;
    ctx.beginPath();
    ctx.arc(52, slotY + 33, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#eafcff";
    ctx.font = "bold 15px Georgia, serif";
    ctx.fillText(record.name, 76, slotY + 26);
    ctx.fillStyle = "#9aa7e8";
    ctx.font = "13px Georgia, serif";
    ctx.fillText("own " + state.seeds[record.id] + " · " + record.seedCost + " coins", 76, slotY + 48);
    ctx.fillText("grows " + record.growNights + " nights · sells " + record.sellValue, 76, slotY + 62);
  }
  const toolY = 158 + shopList.length * 78 + 12;
  ctx.fillStyle = "#ffe98a";
  ctx.font = "bold 15px Georgia, serif";
  ctx.fillText("Tools  [W] can  [H] basket", 28, toolY);
  const canSelected = state.tool === "water";
  const basketSelected = state.tool === "harvest";
  ctx.fillStyle = canSelected ? "#2f7fd0" : "rgba(255, 255, 255, 0.08)";
  ctx.fillRect(24, toolY + 12, 96, 44);
  ctx.fillStyle = basketSelected ? "#7dffb0" : "rgba(255, 255, 255, 0.08)";
  ctx.fillRect(128, toolY + 12, 96, 44);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("Watering can", 72, toolY + 40);
  ctx.fillText("Harvest", 176, toolY + 40);
  ctx.textAlign = "left";
  const lunabloomLine = "Lunabloom: moth-cross only";
  ctx.fillStyle = "#ffd166";
  ctx.font = "13px Georgia, serif";
  ctx.fillText(lunabloomLine, 28, toolY + 84);
  ctx.fillStyle = "#9aa7e8";
  ctx.fillText("Full moon doubles glow growth.", 28, toolY + 104);
  ctx.fillText("Moths cross two ripe blooms.", 28, toolY + 124);
};
Luna.drawSeedPanel = drawSeedPanel;

function drawHarvestBar(ctx, state) {
  ctx.fillStyle = "rgba(10, 14, 34, 0.92)";
  ctx.fillRect(248, 652, 1004, 56);
  ctx.fillStyle = "#ffe98a";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("Harvest basket  [S] sell all", 264, 674);
  let basketX = 470;
  const harvestNames = Object.keys(state.harvest);
  for (let harvestIndex = 0; harvestIndex < harvestNames.length; harvestIndex++) {
    const speciesId = harvestNames[harvestIndex];
    const count = state.harvest[speciesId];
    const record = Luna.speciesRecordForId(speciesId);
    ctx.fillStyle = record.petal;
    ctx.beginPath();
    ctx.arc(basketX, 672, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#eafcff";
    ctx.font = "14px Georgia, serif";
    ctx.fillText(record.name + " x" + count, basketX + 14, 677);
    basketX += 150;
  }
  const latestMessage = state.messages[state.messages.length - 1];
  const messageText = latestMessage !== undefined ? latestMessage : "";
  ctx.fillStyle = "#cdd8ff";
  ctx.font = "14px Georgia, serif";
  ctx.fillText(messageText, 264, 696);
  ctx.fillStyle = "#9aa7e8";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText("[N] End the night", 1236, 674);
  ctx.textAlign = "left";
};
Luna.drawHarvestBar = drawHarvestBar;

function drawWateringCanInHand(ctx, state) {
  const pointer = state.pointer;
  const canShown = state.tool === "water" && pointer.inside;
  const canDrawn = canShown ? Luna.drawWateringCanShape(ctx, pointer.x, pointer.y) : 0;
  return canDrawn;
};
Luna.drawWateringCanInHand = drawWateringCanInHand;

function drawWateringCanShape(ctx, x, y) {
  ctx.fillStyle = "#7fa8d8";
  ctx.fillRect(x - 4, y - 26, 34, 22);
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 20);
  ctx.lineTo(x + 52, y - 34);
  ctx.lineTo(x + 56, y - 28);
  ctx.lineTo(x + 32, y - 12);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#7fa8d8";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x + 2, y - 14, 12, Math.PI * 0.6, Math.PI * 1.7);
  ctx.stroke();
  ctx.fillStyle = "#8fd8ff";
  for (let dropIndex = 0; dropIndex < 5; dropIndex++) {
    ctx.beginPath();
    ctx.arc(x + 46 + dropIndex * 5, y - 18 + dropIndex * 9, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  return 1;
};
Luna.drawWateringCanShape = drawWateringCanShape;

function renderFrame(ctx, state, tickCount) {
  Luna.drawNightSky(ctx, state.night, tickCount);
  Luna.drawGreenhouseFrame(ctx);
  Luna.drawBedGrid(ctx, state.beds, tickCount, state.hoverPlot);
  Luna.drawCritterLayer(ctx, state.fireflies, state.moths, tickCount);
  Luna.drawHudBar(ctx, state);
  Luna.drawMoonDisc(ctx, state.night);
  Luna.drawSeedPanel(ctx, state);
  Luna.drawHarvestBar(ctx, state);
  Luna.drawWateringCanInHand(ctx, state);
};
Luna.renderFrame = renderFrame;
