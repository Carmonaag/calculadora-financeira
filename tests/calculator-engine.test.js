const test = require('node:test');
const assert = require('node:assert/strict');
const engine = require('../src/js/calculator-engine.js');

test('calculateFutureValue handles standard compound growth and zero rate safely', () => {
    const zeroRate = engine.calculateFutureValue(1000, 100, 0, 12);
    assert.equal(zeroRate, 2200);

    const compounded = engine.calculateFutureValue(10000, 500, 0.01, 12);
    assert.ok(compounded > 16000);
    assert.ok(Number.isFinite(compounded));
});

test('calculate handles zero expenses and retirementAge <= currentAge without NaN or Infinity', () => {
    const sameAge = engine.calculate({
        currentAge: 35,
        retirementAge: 35,
        monthlyExpenses: 0,
        currentSavings: 5000,
        monthlyInvestment: 1000,
        expectedReturn: 8,
        inflationRate: 4,
        taxRate: 15
    });

    assert.equal(sameAge.years, 0);
    assert.equal(sameAge.futureValue, 5000);
    assert.equal(sameAge.goalPercentage, 100);
    assert.ok(Number.isFinite(sameAge.goalPercentage));
});

test('calculate applies tax on gross positive interest', () => {
    const res = engine.calculate({
        currentAge: 30,
        retirementAge: 40,
        monthlyExpenses: 4000,
        currentSavings: 10000,
        monthlyInvestment: 1000,
        expectedReturn: 12,
        inflationRate: 4,
        taxRate: 15
    });

    assert.ok(res.grossFutureValue > res.futureValue);
    assert.equal(res.targetAmount, 1200000);
    assert.equal(res.simulationData.length, 10);
});

test('compareScenarios orders conservative <= base <= optimistic', () => {
    const comparison = engine.compareScenarios({
        currentAge: 30,
        retirementAge: 50,
        monthlyExpenses: 5000,
        currentSavings: 20000,
        monthlyInvestment: 1500,
        expectedReturn: 10,
        inflationRate: 4,
        taxRate: 15
    });

    assert.ok(comparison.conservative.futureValue <= comparison.base.futureValue);
    assert.ok(comparison.base.futureValue <= comparison.optimistic.futureValue);
});
