import React, { useEffect, useState } from "react";
import * as d3 from "d3";
import "./Clock.css";

const Clock = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timerId = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timerId);
  }, []);

  const radians = (deg) => (deg * Math.PI) / 180;

  const drawClock = () => {
    const svg = d3
      .select("#clock-svg")
      .attr("viewBox", "0 0 500 450")
      .attr("width", "100%")
      .attr("height", "100%");
    svg.selectAll("*").remove();

    const hours = time.getHours() % 12;
    const minutes = time.getMinutes();
    const seconds = time.getSeconds();
    const hourAngle = (hours + minutes / 60) * 30;
    const minuteAngle = (minutes + seconds / 60) * 6;
    const secondAngle = seconds * 6;

    const centerX = 225;
    const centerY = 225;

    // Outer case/bezel
    svg
      .append("circle")
      .attr("cx", centerX)
      .attr("cy", centerY)
      .attr("r", 210)
      .attr("stroke", "#C0C0C0")
      .attr("stroke-width", 12)
      .attr("fill", "none");

    // Dial with gradient
    const dialGradient = svg.append("defs").append("radialGradient")
      .attr("id", "dialGradient")
      .attr("cx", "50%")
      .attr("cy", "50%")
      .attr("r", "70%");
    dialGradient.append("stop").attr("offset", "0%").attr("stop-color", "#1a1a1a");
    dialGradient.append("stop").attr("offset", "100%").attr("stop-color", "#0A0A0A");

    svg
      .append("circle")
      .attr("cx", centerX)
      .attr("cy", centerY)
      .attr("r", 195)
      .attr("fill", "url(#dialGradient)")
      .attr("stroke", "#C0C0C0")
      .attr("stroke-width", 2);

    // Minute/second track (inward)
    for (let i = 0; i < 60; i++) {
      const angle = i * 6 - 90;
      const rad = radians(angle);
      const outerRadius = 195;
      const isFiveMinute = i % 5 === 0;
      const lineLength = isFiveMinute ? 8 : 3;
      const lineWidth = isFiveMinute ? 1.5 : 1;
      const x1 = centerX + outerRadius * Math.cos(rad);
      const y1 = centerY + outerRadius * Math.sin(rad);
      const x2 = centerX + (outerRadius - lineLength) * Math.cos(rad);
      const y2 = centerY + (outerRadius - lineLength) * Math.sin(rad);
      svg.append("line")
        .attr("x1", x1).attr("y1", y1)
        .attr("x2", x2).attr("y2", y2)
        .attr("stroke", "white")
        .attr("stroke-width", lineWidth)
        .attr("stroke-linecap", "round");
    }

    // Arabic numerals (05, 10, ..., 60)
    for (let i = 5; i <= 60; i += 5) {
      const angle = i * 6 - 90;
      const rad = radians(angle);
      const textRadius = 182;
      const x = centerX + textRadius * Math.cos(rad);
      const y = centerY + textRadius * Math.sin(rad);
      svg.append("text")
        .attr("x", x).attr("y", y)
        .attr("fill", "white")
        .attr("font-size", 10)
        .attr("text-anchor", "middle")
        .attr("dominant-baseline", "middle")
        .attr("font-family", "Arial, sans-serif")
        .text(i.toString().padStart(2, "0"));
    }

    // Hour markers – narrower, single at 12, none at 6
    const hourMarkers = [12, 1, 2, 3, 4, 5, 7, 8, 9, 10, 11];
    hourMarkers.forEach((num) => {
      const hour = num === 12 ? 0 : num;
      const angle = hour * 30 - 90;
      const rad = radians(angle);
      const outerRadius = 175;
      const innerRadius = 140;
      const outerWidth = 5;   // much narrower
      const innerWidth = 1;

      const outerX1 = centerX + outerRadius * Math.cos(rad + radians(outerWidth / 2));
      const outerY1 = centerY + outerRadius * Math.sin(rad + radians(outerWidth / 2));
      const outerX2 = centerX + outerRadius * Math.cos(rad - radians(outerWidth / 2));
      const outerY2 = centerY + outerRadius * Math.sin(rad - radians(outerWidth / 2));
      const innerX1 = centerX + innerRadius * Math.cos(rad + radians(innerWidth / 2));
      const innerY1 = centerY + innerRadius * Math.sin(rad + radians(innerWidth / 2));
      const innerX2 = centerX + innerRadius * Math.cos(rad - radians(innerWidth / 2));
      const innerY2 = centerY + innerRadius * Math.sin(rad - radians(innerWidth / 2));

      svg.append("polygon")
        .attr("points", `${outerX1},${outerY1} ${outerX2},${outerY2} ${innerX2},${innerY2} ${innerX1},${innerY1}`)
        .attr("fill", "#E8E8E8")
        .attr("stroke", "none");
    });

    // Branding
    svg.append("text").attr("x", centerX).attr("y", 120).attr("fill", "#E8E8E8").attr("font-size", 30).attr("text-anchor", "middle").attr("font-family", "serif").text("Ω");
    svg.append("text").attr("x", centerX).attr("y", 140).attr("fill", "white").attr("font-size", 16).attr("text-anchor", "middle").attr("font-family", "Arial, sans-serif").text("OMEGA");
    svg.append("text").attr("x", centerX).attr("y", 158).attr("fill", "white").attr("font-size", 12).attr("text-anchor", "middle").attr("font-style", "italic").attr("font-family", "serif").text("Seamaster");

    // CO-AXIAL MASTER CHRONOMETER
    svg.append("text").attr("x", centerX).attr("y", 290).attr("fill", "white").attr("font-size", 8).attr("text-anchor", "middle").attr("font-family", "Arial, sans-serif").text("CO-AXIAL");
    svg.append("text").attr("x", centerX).attr("y", 300).attr("fill", "white").attr("font-size", 8).attr("text-anchor", "middle").attr("font-family", "Arial, sans-serif").text("MASTER CHRONOMETER");

    // Date window at 6 o'clock
    const dateWindowWidth = 26;
    const dateWindowHeight = 20;
    const dateY = 330;
    const dateFrame = [
      [centerX - dateWindowWidth / 2, dateY - dateWindowHeight / 2],
      [centerX + dateWindowWidth / 2, dateY - dateWindowHeight / 2],
      [centerX + dateWindowWidth / 2, dateY + dateWindowHeight / 2],
      [centerX - dateWindowWidth / 2, dateY + dateWindowHeight / 2],
    ];
    svg.append("polygon").attr("points", dateFrame.map(p => `${p[0]},${p[1]}`).join(" ")).attr("fill", "#C0C0C0").attr("stroke", "#A0A0A0").attr("stroke-width", 1);
    const innerFrame = [
      [centerX - (dateWindowWidth - 3) / 2, dateY - (dateWindowHeight - 3) / 2],
      [centerX + (dateWindowWidth - 3) / 2, dateY - (dateWindowHeight - 3) / 2],
      [centerX + (dateWindowWidth - 3) / 2, dateY + (dateWindowHeight - 3) / 2],
      [centerX - (dateWindowWidth - 3) / 2, dateY + (dateWindowHeight - 3) / 2],
    ];
    svg.append("polygon").attr("points", innerFrame.map(p => `${p[0]},${p[1]}`).join(" ")).attr("fill", "white");
    svg.append("text")
      .attr("x", centerX).attr("y", dateY + 2)
      .attr("fill", "#0A0A0A").attr("font-size", 14).attr("font-weight", "bold")
      .attr("text-anchor", "middle").attr("dominant-baseline", "middle")
      .attr("font-family", "Arial, sans-serif")
      .text(time.getDate());

    // SWISS MADE – now positioned between the "30" minute markers at 6 o'clock
    const swissMadeRadius = 165;
    const swissMadeAngle = radians(180 - 90); // straight down
    const swissMadeX = centerX + swissMadeRadius * Math.cos(swissMadeAngle);
    const swissMadeY = centerY + swissMadeRadius * Math.sin(swissMadeAngle) + 5;

    svg.append("text")
      .attr("x", centerX - 12).attr("y", swissMadeY)
      .attr("fill", "white").attr("font-size", 5.5).attr("text-anchor", "end")
      .attr("font-family", "Arial, sans-serif").text("SWISS");
    svg.append("line")
      .attr("x1", centerX).attr("y1", swissMadeY - 4)
      .attr("x2", centerX).attr("y2", swissMadeY + 2)
      .attr("stroke", "white").attr("stroke-width", 0.5);
    svg.append("text")
      .attr("x", centerX + 12).attr("y", swissMadeY)
      .attr("fill", "white").attr("font-size", 5.5).attr("text-anchor", "start")
      .attr("font-family", "Arial, sans-serif").text("MADE");

    // Hour hand – thicker base, tapering to point
    const hourRad = radians(hourAngle - 90);
    const hourLength = 120;
    const hourBaseWidth = 12;
    const hourMidWidth = 9;
    const hourTipWidth = 0;

    const hourBaseX1 = centerX + 12 * Math.cos(hourRad + Math.PI / 2);
    const hourBaseY1 = centerY + 12 * Math.sin(hourRad + Math.PI / 2);
    const hourBaseX2 = centerX + 12 * Math.cos(hourRad - Math.PI / 2);
    const hourBaseY2 = centerY + 12 * Math.sin(hourRad - Math.PI / 2);
    const hourMidX1 = centerX + hourLength * 0.6 * Math.cos(hourRad) + (hourMidWidth / 2) * Math.cos(hourRad + Math.PI / 2);
    const hourMidY1 = centerY + hourLength * 0.6 * Math.sin(hourRad) + (hourMidWidth / 2) * Math.sin(hourRad + Math.PI / 2);
    const hourMidX2 = centerX + hourLength * 0.6 * Math.cos(hourRad) + (hourMidWidth / 2) * Math.cos(hourRad - Math.PI / 2);
    const hourMidY2 = centerY + hourLength * 0.6 * Math.sin(hourRad) + (hourMidWidth / 2) * Math.sin(hourRad - Math.PI / 2);
    const hourTipX = centerX + hourLength * Math.cos(hourRad);
    const hourTipY = centerY + hourLength * Math.sin(hourRad);

    svg.append("polygon")
      .attr("points", `${hourBaseX1},${hourBaseY1} ${hourMidX1},${hourMidY1} ${hourTipX},${hourTipY} ${hourMidX2},${hourMidY2} ${hourBaseX2},${hourBaseY2}`)
      .attr("fill", "#E8E8E8");

    // Minute hand – thicker base, tapering to point
    const minuteRad = radians(minuteAngle - 90);
    const minuteLength = 185;
    const minuteBaseWidth = 10;
    const minuteMidWidth = 7;

    const minBaseX1 = centerX + 12 * Math.cos(minuteRad + Math.PI / 2);
    const minBaseY1 = centerY + 12 * Math.sin(minuteRad + Math.PI / 2);
    const minBaseX2 = centerX + 12 * Math.cos(minuteRad - Math.PI / 2);
    const minBaseY2 = centerY + 12 * Math.sin(minuteRad - Math.PI / 2);
    const minMidX1 = centerX + minuteLength * 0.65 * Math.cos(minuteRad) + (minuteMidWidth / 2) * Math.cos(minuteRad + Math.PI / 2);
    const minMidY1 = centerY + minuteLength * 0.65 * Math.sin(minuteRad) + (minuteMidWidth / 2) * Math.sin(minuteRad + Math.PI / 2);
    const minMidX2 = centerX + minuteLength * 0.65 * Math.cos(minuteRad) + (minuteMidWidth / 2) * Math.cos(minuteRad - Math.PI / 2);
    const minMidY2 = centerY + minuteLength * 0.65 * Math.sin(minuteRad) + (minuteMidWidth / 2) * Math.sin(minuteRad - Math.PI / 2);
    const minTipX = centerX + minuteLength * Math.cos(minuteRad);
    const minTipY = centerY + minuteLength * Math.sin(minuteRad);

    svg.append("polygon")
      .attr("points", `${minBaseX1},${minBaseY1} ${minMidX1},${minMidY1} ${minTipX},${minTipY} ${minMidX2},${minMidY2} ${minBaseX2},${minBaseY2}`)
      .attr("fill", "#E8E8E8");

    // Second hand
    const secondRad = radians(secondAngle - 90);
    const secondLength = 170;
    const secondStemEndX = centerX + (secondLength - 10) * Math.cos(secondRad);
    const secondStemEndY = centerY + (secondLength - 10) * Math.sin(secondRad);
    const secondTipX = centerX + secondLength * Math.cos(secondRad);
    const secondTipY = centerY + secondLength * Math.sin(secondRad);
    const secondWidth = 1.2;
    const secLeftX = secondStemEndX + (secondWidth / 2) * Math.cos(secondRad + Math.PI / 2);
    const secLeftY = secondStemEndY + (secondWidth / 2) * Math.sin(secondRad + Math.PI / 2);
    const secRightX = secondStemEndX + (secondWidth / 2) * Math.cos(secondRad - Math.PI / 2);
    const secRightY = secondStemEndY + (secondWidth / 2) * Math.sin(secondRad - Math.PI / 2);

    svg.append("line")
      .attr("x1", centerX).attr("y1", centerY)
      .attr("x2", secondStemEndX).attr("y2", secondStemEndY)
      .attr("stroke", "#E8E8E8").attr("stroke-width", secondWidth).attr("stroke-linecap", "round");
    svg.append("polygon")
      .attr("points", `${secLeftX},${secLeftY} ${secondTipX},${secondTipY} ${secRightX},${secRightY}`)
      .attr("fill", "#E8E8E8");

    // Counterweight arrow
    const counterAngle = radians(secondAngle - 90 + 180);
    const counterDist = 20;
    const counterX = centerX + counterDist * Math.cos(counterAngle);
    const counterY = centerY + counterDist * Math.sin(counterAngle);
    const arrowHeadLen = 8;
    const arrowHeadW = 4;
    const arrowTipX = centerX + (counterDist + arrowHeadLen) * Math.cos(counterAngle);
    const arrowTipY = centerY + (counterDist + arrowHeadLen) * Math.sin(counterAngle);
    const wing1X = counterX + arrowHeadW * Math.cos(counterAngle + Math.PI / 2);
    const wing1Y = counterY + arrowHeadW * Math.sin(counterAngle + Math.PI / 2);
    const wing2X = counterX + arrowHeadW * Math.cos(counterAngle - Math.PI / 2);
    const wing2Y = counterY + arrowHeadW * Math.sin(counterAngle - Math.PI / 2);
    svg.append("polygon")
      .attr("points", `${arrowTipX},${arrowTipY} ${wing1X},${wing1Y} ${centerX},${centerY} ${wing2X},${wing2Y}`)
      .attr("fill", "#E8E8E8");

    // Center pivot
    svg.append("circle")
      .attr("cx", centerX).attr("cy", centerY)
      .attr("r", 5).attr("fill", "#E8E8E8")
      .attr("stroke", "#C0C0C0").attr("stroke-width", 0.5);

    // Crown
    const crownX = centerX + 210 + 15;
    const crownY = centerY;
    const crownWidth = 11;
    const crownHeight = 32;
    svg.append("rect")
      .attr("x", crownX - crownWidth / 2).attr("y", crownY - crownHeight / 2)
      .attr("width", crownWidth).attr("height", crownHeight)
      .attr("rx", 5.5).attr("ry", 5.5)
      .attr("fill", "#C0C0C0").attr("stroke", "#A0A0A0").attr("stroke-width", 0.8);

    for (let i = 0; i < 7; i++) {
      const lineX = crownX - crownWidth / 2 + 2 + (i * (crownWidth - 4) / 6);
      svg.append("line")
        .attr("x1", lineX).attr("y1", crownY - crownHeight / 2 + 4)
        .attr("x2", lineX).attr("y2", crownY + crownHeight / 2 - 4)
        .attr("stroke", "#A0A0A0").attr("stroke-width", 0.4);
    }
  };

  useEffect(drawClock, [time]);

  return (
    <div className="clock">
      <svg id="clock-svg"></svg>
    </div>
  );
};

export default Clock;