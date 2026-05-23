'use strict';

const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const SKILL_DIR = path.join(__dirname, '..', 'skills', 'analyzing-strategic-interactions');
const SKILL_MD = path.join(SKILL_DIR, 'SKILL.md');
const SOLVER = path.join(SKILL_DIR, 'scripts', 'solve_2x2.py');

// ---------------------------------------------------------------------------
// SKILL.md structural conformance (per Anthropic's skill authoring guide)
// ---------------------------------------------------------------------------

function readSkill() {
  return fs.readFileSync(SKILL_MD, 'utf8');
}

function parseFrontmatter(src) {
  const m = src.match(/^---\n([\s\S]*?)\n---\n/);
  if (!m) return null;
  const fields = {};
  for (const line of m[1].split('\n')) {
    const eq = line.indexOf(':');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim();
    fields[key] = val;
  }
  return { fields, body: src.slice(m[0].length) };
}

describe('SKILL.md frontmatter conformance', () => {
  test('exists and has valid YAML frontmatter', () => {
    const src = readSkill();
    const parsed = parseFrontmatter(src);
    assert.ok(parsed, 'SKILL.md must start with --- frontmatter ---');
    assert.ok(parsed.fields.name, 'frontmatter must include name');
    assert.ok(parsed.fields.description, 'frontmatter must include description');
  });

  test('name field follows Anthropic naming rules', () => {
    const { fields } = parseFrontmatter(readSkill());
    assert.ok(fields.name.length <= 64, 'name must be <= 64 chars');
    assert.match(fields.name, /^[a-z0-9-]+$/, 'name must be lowercase letters, digits, and hyphens only');
    assert.ok(!fields.name.includes('anthropic'), 'name must not contain reserved word "anthropic"');
    assert.ok(!fields.name.includes('claude'), 'name must not contain reserved word "claude"');
    assert.ok(!fields.name.includes('<'), 'name must not contain XML tags');
  });

  test('description is non-empty, <=1024 chars, no XML tags', () => {
    const { fields } = parseFrontmatter(readSkill());
    assert.ok(fields.description.length > 0, 'description must be non-empty');
    assert.ok(fields.description.length <= 1024, `description must be <=1024 chars, got ${fields.description.length}`);
    assert.ok(!fields.description.includes('<'), 'description must not contain XML tags');
  });

  test('description is in third person (no first/second person openers)', () => {
    const { fields } = parseFrontmatter(readSkill());
    const desc = fields.description.toLowerCase();
    // Per Anthropic best practices: descriptions must be in third person.
    assert.ok(!desc.startsWith('i can') && !desc.startsWith('i help'),
      'description must not start in first person');
    assert.ok(!desc.startsWith('you can') && !desc.startsWith('you help'),
      'description must not start in second person');
  });

  test('description includes both what and when', () => {
    const { fields } = parseFrontmatter(readSkill());
    // The description should cover both the skill's function and trigger contexts.
    // We check for trigger language ("use when", "when ...").
    const desc = fields.description.toLowerCase();
    assert.ok(/\buse when\b|\bwhen the user\b|\bwhen .* asks?\b/.test(desc),
      'description should include trigger language ("Use when ...")');
  });
});

describe('SKILL.md body conformance', () => {
  test('body is <=500 lines (Anthropic recommended ceiling)', () => {
    const { body } = parseFrontmatter(readSkill());
    const lines = body.split('\n').length;
    assert.ok(lines <= 500, `SKILL.md body should be <=500 lines, got ${lines}`);
  });

  test('all linked reference files exist', () => {
    const { body } = parseFrontmatter(readSkill());
    const linkPattern = /\]\((references\/[^)]+|scripts\/[^)]+|assets\/[^)]+)\)/g;
    const matches = [...body.matchAll(linkPattern)];
    assert.ok(matches.length > 0, 'SKILL.md should link to at least one reference file');
    for (const m of matches) {
      const linkPath = m[1].split('#')[0];  // strip fragments
      const fullPath = path.join(SKILL_DIR, linkPath);
      assert.ok(fs.existsSync(fullPath), `linked file does not exist: ${linkPath}`);
    }
  });

  test('references are only one level deep (best-practice: avoid nested references)', () => {
    const { body } = parseFrontmatter(readSkill());
    const linkPattern = /\]\((references\/[^)]+)\)/g;
    for (const m of body.matchAll(linkPattern)) {
      const linkPath = m[1].split('#')[0];
      // references/foo.md is allowed; references/foo/bar.md would be nested.
      const segments = linkPath.split('/');
      assert.equal(segments.length, 2, `reference link too deep: ${linkPath}`);
    }
  });

  test('no Windows-style paths', () => {
    const { body } = parseFrontmatter(readSkill());
    // Look for path-like patterns with backslashes (not just any backslash, which could be escape).
    assert.ok(!/[a-zA-Z]+\\[a-zA-Z]/.test(body), 'SKILL.md should use forward slashes in paths');
  });
});

describe('reference files conformance', () => {
  const refDir = path.join(SKILL_DIR, 'references');

  test('reference files exist and are non-empty', () => {
    const files = fs.readdirSync(refDir).filter(f => f.endsWith('.md'));
    assert.ok(files.length >= 3, 'should have at least 3 reference files');
    for (const f of files) {
      const content = fs.readFileSync(path.join(refDir, f), 'utf8');
      assert.ok(content.length > 100, `reference file too short: ${f}`);
    }
  });

  test('reference files over 100 lines have a "Contents" section (TOC)', () => {
    const files = fs.readdirSync(refDir).filter(f => f.endsWith('.md'));
    for (const f of files) {
      const content = fs.readFileSync(path.join(refDir, f), 'utf8');
      const lines = content.split('\n').length;
      if (lines > 100) {
        assert.ok(/^## Contents/m.test(content),
          `reference file ${f} is ${lines} lines but has no "## Contents" TOC`);
      }
    }
  });
});

// ---------------------------------------------------------------------------
// Solver correctness — canonical games
// ---------------------------------------------------------------------------

function solve(input) {
  const result = spawnSync('python3', [SOLVER], {
    input: JSON.stringify(input),
    encoding: 'utf8',
  });
  return { stdout: result.stdout || '', stderr: result.stderr || '', status: result.status };
}

describe('solve_2x2.py — Prisoner\'s Dilemma', () => {
  const pd = {
    row_actions: ['C', 'D'],
    col_actions: ['C', 'D'],
    payoffs: [[[3, 3], [0, 5]], [[5, 0], [1, 1]]],
  };

  test('D strictly dominates C for both players', () => {
    const { stdout, status } = solve(pd);
    assert.equal(status, 0);
    assert.match(stdout, /Row 1 strictly dominates Row 0/);
    assert.match(stdout, /Col 1 strictly dominates Col 0/);
  });

  test('unique pure NE at (D, D) with payoffs (1, 1)', () => {
    const { stdout } = solve(pd);
    assert.match(stdout, /\(D, D\) payoffs \(1, 1\)/);
  });

  test('no interior mixed NE', () => {
    const { stdout } = solve(pd);
    assert.match(stdout, /Mixed-strategy Nash equilibrium:\s*\n\s*-\s*None/);
  });
});

describe('solve_2x2.py — Battle of the Sexes', () => {
  const bos = {
    row_label: 'P1',
    col_label: 'P2',
    row_actions: ['Opera', 'Football'],
    col_actions: ['Opera', 'Football'],
    payoffs: [[[2, 1], [0, 0]], [[0, 0], [1, 2]]],
  };

  test('no dominated strategies', () => {
    const { stdout } = solve(bos);
    assert.match(stdout, /No dominated strategies/);
  });

  test('two pure NE: (Opera, Opera) and (Football, Football)', () => {
    const { stdout } = solve(bos);
    assert.match(stdout, /\(Opera, Opera\)/);
    assert.match(stdout, /\(Football, Football\)/);
  });

  test('mixed NE: P1 plays Opera with prob 2/3, P2 plays Opera with prob 1/3', () => {
    const { stdout } = solve(bos);
    assert.match(stdout, /P1 plays Opera with probability 2\/3/);
    assert.match(stdout, /P2 plays Opera with probability 1\/3/);
  });
});

describe('solve_2x2.py — Stag Hunt', () => {
  // Payoff-dominant: (Stag, Stag); risk-dominant: (Hare, Hare).
  const stag = {
    row_actions: ['Stag', 'Hare'],
    col_actions: ['Stag', 'Hare'],
    payoffs: [[[4, 4], [0, 3]], [[3, 0], [3, 3]]],
  };

  test('two pure NE: (Stag, Stag) and (Hare, Hare)', () => {
    const { stdout } = solve(stag);
    assert.match(stdout, /\(Stag, Stag\)/);
    assert.match(stdout, /\(Hare, Hare\)/);
  });

  test('mixed NE exists (both players mix)', () => {
    const { stdout } = solve(stag);
    assert.match(stdout, /Row plays Stag with probability/);
    assert.match(stdout, /Col plays Stag with probability/);
  });
});

describe('solve_2x2.py — Chicken', () => {
  const chicken = {
    row_actions: ['Swerve', 'Straight'],
    col_actions: ['Swerve', 'Straight'],
    payoffs: [[[0, 0], [-1, 1]], [[1, -1], [-10, -10]]],
  };

  test('two asymmetric pure NE: (Straight, Swerve) and (Swerve, Straight)', () => {
    const { stdout } = solve(chicken);
    assert.match(stdout, /\(Straight, Swerve\)/);
    assert.match(stdout, /\(Swerve, Straight\)/);
  });

  test('mixed NE exists', () => {
    const { stdout } = solve(chicken);
    assert.match(stdout, /Row plays Swerve with probability/);
  });
});

describe('solve_2x2.py — Matching Pennies', () => {
  // Pure zero-sum, no pure NE; unique mixed at (1/2, 1/2).
  const mp = {
    row_actions: ['H', 'T'],
    col_actions: ['H', 'T'],
    payoffs: [[[1, -1], [-1, 1]], [[-1, 1], [1, -1]]],
  };

  test('no pure NE', () => {
    const { stdout } = solve(mp);
    assert.match(stdout, /Pure-strategy Nash equilibria:\s*\n\s*-\s*None/);
  });

  test('unique mixed NE at (1/2, 1/2)', () => {
    const { stdout } = solve(mp);
    assert.match(stdout, /Row plays H with probability 1\/2/);
    assert.match(stdout, /Col plays H with probability 1\/2/);
  });
});

describe('solve_2x2.py — pure coordination', () => {
  const coord = {
    row_actions: ['Left', 'Right'],
    col_actions: ['Left', 'Right'],
    payoffs: [[[1, 1], [0, 0]], [[0, 0], [1, 1]]],
  };

  test('two pure NE on the diagonal', () => {
    const { stdout } = solve(coord);
    assert.match(stdout, /\(Left, Left\)/);
    assert.match(stdout, /\(Right, Right\)/);
  });

  test('mixed NE at (1/2, 1/2)', () => {
    const { stdout } = solve(coord);
    assert.match(stdout, /Row plays Left with probability 1\/2/);
    assert.match(stdout, /Col plays Left with probability 1\/2/);
  });
});

describe('solve_2x2.py — input validation', () => {
  test('rejects malformed JSON with non-zero exit', () => {
    const result = spawnSync('python3', [SOLVER], { input: 'not json', encoding: 'utf8' });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /invalid JSON/);
  });

  test('rejects missing payoffs', () => {
    const result = solve({ row_actions: ['A', 'B'] });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /missing 'payoffs'/);
  });

  test('rejects non-2x2 payoff grids', () => {
    const result = solve({ payoffs: [[[1, 1]]] });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /2x2/);
  });
});

// ---------------------------------------------------------------------------
// Behavioral evaluation scenarios — structural validation
// ---------------------------------------------------------------------------

describe('evals/scenarios.json', () => {
  const evalPath = path.join(SKILL_DIR, 'evals', 'scenarios.json');
  let data;

  test('parses as JSON', () => {
    const raw = fs.readFileSync(evalPath, 'utf8');
    data = JSON.parse(raw);
    assert.ok(data.scenarios, 'must have scenarios array');
  });

  test('has at least 10 scenarios covering distinct categories', () => {
    if (!data) data = JSON.parse(fs.readFileSync(evalPath, 'utf8'));
    assert.ok(data.scenarios.length >= 10, 'should have at least 10 scenarios');
    const categories = new Set(data.scenarios.map(s => s.category));
    assert.ok(categories.size >= 6, `should cover at least 6 categories, got ${categories.size}`);
  });

  test('every scenario has required fields', () => {
    if (!data) data = JSON.parse(fs.readFileSync(evalPath, 'utf8'));
    for (const s of data.scenarios) {
      assert.ok(s.id, 'scenario must have id');
      assert.ok(s.query, `scenario ${s.id} must have query`);
      assert.ok(Array.isArray(s.must_include) && s.must_include.length > 0,
        `scenario ${s.id} must have non-empty must_include`);
      assert.ok(Array.isArray(s.must_not) && s.must_not.length > 0,
        `scenario ${s.id} must have non-empty must_not`);
      assert.ok(s.category, `scenario ${s.id} must have category`);
    }
  });

  test('scenario ids are unique', () => {
    if (!data) data = JSON.parse(fs.readFileSync(evalPath, 'utf8'));
    const ids = data.scenarios.map(s => s.id);
    assert.equal(ids.length, new Set(ids).size, 'scenario ids must be unique');
  });

  test('rubric specifically guards against the #1 gotcha (over-applying PD)', () => {
    if (!data) data = JSON.parse(fs.readFileSync(evalPath, 'utf8'));
    // At least one scenario must include a rubric that rejects misapplied PD framing.
    const guarded = data.scenarios.some(s =>
      s.must_not.some(rule => /prisoner.?s dilemma/i.test(rule))
    );
    assert.ok(guarded,
      'at least one scenario must guard against the common PD over-application error');
  });

  test('every scenario tests actionability (must_include mentions concrete actions or recommendations)', () => {
    if (!data) data = JSON.parse(fs.readFileSync(evalPath, 'utf8'));
    for (const s of data.scenarios) {
      const text = s.must_include.join(' ').toLowerCase();
      assert.ok(/recommend|action|concrete|tactic|lever|propose|prescribe/.test(text),
        `scenario ${s.id} should test for concrete actionable recommendations`);
    }
  });
});
