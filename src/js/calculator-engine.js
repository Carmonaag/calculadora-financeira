/**
 * Engine pura de cálculo financeiro (compatível com Browser e Node.js).
 */
(function (root, factory) {
    const engine = factory();
    if (typeof module === 'object' && module.exports) {
        module.exports = engine;
    }
    if (root) {
        root.CalculatorEngine = engine;
    }
}(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    function calculateFutureValue(principal, monthlyContribution, monthlyRate, months) {
        if (months <= 0) {
            return principal;
        }
        if (monthlyRate === 0) {
            return principal + monthlyContribution * months;
        }
        const growthFactor = Math.pow(1 + monthlyRate, months);
        const futureValuePrincipal = principal * growthFactor;
        const futureValueContributions = monthlyContribution * ((growthFactor - 1) / monthlyRate);
        return futureValuePrincipal + futureValueContributions;
    }

    function calculateTargetAmount(monthlyExpenses) {
        if (!monthlyExpenses || monthlyExpenses <= 0) {
            return 0;
        }
        return (monthlyExpenses * 12) / 0.04;
    }

    function calculateMonthlyIncome(totalAmount) {
        if (!totalAmount || totalAmount <= 0) {
            return 0;
        }
        return (totalAmount * 0.04) / 12;
    }

    function calculate(inputs, isPremium = false) {
        const {
            currentAge = 0,
            retirementAge = 0,
            monthlyExpenses = 0,
            currentSavings = 0,
            monthlyInvestment = 0,
            expectedReturn = 0,
            inflationRate = 0,
            taxRate = 0,
            annualIncreaseRate = 0
        } = inputs || {};

        const years = Math.max(0, retirementAge - currentAge);
        const months = years * 12;

        const monthlyRate = isPremium
            ? Math.pow((1 + expectedReturn / 100) / (1 + inflationRate / 100), 1 / 12) - 1
            : (expectedReturn / 100) / 12;

        let currentBalance = currentSavings;
        let currentMonthlyInvestment = monthlyInvestment;
        let totalInvested = currentSavings;
        const simulationData = [];

        for (let i = 1; i <= months; i++) {
            const interest = currentBalance * monthlyRate;
            currentBalance += interest + currentMonthlyInvestment;
            totalInvested += currentMonthlyInvestment;

            if (i % 12 === 0 && isPremium && annualIncreaseRate > 0) {
                currentMonthlyInvestment *= (1 + annualIncreaseRate / 100);
            }

            if (i % 12 === 0 || i === months) {
                simulationData.push({
                    month: i,
                    year: Math.floor(i / 12),
                    age: currentAge + Math.floor(i / 12),
                    balance: currentBalance,
                    invested: totalInvested,
                    interest: currentBalance - totalInvested,
                    monthlyInvestment: currentMonthlyInvestment
                });
            }
        }

        const grossFutureValue = currentBalance;
        const grossInterest = grossFutureValue - totalInvested;
        const taxAmount = grossInterest > 0 ? grossInterest * (taxRate / 100) : 0;
        const futureValue = grossFutureValue - taxAmount;

        const targetAmount = calculateTargetAmount(monthlyExpenses);
        const monthlyIncome = calculateMonthlyIncome(futureValue);
        const interest = futureValue - totalInvested;

        let goalPercentage;
        if (targetAmount <= 0) {
            goalPercentage = futureValue > 0 ? 100 : 0;
        } else {
            goalPercentage = Math.min(Math.max((futureValue / targetAmount) * 100, 0), 100);
        }
        const willReachGoal = futureValue >= targetAmount;

        return {
            futureValue,
            grossFutureValue,
            targetAmount,
            monthlyIncome,
            totalInvested,
            interest,
            goalPercentage,
            willReachGoal,
            years,
            months,
            monthlyRate,
            simulationData
        };
    }

    function compareScenarios(inputs, isPremium = false) {
        const baseReturn = Number(inputs.expectedReturn || 0);
        const conservative = calculate({ ...inputs, expectedReturn: Math.max(0, baseReturn - 2) }, isPremium);
        const base = calculate({ ...inputs, expectedReturn: baseReturn }, isPremium);
        const optimistic = calculate({ ...inputs, expectedReturn: baseReturn + 2 }, isPremium);
        return { conservative, base, optimistic };
    }

    return {
        calculateFutureValue,
        calculateTargetAmount,
        calculateMonthlyIncome,
        calculate,
        compareScenarios
    };
}));
