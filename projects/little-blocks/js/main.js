/* -------------------------------------------------------------------
   Little Blocks — Main Entry & Interaction Controller
   ------------------------------------------------------------------- */

import * as THREE from '../vendor/three.module.min.js';
import { createSceneContext } from './scene.js';
import { BLOCK_PALETTE, BLOCK_SHAPES, PRISM_LENGTHS, PYRAMID_SIZES, STAIR_SIZES, DOOR_SIZES, WINDOW_SIZES, ARCH_SIZES, WEDGE_SIZES, createBlockManager } from './blocks.js';
import { CHALLENGES, createChallengeController } from './challenges.js';

function initLittleBlocks() {
  const stage = document.getElementById('lb-stage');
  const canvas = document.getElementById('lb-canvas');
  const fallback = document.getElementById('lb-fallback');

  const blockToolBtn = document.getElementById('lb-tool-block');
  const activeSwatchEl = document.getElementById('lb-active-swatch');
  const activeShapeLabelEl = document.getElementById('lb-active-shape-label');
  const mobileDrawerEl = document.getElementById('lb-mobile-drawer');
  const mobileDrawerBtn = document.getElementById('lb-mobile-drawer-btn');
  const mobileDrawerDoneBtn = document.getElementById('lb-drawer-done');
  const mobileSwatchEl = document.getElementById('lb-mobile-swatch');
  const mobileShapeLabelEl = document.getElementById('lb-mobile-shape-label');
  const drawerExtrasEl = document.getElementById('lb-drawer-extras');
  const toolbarToolsEl = document.getElementById('lb-toolbar-tools');
  const shapeTabsEl = document.getElementById('lb-shape-tabs');
  const shapesEl = document.getElementById('lb-shapes');
  const prismLengthsEl = document.getElementById('lb-prism-lengths');
  const pyramidSizesEl = document.getElementById('lb-pyramid-sizes');
  const stairSizesEl = document.getElementById('lb-stair-sizes');
  const doorSizesEl = document.getElementById('lb-door-sizes');
  const windowSizesEl = document.getElementById('lb-window-sizes');
  const archSizesEl = document.getElementById('lb-arch-sizes');
  const wedgeSizesEl = document.getElementById('lb-wedge-sizes');
  const rotateBtn = document.getElementById('lb-btn-rotate');
  const rotateLabelEl = document.getElementById('lb-rotate-label');
  const paletteEl = document.getElementById('lb-palette');
  const removeToolBtn = document.getElementById('lb-tool-remove');
  const orbitToolBtn = document.getElementById('lb-tool-orbit');
  const undoBtn = document.getElementById('lb-btn-undo');
  const redoBtn = document.getElementById('lb-btn-redo');
  const clearBtn = document.getElementById('lb-btn-clear');
  const hintEl = document.getElementById('lb-hint');

  const blockCountEl = document.getElementById('lb-block-count');
  const blockLabelEl = document.getElementById('lb-block-label');
  const toastEl = document.getElementById('lb-toast');
  const srStatusEl = document.getElementById('lb-sr-status');

  function announce(message) {
    if (!srStatusEl || !message) return;
    srStatusEl.textContent = '';
    requestAnimationFrame(() => {
      srStatusEl.textContent = message;
    });
  }

  const confirmBar = document.getElementById('lb-confirm-bar');
  const confirmPlaceBtn = document.getElementById('lb-confirm-place');
  const confirmCancelBtn = document.getElementById('lb-confirm-cancel');

  const challengesBtn = document.getElementById('lb-challenges-btn');
  const challengesBtnLabel = document.getElementById('lb-challenges-btn-label');
  const pickerEl = document.getElementById('lb-challenge-picker');
  const pickerListEl = document.getElementById('lb-picker-list');
  const pickerCloseBtn = document.getElementById('lb-picker-close');
  const pickerFreeBuildBtn = document.getElementById('lb-picker-freebuild');

  const hudEl = document.getElementById('lb-challenge-hud');
  const hudTitleEl = document.getElementById('lb-hud-title');
  const hudProgressEl = document.getElementById('lb-hud-progress');
  const hudStarsEl = document.getElementById('lb-hud-stars');
  const hudCollapseBtn = document.getElementById('lb-hud-collapse');
  const mobileQuery = window.matchMedia('(max-width: 639px)');
  let lastAnnouncedCompleteId = null;
  const hudBodyEl = document.getElementById('lb-hud-body');
  const hudObjectivesEl = document.getElementById('lb-hud-objectives');
  const hudArtEl = document.getElementById('lb-hud-art');
  const hudInspirationEl = document.getElementById('lb-hud-inspiration');
  const hudCompleteEl = document.getElementById('lb-hud-complete');
  const hudNextBtn = document.getElementById('lb-hud-next');
  const hudReplayBtn = document.getElementById('lb-hud-replay');
  const hudFreeBuildBtn = document.getElementById('lb-hud-freebuild');

  if (!stage || !canvas) return;

  let sceneContext;
  try {
    sceneContext = createSceneContext(stage, canvas);
  } catch (error) {
    if (fallback) fallback.hidden = false;
    canvas.hidden = true;
    return;
  }

  const { renderer, scene, camera, controls, platformMesh } = sceneContext;
  const blocks = createBlockManager(scene, platformMesh);
  const challenges = createChallengeController();

  function renderStarIcons(earnedCount, totalCount = 3) {
    return Array.from({ length: totalCount }, (_, idx) => idx + 1)
      .map(
        (n) =>
          `<svg class="lb-star${n <= earnedCount ? ' is-earned' : ''}" width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>`
      )
      .join('');
  }

  function renderPickerList() {
    if (!pickerListEl) return;
    const active = challenges.getActiveChallenge();
    pickerListEl.innerHTML = '';

    CHALLENGES.forEach((c) => {
      const card = document.createElement('div');
      card.className = 'lb-picker-card';

      const best = challenges.getBestStars(c.id);
      const total = c.objectives.length;
      const isCurrent = active && active.id === c.id;

      card.innerHTML = `
        <div class="lb-picker-card-top">
          <strong class="lb-picker-card-title">${c.title}</strong>
          <span class="lb-hud-stars" aria-label="${best} of ${total} stars">${renderStarIcons(best, total)}</span>
        </div>
        <p class="lb-picker-card-desc">${c.summary}</p>
        <div class="lb-picker-card-actions">
          <span class="lb-hud-kicker">${c.objectives.length} objectives</span>
          <button type="button" class="lb-picker-start" data-challenge-id="${c.id}">${isCurrent ? 'Replay' : 'Start'}</button>
        </div>
      `;

      const startBtn = card.querySelector('.lb-picker-start');
      startBtn.addEventListener('click', () => startOrReplayChallenge(c.id));
      pickerListEl.appendChild(card);
    });
  }

  function setHudExpanded(expanded, restoreFocus = false) {
    if (!hudEl || !hudBodyEl || !hudCollapseBtn) return;
    hudBodyEl.hidden = !expanded;
    hudEl.classList.toggle('is-expanded', expanded);
    hudCollapseBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
    hudCollapseBtn.setAttribute('aria-label', expanded ? 'Hide challenge details' : 'Show challenge details');
    hudCollapseBtn.textContent = expanded ? 'Hide' : (mobileQuery.matches ? 'Details' : 'Show');
    if (expanded && mobileQuery.matches && mobileDrawerEl && mobileDrawerEl.classList.contains('is-open')) {
      toggleMobileDrawer(false, false);
    }
    if (!expanded && restoreFocus) {
      hudCollapseBtn.focus();
    }
  }

  function updateChallengeProgress() {
    const active = challenges.getActiveChallenge();
    if (!active || !hudEl) {
      if (hudEl) {
        hudEl.hidden = true;
        hudEl.classList.remove('is-complete', 'is-expanded');
      }
      if (challengesBtnLabel) challengesBtnLabel.textContent = 'Challenges';
      if (challengesBtn) challengesBtn.classList.remove('is-active');
      lastAnnouncedCompleteId = null;
      return;
    }

    const evaluation = challenges.evaluateActive(blocks.getBuildStats());
    if (!evaluation) return;

    const isComplete = evaluation.stars === evaluation.maxStars;
    hudEl.hidden = false;
    hudEl.classList.toggle('is-complete', isComplete);
    if (challengesBtnLabel) challengesBtnLabel.textContent = `${evaluation.stars}/${evaluation.maxStars} ★`;
    if (challengesBtn) challengesBtn.classList.add('is-active');
    if (hudTitleEl) hudTitleEl.textContent = evaluation.challenge.title;
    if (hudProgressEl) {
      hudProgressEl.textContent = isComplete
        ? `${evaluation.stars}/${evaluation.maxStars} ★ · Done`
        : `${evaluation.stars}/${evaluation.maxStars} ★`;
    }
    if (hudStarsEl) {
      hudStarsEl.innerHTML = renderStarIcons(evaluation.stars, evaluation.maxStars);
      hudStarsEl.setAttribute('aria-label', `${evaluation.stars} of ${evaluation.maxStars} stars earned`);
    }

    if (hudObjectivesEl) {
      hudObjectivesEl.innerHTML = '';
      evaluation.results.forEach((obj) => {
        const li = document.createElement('li');
        li.className = `lb-obj-item${obj.completed ? ' is-done' : ''}`;

        if (obj.type === 'auto') {
          const srStatus = document.createElement('span');
          srStatus.className = 'lb-sr-only';
          srStatus.textContent = obj.completed ? 'Completed: ' : 'Not completed: ';
          const badge = document.createElement('span');
          badge.className = 'lb-obj-badge';
          badge.setAttribute('aria-hidden', 'true');
          badge.innerHTML = '&#10003;';
          const text = document.createElement('span');
          text.textContent = obj.label;
          li.appendChild(srStatus);
          li.appendChild(badge);
          li.appendChild(text);
        } else {
          const labelEl = document.createElement('label');
          labelEl.className = 'lb-obj-label';
          const cb = document.createElement('input');
          cb.type = 'checkbox';
          cb.className = 'lb-obj-check';
          cb.checked = obj.completed;
          cb.dataset.objectiveId = obj.id;
          cb.addEventListener('change', () => {
            challenges.setManualObjective(evaluation.challenge.id, obj.id, cb.checked);
            updateChallengeProgress();
            renderPickerList();
          });

          const text = document.createElement('span');
          text.textContent = obj.label;
          labelEl.appendChild(cb);
          labelEl.appendChild(text);
          li.appendChild(labelEl);
        }

        hudObjectivesEl.appendChild(li);
      });
    }

    let newlyCompleted = false;
    if (isComplete && lastAnnouncedCompleteId !== evaluation.challenge.id) {
      lastAnnouncedCompleteId = evaluation.challenge.id;
      announce(`Challenge complete! ${evaluation.challenge.title}, ${evaluation.stars} of ${evaluation.maxStars} stars earned.`);
      newlyCompleted = true;
    } else if (!isComplete && lastAnnouncedCompleteId === evaluation.challenge.id) {
      lastAnnouncedCompleteId = null;
    }

    if (hudCompleteEl) {
      hudCompleteEl.hidden = !isComplete;
      const completeTextEl = hudCompleteEl.querySelector('.lb-hud-complete-text');
      if (completeTextEl) {
        completeTextEl.textContent = `Challenge complete! ${evaluation.stars}/${evaluation.maxStars} ★`;
      }
      if (hudNextBtn) {
        const nextChallenge = isComplete ? challenges.getNextChallenge(evaluation.challenge.id) : null;
        if (nextChallenge) {
          hudNextBtn.hidden = false;
          hudNextBtn.textContent = `Next: ${nextChallenge.title} →`;
          hudNextBtn.dataset.nextId = nextChallenge.id;
        } else {
          hudNextBtn.hidden = true;
          delete hudNextBtn.dataset.nextId;
        }
      }
    }
    return newlyCompleted;
  }

  function togglePicker(forceState) {
    if (!pickerEl || !challengesBtn) return;
    const nextOpen = typeof forceState === 'boolean' ? forceState : pickerEl.hidden;
    pickerEl.hidden = !nextOpen;
    challengesBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    if (nextOpen) {
      renderPickerList();
      if (pickerCloseBtn) pickerCloseBtn.focus();
    } else if (pickerEl.contains(document.activeElement)) {
      challengesBtn.focus();
    }
  }

  function startOrReplayChallenge(challengeId) {
    const started = challenges.startChallenge(challengeId);
    if (!started) return;

    clearStagedPlacement();
    blocks.clearAll({ recordHistory: false });
    updateCounter();
    updateHistoryControls();

    if (hudArtEl) hudArtEl.innerHTML = started.inspirationHtml || started.inspirationSvg || '';
    if (hudInspirationEl) hudInspirationEl.open = false;
    lastAnnouncedCompleteId = null;
    setHudExpanded(!mobileQuery.matches, false);

    togglePicker(false);
    updateChallengeProgress();
    renderPickerList();
    announce(`Started challenge: ${started.title}.`);
  }

  function switchToFreeBuild() {
    challenges.exitToFreeBuild();
    togglePicker(false);
    updateChallengeProgress();
    renderPickerList();
    announce('Switched to Free Build mode.');
  }

  if (challengesBtn) challengesBtn.addEventListener('click', () => togglePicker());
  if (pickerCloseBtn) pickerCloseBtn.addEventListener('click', () => togglePicker(false));
  if (pickerFreeBuildBtn) pickerFreeBuildBtn.addEventListener('click', switchToFreeBuild);

  // Close challenges dropdown when clicking/tapping outside or pressing Escape
  document.addEventListener('pointerdown', (event) => {
    if (!pickerEl || pickerEl.hidden) return;
    if (pickerEl.contains(event.target)) return;
    if (challengesBtn && challengesBtn.contains(event.target)) return;
    togglePicker(false);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && pickerEl && !pickerEl.hidden) {
      togglePicker(false);
    }
  });
  if (hudFreeBuildBtn) hudFreeBuildBtn.addEventListener('click', switchToFreeBuild);
  if (hudNextBtn) {
    hudNextBtn.addEventListener('click', () => {
      const nextId = hudNextBtn.dataset.nextId;
      if (nextId) startOrReplayChallenge(nextId);
    });
  }
  if (hudReplayBtn) {
    hudReplayBtn.addEventListener('click', () => {
      const active = challenges.getActiveChallenge();
      if (active) startOrReplayChallenge(active.id);
    });
  }
  if (hudCollapseBtn && hudBodyEl) {
    hudCollapseBtn.addEventListener('click', () => {
      setHudExpanded(hudBodyEl.hidden, false);
    });
  }

  let toastTimer = null;
  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 2200);
  }

  function updateCounter() {
    const count = blocks.getBlockCount();
    if (blockCountEl) blockCountEl.textContent = String(count);
    if (blockLabelEl) blockLabelEl.textContent = count === 1 ? 'block' : 'blocks';
    return updateChallengeProgress();
  }

  function updateHistoryControls() {
    if (undoBtn) undoBtn.disabled = !blocks.canUndo();
    if (redoBtn) redoBtn.disabled = !blocks.canRedo();
    if (clearBtn) clearBtn.disabled = blocks.getBlockCount() === 0;
  }

  // Initial starter cube centered on the platform (not recorded in undo history)
  blocks.placeBlock(0, 0, 0, {
    shapeId: 'cube',
    colorId: BLOCK_PALETTE[0].id,
    rotation: 0,
    recordHistory: false,
  });
  updateCounter();
  updateHistoryControls();

  // Tool state: 'block' | 'remove' | 'orbit'
  let activeTool = 'block';
  const pointerNdc = new THREE.Vector2();
  let hasPointer = false;
  let pointerDownPos = null;
  let stagedTarget = null;
  const TAP_MOVE_THRESHOLD_PX = 6;

  function clearStagedPlacement() {
    stagedTarget = null;
    if (confirmBar) confirmBar.hidden = true;
    blocks.hideGhost();
  }

  function stagePlacement(target) {
    stagedTarget = target;
    blocks.setGhostPlacement(target);
    if (confirmBar) confirmBar.hidden = false;
  }

  function confirmStagedPlacement() {
    if (!stagedTarget) return;
    const placed = blocks.placeBlock(stagedTarget.gx, stagedTarget.gy, stagedTarget.gz, {
      shapeId: stagedTarget.shapeId,
      rotation: stagedTarget.rotation,
      length: stagedTarget.length,
    });
    if (placed) {
      updateCounter();
      updateHistoryControls();
    }
    clearStagedPlacement();
  }

  function handleUndo() {
    clearStagedPlacement();
    blocks.clearRemoveHover();
    if (blocks.undo()) {
      updateCounter();
      updateHistoryControls();
      announce(`Undid last action. ${blocks.getBlockCount()} ${blocks.getBlockCount() === 1 ? 'block' : 'blocks'}.`);
      if (hasPointer) {
        if (activeTool === 'block') blocks.updateGhost(pointerNdc, camera, true);
        else if (activeTool === 'remove') blocks.updateRemoveHover(pointerNdc, camera, true);
      }
    }
  }

  function handleRedo() {
    clearStagedPlacement();
    blocks.clearRemoveHover();
    if (blocks.redo()) {
      updateCounter();
      updateHistoryControls();
      announce(`Redid action. ${blocks.getBlockCount()} ${blocks.getBlockCount() === 1 ? 'block' : 'blocks'}.`);
      if (hasPointer) {
        if (activeTool === 'block') blocks.updateGhost(pointerNdc, camera, true);
        else if (activeTool === 'remove') blocks.updateRemoveHover(pointerNdc, camera, true);
      }
    }
  }

  function handleClear() {
    clearStagedPlacement();
    if (blocks.clearAll()) {
      updateCounter();
      updateHistoryControls();
      announce('Platform cleared. 0 blocks.');
      if (hasPointer && activeTool === 'block') {
        blocks.updateGhost(pointerNdc, camera, true);
      }
    }
  }

  if (confirmPlaceBtn) confirmPlaceBtn.addEventListener('click', confirmStagedPlacement);
  if (confirmCancelBtn) confirmCancelBtn.addEventListener('click', clearStagedPlacement);
  if (undoBtn) undoBtn.addEventListener('click', handleUndo);
  if (redoBtn) redoBtn.addEventListener('click', handleRedo);
  if (clearBtn) clearBtn.addEventListener('click', handleClear);

  const SHAPE_CATEGORIES = {
    basic: ['cube', 'wall', 'pillar', 'beam'],
    geometric: ['prism', 'pyramid', 'cylinder', 'sphere'],
    special: ['stairs', 'door', 'window', 'arch', 'wedge'],
  };

  const SHAPE_ICONS = {
    cube: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3" y="3" width="10" height="10" rx="1.5"/></svg>',
    wall: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2" y="3" width="12" height="10" rx="1.2"/><line x1="2" y1="8" x2="14" y2="8"/><line x1="8" y1="3" x2="8" y2="8"/></svg>',
    pillar: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="5" y="2" width="6" height="12" rx="1.2"/></svg>',
    beam: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="1.5" y="5.5" width="13" height="5" rx="1.2"/></svg>',
    prism: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><polygon points="8,3 14,13 2,13"/></svg>',
    pyramid: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><polygon points="8,2 14,12 8,14 2,12"/><line x1="8" y1="2" x2="8" y2="14"/></svg>',
    cylinder: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><ellipse cx="8" cy="4.2" rx="4.5" ry="1.8"/><path d="M3.5 4.2v7.6c0 1 2 1.8 4.5 1.8s4.5-.8 4.5-1.8V4.2"/></svg>',
    sphere: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="8" cy="8" r="5.5"/><path d="M5.5 5.2a3.5 3.5 0 0 1 4.2-.3" stroke-linecap="round"/></svg>',
    stairs: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M2 13h12V3h-4v3.3H6v3.3H2V13z"/></svg>',
    door: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="4" y="2" width="8" height="12" rx="1"/><circle cx="10" cy="8.5" r="0.8" fill="currentColor"/></svg>',
    window: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="2.5" y="2.5" width="11" height="11" rx="1.2"/><rect x="5" y="5" width="6" height="6" rx="0.5"/></svg>',
    arch: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 13.5V8a5.5 5.5 0 0 1 11 0v5.5h-3V8.2a2.5 2.5 0 0 0-5 0v5.3h-3z"/></svg>',
    wedge: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true"><polygon points="2,13 14,13 14,3"/></svg>',
  };

  let activeCategory = 'basic';
  const catTabButtons = shapeTabsEl ? Array.from(shapeTabsEl.querySelectorAll('.lb-cat-tab')) : [];

  function selectCategory(category) {
    if (!SHAPE_CATEGORIES[category]) return;
    activeCategory = category;
    catTabButtons.forEach((tab) => {
      const isActive = tab.dataset.category === category;
      tab.classList.toggle('is-active', isActive);
      tab.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
    const visibleIds = SHAPE_CATEGORIES[category];
    shapeButtons.forEach((btn, id) => {
      btn.hidden = !visibleIds.includes(id);
    });
  }

  catTabButtons.forEach((tab) => {
    tab.addEventListener('click', () => selectCategory(tab.dataset.category));
  });

  // Shape selector
  const shapeButtons = new Map();
  function selectShape(shapeId, switchToBlock = true) {
    if (!blocks.setSelectedShape(shapeId)) return;
    clearStagedPlacement();
    const shapeMeta = BLOCK_SHAPES.find((s) => s.id === shapeId);
    if (activeShapeLabelEl && shapeMeta) {
      activeShapeLabelEl.textContent = shapeMeta.label;
    }
    if (blockToolBtn && shapeMeta) {
      blockToolBtn.setAttribute('aria-label', `Place block tool: ${shapeMeta.label}`);
    }
    if (mobileShapeLabelEl && shapeMeta) {
      mobileShapeLabelEl.textContent = shapeMeta.label;
    }
    if (mobileDrawerBtn && shapeMeta) {
      mobileDrawerBtn.setAttribute('aria-label', `Choose shape and colour: ${shapeMeta.label}`);
    }
    shapeButtons.forEach((btn, id) => {
      const selected = id === shapeId;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
    if (prismLengthsEl) {
      prismLengthsEl.hidden = shapeId !== 'prism';
    }
    if (pyramidSizesEl) {
      pyramidSizesEl.hidden = shapeId !== 'pyramid';
    }
    if (stairSizesEl) {
      stairSizesEl.hidden = shapeId !== 'stairs';
    }
    if (doorSizesEl) {
      doorSizesEl.hidden = shapeId !== 'door';
    }
    if (windowSizesEl) {
      windowSizesEl.hidden = shapeId !== 'window';
    }
    if (archSizesEl) {
      archSizesEl.hidden = shapeId !== 'arch';
    }
    if (wedgeSizesEl) {
      wedgeSizesEl.hidden = shapeId !== 'wedge';
    }
    if (switchToBlock && activeTool !== 'block') {
      setActiveTool('block');
    } else if (activeTool === 'block' && hasPointer) {
      blocks.updateGhost(pointerNdc, camera, true);
    }
  }

  // Triangular Prism size stepper (1×1 up to platform size 10×10)
  const minPrismLength = PRISM_LENGTHS[0].length;
  const maxPrismLength = PRISM_LENGTHS[PRISM_LENGTHS.length - 1].length;
  let prismDecBtn = null;
  let prismIncBtn = null;
  let prismValueEl = null;

  function selectPrismLength(length, switchToBlock = true) {
    if (!blocks.setPrismLength(length)) return;
    clearStagedPlacement();
    if (prismValueEl) {
      prismValueEl.textContent = `${length}×${length}`;
    }
    if (prismDecBtn) {
      prismDecBtn.disabled = length <= minPrismLength;
    }
    if (prismIncBtn) {
      prismIncBtn.disabled = length >= maxPrismLength;
    }
    if (switchToBlock) {
      announce(`Prism size ${length} by ${length}.`);
      if (activeTool !== 'block') {
        setActiveTool('block');
      } else if (activeTool === 'block' && hasPointer) {
        blocks.updateGhost(pointerNdc, camera, true);
      }
    }
  }

  if (prismLengthsEl) {
    prismDecBtn = document.createElement('button');
    prismDecBtn.type = 'button';
    prismDecBtn.className = 'lb-length-btn lb-stepper-btn';
    prismDecBtn.textContent = '−';
    prismDecBtn.title = 'Decrease prism size';
    prismDecBtn.setAttribute('aria-label', 'Decrease prism size');
    prismDecBtn.addEventListener('click', () => {
      selectPrismLength(Math.max(minPrismLength, blocks.getPrismLength() - 1), true);
    });

    prismValueEl = document.createElement('span');
    prismValueEl.className = 'lb-stepper-value';
    prismValueEl.textContent = `${minPrismLength}×${minPrismLength}`;

    prismIncBtn = document.createElement('button');
    prismIncBtn.type = 'button';
    prismIncBtn.className = 'lb-length-btn lb-stepper-btn';
    prismIncBtn.textContent = '+';
    prismIncBtn.title = 'Increase prism size';
    prismIncBtn.setAttribute('aria-label', 'Increase prism size');
    prismIncBtn.addEventListener('click', () => {
      selectPrismLength(Math.min(maxPrismLength, blocks.getPrismLength() + 1), true);
    });

    prismLengthsEl.append(prismDecBtn, prismValueEl, prismIncBtn);
  }

  // Pyramid base size selector (Small = 1x1, Medium = 2x2, Large = 3x3, XL = 4x4)
  const pyramidSizeButtons = new Map();
  function selectPyramidSize(size, switchToBlock = true) {
    if (!blocks.setPyramidSize(size)) return;
    clearStagedPlacement();
    pyramidSizeButtons.forEach((btn, s) => {
      const selected = s === size;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
    if (switchToBlock && activeTool !== 'block') {
      setActiveTool('block');
    } else if (activeTool === 'block' && hasPointer) {
      blocks.updateGhost(pointerNdc, camera, true);
    }
  }

  if (pyramidSizesEl) {
    PYRAMID_SIZES.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lb-length-btn';
      btn.dataset.size = String(opt.size);
      btn.textContent = opt.label;
      btn.title = opt.title;
      btn.setAttribute('aria-label', opt.title);
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => selectPyramidSize(opt.size, true));
      pyramidSizesEl.appendChild(btn);
      pyramidSizeButtons.set(opt.size, btn);
    });
  }

  // Staircase size selector (Short = 1x1x1, Medium = 1x2x2, Long = 1x3x3)
  const stairSizeButtons = new Map();
  function selectStairSize(size, switchToBlock = true) {
    if (!blocks.setStairSize(size)) return;
    clearStagedPlacement();
    stairSizeButtons.forEach((btn, s) => {
      const selected = s === size;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
    if (switchToBlock && activeTool !== 'block') {
      setActiveTool('block');
    } else if (activeTool === 'block' && hasPointer) {
      blocks.updateGhost(pointerNdc, camera, true);
    }
  }

  if (stairSizesEl) {
    STAIR_SIZES.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lb-length-btn';
      btn.dataset.stairSize = String(opt.size);
      btn.textContent = opt.label;
      btn.title = opt.title;
      btn.setAttribute('aria-label', opt.title);
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => selectStairSize(opt.size, true));
      stairSizesEl.appendChild(btn);
      stairSizeButtons.set(opt.size, btn);
    });
  }

  function setupVariantSelector(containerEl, items, setter, dataAttr) {
    const map = new Map();
    function selectVariant(size, switchToBlock = true) {
      if (!setter(size)) return;
      clearStagedPlacement();
      map.forEach((btn, s) => {
        const selected = s === size;
        btn.classList.toggle('is-selected', selected);
        btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
      if (switchToBlock && activeTool !== 'block') {
        setActiveTool('block');
      } else if (activeTool === 'block' && hasPointer) {
        blocks.updateGhost(pointerNdc, camera, true);
      }
    }
    if (containerEl) {
      items.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lb-length-btn';
        btn.dataset[dataAttr] = String(opt.size);
        btn.textContent = opt.label;
        btn.title = opt.title;
        btn.setAttribute('aria-label', opt.title);
        btn.setAttribute('aria-pressed', 'false');
        btn.addEventListener('click', () => selectVariant(opt.size, true));
        containerEl.appendChild(btn);
        map.set(opt.size, btn);
      });
    }
    return selectVariant;
  }

  const selectDoorSize = setupVariantSelector(doorSizesEl, DOOR_SIZES, blocks.setDoorSize, 'doorSize');
  const selectWindowSize = setupVariantSelector(windowSizesEl, WINDOW_SIZES, blocks.setWindowSize, 'windowSize');
  const selectArchSize = setupVariantSelector(archSizesEl, ARCH_SIZES, blocks.setArchSize, 'archSize');
  const selectWedgeSize = setupVariantSelector(wedgeSizesEl, WEDGE_SIZES, blocks.setWedgeSize, 'wedgeSize');

  if (shapesEl) {
    BLOCK_SHAPES.forEach((shape) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lb-shape-btn';
      btn.dataset.shape = shape.id;
      btn.innerHTML = `${SHAPE_ICONS[shape.id] || ''}<span>${shape.label}</span>`;
      btn.title = `${shape.label} (${shape.w}×${shape.h}×${shape.d})`;
      btn.setAttribute('aria-pressed', 'false');
      btn.addEventListener('click', () => selectShape(shape.id, true));
      shapesEl.appendChild(btn);
      shapeButtons.set(shape.id, btn);
    });
  }

  // 90-degree horizontal rotation
  function handleRotate() {
    const rot = blocks.rotateSelection();
    const isRotated = rot !== 0;
    if (rotateBtn) rotateBtn.setAttribute('aria-pressed', isRotated ? 'true' : 'false');
    if (rotateLabelEl) rotateLabelEl.textContent = `${rot * 90}°`;
    clearStagedPlacement();
    announce(`Rotated to ${rot * 90} degrees.`);
    if (activeTool !== 'block') {
      setActiveTool('block');
    } else if (hasPointer) {
      blocks.updateGhost(pointerNdc, camera, true);
    } else if (document.activeElement === canvas) {
      updateKeyboardPreview();
    }
  }

  if (rotateBtn) {
    rotateBtn.addEventListener('click', handleRotate);
  }

  // Colour palette
  const colorButtons = new Map();
  function selectColor(colorId, switchToBlock = true) {
    if (!blocks.setSelectedColor(colorId)) return;
    const entry = BLOCK_PALETTE.find((c) => c.id === colorId);
    if (activeSwatchEl && entry) {
      activeSwatchEl.style.backgroundColor = entry.color;
    }
    if (mobileSwatchEl && entry) {
      mobileSwatchEl.style.backgroundColor = entry.color;
    }
    colorButtons.forEach((btn, id) => {
      const selected = id === colorId;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
    if (switchToBlock && activeTool !== 'block') {
      setActiveTool('block');
    }
  }

  if (paletteEl) {
    BLOCK_PALETTE.forEach((entry) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'lb-color-btn';
      btn.dataset.color = entry.id;
      btn.setAttribute('aria-label', `${entry.label} block colour`);
      btn.setAttribute('title', entry.label);
      btn.setAttribute('aria-pressed', 'false');

      const dot = document.createElement('span');
      dot.className = 'lb-color-dot';
      dot.style.backgroundColor = entry.color;
      btn.appendChild(dot);

      btn.addEventListener('click', () => selectColor(entry.id, true));
      paletteEl.appendChild(btn);
      colorButtons.set(entry.id, btn);
    });
  }

  function setActiveTool(tool) {
    activeTool = tool;

    const states = [
      [blockToolBtn, tool === 'block'],
      [removeToolBtn, tool === 'remove'],
      [orbitToolBtn, tool === 'orbit'],
    ];

    states.forEach(([btn, isActive]) => {
      if (!btn) return;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
    if (mobileDrawerBtn) {
      mobileDrawerBtn.classList.toggle('is-active', tool === 'block');
    }

    clearStagedPlacement();
    blocks.clearRemoveHover();

    if (tool === 'block') {
      canvas.style.cursor = 'crosshair';
      if (hintEl) hintEl.textContent = 'Drag to orbit · Scroll to zoom · Click to place';
      if (hasPointer) blocks.updateGhost(pointerNdc, camera, true);
    } else if (tool === 'remove') {
      canvas.style.cursor = 'pointer';
      if (hintEl) hintEl.textContent = 'Drag to orbit · Click a block to remove';
      if (hasPointer) blocks.updateRemoveHover(pointerNdc, camera, true);
    } else {
      canvas.style.cursor = 'grab';
      if (hintEl) hintEl.textContent = 'Drag to orbit · Scroll to zoom';
    }
  }

  if (blockToolBtn) blockToolBtn.addEventListener('click', () => setActiveTool('block'));
  if (removeToolBtn) removeToolBtn.addEventListener('click', () => setActiveTool('remove'));
  if (orbitToolBtn) orbitToolBtn.addEventListener('click', () => setActiveTool('orbit'));

  selectCategory('basic');
  selectShape(BLOCK_SHAPES[0].id, false);
  selectPrismLength(PRISM_LENGTHS[0].length, false);
  selectPyramidSize(PYRAMID_SIZES[0].size, false);
  selectStairSize(STAIR_SIZES[0].size, false);
  selectDoorSize(DOOR_SIZES[0].size, false);
  selectWindowSize(WINDOW_SIZES[0].size, false);
  selectArchSize(ARCH_SIZES[0].size, false);
  selectWedgeSize(WEDGE_SIZES[0].size, false);
  selectColor(BLOCK_PALETTE[0].id, false);
  setActiveTool('block');

  function updatePointerNdc(event) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    hasPointer = true;
    return true;
  }

  canvas.addEventListener('pointermove', (event) => {
    if (!updatePointerNdc(event)) return;
    if (event.pointerType !== 'mouse' || pointerDownPos) return;

    if (activeTool === 'block') {
      blocks.updateGhost(pointerNdc, camera, true);
    } else if (activeTool === 'remove') {
      blocks.updateRemoveHover(pointerNdc, camera, true);
    }
  });

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== undefined && event.button !== 0 && event.pointerType === 'mouse') {
      return;
    }
    pointerDownPos = { x: event.clientX, y: event.clientY };
    updatePointerNdc(event);
    if (activeTool === 'orbit') {
      canvas.style.cursor = 'grabbing';
    }
  });

  canvas.addEventListener('pointerup', (event) => {
    if (activeTool === 'orbit') {
      canvas.style.cursor = 'grab';
    }

    if (!pointerDownPos) return;
    const dx = event.clientX - pointerDownPos.x;
    const dy = event.clientY - pointerDownPos.y;
    const moved = Math.hypot(dx, dy);
    pointerDownPos = null;

    if (moved > TAP_MOVE_THRESHOLD_PX) return;
    if (!updatePointerNdc(event)) return;

    if (activeTool === 'block') {
      const target = blocks.getTargetPlacement(pointerNdc, camera);
      if (!target) {
        if (event.pointerType !== 'mouse') clearStagedPlacement();
        return;
      }

      if (event.pointerType === 'mouse') {
        if (blocks.placeBlock(target.gx, target.gy, target.gz, {
          shapeId: target.shapeId,
          rotation: target.rotation,
          length: target.length,
        })) {
          updateCounter();
          updateHistoryControls();
          blocks.updateGhost(pointerNdc, camera, true);
        }
      } else {
        if (
          stagedTarget &&
          stagedTarget.gx === target.gx &&
          stagedTarget.gy === target.gy &&
          stagedTarget.gz === target.gz &&
          stagedTarget.shapeId === target.shapeId &&
          stagedTarget.rotation === target.rotation &&
          stagedTarget.length === target.length
        ) {
          confirmStagedPlacement();
        } else {
          stagePlacement(target);
        }
      }
    } else if (activeTool === 'remove') {
      const hitBlock = blocks.getBlockAtPointer(pointerNdc, camera);
      if (!hitBlock) return;
      const result = blocks.removeBlock(hitBlock);
      if (result.removed) {
        updateCounter();
        updateHistoryControls();
        if (event.pointerType === 'mouse') {
          blocks.updateRemoveHover(pointerNdc, camera, true);
        }
      } else if (result.reason === 'supported') {
        showToast('Remove top blocks first');
      }
    }
  });

  canvas.addEventListener('pointerleave', () => {
    hasPointer = false;
    pointerDownPos = null;
    if (!stagedTarget) {
      blocks.hideGhost();
    }
    blocks.clearRemoveHover();
  });

  canvas.addEventListener('pointercancel', () => {
    hasPointer = false;
    pointerDownPos = null;
    if (!stagedTarget) {
      blocks.hideGhost();
    }
    blocks.clearRemoveHover();
  });

  // Keyboard grid cursor & shortcuts for non-mouse building
  const kbCursor = { gx: 0, gz: 0 };

  function updateKeyboardPreview() {
    if (activeTool === 'block') {
      blocks.clearRemoveHover();
      const target = blocks.getKeyboardPlacement(kbCursor.gx, kbCursor.gz);
      blocks.setGhostPlacement(target);
    } else if (activeTool === 'remove') {
      blocks.hideGhost();
      const topMesh = blocks.getTopBlockInColumn(kbCursor.gx, kbCursor.gz);
      blocks.highlightRemoveMesh(topMesh);
    } else {
      blocks.hideGhost();
      blocks.clearRemoveHover();
    }
  }

  canvas.addEventListener('focus', updateKeyboardPreview);
  canvas.addEventListener('blur', () => {
    if (!stagedTarget) blocks.hideGhost();
    blocks.clearRemoveHover();
  });

  canvas.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      kbCursor.gx = Math.max(-5, kbCursor.gx - 1);
      updateKeyboardPreview();
      announce(`Grid column ${kbCursor.gx}, row ${kbCursor.gz}`);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      kbCursor.gx = Math.min(4, kbCursor.gx + 1);
      updateKeyboardPreview();
      announce(`Grid column ${kbCursor.gx}, row ${kbCursor.gz}`);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      kbCursor.gz = Math.max(-5, kbCursor.gz - 1);
      updateKeyboardPreview();
      announce(`Grid column ${kbCursor.gx}, row ${kbCursor.gz}`);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      kbCursor.gz = Math.min(4, kbCursor.gz + 1);
      updateKeyboardPreview();
      announce(`Grid column ${kbCursor.gx}, row ${kbCursor.gz}`);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (activeTool === 'block') {
        const target = blocks.getKeyboardPlacement(kbCursor.gx, kbCursor.gz);
        if (target && blocks.placeBlock(target.gx, target.gy, target.gz, {
          shapeId: target.shapeId,
          rotation: target.rotation,
          length: target.length,
        })) {
          const completedChallenge = updateCounter();
          updateHistoryControls();
          updateKeyboardPreview();
          if (!completedChallenge) {
            const count = blocks.getBlockCount();
            announce(`Placed ${target.shapeId} at ${target.gx}, ${target.gy}, ${target.gz}. ${count} ${count === 1 ? 'block' : 'blocks'} total.`);
          }
        } else {
          announce('Cannot place block here.');
        }
      } else if (activeTool === 'remove') {
        const topMesh = blocks.getTopBlockInColumn(kbCursor.gx, kbCursor.gz);
        if (!topMesh) {
          announce('No block to remove at this grid position.');
          return;
        }
        const result = blocks.removeBlock(topMesh);
        if (result.removed) {
          updateCounter();
          updateHistoryControls();
          updateKeyboardPreview();
          const count = blocks.getBlockCount();
          announce(`Removed block. ${count} ${count === 1 ? 'block' : 'blocks'} remaining.`);
        } else if (result.reason === 'supported') {
          showToast('Remove top blocks first');
          announce('Cannot remove supporting block. Remove top blocks first.');
        }
      }
    }
  });

  function syncMobileDrawerLayout() {
    if (!drawerExtrasEl || !toolbarToolsEl || !paletteEl || !orbitToolBtn || !clearBtn) return;
    if (mobileQuery.matches) {
      if (!drawerExtrasEl.contains(paletteEl)) drawerExtrasEl.appendChild(paletteEl);
      if (!drawerExtrasEl.contains(orbitToolBtn)) drawerExtrasEl.appendChild(orbitToolBtn);
      if (!drawerExtrasEl.contains(clearBtn)) drawerExtrasEl.appendChild(clearBtn);
      if (hudCollapseBtn && hudBodyEl && hudBodyEl.hidden) {
        hudCollapseBtn.textContent = 'Details';
      }
    } else {
      if (mobileDrawerEl && mobileDrawerEl.classList.contains('is-open')) {
        toggleMobileDrawer(false, false);
      }
      if (hudCollapseBtn && hudBodyEl && hudBodyEl.hidden) {
        hudCollapseBtn.textContent = 'Show';
      }
      if (!toolbarToolsEl.contains(paletteEl)) toolbarToolsEl.insertBefore(paletteEl, removeToolBtn);
      if (!toolbarToolsEl.contains(orbitToolBtn)) toolbarToolsEl.insertBefore(orbitToolBtn, undoBtn);
      if (!toolbarToolsEl.contains(clearBtn)) toolbarToolsEl.insertBefore(clearBtn, hintEl);
    }
  }

  function toggleMobileDrawer(forceState, restoreFocus = true) {
    if (!mobileDrawerEl || !mobileDrawerBtn) return;
    const isOpen = mobileDrawerEl.classList.contains('is-open');
    const nextOpen = typeof forceState === 'boolean' ? forceState : !isOpen;
    mobileDrawerEl.classList.toggle('is-open', nextOpen);
    mobileDrawerBtn.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    if (nextOpen) {
      if (mobileQuery.matches && hudEl && !hudEl.hidden && hudBodyEl && !hudBodyEl.hidden) {
        setHudExpanded(false, false);
      }
      if (mobileDrawerDoneBtn) mobileDrawerDoneBtn.focus();
    } else if (restoreFocus && mobileDrawerEl.contains(document.activeElement)) {
      mobileDrawerBtn.focus();
    }
  }

  if (mobileDrawerBtn) {
    mobileDrawerBtn.addEventListener('click', () => toggleMobileDrawer());
  }
  if (mobileDrawerDoneBtn) {
    mobileDrawerDoneBtn.addEventListener('click', () => toggleMobileDrawer(false, true));
  }

  document.addEventListener('pointerdown', (event) => {
    if (!mobileDrawerEl || !mobileDrawerEl.classList.contains('is-open')) return;
    if (mobileDrawerEl.contains(event.target)) return;
    if (mobileDrawerBtn && mobileDrawerBtn.contains(event.target)) return;
    toggleMobileDrawer(false, false);
  });

  if (typeof mobileQuery.addEventListener === 'function') {
    mobileQuery.addEventListener('change', syncMobileDrawerLayout);
  }
  window.addEventListener('resize', syncMobileDrawerLayout);
  syncMobileDrawerLayout();

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && mobileDrawerEl && mobileDrawerEl.classList.contains('is-open')) {
      event.preventDefault();
      toggleMobileDrawer(false, true);
      return;
    }
    if (event.key === 'Escape' && mobileQuery.matches && hudEl && !hudEl.hidden && hudBodyEl && !hudBodyEl.hidden) {
      event.preventDefault();
      setHudExpanded(false, true);
      return;
    }
    const tag = event.target?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      if (event.shiftKey) handleRedo();
      else handleUndo();
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') {
      event.preventDefault();
      handleRedo();
    } else if (!event.ctrlKey && !event.metaKey && !event.altKey && event.key.toLowerCase() === 'r') {
      event.preventDefault();
      handleRotate();
    }
  });

  // Responsive canvas sizing
  function resizeRenderer() {
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (width <= 0 || height <= 0) return;

    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
  }

  resizeRenderer();

  if ('ResizeObserver' in window) {
    const resizeObserver = new ResizeObserver(() => resizeRenderer());
    resizeObserver.observe(stage);
  } else {
    window.addEventListener('resize', resizeRenderer);
  }

  function animate() {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  }

  animate();
}

document.addEventListener('DOMContentLoaded', initLittleBlocks);
