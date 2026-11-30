/* AscenexaAI Decision Grade: decision rules and calculations.
   Pure logic, no page access. Loaded by the tool and by the website's home page, so both always agree.
   The verdict bars are judgement calls by the authors and have not been calibrated against outcomes. */
(function (root) {
  const LENS = {
    w: ['Worth it', 'Is the prize real, and can you prove it quickly?'],
    b: ['Buildable', 'Can it be built and run with what you have?'],
    g: ['Governable', 'Can you contain it when it is wrong?'],
  };
  const CRIT = {
    w: [
      ['Pain today', 'A minor irritation', 'A problem leadership already tracks and funds'],
      ['Measurability', 'No number would show the change', 'A measured KPI with a baseline'],
      ['Speed to proof', 'A year before any evidence', 'Evidence within one quarter'],
    ],
    b: [
      ['Inputs', 'The data or content is unknown, scattered or blocked', 'Identified, owned and reachable'],
      ['Fit', 'Needs deep changes across several systems', 'Slots into the current workflow or product'],
      ['Team', 'Nobody available who has built and tested AI in production', 'A team that has shipped and evaluated AI before'],
    ],
    g: [
      ['Blast radius', 'A wrong output reaches customers or decisions unchecked', 'Errors are caught before they matter'],
      ['Data exposure', 'Sensitive data with no agreed handling', 'Low sensitivity, or handling already agreed'],
      ['Rules', 'Heavy, unresolved regulatory questions', 'Light, or already cleared'],
    ],
  };
  const who = (b) => (b.frame.owner && okText(b.frame.owner, 1) ? b.frame.owner : 'the owner');
  const READY = [
    [
      'Owner and decisions',
      'Owner',
      'Does one person own the outcome and can they decide quickly?',
      'No owner; success is undefined',
      'A sponsor exists; ownership is part-time',
      'A named owner, agreed success criteria, fast decisions',
      (b) => 'Confirm ' + who(b) + ' as the single owner and write down what success means' + (b.frame.kpi ? ' for ' + lc(b.frame.kpi) : '') + '.',
    ],
    [
      'Data and content',
      'Data',
      'Is what the AI needs available, current and looked after?',
      'Sources unidentified or blocked',
      'Sources known; quality uneven; access needs coordination',
      'Sources owned, current and reachable',
      (b) => 'List every source the AI will read, name a steward for each and agree how often it is refreshed.',
    ],
    [
      'Build and run',
      'Build',
      'Is there an approved place to build it, connect it and log what it does?',
      'No approved platform; integration points unknown',
      'A platform exists; integration or logging is incomplete',
      'Approved platform, a thin integration path, logging ready',
      (b) =>
        'Agree the platform and the thinnest route into ' + (b.type === 'product' ? 'the product' : 'the workflow') + ', with logging on from the first day.',
    ],
    [
      'Guardrails',
      'Guard',
      'Are security, privacy and approval paths settled?',
      'Risk and security are not engaged',
      'Engaged and supportive; approval path undefined',
      'Decision rights, approvals and controls are written down',
      (b) => 'Get security, privacy and risk to agree who approves launch and what they need to see first.',
    ],
    [
      'Evaluation',
      'Eval',
      'Can you test how the AI behaves before launch and watch it after?',
      'No test cases, no pass mark, no monitoring',
      'Some testing possible; no agreed pass mark',
      'A test set of real cases, a pass mark and a review rhythm',
      (b) => 'Build a test set from real cases' + (b.frame.from ? ' of "' + lc(b.frame.from) + '"' : '') + ', agree the pass mark and review results weekly.',
    ],
    [
      'People',
      'People',
      'Are roles clear and are the first users ready?',
      'Roles unclear; users resistant or unaware',
      'Roles roughly known; users open; no support plan',
      'Roles written down; users trained and supported',
      (b) =>
        'Name who builds, who reviews and who supports' + (b.frame.users ? ' ' + lc(b.frame.users) : ' the first users') + ', and train them before launch.',
    ],
  ];
  const TQ = [
    ['bounded', 'Can you say in one sentence where it starts and where it ends?', 'Narrow it until you can.'],
    ['owner', 'Is there one named person who can say yes or no to it?', 'Find the owner before anything else.'],
    ['metric', 'Is there a number that would move, and do you measure it today?', 'Pick the metric and start measuring it now.'],
    ['inputs', 'Does the data or content it needs exist, and can you reach it?', 'Confirm the sources and who controls access.'],
    ['caught', 'When it is wrong, will the error be caught before it does harm?', 'Design the human check before the AI.'],
    ['quarter', 'Could a first version be in real hands within a quarter?', 'Cut scope until a first version fits in a quarter.'],
    ['payback', 'Would it plausibly pay back its build and running cost within two years?', 'Size the value before you spend on it.'],
  ];
  const PROOF = {
    doc: ['Documented', 'You can point to a document, data or system.'],
    cor: ['Corroborated', 'At least two people or sources agree.'],
    asm: ['Assumed', 'One view, or a guess.'],
  };
  const CLAIMS = { w: 'Worth-it scores', b: 'Buildable scores', g: 'Governable scores', val: 'Value numbers', ready: 'Readiness scores' };
  const RISKS = {
    'Wrong or made-up answers': ['Test on real cases before launch; keep a person reviewing until the pass mark holds', 'Share of outputs corrected in review'],
    'Sensitive data exposure': ['Limit what the model can see, mask personal data and log every access', 'Access to restricted data, by user and day'],
    'Unfair or biased outcomes': ['Compare outcomes across groups before launch and on a schedule', 'Outcome gap between groups'],
    'Misuse or prompt injection': ['Restrict inputs and actions, and test with hostile prompts', 'Blocked or flagged requests'],
    'Over-reliance by users': ['Keep the human decision explicit and sample accepted outputs', 'Share of outputs accepted without edits'],
    'Cost spike or outage': ['Set a spend cap and keep a manual fallback', 'Cost per case and downtime'],
    'Regulatory breach': ['Get a written ruling on the open questions before launch', 'Open compliance questions and their age'],
  };
  const VERD = { now: 'Now', next: 'Next', park: 'Park', reject: 'Not this cycle', reframe: 'Reframe', none: 'Unscored' };
  const BROAD =
    /\b(enterprise[- ]wide|company[- ]wide|organi[sz]ation[- ]wide|every (team|function|department|employee)|all (teams|functions|departments|employees)|any question)\b/i;
  const PLACE = /^(tbd|tba|n\/?a|na|none|unknown|todo|test|asdf+|x+|\?+|-+|\.+)$/i;

  const has = (s) => typeof s === 'string' && s.trim().length > 0;
  const lc = (s) => {
    s = String(s || '')
      .trim()
      .replace(/[.]+$/, '');
    return s.charAt(0).toLowerCase() + s.slice(1);
  };
  const okText = (s, words) =>
    has(s) &&
    !PLACE.test(s.trim()) &&
    s
      .trim()
      .split(/\s+/)
      .filter((w) => w.length > 1).length >= words;
  const isNum = (n) => typeof n === 'number' && isFinite(n);
  const avg = (a) => a.reduce((s, n) => s + n, 0) / a.length;
  const blank3 = () => ({ w: [null, null, null], b: [null, null, null], g: [null, null, null] });

  function newBet() {
    return {
      id: 'b' + Date.now().toString(36) + Math.floor(Math.random() * 1e4),
      name: '',
      org: '',
      sample: '',
      type: 'workflow',
      triage: {},
      frame: { from: '', to: '', owner: '', users: '', kpi: '', wrong: '', oversight: '' },
      scores: blank3(),
      scores2: null,
      scorer2: '',
      proof: { w: { l: 'asm', src: '' }, b: { l: 'asm', src: '' }, g: { l: 'asm', src: '' }, val: { l: 'asm', src: '' }, ready: { l: 'asm', src: '' } },
      value: {
        mode: 'time',
        vol: null,
        mins: null,
        rate: null,
        per: null,
        imp: [null, null, null],
        adopt: [null, null, null],
        review: null,
        bank: null,
        build: null,
        run: null,
        ramp: null,
        cur: '$',
      },
      ready: READY.map(() => ({ s: null, owner: '' })),
      guard: { risks: [], target: '', pause: '', owner: '' },
      asks: {},
    };
  }

  /* Proof only counts when a source is named. */
  function eff(p) {
    return p && p.l !== 'asm' && okText(p.src, 2) ? p.l : 'asm';
  }

  function triage(b) {
    const t = b.triage || {};
    if (!TQ.every((q) => t[q[0]])) return null;
    const no = (k) => t[k] === 'n',
      pts = TQ.reduce((s, q) => s + (t[q[0]] === 'y' ? 2 : t[q[0]] === 'p' ? 1 : 0), 0);
    const gaps = TQ.filter((q) => t[q[0]] !== 'y').map((q) => q[2]);
    let code, label;
    if (no('bounded') || no('owner')) {
      code = 'reframe';
      label = 'Not a bet yet';
    } else if (no('caught')) {
      code = 'next';
      label = 'Safety first';
    } else if (no('payback') || no('metric')) {
      code = 'park';
      label = 'Prize unproven';
    } else if (pts >= 12 && !TQ.some((q) => no(q[0]))) {
      code = 'now';
      label = 'Strong candidate';
    } else {
      code = 'next';
      label = 'Promising, with gaps';
    }
    return { code, label, gaps, pts };
  }

  function frameChecks(b) {
    const f = b.frame;
    return [
      {
        k: 'bounds',
        crit: 1,
        ok: okText(f.from, 3) && okText(f.to, 3),
        label: 'A clear start and end',
        fix: 'Describe where it starts and where it ends, in a few words each.',
      },
      { k: 'owner', crit: 1, ok: okText(f.owner, 1), label: 'A named owner', fix: 'Name the person or role accountable. "TBD" is not an owner.' },
      { k: 'users', ok: okText(f.users, 1), label: 'Known first users', fix: 'Say who uses it first, and how many.' },
      {
        k: 'kpi',
        ok: okText(f.kpi, 2) && !/^(more |better |higher )?(productivity|efficiency)$/i.test(f.kpi.trim()),
        label: 'A metric that would move',
        fix: 'Name the metric. "Productivity" alone is not one.',
      },
      { k: 'wrong', ok: has(f.wrong), label: 'Failure consequence stated', fix: 'Say what happens when the AI is wrong.' },
      { k: 'oversight', ok: has(f.oversight), label: 'Human check decided', fix: 'Say whether a person reviews the output.' },
    ];
  }

  function merged(b) {
    const o = {};
    for (const k of 'wbg') {
      o[k] = b.scores[k].map((a, i) => {
        const c = b.scores2 && b.scores2[k][i];
        return a == null ? null : c == null ? a : (a + c) / 2;
      });
    }
    return o;
  }
  function lens(b) {
    const m = merged(b),
      o = {};
    for (const k of 'wbg') o[k] = m[k].every((n) => n != null) ? avg(m[k]) : null;
    return o;
  }
  function hasSecond(b) {
    return !!b.scores2 && 'wbg'.split('').every((k) => b.scores2[k].every((n) => n != null));
  }
  function disagreements(b) {
    const d = [];
    if (!b.scores2) return d;
    for (const k of 'wbg')
      b.scores[k].forEach((a, i) => {
        const c = b.scores2[k][i];
        if (a != null && c != null && Math.abs(a - c) >= 2) d.push({ k, i, a, c, name: CRIT[k][i][0] });
      });
    return d;
  }
  function confidence(b) {
    const pts = { doc: 2, cor: 1, asm: 0 };
    const s = pts[eff(b.proof.w)] + pts[eff(b.proof.b)] + pts[eff(b.proof.g)];
    return s >= 5 ? 'High' : s >= 3 ? 'Medium' : 'Low';
  }
  function readiness(b) {
    const sc = b.ready.map((r) => r.s),
      ix = (f) => sc.map((s, i) => (s != null && f(s) ? i : -1)).filter((i) => i >= 0);
    return { scored: sc.filter((n) => n != null).length, blockers: ix((s) => s === 1), weak: ix((s) => s <= 2), gaps: ix((s) => s <= 3) };
  }

  function valueCalc(b) {
    const v = b.value,
      o = { ok: false, flags: [], conf: 'Low', net: [null, null, null], pay: [null, null, null] };
    const base = v.mode === 'money' ? [v.vol, v.per] : [v.vol, v.mins, v.rate];
    if (![...base, ...v.imp, ...v.adopt].every(isNum)) return o;
    const review = v.mode === 'time' && isNum(v.review) ? v.review / 100 : 0,
      bank = v.mode === 'time' ? (isNum(v.bank) ? v.bank / 100 : 1) : 1;
    const gross = v.mode === 'money' ? v.vol * v.per : v.vol * (v.mins / 60) * v.rate;
    const build = isNum(v.build) ? v.build : 0,
      run = isNum(v.run) ? v.run : 0,
      ramp = isNum(v.ramp) && v.ramp >= 1 ? v.ramp : 1;
    for (let i = 0; i < 3; i++) {
      const steady = gross * (v.imp[i] / 100) * (v.adopt[i] / 100) * (1 - review) * bank;
      let cum = -build,
        pay = null;
      for (let t = 1; t <= 36; t++) {
        cum += steady * Math.min(1, t / ramp) - run;
        if (t === 12) o.net[i] = cum;
        if (pay == null && cum >= 0) pay = t;
      }
      o.pay[i] = pay;
      if (i === 1) o.steady = steady - run;
    }
    o.ok = true;
    const F = (k, t, bad) => o.flags.push({ k, t, bad });
    if (v.imp[0] === v.imp[2] && v.adopt[0] === v.adopt[2]) F('single', 'This is a single-point claim. Give a real low and high case.', 1);
    if (!(v.imp[0] <= v.imp[1] && v.imp[1] <= v.imp[2] && v.adopt[0] <= v.adopt[1] && v.adopt[1] <= v.adopt[2]))
      F('order', 'Low, expected and high are out of order.', 1);
    if (!isNum(v.build) || v.build === 0) F('build', 'No build cost entered. Building, integrating and testing it is never free.', 1);
    if (!isNum(v.run) || v.run === 0) F('run', 'No running cost entered. Licences, usage and support are never zero.', 1);
    if (v.mode === 'time' && (!isNum(v.bank) || v.bank >= 100))
      F('bank', 'You are counting every freed hour as cash. Unless people are redeployed or hiring is avoided, finance will not.');
    if (!isNum(v.ramp)) F('ramp', 'No ramp entered, so this assumes full adoption from the first month.');
    if (v.adopt[1] >= 90 || v.adopt[2] >= 100) F('adopt', 'This assumes near-total adoption. Early rollouts rarely get there.');
    if (v.imp[1] > 50 && eff(b.proof.val) === 'asm') F('imp', 'An improvement above 50% needs proof, not an assumption.');
    if (v.mode === 'time' && review === 0 && b.frame.oversight && b.frame.oversight !== 'none')
      F('review', 'You said people review the output. That review takes time; enter it.');
    if (b.triage.metric !== 'y') F('base', 'You do not fully measure the metric today, so this is a directional estimate.');
    if (o.pay[0] == null) F('neg', 'In your low case this never pays back within three years. Say so in the room before someone else does.');
    o.conf = b.triage.metric === 'y' && eff(b.proof.val) === 'doc' ? 'High' : b.triage.metric === 'n' || eff(b.proof.val) === 'asm' ? 'Low' : 'Medium';
    return o;
  }

  function core(b) {
    const m = lens(b),
      t = triage(b),
      out = { code: 'none', label: '', stage: 'triage', why: [], unlock: [], provisional: false, m, conf: confidence(b), fragile: [] };
    if (m.w == null || m.b == null || m.g == null) {
      if (t) {
        out.code = t.code;
        out.label = t.label;
        out.why = t.gaps.length ? t.gaps : ['Nothing in the triage argues against a full pass.'];
        out.unlock = ['Run the full pass to turn this read into a verdict.'];
      } else out.why = ['Answer the seven triage questions for a first read.'];
      return out;
    }
    out.stage = 'deep';
    const fc = frameChecks(b).filter((c) => c.crit && !c.ok),
      tr = b.triage || {};
    if (fc.length || tr.bounded === 'n' || tr.owner === 'n') {
      out.code = 'reframe';
      out.why = fc.length ? fc.map((c) => c.fix) : ['Your own triage says it has no clear boundary or owner.'];
      out.unlock = ['Reframe it as one workflow or feature with a start, an end and an owner.'];
      return out;
    }
    const val = valueCalc(b),
      rd = readiness(b),
      f = b.frame;
    if (m.w < 2.5) {
      out.code = 'reject';
      out.why = ['The prize is too small or too hard to prove to compete for attention this cycle.'];
      out.unlock = ['Come back if the pain grows or becomes measurable.'];
      return out;
    }
    if (val.ok && val.pay[2] == null) {
      out.code = 'reject';
      out.why = ['Even your high case does not pay back within three years.'];
      out.unlock = ['Cut the build cost or find a larger prize.'];
      return out;
    }
    const hold = (w, u) => {
      out.why.push(w);
      if (u) out.unlock.push(u);
    };
    for (const k of 'wbg') {
      const need = k === 'w' ? 3.5 : 3;
      if (m[k] < need) {
        const low = merged(b)
          [k].map((x, i) => [x, CRIT[k][i][0].toLowerCase()])
          .sort((x, y) => x[0] - y[0])[0][1];
        hold(
          LENS[k][0] + ' scores ' + m[k].toFixed(1) + '. Starting now needs ' + need.toFixed(1) + '.',
          'Raise ' + LENS[k][0].toLowerCase() + ', starting with ' + low + '.',
        );
      }
    }
    if (out.conf === 'Low') hold('The scores rest mostly on assumptions.', 'Name a source for your scores so they count as Corroborated or Documented.');
    const dis = disagreements(b);
    if (dis.length)
      hold(
        'Your two scorers disagree by two points or more on ' + dis.map((d) => d.name.toLowerCase()).join(', ') + '.',
        'Resolve the disagreement on ' + dis[0].name.toLowerCase() + ' or record why it stands.',
      );
    for (const i of rd.blockers) hold(READY[i][0] + ' is a blocker.', READY[i][6](b));
    if (!rd.blockers.length && rd.weak.length >= 2)
      hold(rd.weak.length + ' readiness areas are weak: ' + rd.weak.map((i) => READY[i][0].toLowerCase()).join(', ') + '.', READY[rd.weak[0]][6](b));
    const harm = f.wrong === 'costly' || f.wrong === 'severe';
    if (harm && rd.weak.length < 2)
      for (const i of [3, 4]) if (b.ready[i].s === 2) hold('Errors here are costly and ' + READY[i][0].toLowerCase() + ' is not ready.', READY[i][6](b));
    if (f.wrong === 'severe' && f.oversight === 'none')
      hold('A severe failure with no human check cannot start now.', 'Put a person in the loop before any output takes effect.');
    if (f.wrong === 'severe' && m.g >= 3 && m.g < 3.5) hold('Where failure means harm, governable must reach 3.5.', 'Raise governable before starting.');
    if (val.ok && (val.pay[1] == null || val.pay[1] > 24))
      hold('On your expected numbers it does not pay back within two years.', 'Cut build or running cost, or narrow to the cases with the most value.');
    if (!out.why.length) {
      out.code = 'now';
      out.provisional = !val.ok || rd.scored < READY.length;
      out.why = ['Clears every lens, with named sources behind the scores' + (val.ok ? ' and payback in month ' + val.pay[1] + '.' : '.')];
      if (!val.ok) out.why.push('Provisional: the value has not been sized.');
      if (rd.scored < READY.length) out.why.push('Provisional: readiness is not fully scored.');
      return out;
    }
    out.code = m.w >= 3 ? 'next' : 'park';
    if (out.code === 'park') out.why.unshift('Not strong enough to schedule.');
    return out;
  }
  /* Robustness: does the verdict survive one point lower on any single score? */
  function verdict(b) {
    const v = core(b);
    if (v.stage !== 'deep' || v.code !== 'now') return v;
    for (const k of 'wbg')
      b.scores[k].forEach((s, i) => {
        if (s > 1) {
          const s2 = b.scores2 && b.scores2[k][i];
          b.scores[k][i] = s - 1;
          if (s2 > 1) b.scores2[k][i] = s2 - 1;
          const c = core(b).code;
          b.scores[k][i] = s;
          if (s2 > 1) b.scores2[k][i] = s2;
          if (c !== 'now') v.fragile.push(CRIT[k][i][0]);
        }
      });
    return v;
  }

  const cleanCur = (c) => (typeof c === 'string' ? c.replace(/[<>&"'`\\\s]/g, '').slice(0, 4) : '');
  const one = (n) => n.toFixed(1).replace(/\.0$/, '');
  function money(n, cur) {
    if (!isNum(n)) return '';
    const s = n < 0 ? '−' : '',
      a = Math.abs(n);
    cur = cleanCur(cur) || '$';
    if (/^(₹|rs\.?|inr)$/i.test(cur))
      return s + cur + (a >= 9995000 ? one(a / 1e7) + ' Cr' : a >= 99950 ? one(a / 1e5) + ' L' : Math.round(a).toLocaleString('en-IN'));
    return s + cur + (a >= 999500 ? one(a / 1e6) + 'M' : a >= 1e4 ? Math.round(a / 1e3) + 'K' : Math.round(a).toLocaleString('en-US'));
  }
  const payText = (p) => (p == null ? 'no payback in 3 years' : 'month ' + p);

  function buildAsks(b) {
    const vd = verdict(b),
      rd = readiness(b),
      n = b.name || 'this initiative',
      v = b.value,
      a = [];
    if (vd.stage !== 'deep') return [];
    const fixes = rd.weak.map((i) => READY[i][0].toLowerCase());
    if (vd.code === 'now') {
      a.push(['pilot', 'Approve a controlled pilot of "' + n + '".']);
      if (fixes.length) a.push(['fixes', 'Approve the fixes needed to start responsibly: ' + fixes.join(', ') + '.']);
      a.push(['owner', 'Confirm ' + who(b) + ' as owner, with a weekly review.']);
      if (isNum(v.build) || isNum(v.run))
        a.push([
          'cost',
          'Approve ' +
            (isNum(v.build) ? money(v.build, v.cur) + ' to build' : '') +
            (isNum(v.build) && isNum(v.run) ? ' and ' : '') +
            (isNum(v.run) ? money(v.run, v.cur) + ' a month to run' : '') +
            '.',
        ]);
    } else if (vd.code === 'next') {
      a.push(['fixes', 'Approve the work that unlocks "' + n + '". First step: ' + lc(vd.unlock[0] || 'close the gaps listed above') + '.']);
      a.push(['owner', 'Confirm ' + who(b) + ' as the person who closes the gaps.']);
      a.push(['redecide', 'Set a date to decide again.']);
    } else if (vd.code === 'park') a.push(['park', 'Park "' + n + '" and record what would change the decision.']);
    else if (vd.code === 'reject') a.push(['close', 'Close "' + n + '" for this planning cycle.']);
    else if (vd.code === 'reframe') a.push(['reframe', 'Send "' + n + '" back to be reframed as one bounded workflow or feature.']);
    return a.map(([k, t]) => ({ k, t, who: (b.asks[k] || {}).who || '', delay: (b.asks[k] || {}).delay || '' }));
  }

  /* What the first build has to prove: the assumptions, the target, the stop rule, the fragile score. */
  function mustProve(b) {
    const v = verdict(b),
      p = [];
    for (const k in CLAIMS)
      if (eff(b.proof[k]) === 'asm' && (k === 'val' ? valueCalc(b).ok : k === 'ready' ? readiness(b).scored : lens(b)[k] != null))
        p.push('That the ' + CLAIMS[k].toLowerCase() + ' hold up. They are still assumed.');
    if (has(b.guard.target)) p.push('That it reaches the target: ' + lc(b.guard.target) + '.');
    if (has(b.guard.pause)) p.push('That the stop rule is never triggered: ' + lc(b.guard.pause) + '.');
    v.fragile.slice(0, 2).forEach((x) => p.push('That ' + x.toLowerCase() + ' is as good as scored. One point lower changes the verdict.'));
    disagreements(b).forEach((d) => p.push('Who is right on ' + d.name.toLowerCase() + ': the scorers gave ' + d.a + ' and ' + d.c + '.'));
    return p;
  }

  /* Eight conditions for a decision-grade case. A count of conditions, not a score. */
  function caseCheck(b) {
    const fc = frameChecks(b),
      m = lens(b),
      vc = valueCalc(b),
      rd = readiness(b),
      asks = buildAsks(b),
      g = b.guard;
    const scoredAll = m.w != null && m.b != null && m.g != null,
      claims = Object.keys(CLAIMS),
      asm = claims.filter((k) => eff(b.proof[k]) === 'asm');
    const vBad = vc.flags.filter((f) => f.bad);
    const items = [
      { ok: fc.every((c) => c.ok), label: 'The bet is fully framed', step: 'frame', fix: (fc.find((c) => !c.ok) || {}).fix },
      { ok: scoredAll, label: 'All nine criteria are scored', step: 'score', fix: 'Score all nine criteria.' },
      {
        ok: scoredAll && !asm.length,
        label: 'Every claim names its source',
        step: asm[0] === 'val' ? 'value' : asm[0] === 'ready' ? 'readiness' : 'score',
        fix: asm.length + ' of 5 claims still count as assumed. Name their sources.',
      },
      {
        ok: scoredAll && hasSecond(b) && !disagreements(b).length,
        label: 'A second person has scored it',
        step: 'score',
        fix: hasSecond(b) ? 'Resolve the scoring disagreements.' : 'Get a second person to score it.',
      },
      {
        ok: vc.ok && !vBad.length,
        label: 'Value is a range, net of build and running cost',
        step: 'value',
        fix: vc.ok ? vBad[0] && vBad[0].t : 'Size the value.',
      },
      {
        ok: rd.scored === READY.length && rd.gaps.every((i) => okText(b.ready[i].owner, 1)),
        label: 'Readiness is scored and every gap has an owner',
        step: 'readiness',
        fix: rd.scored < READY.length ? 'Score all six readiness areas.' : 'Give every readiness gap an owner.',
      },
      {
        ok: g.risks.length >= 2 && okText(g.target, 3) && okText(g.pause, 3) && okText(g.owner, 1),
        label: 'Risks, a target and a stop rule are set',
        step: 'safeguards',
        fix: g.risks.length < 2 ? 'Name at least two risks.' : 'Set the target, the stop rule and the risk owner.',
      },
      {
        ok: asks.length > 0 && asks.every((a) => okText(a.who, 1) && okText(a.delay, 3)),
        label: 'Every decision has an approver and a cost of delay',
        step: 'brief',
        fix: asks.length ? 'Fill in who approves and what delay costs.' : 'Finish scoring to generate the decisions.',
      },
    ];
    const met = items.filter((i) => i.ok).length;
    return { items, met, label: met === 8 ? 'Decision-grade' : met >= 6 ? 'Defensible draft' : met >= 3 ? 'Working draft' : 'Opinion' };
  }

  function sample(k) {
    const b = newBet();
    b.sample = k;
    const P = (l, src) => ({ l, src: src || '' });
    if (k === 'claims') {
      b.name = 'First-draft replies to claims status emails';
      b.org = 'Example Mutual Insurance';
      b.triage = { bounded: 'y', owner: 'y', metric: 'y', inputs: 'y', caught: 'y', quarter: 'y', payback: 'y' };
      b.frame = {
        from: 'A customer status email arrives in the claims inbox',
        to: 'The agent reviews, edits and sends the reply',
        owner: 'Head of Claims Operations',
        users: '42 Tier-1 claims agents',
        kpi: 'Average handling time per status email',
        wrong: 'caught',
        oversight: 'all',
      };
      b.scores = { w: [4, 5, 4], b: [4, 4, 4], g: [4, 4, 4] };
      b.scores2 = { w: [4, 4, 4], b: [4, 3, 4], g: [5, 4, 4] };
      b.scorer2 = 'Finance business partner';
      b.proof = {
        w: P('cor', 'COO and Head of Claims, October operations review'),
        b: P('doc', 'Inbox export and CRM integration spec'),
        g: P('cor', 'Privacy office and Claims QA lead'),
        val: P('doc', 'Workforce dashboard, 12-month average'),
        ready: P('cor', 'IT platform lead and Claims QA lead'),
      };
      b.value = {
        mode: 'time',
        vol: 18000,
        mins: 7,
        rate: 38,
        per: null,
        imp: [20, 35, 45],
        adopt: [50, 70, 85],
        review: 20,
        bank: 80,
        build: 60000,
        run: 4000,
        ramp: 4,
        cur: '$',
      };
      [[4], [3, 'Knowledge manager'], [4], [4], [3, 'Claims QA lead'], [4]].forEach((x, i) => (b.ready[i] = { s: x[0], owner: x[1] || '' }));
      b.guard = {
        risks: ['Wrong or made-up answers', 'Over-reliance by users'],
        target: 'Handling time from 7 to 5 minutes per status email',
        pause: 'More than 1 in 20 drafts needs a factual correction',
        owner: 'Claims QA lead',
      };
      b.asks = {
        pilot: { who: 'Chief Operating Officer', delay: 'Each quarter of delay keeps response time at two days' },
        owner: { who: 'Chief Operating Officer', delay: 'Without an owner nobody can stop the pilot' },
        cost: { who: 'Finance director, Operations', delay: 'The pilot cannot start without a funded platform' },
      };
    }
    if (k === 'priorauth') {
      b.name = 'Prior-authorization packet summaries for nurse reviewers';
      b.org = 'Example Health Plan';
      b.triage = { bounded: 'y', owner: 'y', metric: 'p', inputs: 'p', caught: 'p', quarter: 'p', payback: 'p' };
      b.frame = {
        from: 'A provider submits a prior-authorization request with clinical documents',
        to: 'The nurse reviewer reads the summary and records a determination',
        owner: 'Director of Utilization Management',
        users: '60 nurse reviewers',
        kpi: 'Review time per request',
        wrong: 'severe',
        oversight: 'all',
      };
      b.scores = { w: [5, 4, 4], b: [3, 3, 3], g: [2, 2, 3] };
      b.proof = {
        w: P('cor', 'Chief Medical Officer and UM director'),
        b: P('asm'),
        g: P('cor', 'Compliance review notes, September'),
        val: P('asm'),
        ready: P('asm'),
      };
      b.value = {
        mode: 'time',
        vol: 9000,
        mins: 22,
        rate: 55,
        per: null,
        imp: [15, 30, 40],
        adopt: [40, 60, 80],
        review: 30,
        bank: 80,
        build: 180000,
        run: 9000,
        ramp: 6,
        cur: '$',
      };
      [[4], [3, ''], [2, ''], [2, 'Chief Compliance Officer'], [2, ''], [3, '']].forEach((x, i) => (b.ready[i] = { s: x[0], owner: x[1] || '' }));
      b.guard = { risks: ['Wrong or made-up answers', 'Sensitive data exposure', 'Regulatory breach'], target: '', pause: '', owner: '' };
      b.asks = { owner: { who: 'Chief Medical Officer', delay: '' } };
    }
    if (k === 'assistant') {
      b.name = 'Company-wide AI assistant for every team';
      b.org = 'Example Software Co.';
      b.triage = { bounded: 'n', owner: 'n', metric: 'n', inputs: 'p', caught: 'p', quarter: 'n', payback: 'p' };
    }
    return b;
  }
  const SAMPLES = [
    ['claims', 'Insurance'],
    ['priorauth', 'Healthcare'],
    ['assistant', 'Software'],
  ];

  /* ---------- Import hardening (added in v3): every bet that enters the tool is rebuilt field by field ---------- */
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  const S5 = (n) => {
    if (n === null || n === undefined || n === '') return null;
    n = Number(n);
    return Number.isInteger(n) && n >= 1 && n <= 5 ? n : null;
  };
  const NUM = (n, max) => {
    if (n === null || n === undefined || n === '') return null;
    n = Number(n);
    if (!isFinite(n) || n < 0) return null;
    return max != null ? Math.min(n, max) : n;
  };
  const STR = (s, len) => (typeof s === 'string' ? s.slice(0, len || 240) : '');
  function cleanScores(x) {
    if (!x || typeof x !== 'object') return null;
    const o = {};
    for (const k of 'wbg') {
      const a = Array.isArray(x[k]) ? x[k] : [];
      o[k] = [0, 1, 2].map((i) => S5(a[i]));
    }
    return o;
  }
  const ASKS = ['pilot', 'fixes', 'owner', 'cost', 'redecide', 'park', 'close', 'reframe'];
  function sanitize(x) {
    if (!x || typeof x !== 'object') return null;
    const b = newBet();
    if (typeof x.id === 'string' && /^[a-z0-9]{3,24}$/i.test(x.id)) b.id = x.id;
    b.name = STR(x.name, 160);
    b.org = STR(x.org, 120);
    b.sample = SAMPLES.some((s) => s[0] === x.sample) ? x.sample : '';
    b.type = x.type === 'product' ? 'product' : 'workflow';
    const t = x.triage && typeof x.triage === 'object' ? x.triage : {};
    for (const q of TQ) if (t[q[0]] === 'y' || t[q[0]] === 'p' || t[q[0]] === 'n') b.triage[q[0]] = t[q[0]];
    const f = x.frame && typeof x.frame === 'object' ? x.frame : {};
    for (const k of ['from', 'to', 'owner', 'users', 'kpi']) b.frame[k] = STR(f[k]);
    b.frame.wrong = ['caught', 'costly', 'severe'].includes(f.wrong) ? f.wrong : '';
    b.frame.oversight = ['all', 'sample', 'none'].includes(f.oversight) ? f.oversight : '';
    b.scores = cleanScores(x.scores) || blank3();
    b.scores2 = x.scores2 ? cleanScores(x.scores2) : null;
    b.scorer2 = STR(x.scorer2, 120);
    const p = x.proof && typeof x.proof === 'object' ? x.proof : {};
    for (const k in CLAIMS) {
      const q = p[k] && typeof p[k] === 'object' ? p[k] : {};
      b.proof[k] = { l: own(PROOF, q.l) ? q.l : 'asm', src: STR(q.src) };
    }
    const v = x.value && typeof x.value === 'object' ? x.value : {};
    b.value.mode = v.mode === 'money' ? 'money' : 'time';
    for (const k of ['vol', 'mins', 'rate', 'per', 'build', 'run', 'ramp']) b.value[k] = NUM(v[k]);
    for (const k of ['review', 'bank']) b.value[k] = NUM(v[k], 100);
    for (const k of ['imp', 'adopt']) b.value[k] = [0, 1, 2].map((i) => NUM(Array.isArray(v[k]) ? v[k][i] : null, 100));
    b.value.cur = cleanCur(v.cur) || '$';
    const r = Array.isArray(x.ready) ? x.ready : [];
    b.ready = READY.map((_, i) => {
      const q = r[i] && typeof r[i] === 'object' ? r[i] : {};
      return { s: S5(q.s), owner: STR(q.owner, 120) };
    });
    const g = x.guard && typeof x.guard === 'object' ? x.guard : {};
    b.guard = {
      risks: (Array.isArray(g.risks) ? g.risks : []).filter((k, i, a) => typeof k === 'string' && own(RISKS, k) && a.indexOf(k) === i),
      target: STR(g.target),
      pause: STR(g.pause),
      owner: STR(g.owner, 120),
    };
    const a = x.asks && typeof x.asks === 'object' ? x.asks : {};
    for (const k of ASKS) if (a[k] && typeof a[k] === 'object') b.asks[k] = { who: STR(a[k].who, 160), delay: STR(a[k].delay) };
    return b;
  }
  const okLogo = (s) => typeof s === 'string' && s.length < 600000 && /^data:image\/(png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(s);
  /* A triage read can travel in a link as seven letters (y, p or n). It carries answers only, never text. */
  function triageFromCode(c) {
    if (typeof c !== 'string' || !/^[ypn]{7}$/.test(c)) return null;
    const t = {};
    TQ.forEach((q, i) => (t[q[0]] = c[i]));
    return t;
  }
  function triageCode(t) {
    return TQ.map((q) => (t && t[q[0]]) || '').join('');
  }

  const api = {
    LENS,
    CRIT,
    READY,
    TQ,
    PROOF,
    CLAIMS,
    RISKS,
    VERD,
    BROAD,
    SAMPLES,
    has,
    lc,
    okText,
    isNum,
    blank3,
    newBet,
    eff,
    triage,
    frameChecks,
    merged,
    lens,
    hasSecond,
    disagreements,
    confidence,
    readiness,
    valueCalc,
    core,
    verdict,
    money,
    payText,
    buildAsks,
    mustProve,
    caseCheck,
    sample,
    who,
    sanitize,
    cleanScores,
    cleanCur,
    okLogo,
    triageFromCode,
    triageCode,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.DG = api;
})(typeof window !== 'undefined' ? window : globalThis);
