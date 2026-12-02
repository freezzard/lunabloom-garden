// Lunabloom rendering, night side: indigo sky, the moon with its true
// phase shadow, the greenhouse frame, the beds, the plants at every
// stage, and the fireflies and luna moths drifting over them.

var Luna = window.Luna || {};
window.Luna = Luna;

Luna.STAR_FIELD = [];
for (let starIndex = 0; starIndex < 90; starIndex++) {
  const seeded = Luna.seededRandomForShot(9000 + starIndex * 37);
  Luna.STAR_FIELD.push({ x: 20 + seeded() * 1240, y: 8 + seeded() * 240, r: 0.6 + seeded() * 1.4, tw: seeded() * 6 });
}

function drawNightSky(ctx, nightCount, tickCount) {
  const skyGradient = ctx.createLinearGradient(0, 0, 0, 720);
  skyGradient.addColorStop(0, "#070a1e");
  skyGradient.addColorStop(0.55, "#141a3d");
  skyGradient.addColorStop(1, "#1d2450");
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, 1280, 720);
  for (let starIndex = 0; starIndex < Luna.STAR_FIELD.length; starIndex++) {
    const star = Luna.STAR_FIELD[starIndex];
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(tickCount * 0.02 + star.tw));
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = "#dfe6ff";
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
};
Luna.drawNightSky = drawNightSky;

function drawMoonDisc(ctx, nightCount) {
  const lit = Luna.moonLitFractionForNight(nightCount);
  const moonX = 1150;
  const moonY = 78;
  const moonR = 56;
  const glowGradient = ctx.createRadialGradient(moonX, moonY, 10, moonX, moonY, 170);
  glowGradient.addColorStop(0, "rgba(255, 244, 190, 0.7)");
  glowGradient.addColorStop(1, "rgba(255, 244, 190, 0)");
  ctx.fillStyle = glowGradient;
  ctx.fillRect(moonX - 180, moonY - 180, 360, 360);
  ctx.fillStyle = "#ffeec2";
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  ctx.fill();
  const shadowOffset = lit * moonR * 2;
  const shadowX = moonX - shadowOffset;
  const shadowClipped = Luna.drawMoonShadowClipped(ctx, moonX, moonY, moonR, shadowX, moonY);
  ctx.fillStyle = "#cdd8ff";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(Luna.moonPhaseLabelForNight(nightCount), moonX, moonY + 68);
};
Luna.drawMoonDisc = drawMoonDisc;

function drawMoonShadow(ctx, x, y, r) {
  ctx.fillStyle = "#141a3d";
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  return 1;
};
Luna.drawMoonShadow = drawMoonShadow;

function drawMoonShadowClipped(ctx, moonX, moonY, moonR, shadowX, shadowY) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  ctx.clip();
  const shadowDrawn = Luna.drawMoonShadow(ctx, shadowX, shadowY, moonR);
  ctx.restore();
  return shadowDrawn;
};
Luna.drawMoonShadowClipped = drawMoonShadowClipped;

function drawGreenhouseFrame(ctx) {
  ctx.strokeStyle = "#3a4470";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(248, 108);
  ctx.lineTo(248, 640);
  ctx.moveTo(1252, 108);
  ctx.lineTo(1252, 640);
  ctx.stroke();
  ctx.strokeStyle = "rgba(90, 110, 190, 0.5)";
  ctx.lineWidth = 2;
  for (let archIndex = 0; archIndex < 5; archIndex++) {
    const archX = 268 + archIndex * 246;
    ctx.beginPath();
    ctx.moveTo(archX, 108);
    ctx.lineTo(archX, 640);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(10, 14, 34, 0.55)";
  ctx.fillRect(248, 108, 1004, 532);
  const lanternLeft = Luna.drawLanternGlow(ctx, 330, 600, 150);
  const lanternRight = Luna.drawLanternGlow(ctx, 1170, 600, 150);
};

function drawLanternGlow(ctx, x, y, radius) {
  const lanternGradient = ctx.createRadialGradient(x, y, 8, x, y, radius);
  lanternGradient.addColorStop(0, "rgba(255, 196, 110, 0.34)");
  lanternGradient.addColorStop(1, "rgba(255, 196, 110, 0)");
  ctx.fillStyle = lanternGradient;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.fillStyle = "#ffcf7d";
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#8a6a2a";
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 11, y - 11, 22, 22);
  return 1;
}
Luna.drawLanternGlow = drawLanternGlow;
Luna.drawGreenhouseFrame = drawGreenhouseFrame;

function drawPlantAt(ctx, plot, rect, tickCount) {
  const centreX = rect.x + rect.w / 2;
  const baseY = rect.y + rect.h - 18;
  const record = Luna.speciesRecordForId(plot.species);
  const stage = plot.stage;
  const glowPulse = 0.75 + 0.25 * Math.sin(tickCount * 0.06 + centreX);
  const stemH = 12 + stage * 14;
  ctx.strokeStyle = "#3fae6a";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(centreX, baseY);
  ctx.lineTo(centreX, baseY - stemH);
  ctx.stroke();
  const sproutDrawn = stage >= 1;
  const sproutLeaf = sproutDrawn ? Luna.drawLeafPair(ctx, centreX, baseY - stemH * 0.6, stage) : 0;
  const budDrawn = stage >= 3;
  const budCircle = budDrawn ? Luna.drawBloomHead(ctx, centreX, baseY - stemH - 12, record, stage, glowPulse, plot.glowCross) : 0;
  const sproutOnly = stage === 1 || stage === 2;
  const sproutLabel = sproutOnly ? Luna.drawStageTag(ctx, centreX, baseY - stemH - 26, Luna.stageLabelForStage(stage)) : 0;
  const seedDrawn = stage === 0;
  const seedDots = seedDrawn ? Luna.drawSeedDots(ctx, centreX, baseY - 6) : 0;
  const waterBadge = plot.water > 0 ? Luna.drawWaterBadge(ctx, rect.x + 10, rect.y + 10) : 0;
  const crossBadge = plot.glowCross ? Luna.drawCrossBadge(ctx, rect.x + rect.w - 34, rect.y + 10) : 0;
  return stemH;
};
Luna.drawPlantAt = drawPlantAt;

function drawLeafPair(ctx, x, y, stage) {
  ctx.fillStyle = "#2f9e5f";
  ctx.beginPath();
  ctx.ellipse(x - 12, y, 13, 6, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(x + 12, y, 13, 6, 0.5, 0, Math.PI * 2);
  ctx.fill();
  return 1;
};
Luna.drawLeafPair = drawLeafPair;

function drawBloomHead(ctx, x, y, record, stage, glowPulse, glowCross) {
  const bloomR = stage >= Luna.MATURE_STAGE ? 26 : 16;
  const glowAlpha = stage >= Luna.MATURE_STAGE ? 1.0 * glowPulse : 0.25;
  const glowColour = glowCross ? "#ffd166" : record.petal;
  const haloGradient = ctx.createRadialGradient(x, y, 4, x, y, bloomR + 48);
  haloGradient.addColorStop(0, glowColour);
  haloGradient.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.globalAlpha = glowAlpha;
  ctx.fillStyle = haloGradient;
  ctx.fillRect(x - bloomR - 50, y - bloomR - 50, (bloomR + 50) * 2, (bloomR + 50) * 2);
  ctx.globalAlpha = 1;
  ctx.fillStyle = record.petal;
  for (let petalIndex = 0; petalIndex < record.petals; petalIndex++) {
    const angle = (petalIndex / record.petals) * Math.PI * 2;
    const petalX = x + Math.cos(angle) * bloomR * 0.62;
    const petalY = y + Math.sin(angle) * bloomR * 0.62;
    ctx.beginPath();
    ctx.arc(petalX, petalY, bloomR * 0.52, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = record.core;
  ctx.beginPath();
  ctx.arc(x, y, bloomR * 0.55, 0, Math.PI * 2);
  ctx.fill();
  return 1;
};
Luna.drawBloomHead = drawBloomHead;

function drawSeedDots(ctx, x, y) {
  ctx.fillStyle = "#e8d9a0";
  ctx.beginPath();
  ctx.arc(x - 6, y, 3, 0, Math.PI * 2);
  ctx.arc(x + 5, y - 2, 3, 0, Math.PI * 2);
  ctx.arc(x, y + 3, 3, 0, Math.PI * 2);
  ctx.fill();
  return 1;
};
Luna.drawSeedDots = drawSeedDots;

function drawStageTag(ctx, x, y, label) {
  ctx.fillStyle = "rgba(10, 14, 34, 0.9)";
  ctx.fillRect(x - 34, y - 12, 68, 18);
  ctx.fillStyle = "#cdd8ff";
  ctx.font = "12px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText(label, x, y + 2);
  return 1;
};
Luna.drawStageTag = drawStageTag;

function drawWaterBadge(ctx, x, y) {
  ctx.fillStyle = "#2f7fd0";
  ctx.beginPath();
  ctx.arc(x + 10, y + 10, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 12px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("~", x + 10, y + 14);
  return 1;
};
Luna.drawWaterBadge = drawWaterBadge;

function drawCrossBadge(ctx, x, y) {
  ctx.fillStyle = "#ffd166";
  ctx.beginPath();
  ctx.arc(x + 10, y + 10, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#231a00";
  ctx.font = "bold 13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("x", x + 10, y + 15);
  return 1;
};
Luna.drawCrossBadge = drawCrossBadge;

function drawBedGrid(ctx, beds, tickCount, hoverIndex) {
  for (let plotIndex = 0; plotIndex < Luna.BED_PLOT_COUNT; plotIndex++) {
    const rect = Luna.bedRectForPlot(plotIndex);
    const hoveredPlot = plotIndex === hoverIndex;
    ctx.fillStyle = hoveredPlot ? "#4a3220" : "#3a2a1c";
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.strokeStyle = hoveredPlot ? "#ffd166" : "#6b4e2e";
    ctx.lineWidth = hoveredPlot ? 4 : 2;
    ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
    ctx.fillStyle = "rgba(0, 0, 0, 0.25)";
    for (let furrow = 0; furrow < 3; furrow++) {
      ctx.fillRect(rect.x + 12, rect.y + 28 + furrow * 40, rect.w - 24, 5);
    }
    const plot = beds[plotIndex];
    const plantedPlot = plot.species !== "";
    const drawnPlant = plantedPlot ? Luna.drawPlantAt(ctx, plot, rect, tickCount) : 0;
    const emptyLabel = plantedPlot ? 0 : Luna.drawEmptyBedLabel(ctx, rect);
  }
};
Luna.drawBedGrid = drawBedGrid;

function drawEmptyBedLabel(ctx, rect) {
  ctx.fillStyle = "#8a7a5c";
  ctx.font = "13px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillText("empty bed — click to plant", rect.x + rect.w / 2, rect.y + rect.h / 2);
  return 1;
};
Luna.drawEmptyBedLabel = drawEmptyBedLabel;

function drawCritterLayer(ctx, swarm, moths, tickCount) {
  for (let flyIndex = 0; flyIndex < swarm.length; flyIndex++) {
    const firefly = swarm[flyIndex];
    const brightness = 0.5 + 0.5 * Math.sin(firefly.pulse);
    ctx.globalAlpha = brightness;
    ctx.fillStyle = "#ffe98a";
    ctx.beginPath();
    ctx.arc(firefly.x, firefly.y, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = brightness * 0.4;
    ctx.beginPath();
    ctx.arc(firefly.x, firefly.y, 14, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (let mothIndex = 0; mothIndex < moths.length; mothIndex++) {
    const moth = moths[mothIndex];
    const flap = Math.sin(moth.wing) * 0.5;
    ctx.fillStyle = "#f2e8ff";
    ctx.beginPath();
    ctx.ellipse(moth.x - 9, moth.y + flap * 6, 11, 6, -0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(moth.x + 9, moth.y - flap * 6, 11, 6, 0.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#cbb8ff";
    ctx.beginPath();
    ctx.arc(moth.x, moth.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
};
Luna.drawCritterLayer = drawCritterLayer;
