import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// The page is a single HTML file, so take the two pure functions straight from its script
const html = readFileSync(new URL('../assets/index.html', import.meta.url), 'utf8');
const source = ['countKnots', 'stringLength'].map(name => html.match(new RegExp(` {8}function ${name}\\(.*?\\n {8}}\\n`, 's'))[0]);
const { countKnots, stringLength } = new Function(`${source.join('')} return { countKnots, stringLength };`)();

// Pattern #148888, worked through by hand in https://www.braceletbook.com/tutorials/173_how-to-calculate-string-length-in-a-normal-pattern/
const rows = [
    'kfb kfb kfb kfb kbf kbf',
    'kb kf kbf kb kf',
    'kfb kf kfb kbf kb kbf',
    'kf kf kfb kb kb',
    'kfb kfb kfb kbf kb kbf',
    'kb kf kb kf kb',
    'kfb kf kbf kbf kbf kbf',
    'kf kf kf kfb kfb',
];
const knots = rows.flatMap((row, r) => row.split(' ').map((type, i) => ({ left: 2 * i + (r % 2), type })));

test('knot counts match the tutorial', () => {
    // Strings 8 and 10 swap columns every repeat (9 knots in 2 repeats), as do 9 and 11 (6 in 2)
    assert.deepEqual(countKnots(12, knots), [4, 3, 6, 3, 3, 1, 5, 4.5, 3, 4.5, 3, 4]);
});

test('lengths match the tutorial', () => {
    // The tutorial rounds 20cm ties + 5cm spare + the 14cm diagonal (19.8cm) up to 45cm
    const lengths = countKnots(12, knots).map(made => stringLength(25, 14, made / rows.length));
    [95, 82.5, 120, 82.5, 82.5, 57.5, 107.5, 101.25, 82.5, 101.25, 82.5, 95].forEach((expected, i) => {
        assert.ok(Math.abs(lengths[i] - expected) < 0.25, `string ${i + 1}: ${lengths[i]} should be about ${expected}`);
    });
});

test('knots from other pattern types are rejected', () => {
    assert.throws(() => countKnots(4, [{ left: 0, type: 'kl' }]), /normal patterns/);
});
