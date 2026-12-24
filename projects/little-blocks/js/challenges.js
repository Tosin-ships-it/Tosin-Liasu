/* -------------------------------------------------------------------
   Little Blocks — Optional Build Challenges
   ------------------------------------------------------------------- */

export const CHALLENGES = [
  {
    id: 'lookout',
    title: 'The Lookout',
    summary: 'Build a tall tower with a distinctive observation top.',
    inspirationSvg: `
      <svg viewBox="0 0 120 84" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="120" height="84" rx="8" fill="#F4F3FF"/>
        <path d="M30 68L60 76L90 68L60 60L30 68Z" fill="#E8E5F5"/>
        <rect x="49" y="38" width="22" height="30" rx="2" fill="#4F46E5"/>
        <rect x="42" y="32" width="36" height="8" rx="2" fill="#10B981"/>
        <polygon points="60,12 76,32 44,32" fill="#F59E0B"/>
      </svg>`,
    objectives: [
      {
        id: 'lookout-height',
        label: 'Build a tower with a raised structure (3+ units tall)',
        type: 'auto',
        check: (stats) => stats.maxTopY >= 3,
      },
      {
        id: 'lookout-shapes',
        label: 'Use at least 3 different shapes',
        type: 'auto',
        check: (stats) => stats.distinctShapes >= 3,
      },
      {
        id: 'lookout-top',
        label: 'Include an observation platform or distinctive top',
        type: 'auto',
        check: (stats) => stats.maxTopY >= 3 && stats.hasLookoutTop,
      },
    ],
  },
  {
    id: 'crossing',
    title: 'The Crossing',
    summary: 'Span a bridge across an open gap between two supports.',
    inspirationSvg: `
      <svg viewBox="0 0 120 84" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <rect width="120" height="84" rx="8" fill="#F4F3FF"/>
        <path d="M18 68L60 77L102 68L60 59L18 68Z" fill="#E8E5F5"/>
        <rect x="28" y="38" width="16" height="30" rx="2" fill="#10B981"/>
        <rect x="76" y="38" width="16" height="30" rx="2" fill="#10B981"/>
        <rect x="26" y="28" width="68" height="10" rx="2" fill="#F59E0B"/>
        <circle cx="60" cy="22" r="6" fill="#0EA5E9"/>
      </svg>`,
    objectives: [
      {
        id: 'crossing-bridge',
        label: 'Build a bridge connecting two separate platforms',
        type: 'auto',
        check: (stats) => stats.hasBridge,
      },
      {
        id: 'crossing-details',
        label: 'Include supporting or decorative elements',
        type: 'manual',
      },
      {
        id: 'crossing-shapes',
        label: 'Use at least 3 different shapes',
        type: 'auto',
        check: (stats) => stats.distinctShapes >= 3,
      },
    ],
  },
  {
    id: 'house',
    title: 'The House',
    summary: 'Build a house with windows, a door, stairs, and your choice of shapes.',
    inspirationHtml: `<img src="./assets/house-inspiration.png" alt="House build inspiration" style="border-radius: 8px; width: 100%; max-width: 180px; margin: 0 auto;" />`,
    objectives: [
      {
        id: 'house-windows',
        label: 'Include at least 3 windows',
        type: 'auto',
        check: (stats) => (stats.shapeCounts?.window || 0) >= 3,
      },
      {
        id: 'house-door',
        label: 'Include at least 1 door',
        type: 'auto',
        check: (stats) => (stats.shapeCounts?.door || 0) >= 1,
      },
      {
        id: 'house-stairs',
        label: 'Include at least 1 staircase',
        type: 'auto',
        check: (stats) => (stats.shapeCounts?.stairs || 0) >= 1,
      },
      {
        id: 'house-shapes',
        label: 'Use at least 4 different shapes',
        type: 'auto',
        check: (stats) => stats.distinctShapes >= 4,
      },
      {
        id: 'house-colors',
        label: 'Use at least 3 colours',
        type: 'auto',
        check: (stats) => stats.distinctColors >= 3,
      },
    ],
  },
];

export function createChallengeController() {
  let activeChallengeId = null;
  const manualChecks = new Map(); // `${challengeId}:${objectiveId}` -> boolean
  const bestStars = new Map();    // challengeId -> 0..3

  function getActiveChallenge() {
    return CHALLENGES.find((c) => c.id === activeChallengeId) || null;
  }

  function startChallenge(challengeId) {
    const challenge = CHALLENGES.find((c) => c.id === challengeId);
    if (!challenge) return null;
    activeChallengeId = challenge.id;
    challenge.objectives.forEach((obj) => {
      if (obj.type === 'manual') {
        manualChecks.set(`${challenge.id}:${obj.id}`, false);
      }
    });
    return challenge;
  }

  function exitToFreeBuild() {
    activeChallengeId = null;
  }

  function setManualObjective(challengeId, objectiveId, checked) {
    manualChecks.set(`${challengeId}:${objectiveId}`, Boolean(checked));
  }

  function isManualChecked(challengeId, objectiveId) {
    return Boolean(manualChecks.get(`${challengeId}:${objectiveId}`));
  }

  function evaluateActive(stats) {
    const challenge = getActiveChallenge();
    if (!challenge) return null;

    const results = challenge.objectives.map((obj) => {
      const completed =
        obj.type === 'auto'
          ? Boolean(obj.check(stats))
          : isManualChecked(challenge.id, obj.id);
      return {
        ...obj,
        completed,
      };
    });

    const stars = results.filter((r) => r.completed).length;
    const maxStars = challenge.objectives.length;
    const prevBest = bestStars.get(challenge.id) || 0;
    if (stars > prevBest) {
      bestStars.set(challenge.id, stars);
    }

    return {
      challenge,
      results,
      stars,
      maxStars,
    };
  }

  function getBestStars(challengeId) {
    return bestStars.get(challengeId) || 0;
  }

  function getNextChallenge(currentId = activeChallengeId) {
    const idx = CHALLENGES.findIndex((c) => c.id === currentId);
    if (idx === -1 || idx + 1 >= CHALLENGES.length) return null;
    return CHALLENGES[idx + 1];
  }

  return {
    getActiveChallenge,
    startChallenge,
    exitToFreeBuild,
    setManualObjective,
    isManualChecked,
    evaluateActive,
    getBestStars,
    getNextChallenge,
  };
}
