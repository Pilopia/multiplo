import assert from 'node:assert/strict';
import test from 'node:test';
import {
    WHEELS_ROUNDS, getWheelsRound, isWheelsGroupingCorrect, wheelsCountingSteps,
    wheelsReviewFacts, wheelsFinalFacts, wheelsSeries, wheelsRoundPlan, wheelsRoundText,
    answerWheelsFinal,
} from '../js/mundo-ruedas-plan.js';

test('ten distinct rounds preserve total with two real groupings', () => {
    assert.ok(Object.isFrozen(WHEELS_ROUNDS));
    assert.equal(WHEELS_ROUNDS.length, 10);
    assert.equal(getWheelsRound(0), null);
    assert.equal(getWheelsRound('3'), null);
    for (let n = 1; n <= 10; n++) {
        const {direct, inverse} = getWheelsRound(n);
        assert.ok(Object.isFrozen(direct));
        assert.equal(direct.groups, 2);
        assert.equal(direct.perGroup, n);
        if (n === 2) { assert.equal(inverse, null); continue; }
        assert.equal(inverse.groups, n);
        assert.equal(inverse.perGroup, 2);
        assert.equal(inverse.groups * inverse.perGroup, direct.groups * direct.perGroup);
    }
});

test('grouping must match each container, not just the total', () => {
    const {direct} = getWheelsRound(3);
    assert.equal(isWheelsGroupingCorrect(direct, [3, 3]), true);
    assert.equal(isWheelsGroupingCorrect(direct, [2, 4]), false);
    assert.equal(isWheelsGroupingCorrect(direct, [3, 3, 0]), false);
    assert.equal(isWheelsGroupingCorrect(direct, new Array(2)), false);
});

test('counting follows synchronized disjoint pairs except for the first round', () => {
    for (const round of WHEELS_ROUNDS) {
        for (const layout of [round.direct, round.inverse].filter(Boolean)) {
            const steps = wheelsCountingSteps(layout, round);
            const size = round.factor === 1 ? 1 : 2;
            const cells = steps.flatMap(({cells}, i) => {
                assert.equal(steps[i].total, size * (i + 1));
                assert.equal(cells.length, size);
                for (const {group,index} of cells) {
                    assert.ok(group >= 0 && group < layout.groups && index >= 0 && index < layout.perGroup);
                }
                return cells.map(({group,index}) => group + '/' + index);
            });
            assert.equal(new Set(cells).size, 2 * round.factor);
            assert.equal(cells.length, 2 * round.factor);
        }
    }
    assert.deepEqual(wheelsCountingSteps(getWheelsRound(3).direct)[0].cells, [{group:0,index:0},{group:1,index:0}]);
    assert.deepEqual(wheelsCountingSteps(getWheelsRound(3).inverse)[0].cells, [{group:0,index:0},{group:0,index:1}]);
});

test('the first round counts each individual wheel in both orientations', () => {
    const round = getWheelsRound(1);
    assert.deepEqual(wheelsCountingSteps(round.inverse, 1).map(step => step.total), [1, 2]);
    assert.deepEqual(wheelsCountingSteps(round.direct, 1).map(step => step.total), [1, 2]);
    assert.deepEqual(wheelsCountingSteps(round.inverse, 1).map(step => step.cells.length), [1, 1]);
});

test('short practice includes both orientations when distinct and only already seen facts', () => {
    for (let n = 1; n <= 10; n++) {
        const facts = wheelsReviewFacts(n, 'seed');
        assert.ok(facts.every(({a,b}) => Math.max(a,b) <= Math.max(n,2)));
        assert.equal(new Set(facts.map(({expression}) => expression)).size, facts.length);
        assert.deepEqual(facts.slice(0,n === 2 ? 1 : 2).map(({expression}) => expression), n === 2 ? ['2 × 2'] : ['2 × ' + n,n + ' × 2']);
        if (n >= 5) assert.equal(facts.length, 5);
    }
});

test('series use different signed jumps, one blank, and values within 100', () => {
    const steps = new Set();
    for (let n = 1; n <= 10; n++) {
        const series = wheelsSeries(n, 'seed');
        if (n < 3 || n === 10) { assert.equal(series, null); continue; }
        const {values,hole,answer,step,direction} = series;
        assert.equal(values.filter(value => value === null).length, 1);
        assert.equal(values[hole], null);
        const filled = values.map(value => value ?? answer);
        assert.ok(filled.every(value => value >= 0 && value <= 100));
        assert.ok(filled.slice(1).every((value,i) => value - filled[i] === step));
        assert.equal(direction, step > 0 ? 'ascending' : 'descending');
        steps.add(step);
    }
    assert.equal(wheelsSeries(3).step, 2);
    assert.equal(steps.size, 7);
});

test('the seeded final asks all ten facts and retries never take bones away', () => {
    const facts = wheelsFinalFacts('seed');
    assert.deepEqual(facts.map(({b}) => b).sort((a,b) => a-b), [1,2,3,4,5,6,7,8,9,10]);
    assert.ok(facts.every(({a}) => a === 2));
    assert.deepEqual(wheelsRoundPlan(10,'seed').final, facts);
    assert.equal(wheelsRoundPlan(10).series, null);
    assert.deepEqual(answerWheelsFinal(facts,1,''), {correct:false,completed:1,bones:2,done:false});
    assert.deepEqual(answerWheelsFinal(facts,9,String(facts[9].answer)), {correct:true,completed:10,bones:20,done:true});
    assert.deepEqual(answerWheelsFinal(facts,10,0), {correct:false,completed:10,bones:20,done:true});
});

test('every scene and distinct inverse has its own text in all three locales', () => {
    for (const {factor} of WHEELS_ROUNDS) {
        const texts = ['es-419','en-US','pt-BR'].map(locale => wheelsRoundText(factor,locale));
        assert.ok(texts.every(({title,direct,inverse}) => title && direct && (factor === 2 ? inverse === null : inverse)));
        assert.equal(new Set(texts.map(({direct}) => direct)).size, 3);
    }
});
