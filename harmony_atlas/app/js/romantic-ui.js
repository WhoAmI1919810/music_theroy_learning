/* romantic-ui.js - playable long-range Romantic harmony workspace. */
(function () {
  'use strict';

  const D = window.HarmonyData;
  const E = window.HarmonyEngine;
  const P = window.HarmonyPitch;
  const A = window.HarmonyAudio;
  const B = window.HarmonyAtlasBridge;
  const RP = window.RomanticPlans;
  const RR = window.RomanticRecipes;
  const RT = window.RomanticTemplates;
  const RD = window.RomanticDevices;
  if (!D || !E || !P || !A || !B || !RP || !RR || !RT || !RD) return;

  const $ = (selector, node) => (node || document).querySelector(selector);
  const esc = (value) => String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  }[ch]));
  const pretty = (value) => P.prettyAccidental(String(value == null ? '' : value));
  const mod = P.mod;
  const ui = {
    view:'templates', templateId:'farewell', planId:'progressive',
    deviceSection:'hubs', checkSection:'current', playbackToken:0,
    actions:new Map(), actionSeq:0
  };

  function ctx() { return B.context(); }

  function noteName(pc, preferFlats) {
    return pretty(P.enharmonicName(mod(pc, 12), preferFlats == null ? ctx().preferFlats : preferFlats));
  }

  function modeShort(modeId) {
    const id = modeId || ctx().mode;
    const mode = (E.MODES && E.MODES[id]) || D.MODES.find((item) => item.id === id);
    return mode ? mode.short : id;
  }

  function keyLabel(tonicPc, modeId, preferFlats) {
    return noteName(tonicPc, preferFlats) + ' ' + modeShort(modeId);
  }

  function sourcePrefersFlats(sourceTonic, sourceMode) {
    const current = ctx();
    return current.preferFlats || /b/.test(sourceTonic || '') || /minor/i.test(sourceMode || '');
  }

  function resetActions() {
    ui.actions.clear();
    ui.actionSeq = 0;
  }

  function registerAction(items, label) {
    ui.actionSeq += 1;
    const id = String(ui.actionSeq);
    ui.actions.set(id, { items:items, label:label });
    return id;
  }

  function singleItem(spec, basePc, meta) {
    return { spec:spec, basePc:basePc, meta:meta };
  }

  function buildChord(item) {
    const spec = item.spec || {};
    const meta = item.meta || {};
    const quality = D.QUALITIES[spec.quality] || E.getQuality(spec.quality);
    if (!quality) throw new Error('未知和弦质量：' + spec.quality);
    const basePc = item.basePc == null ? ctx().tonicPc : item.basePc;
    const rootPc = mod(basePc + Number(spec.offset || 0), 12);
    const preferFlats = meta.preferFlats == null ? ctx().preferFlats : meta.preferFlats;
    const inversion = Number(spec.inversion || 0);
    const bassPc = spec.bassOffset == null ? null : mod(basePc + Number(spec.bassOffset), 12);
    const chord = E.makeChord({
      rootName:P.enharmonicName(rootPc, preferFlats),
      quality:quality,
      roman:spec.roman || '',
      function:spec.fn || 'C',
      functionLabel:spec.functionLabel || spec.fn || '',
      category:spec.category || 'chromatic',
      inversion:inversion,
      bassPc:bassPc == null ? undefined : bassPc,
      description:meta.text || meta.principle || '',
      tags:['浪漫派', meta.source || ''].filter(Boolean),
      difficulty:0.5
    });
    const localOffset = spec.localOffset != null ? Number(spec.localOffset) :
      (spec.localKeyOffset != null ? Number(spec.localKeyOffset) : Number(meta.localOffset || 0));
    const localMode = spec.localMode || meta.localMode || meta.sourceMode || ctx().mode;
    chord.roman = spec.roman || chord.roman;
    chord.romantic = true;
    chord.romanticLabel = '浪漫派和声';
    chord.romanticSource = meta.source || '晚期浪漫派长程规划';
    chord.localKeyName = keyLabel(ctx().tonicPc + localOffset, localMode, preferFlats);
    chord.bassLabel = spec.bassLabel || '';
    chord.slashBass = spec.bassOffset != null;
    chord.planId = meta.planId || '';
    chord.stageId = meta.stageId || '';
    chord.recipeId = meta.recipeId || '';
    chord.blockTitle = meta.blockTitle || '';
    return chord;
  }

  function midiOptions(pc, range, target) {
    const out = [];
    for (let midi = range[0]; midi <= range[1]; midi++) if (mod(midi, 12) === mod(pc, 12)) out.push(midi);
    out.sort((a, b) => Math.abs(a - target) - Math.abs(b - target));
    return out.slice(0, 2);
  }

  function upperPcTriples(pcs) {
    const out = [];
    const seen = new Set();
    const source = Array.from(new Set(pcs.map((pc) => mod(pc, 12))));
    for (const a of source) for (const b of source) for (const c of source) {
      const key = [a, b, c].join(',');
      if (seen.has(key)) continue;
      seen.add(key);
      out.push([a, b, c]);
    }
    return out;
  }

  function customVoicing(chord, previous) {
    const previousVoicing = previous ? E.voicingFromChord(previous) : null;
    const bassTarget = previousVoicing ? previousVoicing.bass : 43;
    const bassOptions = midiOptions(chord.bassPc, E.SATB_RANGES.bass, bassTarget).slice(0, 3);
    const entries = E.chordToneEntries(chord).slice().sort((a, b) => b.priority - a.priority);
    const targets = entries.slice(0, Math.min(3, entries.length));
    const rootEntry = entries.find((entry) => entry.degree === 1);
    const thirdEntry = entries.find((entry) => entry.degree === 3);
    const seventhEntry = entries.find((entry) => entry.degree === 7);
    let best = null;

    bassOptions.forEach((bass) => {
      upperPcTriples(chord.pcs).forEach((triple) => {
        const tenorOpts = midiOptions(triple[0], [48, 64], previousVoicing ? previousVoicing.tenor : 57);
        const altoOpts = midiOptions(triple[1], [55, 70], previousVoicing ? previousVoicing.alto : 64);
        const sopranoOpts = midiOptions(triple[2], [60, 79], previousVoicing ? previousVoicing.soprano : 72);
        tenorOpts.forEach((tenor) => altoOpts.forEach((alto) => sopranoOpts.forEach((soprano) => {
          if (!(bass < tenor && tenor < alto && alto < soprano)) return;
          if (tenor - bass > 24 || alto - tenor > 16 || soprano - alto > 16) return;
          const midis = [bass, tenor, alto, soprano];
          const pcs = [chord.bassPc, triple[0], triple[1], triple[2]].map((pc) => mod(pc, 12));
          const distinct = Array.from(new Set(pcs));
          let score = 0;
          if (rootEntry && !distinct.includes(rootEntry.pc)) score += 34;
          if (thirdEntry && !distinct.includes(thirdEntry.pc)) score += 40;
          if (seventhEntry && !distinct.includes(seventhEntry.pc)) score += 14;
          targets.forEach((entry, index) => { if (!distinct.includes(entry.pc)) score += 12 + index * 4; });
          score += Math.abs(tenor - 57) * 0.08 + Math.abs(alto - 64) * 0.08 + Math.abs(soprano - 72) * 0.08;
          score += Math.abs(bass - bassTarget) * (previousVoicing ? 1.2 : 0.3);
          score += (soprano - alto > 12 ? 6 : 0) + (alto - tenor > 12 ? 6 : 0);
          if (tenor === alto || alto === soprano) score += 10;
          if (previousVoicing) {
            const motion = midis.map((midi, i) => midi - previousVoicing.midis[i]);
            score += motion.reduce((sum, delta) => sum + Math.abs(delta), 0);
            for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) {
              const oldInterval = Math.abs(previousVoicing.midis[i] - previousVoicing.midis[j]) % 12;
              const newInterval = Math.abs(midis[i] - midis[j]) % 12;
              const perfectOld = oldInterval === 0 || oldInterval === 7;
              const perfectNew = newInterval === 0 || newInterval === 7;
              const sameDirection = motion[i] !== 0 && Math.sign(motion[i]) === Math.sign(motion[j]);
              if (perfectOld && perfectNew && sameDirection) score += 50;
            }
          }
          const candidate = { midis:midis, inversion:chord.inversion || 0, score:score };
          if (!best || candidate.score < best.score) best = candidate;
        })));
      });
    });

    if (best) {
      return E.materializeVoicing(chord, {
        midis:best.midis,
        inversion:chord.inversion || 0
      });
    }
    const bass = midiOptions(chord.bassPc, E.SATB_RANGES.bass, 43)[0] || 43;
    const upper = targets.map((entry, i) => midiOptions(entry.pc, [52 + i * 4, 76], 60 + i * 5)[0] || 60 + i * 5);
    const midis = [bass].concat(upper).sort((a, b) => a - b).slice(0, 4);
    while (midis.length < 4) midis.push(midis[midis.length - 1] + 12);
    return E.materializeVoicing(chord, { midis:midis, inversion:chord.inversion || 0 });
  }

  function attachVoicing(chord, previous) {
    const bassIndex = chord.notes.findIndex((note) => mod(note.pc, 12) === mod(chord.bassPc, 12));
    if (bassIndex >= 0) {
      try {
        const voicing = E.bestVoicingForChord(chord, { inversion:bassIndex }, previous || null);
        if (voicing) return E.materializeVoicing(chord, voicing);
      } catch (error) {
        void error;
      }
    }
    return customVoicing(chord, previous);
  }

  function buildActionSequence(action) {
    let previous = ctx().progression[ctx().progression.length - 1] || null;
    return action.items.map((item) => {
      const chord = buildChord(item);
      const voiced = attachVoicing(chord, previous);
      previous = voiced;
      return voiced;
    });
  }

  function chordNotes(chord) {
    return chord.noteNames.map(pretty).join(' / ');
  }

  function chordChip(item, actionLabel) {
    const chord = buildChord(item);
    const currentKeyName = keyLabel(ctx().tonicPc, ctx().mode, ctx().preferFlats);
    const metaLabel = chord.bassLabel ? '低音 ' + chord.bassLabel : (chord.localKeyName !== currentKeyName ? chord.localKeyName : '');
    const single = registerAction([item], (actionLabel || '') + ' / ' + chord.roman);
    return '<button class="romantic-chord" type="button" data-romantic-add="' + single + '" title="加入进行：' +
      esc(chord.roman + ' / ' + chordNotes(chord)) + '">' +
      '<b>' + esc(pretty(chord.roman)) + '</b>' +
      '<span>' + esc(chordNotes(chord)) + '</span>' +
      (metaLabel ? '<small>' + esc(metaLabel) + '</small>' : '') +
    '</button>';
  }

  function chordChain(items, meta) {
    const whole = registerAction(items, meta.source || '浪漫派和声');
    return '<div class="romantic-chain">' + items.map((item) =>
      chordChip(Object.assign({}, item, { meta:Object.assign({}, item.meta, { source:meta.source }) }), meta.source)
    ).join('<span class="romantic-arrow" aria-hidden="true">→</span>') + '</div>' +
      '<div class="romantic-actions"><button type="button" class="romantic-action" data-romantic-play="' + whole + '">试听</button>' +
      '<button type="button" class="romantic-action primary" data-romantic-write="' + whole + '">写入主进行</button></div>';
  }

  function setStatus(message, tone) {
    const host = $('#romanticStatus');
    if (!host) return;
    host.innerHTML = message ? '<span class="' + (tone || '') + '">' + esc(message) + '</span>' : '';
  }

  function planStageItems(plan, stage) {
    const current = ctx();
    const basePc = current.tonicPc + Number(stage.keyOffset || 0);
    const meta = {
      source:'长程弧线 / ' + plan.title + ' / ' + stage.title,
      sourceMode:stage.mode,
      localOffset:Number(stage.keyOffset || 0),
      localMode:stage.mode,
      planId:plan.id,
      stageId:stage.id,
      text:stage.description,
      preferFlats:stage.preferFlats || sourcePrefersFlats(current.tonic, stage.mode)
    };
    return stage.chords.map((spec) => singleItem(spec, basePc, meta));
  }

  function planArcSvg(plan) {
    const stages = plan.stages;
    const width = 320;
    const height = 58;
    const padX = 10;
    const points = stages.map((stage, index) => {
      const x = stages.length === 1 ? width / 2 : padX + index * ((width - padX * 2) / (stages.length - 1));
      const y = 48 - (Number(stage.closure || 0) / 100) * 38;
      return { x:x, y:y, stage:stage };
    });
    const polyline = points.map((point) => point.x.toFixed(1) + ',' + point.y.toFixed(1)).join(' ');
    return '<svg class="plan-arc" viewBox="0 0 ' + width + ' ' + height + '" role="img" aria-label="调性闭合进程">' +
      '<line x1="0" y1="48" x2="' + width + '" y2="48" class="arc-base"></line>' +
      '<polyline points="' + polyline + '" class="arc-line"></polyline>' +
      points.map((point) => '<circle cx="' + point.x.toFixed(1) + '" cy="' + point.y.toFixed(1) + '" r="3.2" class="arc-node"></circle>').join('') +
    '</svg>';
  }

  function renderPlans() {
    const current = ctx();
    const plan = RP.PLANS.find((item) => item.id === ui.planId) || RP.PLANS[0];
    ui.planId = plan.id;
    const planOptions = RP.PLANS.map((item) =>
      '<option value="' + esc(item.id) + '"' + (item.id === plan.id ? ' selected' : '') + '>' +
        esc(item.title + ' / ' + item.short) + '</option>'
    ).join('');
    const metrics = RP.METRICS.map((metric) =>
      '<div class="romantic-metric"><dt>' + esc(metric.label) + '</dt><dd>' + esc(metric.value) + '</dd><small>' + esc(metric.detail) + '</small></div>'
    ).join('');
    const fingerprint = (RP.FINGERPRINT || []).map((item) =>
      '<div class="fingerprint-segment fingerprint-' + esc(item.id) + '" style="width:' + Number(item.pct).toFixed(1) + '%"></div>'
    ).join('');
    const fingerprintLegend = (RP.FINGERPRINT || []).map((item) =>
      '<div class="fingerprint-item"><i class="fingerprint-key fingerprint-' + esc(item.id) + '"></i><dt>' + esc(item.label) + '</dt>' +
        '<dd>' + Number(item.pct).toFixed(1) + '%</dd><small>' + esc(item.countLabel) + '</small></div>'
    ).join('');
    const maxPct = Math.max.apply(null, RP.TRANSITIONS.map((item) => item.pct));
    const transitionTotal = RP.TRANSITIONS.reduce((sum, item) => sum + Number(item.count || 0), 0);
    const bars = RP.TRANSITIONS.map((item) =>
      '<div class="romantic-bar-row"><span class="bar-label">' + esc(item.label) + '</span>' +
        '<span class="bar-track"><i style="width:' + (item.pct / maxPct * 100).toFixed(1) + '%"></i></span>' +
        '<span class="bar-value">' + item.pct.toFixed(1) + '%</span><span class="bar-count">' + item.count + ' 次</span></div>'
    ).join('');
    const allItems = plan.stages.reduce((items, stage) => items.concat(planStageItems(plan, stage)), []);
    const allId = registerAction(allItems, '长程方案 / ' + plan.title);
    const stages = plan.stages.map((stage, index) => {
      const items = planStageItems(plan, stage);
      return '<li class="romantic-stage">' +
        '<div class="stage-top"><span class="stage-index">' + String(index + 1).padStart(2, '0') + '</span>' +
          '<div><h4>' + esc(stage.title) + '</h4><p class="stage-key">' + esc(keyLabel(current.tonicPc + Number(stage.keyOffset || 0), stage.mode, stage.preferFlats || sourcePrefersFlats(current.tonic, stage.mode))) +
          ' / 闭合 ' + Number(stage.closure || 0) + '%</p></div></div>' +
        '<div class="stage-meter"><i style="width:' + Number(stage.closure || 0) + '%"></i></div>' +
        '<p>' + esc(stage.description) + '</p>' +
        '<div class="romantic-tags">' + stage.devices.map((device) => '<span>' + esc(device) + '</span>').join('') + '</div>' +
        (items.length ? chordChain(items, {
          source:'长程方案 / ' + plan.title + ' / ' + stage.title
        }) : '<p class="romantic-silence">本段没有四声部和弦。单线、空五度或打击乐留白需在总谱层安排。</p>') +
      '</li>';
    }).join('');
    const planHtml = '<article class="romantic-plan">' +
      '<div class="romantic-section-head"><div><span class="romantic-eyebrow">' + esc(plan.short) + '</span><h3>' + esc(plan.title) + '</h3></div>' +
        '<div class="romantic-actions"><button type="button" class="romantic-action" data-romantic-play="' + allId + '">试听全案</button>' +
        '<button type="button" class="romantic-action primary" data-romantic-write="' + allId + '">写入全案</button></div></div>' +
      '<p class="romantic-lede">' + esc(plan.summary) + '</p>' +
      planArcSvg(plan) +
      '<ol class="romantic-timeline" style="--stage-count:' + plan.stages.length + '">' + stages + '</ol>' +
      '<p class="romantic-footnote">' + esc(plan.closureNote) + '</p>' +
    '</article>';
    const workflow = '<ol class="romantic-workflow">' + RP.PLAN_STEPS.map((step, index) =>
      '<li><span>' + String(index + 1).padStart(2, '0') + '</span>' + esc(step) + '</li>'
    ).join('') + '</ol>';
    $('#romanticRoot').innerHTML =
      '<div class="romantic-picker-row"><label class="romantic-picker"><span>方案</span><select id="planSelect">' + planOptions + '</select></label>' +
        '<div class="template-meta"><span>' + esc(plan.short) + '</span><span>' + plan.stages.length + ' 段</span></div></div>' +
      '<section class="romantic-plan-list">' + planHtml + '</section>' +
      '<details class="romantic-baseline-details"><summary>实证基准与转调分布</summary>' +
        '<section class="romantic-baseline"><dl class="romantic-metrics">' + metrics + '</dl>' +
          '<div class="romantic-chart-wrap">' +
            '<section class="romantic-fingerprint"><div class="fingerprint-head"><h3>功能与色彩指纹</h3><span>4,394 小节 / 超过 5,600 个和声事件</span></div>' +
              '<div class="fingerprint-track" role="img" aria-label="经典功能 82.9%，非功能色彩 12.2%，线性经过 4.9%">' + fingerprint + '</div>' +
              '<dl class="fingerprint-legend">' + fingerprintLegend + '</dl></section>' +
            '<section class="fingerprint-head fingerprint-transition-head"><h3>' + transitionTotal + ' 次转调步长</h3><span>四部大型作品合计</span></section>' +
            '<div class="romantic-bars">' + bars + '</div>' +
          '</div></section>' +
      '</details>' +
      '<details class="romantic-workflow-details"><summary>长程写作顺序</summary>' + workflow + '</details>';
  }

  function recipeBlockItems(recipe, block) {
    const current = ctx();
    const meta = {
      source:'情景配方 / ' + recipe.title + ' / ' + block.title,
      sourceMode:recipe.sourceMode,
      text:block.text,
      recipeId:recipe.id,
      blockTitle:block.title,
      preferFlats:sourcePrefersFlats(recipe.sourceTonic, recipe.sourceMode)
    };
    return block.chords.map((spec) => singleItem(spec, current.tonicPc, meta));
  }

  function renderTemplates() {
    const template = RT.TEMPLATES.find((item) => item.id === ui.templateId) || RT.TEMPLATES[0];
    ui.templateId = template.id;
    const recipe = RR.RECIPES.find((item) => item.id === template.recipeId) || RR.RECIPES[0];
    const current = ctx();
    const options = RT.TEMPLATES.map((item) =>
      '<option value="' + esc(item.id) + '"' + (item.id === template.id ? ' selected' : '') + '>' +
        esc(item.title + ' / ' + item.use) + '</option>'
    ).join('');
    const allItems = recipe.blocks.reduce((items, block) => items.concat(recipeBlockItems(recipe, block)), []);
    const allId = registerAction(allItems, '写作模板 / ' + template.title);
    const steps = template.steps.map((step, index) => {
      const block = recipe.blocks[step.block];
      if (!block) return '';
      const items = recipeBlockItems(recipe, block);
      return '<li class="template-step">' +
        '<div class="template-step-mark"><b>' + String(index + 1).padStart(2, '0') + '</b><span>' + esc(step.bars) + '</span></div>' +
        '<div class="template-step-main"><h4>' + esc(block.title) + '</h4><p>' + esc(step.task || block.text) + '</p>' +
          (items.length ? chordChain(items, { source:'写作模板 / ' + template.title + ' / ' + block.title }) :
            '<p class="romantic-silence">留白段。撤掉纵向和弦，用单线、空五度或二声部半音对位。</p>') +
        '</div></li>';
    }).join('');
    $('#romanticRoot').innerHTML =
      '<section class="romantic-template">' +
        '<div class="romantic-picker-row">' +
          '<label class="romantic-picker"><span>模板</span><select id="templateSelect">' + options + '</select></label>' +
          '<div class="template-meta"><span>' + esc(template.use) + '</span><span>' + esc(template.length) + '</span>' +
            '<span>源调 ' + esc(pretty(recipe.sourceTonic)) + ' ' + esc(modeShort(recipe.sourceMode)) + '</span></div>' +
        '</div>' +
        '<div class="romantic-section-head"><div><span class="romantic-eyebrow">按小节顺序逐段写作</span><h3>' + esc(template.title) + '</h3></div>' +
          '<div class="romantic-actions"><button type="button" class="romantic-action" data-romantic-play="' + allId + '">试听整套</button>' +
          '<button type="button" class="romantic-action primary" data-romantic-write="' + allId + '">写入整套</button></div></div>' +
        '<p class="romantic-lede">' + esc(template.goal) + '</p>' +
        '<div class="template-keyline"><span>源调 ' + esc(pretty(recipe.sourceTonic)) + ' ' + esc(modeShort(recipe.sourceMode)) + '</span><i></i><span>当前 ' +
          esc(keyLabel(current.tonicPc, current.mode, current.preferFlats)) + '</span></div>' +
        '<ol class="template-steps">' + steps + '</ol>' +
      '</section>';
  }

  function renderDevices() {
    const current = ctx();
    const devices = RD.DEVICES.map((device, index) => {
      const examples = device.examples.map((example) => {
        const meta = {
          source:'多解枢纽 / ' + device.title + ' / ' + example.label,
          sourceMode:device.sourceMode || current.mode,
          text:example.text || device.principle,
          preferFlats:sourcePrefersFlats(device.sourceTonic || current.tonic, device.sourceMode || current.mode)
        };
        const items = example.chords.map((spec) => singleItem(spec, current.tonicPc, meta));
        return '<div class="device-example"><span class="device-example-label">' + esc(example.label) + '</span>' +
          chordChain(items, { source:meta.source }) + '</div>';
      }).join('');
      return '<article class="romantic-device"><div class="device-index">' + String(index + 1).padStart(2, '0') + '</div>' +
        '<div class="device-body"><h3>' + esc(device.title) + '</h3><p class="device-formula">' + esc(device.formula) + '</p>' +
          '<p>' + esc(device.principle) + '</p><div class="device-examples">' + examples + '</div></div></article>';
    }).join('');
    const lines = RD.BASS_LINES.map((line) => {
      const meta = {
        source:'方向性低音线 / ' + line.title,
        sourceMode:line.sourceMode,
        text:line.principle,
        preferFlats:sourcePrefersFlats(line.sourceTonic, line.sourceMode)
      };
      const items = line.chords.map((spec) => singleItem(spec, current.tonicPc, meta));
      return '<article class="romantic-bassline"><div class="romantic-section-head"><div><span class="romantic-eyebrow">源调 ' + esc(pretty(line.sourceTonic)) + ' ' + esc(modeShort(line.sourceMode)) + '</span>' +
        '<h3>' + esc(line.title) + '</h3></div></div><p class="bass-steps">' + esc(line.bass) + '</p><p>' + esc(line.principle) + '</p>' +
        chordChain(items, { source:meta.source }) + '</article>';
    }).join('');
    const collaborations = RD.COLLABORATIONS.map((item) => {
      const meta = {
        source:'协同规则 / ' + item.title,
        sourceMode:current.mode,
        text:item.text,
        preferFlats:current.preferFlats
      };
      const items = item.chords.map((spec) => singleItem(spec, current.tonicPc, meta));
      return '<article class="romantic-collaboration"><div class="collaboration-head"><div><h3>' + esc(item.title) + '</h3>' +
        '<p class="collaboration-cue">' + esc(item.cue) + '</p></div></div><p>' + esc(item.text) + '</p>' +
        chordChain(items, { source:meta.source }) + '</article>';
    }).join('');
    const tabs = '<div class="romantic-subtabs" role="tablist" aria-label="技法分类">' +
      '<button type="button" class="' + (ui.deviceSection === 'hubs' ? 'active' : '') + '" data-device-section="hubs" role="tab" aria-selected="' + (ui.deviceSection === 'hubs') + '">多解枢纽 ' + RD.DEVICES.length + '</button>' +
      '<button type="button" class="' + (ui.deviceSection === 'lines' ? 'active' : '') + '" data-device-section="lines" role="tab" aria-selected="' + (ui.deviceSection === 'lines') + '">方向性低音线 ' + RD.BASS_LINES.length + '</button>' +
      '<button type="button" class="' + (ui.deviceSection === 'collab' ? 'active' : '') + '" data-device-section="collab" role="tab" aria-selected="' + (ui.deviceSection === 'collab') + '">协同规则 ' + RD.COLLABORATIONS.length + '</button>' +
    '</div>';
    const content = ui.deviceSection === 'lines'
      ? '<section class="romantic-basslines"><div class="romantic-section-head"><div><span class="romantic-eyebrow">低音优先拼接功能</span><h2>方向性低音线</h2></div></div>' + lines + '</section>'
      : ui.deviceSection === 'collab'
        ? '<section class="romantic-collaborations"><div class="romantic-section-head"><div><span class="romantic-eyebrow">复调、配器与节拍</span><h2>协同规则</h2></div></div>' + collaborations + '</section>'
        : '<section class="romantic-device-list"><div class="romantic-section-head"><div><span class="romantic-eyebrow">同一音响的两种功能解释</span><h2>多解枢纽</h2></div></div>' + devices + '</section>';
    $('#romanticRoot').innerHTML = tabs + content;
  }

  function progressionStats() {
    const current = ctx();
    const chords = current.progression || [];
    let inversions = 0;
    let pureTonic = 0;
    let chromatic = 0;
    let romantic = 0;
    let longestBass = 0;
    let longestBassPc = null;
    let currentBass = null;
    let currentRun = 0;
    const localKeys = new Set();
    for (const chord of chords) {
      if (Number(chord.bassPc) !== Number(chord.rootPc)) inversions += 1;
      if (Number(chord.rootPc) === current.tonicPc && Number(chord.bassPc) === current.tonicPc &&
        chord.pcs.length === 3 && ['maj', 'min'].includes(chord.quality && chord.quality.id)) pureTonic += 1;
      if (['borrowed','neapolitan','aug6','chromaticMediant','secondary','chromatic','tritoneSub'].includes(chord.category)) chromatic += 1;
      if (chord.romantic) romantic += 1;
      if (chord.localKeyName) localKeys.add(chord.localKeyName);
      if (currentBass === chord.bassPc) currentRun += 1;
      else {
        currentBass = chord.bassPc;
        currentRun = 1;
      }
      if (currentRun > longestBass) {
        longestBass = currentRun;
        longestBassPc = chord.bassPc;
      }
    }
    const voiceIssues = [];
    let issueCount = 0;
    for (let index = 1; index < chords.length; index++) {
      try {
        const report = E.analyzeVoiceLeading(chords[index - 1], chords[index]);
        if (report && report.issues && report.issues.length) {
          issueCount += report.issues.length;
          if (voiceIssues.length < 10) voiceIssues.push({
            from:chords[index - 1].roman,
            to:chords[index].roman,
            issues:report.issues
          });
        }
      } catch (error) {
        void error;
      }
    }
    return {
      total:chords.length,
      inversionRatio:chords.length ? inversions / chords.length : 0,
      inversions:inversions,
      pureTonic:pureTonic,
      chromatic:chromatic,
      romantic:romantic,
      longestBass:longestBass,
      longestBassPc:longestBassPc,
      localKeys:Array.from(localKeys),
      issueCount:issueCount,
      voiceIssues:voiceIssues
    };
  }

  function checkState(kind, stats) {
    if (kind === 'silence') return { cls:'neutral', text:'总谱层' };
    if (!stats.total) return { cls:'neutral', text:'待构建' };
    if (kind === 'inversion') {
      if (stats.inversionRatio >= 0.32 && stats.inversionRatio <= 0.44) return { cls:'ok', text:'命中基准' };
      return { cls:'warn', text:'偏离基准' };
    }
    if (kind === 'closure') {
      if (stats.pureTonic <= 1) return { cls:'ok', text:'闭合集中' };
      return { cls:'warn', text:'闭合偏多' };
    }
    if (kind === 'pedal') return stats.longestBass >= 8 ? { cls:'ok', text:'达到长踏板' } : { cls:'warn', text:'尚未形成' };
    if (kind === 'chromatic') return stats.chromatic >= 1 ? { cls:'ok', text:'已使用' } : { cls:'warn', text:'尚未使用' };
    if (kind === 'voice') return stats.issueCount === 0 ? { cls:'ok', text:'检查通过' } : { cls:'warn', text:stats.issueCount + ' 项未通过' };
    return { cls:'neutral', text:'需判断' };
  }

  function renderChecks() {
    const current = ctx();
    const stats = progressionStats();
    const percent = Math.round(stats.inversionRatio * 100);
    const statsHtml =
      '<dl class="romantic-progress-stats">' +
        '<div><dt>和弦事件</dt><dd>' + stats.total + '</dd><small>' + esc(keyLabel(current.tonicPc, current.mode, current.preferFlats)) + '</small></div>' +
        '<div><dt>转位与斜杠低音</dt><dd>' + percent + '%</dd><small>' + stats.inversions + ' / ' + stats.total + '</small></div>' +
        '<div><dt>原位三和弦主和弦</dt><dd>' + stats.pureTonic + '</dd><small>全曲闭合事件</small></div>' +
        '<div><dt>最长同低音连续</dt><dd>' + stats.longestBass + '</dd><small>' + (stats.longestBassPc == null ? '尚无' : '低音 ' + esc(noteName(stats.longestBassPc, current.preferFlats))) + '</small></div>' +
        '<div><dt>变化与借用材料</dt><dd>' + stats.chromatic + '</dd><small>含浪漫派写入 ' + stats.romantic + ' 个</small></div>' +
        '<div><dt>局部调性标签</dt><dd>' + stats.localKeys.length + '</dd><small>' + esc(stats.localKeys.slice(0, 3).join(' / ') || '尚未标记') + '</small></div>' +
      '</dl>';
    const checklist = RD.CHECKLIST.map((item) => {
      const state = checkState(item.id, stats);
      return '<tr><th scope="row"><b>' + esc(item.label) + '</b><span>' + esc(item.note) + '</span></th>' +
        '<td>' + esc(item.target) + '</td><td>' + (item.id === 'inversion' ? percent + '%' : item.id === 'closure' ? stats.pureTonic + ' 次' :
          item.id === 'pedal' ? stats.longestBass + ' 个事件' : item.id === 'chromatic' ? stats.chromatic + ' 项' :
          item.id === 'voice' ? stats.issueCount + ' 项' : '总谱层') + '</td>' +
        '<td><span class="check-state ' + state.cls + '">' + esc(state.text) + '</span></td></tr>';
    }).join('');
    const issueList = stats.voiceIssues.length
      ? '<ul class="romantic-issue-list">' + stats.voiceIssues.map((row) =>
          '<li><b>' + esc(pretty(row.from)) + ' → ' + esc(pretty(row.to)) + '</b><span>' + esc(row.issues.join(' / ')) + '</span></li>'
        ).join('') + '</ul>'
      : '<p class="romantic-empty-state">' + (stats.total > 1 ? '当前连接未发现声部禁忌。' : '加入至少两个和弦后检查连接。') + '</p>';
    const structure = RD.STRUCTURE_NODES.map((group) => {
      const nodes = group.nodes.map((node) => {
        const meta = {
          source:'结构节点 / ' + group.title + ' / ' + node.title,
          sourceMode:current.mode,
          text:node.text,
          preferFlats:current.preferFlats
        };
        const items = node.chords.map((spec) => singleItem(spec, current.tonicPc, meta));
        const id = items.length ? registerAction(items, meta.source) : null;
        return '<li><div><h4>' + esc(node.title) + '</h4><p>' + esc(node.text) + '</p>' +
          (items.length ? '<p class="structure-chords">' + esc(node.chords.map((spec) => pretty(spec.roman)).join(' → ')) + '</p>' : '') + '</div>' +
          (id ? '<div class="structure-node-actions"><button type="button" class="romantic-action" data-romantic-play="' + id + '">试听</button>' +
            '<button type="button" class="romantic-action primary" data-romantic-write="' + id + '">写入</button></div>' :
            '<span class="romantic-layer-label">织体层</span>') + '</li>';
      }).join('');
      return '<section class="structure-group"><h3>' + esc(group.title) + '</h3><ol class="structure-node-list">' + nodes + '</ol></section>';
    }).join('');
    const tabs = '<div class="romantic-subtabs" role="tablist" aria-label="校验分类">' +
      '<button type="button" class="' + (ui.checkSection === 'current' ? 'active' : '') + '" data-check-section="current" role="tab" aria-selected="' + (ui.checkSection === 'current') + '">当前校验</button>' +
      '<button type="button" class="' + (ui.checkSection === 'structure' ? 'active' : '') + '" data-check-section="structure" role="tab" aria-selected="' + (ui.checkSection === 'structure') + '">结构节点 ' + RD.STRUCTURE_NODES.reduce((sum, group) => sum + group.nodes.length, 0) + '</button>' +
    '</div>';
    const checkPanel = '<section class="romantic-checks"><div class="romantic-section-head"><div><span class="romantic-eyebrow">当前主进行</span><h2>结构校验</h2></div></div>' +
      statsHtml +
      '<div class="check-grid"><div class="check-table-wrap"><table class="romantic-check-table"><thead><tr><th>校验项</th><th>基准</th><th>当前</th><th>状态</th></tr></thead><tbody>' +
        checklist + '</tbody></table></div><div class="voice-audit"><h3>逐声部检查</h3>' + issueList + '</div></div>' +
    '</section>';
    const structurePanel = '<section class="romantic-structure"><div class="romantic-section-head"><div><span class="romantic-eyebrow">开局、转调桥、张力闸门、尾声</span><h2>结构节点</h2></div></div>' + structure + '</section>';
    $('#romanticRoot').innerHTML = tabs + (ui.checkSection === 'structure' ? structurePanel : checkPanel);
  }

  function render() {
    const root = $('#romanticRoot');
    if (!root) return;
    const current = ctx();
    $('#romanticKey').innerHTML = '<span>当前调性</span><strong>' + esc(keyLabel(current.tonicPc, current.mode, current.preferFlats)) + '</strong>';
    Array.from(document.querySelectorAll('#romanticViews [data-romantic-view]')).forEach((button) => {
      const active = button.dataset.romanticView === ui.view;
      button.classList.toggle('active', active);
      button.setAttribute('aria-selected', String(active));
    });
    resetActions();
    if (ui.view === 'templates') renderTemplates();
    else if (ui.view === 'devices') renderDevices();
    else if (ui.view === 'checks') renderChecks();
    else renderPlans();
  }

  function addAction(action) {
    if (!action || !action.items.length) {
      setStatus('这一段属于织体留白，没有可写入的四声部和弦。', 'warn');
      return;
    }
    try {
      const chords = buildActionSequence(action);
      chords.forEach((chord) => B.addChord(chord));
      setStatus('已写入 ' + chords.length + ' 个和弦：' + action.label, 'ok');
      B.toast('已写入 ' + chords.length + ' 个浪漫派和弦');
    } catch (error) {
      setStatus(error.message, 'warn');
      B.toast(error.message);
    }
  }

  function playAction(action) {
    if (!action || !action.items.length) {
      setStatus('这一段属于织体留白，没有可播放的四声部和弦。', 'warn');
      return;
    }
    try {
      const token = ++ui.playbackToken;
      const chords = buildActionSequence(action);
      setStatus('正在播放：' + action.label, '');
      B.playSequence(chords, {
        beat:Math.max(0.52, Math.min(0.9, 3.6 / Math.max(1, chords.length))),
        onStep:(index, chord) => {
          if (token !== ui.playbackToken) return;
          setStatus('正在播放：' + chord.roman + ' / ' + chordNotes(chord) +
            (chord.bassLabel ? ' / 低音 ' + chord.bassLabel : ''), '');
        },
        onDone:() => {
          if (token !== ui.playbackToken) return;
          setStatus('播放完成：' + action.label, 'ok');
        }
      });
    } catch (error) {
      setStatus(error.message, 'warn');
      B.toast(error.message);
    }
  }

  function handleClick(event) {
    const viewButton = event.target.closest('[data-romantic-view]');
    if (viewButton) {
      ui.view = viewButton.dataset.romanticView;
      setStatus('');
      render();
      return;
    }
    const deviceSection = event.target.closest('[data-device-section]');
    if (deviceSection) {
      ui.deviceSection = deviceSection.dataset.deviceSection;
      setStatus('');
      render();
      return;
    }
    const checkSection = event.target.closest('[data-check-section]');
    if (checkSection) {
      ui.checkSection = checkSection.dataset.checkSection;
      setStatus('');
      render();
      return;
    }
    const writeButton = event.target.closest('[data-romantic-write]');
    if (writeButton) {
      addAction(ui.actions.get(writeButton.dataset.romanticWrite));
      return;
    }
    const playButton = event.target.closest('[data-romantic-play]');
    if (playButton) {
      playAction(ui.actions.get(playButton.dataset.romanticPlay));
      return;
    }
    const addButton = event.target.closest('[data-romantic-add]');
    if (addButton) addAction(ui.actions.get(addButton.dataset.romanticAdd));
  }

  function handleChange(event) {
    if (event.target.id === 'templateSelect') {
      ui.templateId = event.target.value;
      setStatus('');
      render();
    } else if (event.target.id === 'planSelect') {
      ui.planId = event.target.value;
      setStatus('');
      render();
    }
  }

  function refresh() {
    if ($('#panel-romantic')) render();
  }

  function showView(view) {
    ui.view = view;
    render();
  }

  function init() {
    const panel = $('#panel-romantic');
    if (!panel) return;
    panel.addEventListener('click', handleClick);
    panel.addEventListener('change', handleChange);
    document.addEventListener('harmony:progressionchange', () => {
      if (ui.view === 'checks' && $('#panel-romantic') && $('#panel-romantic').classList.contains('active')) renderChecks();
    });
    refresh();
  }

  window.RomanticUI = { refresh:refresh, showView:showView };
  init();
})();
