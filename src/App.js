import React, { useEffect, useRef, useState } from "react";
import "./App.css";

function App() {
  // Tracks (start outside left, end at 1150)
  const tracks = [
    "M -300 100 L 1150 100",
    "M -300 250 L 1150 250",
    "M -300 400 L 1150 400",
    "M -300 550 L 1150 550",
    "M -300 700 L 1150 700",
  ];

  const trainsPerTrack = 5; // 🚆 5 trains per track
  const trainWidth = 180;
  const trainHeight = 90;
  const trainSpacing = 220; // spacing between trains when stopped
  const trainImageUrl =
    "http://cliparts.co/cliparts/8TG/6qq/8TG6qqaqc.png";

  // Different speeds per track
  const trackDurations = [3000, 4000, 2500, 3500, 2800];

  const pathRefs = useRef([]);
  const [trainPositions, setTrainPositions] = useState(
    tracks.map(() =>
      Array(trainsPerTrack).fill({ x: -300, y: 0 })
    )
  );

  useEffect(() => {
    const startTime = Date.now();

    const animate = () => {
      const now = Date.now();
      const elapsed = now - startTime;

      const positions = tracks.map((_, trackIndex) => {
        const path = pathRefs.current[trackIndex];
        const length = path.getTotalLength();
        const durationPerTrain = trackDurations[trackIndex];

        return Array(trainsPerTrack)
          .fill(0)
          .map((_, trainIndex) => {
            const trainStart = trainIndex * durationPerTrain;
            const trainEnd = trainStart + durationPerTrain;
            let progress = 0;

            if (elapsed >= trainEnd) progress = 1;
            else if (elapsed >= trainStart)
              progress = (elapsed - trainStart) / durationPerTrain;

            const point = path.getPointAtLength(progress * length);

            // keep trains within bounds
            const maxX =
              1150 - trainWidth - trainIndex * trainSpacing;
            const minX = -300; // start off-screen left
            const x = Math.min(Math.max(point.x, minX), maxX);

            return { x, y: point.y };
          });
      });

      setTrainPositions(positions);

      const allArrived = positions.every((trackTrains) =>
        trackTrains.every(
          (train, idx) =>
            train.x >= 1150 - trainWidth - idx * trainSpacing
        )
      );

      if (!allArrived) requestAnimationFrame(animate);
    };

    animate();
  }, []);

  return (
    <div className="App">
      <h1>🚆 Train Fleet Simulation</h1>
      <svg width="1300" height="850">
        {/* Tracks */}
        {tracks.map((d, trackIndex) => (
          <path
            key={trackIndex}
            ref={(el) => (pathRefs.current[trackIndex] = el)}
            d={d}
            stroke="black"
            strokeWidth="2"
            fill="none"
          />
        ))}

        {/* Trains */}
        {trainPositions.map((trackTrains, trackIndex) =>
          trackTrains.map((train, trainIndex) => (
            <g
              key={`${trackIndex}-${trainIndex}`}
              transform={`translate(${train.x}, ${
                train.y - trainHeight / 2
              })`}
            >
              <image
                href={trainImageUrl}
                width={trainWidth}
                height={trainHeight}
              />
            </g>
          ))
        )}
      </svg>
    </div>
  );
}

export default App;
