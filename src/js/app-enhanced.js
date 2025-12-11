/**
 * Calculadora de Independência Financeira - Versão Profissional
 * @version 2.0.0
 * @description Aplicação completa para cálculo de independência financeira
 */

// ============================================================================
// STATE MANAGEMENT
// ============================================================================

const AppState = {
    isPremium: false,
    isDarkMode: false,
    chart: null,
    calculations: [],

    // Salvar estado no localStorage
    save() {
        localStorage.setItem('financeCalcState', JSON.stringify({
            isPremium: this.isPremium,
            isDarkMode: this.isDarkMode,
            calculations: this.calculations
        }));
    },

    // Carregar estado do localStorage
    load() {
        const saved = localStorage.getItem('financeCalcState');
        if (saved) {
            const state = JSON.parse(saved);
            this.isPremium = state.isPremium || false;
            this.isDarkMode = state.isDarkMode || false;
            this.calculations = state.calculations || [];
        }
    },

    // Adicionar cálculo ao histórico
    addCalculation(inputs, results) {
        const calculation = {
            timestamp: new Date().toISOString(),
            inputs,
            results
        };
        this.calculations.push(calculation);
        // Limita histórico a 50 cálculos
        if (this.calculations.length > 50) {
            this.calculations = this.calculations.slice(-50);
        }
    }
};

// ============================================================================
// DOM ELEMENTS
// ============================================================================

const Elements = {
    // Inputs
    currentAge: document.getElementById('currentAge'),
    currentAgeValue: document.getElementById('currentAgeValue'),
    retirementAge: document.getElementById('retirementAge'),
    retirementAgeValue: document.getElementById('retirementAgeValue'),
    monthlyExpenses: document.getElementById('monthlyExpenses'),
    currentSavings: document.getElementById('currentSavings'),
    monthlyInvestment: document.getElementById('monthlyInvestment'),
    expectedReturn: document.getElementById('expectedReturn'),
    inflationRate: document.getElementById('inflationRate'),
    taxRate: document.getElementById('taxRate'),
    annualIncreaseRate: document.getElementById('annualIncreaseRate'),

    // Buttons
    calculateBtn: document.getElementById('calculateBtn'),
    togglePremium: document.getElementById('togglePremium'),
    themeToggle: document.getElementById('themeToggle'),
    shareBtn: document.getElementById('shareBtn'),
    downloadPdfBtn: document.getElementById('downloadPdfBtn'),
    exportJsonBtn: document.getElementById('exportJsonBtn'),
    exportCsvBtn: document.getElementById('exportCsvBtn'),

    // Display Elements
    premiumText: document.getElementById('premiumText'),
    themeIcon: document.getElementById('themeIcon'),
    resultsSection: document.getElementById('resultsSection'),
    premiumBanner: document.getElementById('premiumBanner'),
    returnField: document.getElementById('returnField'),
    inflationField: document.getElementById('inflationField'),
    annualIncreaseField: document.getElementById('annualIncreaseField'),
    chartSection: document.getElementById('chartSection'),

    // Button States
    btnText: document.getElementById('btnText'),
    btnLoading: document.getElementById('btnLoading'),

    // User Menu
    userMenu: document.getElementById('userMenu'),
    userName: document.getElementById('userName'),
    logoutBtn: document.getElementById('logoutBtn'),
    loginBtn: document.getElementById('loginBtn'),

    // Results
    resultAge: document.getElementById('resultAge'),
    futureValueDisplay: document.getElementById('futureValueDisplay'),
    monthlyWithdrawalDisplay: document.getElementById('monthlyWithdrawalDisplay'),
    targetAmountDisplay: document.getElementById('targetAmountDisplay'),
    goalPercentage: document.getElementById('goalPercentage'),
    progressBar: document.getElementById('progressBar'),
    progressText: document.getElementById('progressText'),
    goalStatus: document.getElementById('goalStatus'),
    totalInvestedDisplay: document.getElementById('totalInvestedDisplay'),
    interestDisplay: document.getElementById('interestDisplay'),
    mainResult: document.getElementById('mainResult'),

    // Chart
    chartContainer: document.getElementById('chartContainer'),
    myChart: document.getElementById('myChart')
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const Utils = {
    /**
     * Formata valor monetário em Real Brasileiro
     */
    formatCurrency(value, decimals = 2) {
        return 'R$ ' + value.toLocaleString('pt-BR', {
            minimumFractionDigits: decimals,
            maximumFractionDigits: decimals
        });
    },

    /**
     * Formata porcentagem
     */
    formatPercent(value, decimals = 1) {
        return value.toFixed(decimals) + '%';
    },

    /**
     * Valida inputs numéricos
     */
    validateInputs(...values) {
        return values.every(v => !isNaN(v) && v >= 0);
    },

    /**
     * Mostra notificação toast
     */
    showToast(message, type = 'info') {
        // Implementação simples de toast
        const toast = document.createElement('div');
        toast.className = `fixed top-4 right-4 px-6 py-3 rounded-lg shadow-lg text-white z-50 animate-slide-up ${type === 'success' ? 'bg-green-500' :
            type === 'error' ? 'bg-red-500' :
                'bg-blue-500'
            }`;
        toast.textContent = message;
        document.body.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('opacity-0');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },

    /**
     * Anima número com contagem
     */
    animateNumber(element, start, end, duration = 1000) {
        const range = end - start;
        const increment = range / (duration / 16);
        let current = start;

        const timer = setInterval(() => {
            current += increment;
            if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
                current = end;
                clearInterval(timer);
            }
            element.textContent = this.formatCurrency(current, 0);
        }, 16);
    },

    /**
     * Faz o download de um arquivo
     */
    downloadFile(blob, filename) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    },

    /**
     * Habilita/desabilita um input e ajusta seu estilo
     */
    toggleInput(inputElement, enable) {
        if (inputElement) {
            inputElement.disabled = !enable;
        }
    }
};

// ============================================================================
// CALCULATION ENGINE
// ============================================================================

const Calculator = {
    /**
     * Calcula valor futuro com juros compostos
     */
    calculateFutureValue(principal, monthlyContribution, monthlyRate, months) {
        const futureValuePrincipal = principal * Math.pow(1 + monthlyRate, months);
        const futureValueContributions = monthlyContribution *
            ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate);

        return futureValuePrincipal + futureValueContributions;
    },

    /**
     * Calcula meta necessária baseado na regra dos 4%
     */
    calculateTargetAmount(monthlyExpenses) {
        return (monthlyExpenses * 12) / 0.04;
    },

    /**
     * Calcula renda mensal passiva (regra dos 4%)
     */
    calculateMonthlyIncome(totalAmount) {
        return (totalAmount * 0.04) / 12;
    },

    /**
     * Calcula todos os resultados
     */
    calculate(inputs) {
        const {
            currentAge,
            retirementAge,
            monthlyExpenses,
            currentSavings,
            monthlyInvestment,
            expectedReturn,
            inflationRate,
            taxRate,
            annualIncreaseRate = 0 // Novo input
        } = inputs;

        const years = retirementAge - currentAge;
        const months = years * 12;

        const monthlyRate = AppState.isPremium ?
            Math.pow((1 + expectedReturn / 100) / (1 + inflationRate / 100), 1 / 12) - 1 :
            (expectedReturn / 100) / 12;

        // Simulação Mês a Mês
        let currentBalance = currentSavings;
        let currentMonthlyInvestment = monthlyInvestment;
        let totalInvested = currentSavings;
        const simulationData = []; // Para gráfico e CSV

        for (let i = 1; i <= months; i++) {
            const interest = currentBalance * monthlyRate;
            currentBalance += interest + currentMonthlyInvestment;
            totalInvested += currentMonthlyInvestment;

            // Aplica aumento anual dos aportes a cada 12 meses
            if (i % 12 === 0 && AppState.isPremium && annualIncreaseRate > 0) {
                currentMonthlyInvestment *= (1 + annualIncreaseRate / 100);
            }

            // Registra dados anuais ou do último mês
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

        // Calculate Tax on Interest
        const taxAmount = grossInterest > 0 ? grossInterest * (taxRate / 100) : 0;
        const futureValue = grossFutureValue - taxAmount; // Net Future Value

        const targetAmount = this.calculateTargetAmount(monthlyExpenses);
        const monthlyIncome = this.calculateMonthlyIncome(futureValue);

        const interest = futureValue - totalInvested; // Net Interest
        const goalPercentage = Math.min((futureValue / targetAmount) * 100, 100);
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
            simulationData // Dados detalhados
        };
    },

    /**
     * Gera dados para o gráfico
     */
    generateChartData(inputs, results) {
        // Usa dados pré-calculados para garantir consistência
        if (!results.simulationData) return { labels: [], patrimonioData: [], metaData: [] };

        const labels = results.simulationData.map(d => d.age + ' anos');
        const patrimonioData = results.simulationData.map(d => d.balance);
        const metaData = results.simulationData.map(d => results.targetAmount);

        return { labels, patrimonioData, metaData };
    }
};

// ============================================================================
// UI CONTROLLER
// ============================================================================

const ExportService = {
    /**
     * Exporta dados para JSON
     */
    exportData() {
        try {
            const data = {
                metadata: {
                    version: "2.1.0",
                    exportDate: new Date().toISOString(),
                    appName: "Calculadora de Independência Financeira"
                },
                appState: {
                    isPremium: AppState.isPremium,
                    isDarkMode: AppState.isDarkMode
                },
                calculations: AppState.calculations,
                // ... rest of the logic remains similar or we can grab current inputs
            };
            // ... (JSON export implementation simplified for brevity in this chunk, assuming logic is fine)

            // Re-implementing JSON export concisely to fit CSV next to it
            const jsonString = JSON.stringify(data, null, 2);
            const blob = new Blob([jsonString], { type: "application/json" });
            Utils.downloadFile(blob, `calculo-financeiro-${new Date().toISOString().slice(0, 10)}.json`);
            Utils.showToast('✅ JSON exportado!', 'success');
        } catch (error) {
            console.error(error);
            Utils.showToast('❌ Erro ao exportar JSON.', 'error');
        }
    },

    /**
     * Gera CSV com dados da simulação
     */
    generateCSV() {
        const lastCalc = AppState.calculations[AppState.calculations.length - 1];
        if (!lastCalc || !lastCalc.results.simulationData) {
            Utils.showToast('⚠️ Realize um cálculo antes de exportar CSV.', 'info');
            return;
        }

        const headers = ['Ano', 'Idade', 'Total Investido (R$)', 'Juros Acumulados (R$)', 'Saldo Total (R$)'];
        const rows = lastCalc.results.simulationData.map(d => [
            d.year,
            d.age,
            d.invested.toFixed(2),
            d.interest.toFixed(2),
            d.balance.toFixed(2)
        ]);

        const csvContent = [headers, ...rows]
            .map(e => e.join(','))
            .join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        Utils.downloadFile(blob, `simulacao-financeira-${new Date().toISOString().slice(0, 10)}.csv`);
        Utils.showToast('✅ CSV baixado com sucesso!', 'success');
    },

    /**
     * Gera relatório PDF
     */
    generatePDF() {
        try {
            // Verifica se tem resultados
            if (Elements.resultsSection.classList.contains('hidden')) {
                Utils.showToast('⚠️ Realize um cálculo antes de gerar o relatório.', 'info');
                return;
            }

            Utils.showToast('⏳ Gerando PDF... Aguarde.', 'info');

            // 1. Cria container temporário para o PDF
            const container = document.createElement('div');
            container.id = 'pdf-container';
            container.style.width = '800px'; // Largura fixa para A4
            container.style.padding = '40px';
            container.style.background = '#ffffff';
            container.style.position = 'absolute'; // Absolute para evitar problemas de renderização
            container.style.left = '-9999px'; // Move para fora da tela
            container.style.top = '0';
            // container.style.zIndex = '-9999'; // Removido pois pode causar problemas no canvas
            container.style.fontFamily = 'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
            document.body.appendChild(container);

            // 2. Cabeçalho
            const header = document.createElement('div');
            header.style.textAlign = 'center';
            header.style.marginBottom = '40px';
            header.style.borderBottom = '2px solid #e5e7eb';
            header.style.paddingBottom = '20px';
            header.innerHTML = `
                <h1 style="color: #4f46e5; font-size: 28px; font-weight: 800; margin-bottom: 8px;">Relatório de Independência Financeira</h1>
                <p style="color: #6b7280; font-size: 14px;">Gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}</p>
            `;
            container.appendChild(header);

            // 3. Seção de Inputs (Dados da Simulação)
            const inputsSection = document.createElement('div');
            inputsSection.style.marginBottom = '40px';
            inputsSection.innerHTML = `
                <h2 style="color: #1f2937; font-size: 18px; font-weight: 700; margin-bottom: 20px; display: flex; align-items: center; gap: 8px;">
                    <span style="display: inline-block; width: 4px; height: 24px; background-color: #4f46e5; border-radius: 2px;"></span>
                    Parâmetros da Simulação
                </h2>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 20px; background-color: #f9fafb; padding: 20px; border-radius: 12px; border: 1px solid #e5e7eb;">
                    <div>
                        <p style="color: #6b7280; font-size: 12px; margin-bottom: 4px;">Idade Atual</p>
                        <p style="color: #1f2937; font-size: 16px; font-weight: 600;">${Elements.currentAge.value} anos</p>
                    </div>
                    <div>
                        <p style="color: #6b7280; font-size: 12px; margin-bottom: 4px;">Idade Aposentadoria</p>
                        <p style="color: #1f2937; font-size: 16px; font-weight: 600;">${Elements.retirementAge.value} anos</p>
                    </div>
                    <div>
                        <p style="color: #6b7280; font-size: 12px; margin-bottom: 4px;">Patrimônio Atual</p>
                        <p style="color: #1f2937; font-size: 16px; font-weight: 600;">${Utils.formatCurrency(parseFloat(Elements.currentSavings.value))}</p>
                    </div>
                    <div>
                        <p style="color: #6b7280; font-size: 12px; margin-bottom: 4px;">Investimento Mensal</p>
                        <p style="color: #1f2937; font-size: 16px; font-weight: 600;">${Utils.formatCurrency(parseFloat(Elements.monthlyInvestment.value))}</p>
                    </div>
                    <div>
                        <p style="color: #6b7280; font-size: 12px; margin-bottom: 4px;">Gastos Mensais (Futuro)</p>
                        <p style="color: #1f2937; font-size: 16px; font-weight: 600;">${Utils.formatCurrency(parseFloat(Elements.monthlyExpenses.value))}</p>
                    </div>
                    <div>
                        <p style="color: #6b7280; font-size: 12px; margin-bottom: 4px;">Retorno Esperado (Anual)</p>
                        <p style="color: #1f2937; font-size: 16px; font-weight: 600;">${Elements.expectedReturn.value}%</p>
                    </div>
                </div>
            `;
            container.appendChild(inputsSection);

            // 4. Seção de Resultados
            const resultsSection = document.createElement('div');
            resultsSection.style.marginBottom = '40px';

            // Clona o card principal de resultado
            const mainResultClone = document.getElementById('mainResult').cloneNode(true);
            mainResultClone.style.marginBottom = '20px';
            // Ajusta cores para impressão (remove classes de gradiente e aplica estilo inline se necessário, mas as classes do tailwind podem funcionar se o bootstrap não interferir)
            // Vamos forçar estilos limpos
            mainResultClone.style.background = '#f0fdf4'; // green-50
            if (mainResultClone.className.includes('red')) mainResultClone.style.background = '#fef2f2'; // red-50
            mainResultClone.style.border = '1px solid #d1d5db';
            mainResultClone.style.borderRadius = '12px';
            mainResultClone.style.padding = '20px';

            resultsSection.innerHTML = `
                <h2 style="color: #1f2937; font-size: 18px; font-weight: 700; margin-bottom: 20px; display: flex; align-items: center; gap: 8px;">
                    <span style="display: inline-block; width: 4px; height: 24px; background-color: #10b981; border-radius: 2px;"></span>
                    Projeção de Resultados
                </h2>
            `;
            resultsSection.appendChild(mainResultClone);

            // Detalhes em Grid
            const detailsGrid = document.createElement('div');
            detailsGrid.style.display = 'grid';
            detailsGrid.style.gridTemplateColumns = '1fr 1fr';
            detailsGrid.style.gap = '15px';

            const incomeCard = document.createElement('div');
            incomeCard.style.padding = '15px';
            incomeCard.style.background = '#eff6ff'; // blue-50
            incomeCard.style.borderRadius = '8px';
            incomeCard.innerHTML = `
                <p style="color: #4b5563; font-size: 12px;">Renda Mensal Estimada</p>
                <p style="color: #1f2937; font-size: 20px; font-weight: 700;">${Elements.monthlyWithdrawalDisplay.textContent}</p>
            `;

            const targetCard = document.createElement('div');
            targetCard.style.padding = '15px';
            targetCard.style.background = '#f3f4f6'; // gray-50
            targetCard.style.borderRadius = '8px';
            targetCard.innerHTML = `
                <p style="color: #4b5563; font-size: 12px;">Meta Acumulada Necessária</p>
                <p style="color: #1f2937; font-size: 20px; font-weight: 700;">${Elements.targetAmountDisplay.textContent}</p>
            `;

            detailsGrid.appendChild(incomeCard);
            detailsGrid.appendChild(targetCard);
            resultsSection.appendChild(detailsGrid);

            container.appendChild(resultsSection);

            // 5. Gráfico
            if (!Elements.chartSection.classList.contains('hidden') && AppState.chart) {
                const chartSection = document.createElement('div');
                chartSection.style.marginBottom = '20px';
                chartSection.innerHTML = `
                    <h2 style="color: #1f2937; font-size: 18px; font-weight: 700; margin-bottom: 20px; display: flex; align-items: center; gap: 8px;">
                        <span style="display: inline-block; width: 4px; height: 24px; background-color: #f59e0b; border-radius: 2px;"></span>
                        Gráfico de Evolução (Premium)
                    </h2>
                `;

                // Converte canvas para imagem
                const canvas = document.getElementById('myChart');
                const chartImg = document.createElement('img');
                chartImg.src = canvas.toDataURL('image/png');
                chartImg.style.width = '100%';
                chartImg.style.height = 'auto';
                chartImg.style.border = '1px solid #e5e7eb';
                chartImg.style.borderRadius = '8px';
                chartImg.style.padding = '10px';

                chartSection.appendChild(chartImg);
                container.appendChild(chartSection);
            }

            // 6. Rodapé
            const footer = document.createElement('div');
            footer.style.textAlign = 'center';
            footer.style.marginTop = '40px';
            footer.style.paddingTop = '20px';
            footer.style.borderTop = '1px solid #e5e7eb';
            footer.innerHTML = `
                <p style="color: #9ca3af; font-size: 12px;">Calculadora de Independência Financeira - https://calculadora-financeira.com</p>
                <p style="color: #9ca3af; font-size: 12px; margin-top: 5px;">Este relatório é uma simulação e não constitui recomendação de investimento.</p>
            `;
            container.appendChild(footer);

            // Configurações do html2pdf
            const opt = {
                margin: [10, 10, 10, 10],
                filename: `relatorio-independencia-${new Date().toISOString().slice(0, 10)}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true, logging: false },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
            };

            // Gera PDF
            html2pdf().set(opt).from(container).save().then(() => {
                document.body.removeChild(container);
                Utils.showToast('✅ PDF baixado com sucesso!', 'success');
            }).catch(err => {
                console.error(err);
                if (document.body.contains(container)) document.body.removeChild(container);
                Utils.showToast('❌ Erro ao gerar PDF.', 'error');
            });

        } catch (error) {
            console.error('Erro ao gerar PDF:', error);
            Utils.showToast('❌ Erro ao gerar PDF.', 'error');
        }
    }
};

// ============================================================================
// UI UPDATES
// ============================================================================

const UI = {
    initialize() {
        this.toggleTheme(); // Apply initial theme
        if (AppState.isPremium) {
            this.togglePremium(true);
        }
    },

    updateAuthStatus(user) {
        if (user) {
            // Logged In
            Elements.loginBtn.classList.add('hidden');
            Elements.userMenu.classList.remove('hidden');
            Elements.userName.textContent = user.user_metadata.full_name || user.email;
        } else {
            // Logged Out
            Elements.loginBtn.classList.remove('hidden');
            Elements.userMenu.classList.add('hidden');
            Elements.userName.textContent = '';
        }
    },

    /**
     * Atualiza display dos resultados
     */
    updateResults(results, inputs) {
        const {
            futureValue,
            targetAmount,
            monthlyIncome,
            totalInvested,
            interest,
            goalPercentage,
            willReachGoal
        } = results;

        // Atualiza valores
        Elements.resultAge.textContent = inputs.retirementAge;
        Elements.futureValueDisplay.textContent = Utils.formatCurrency(futureValue);
        Elements.monthlyWithdrawalDisplay.textContent = Utils.formatCurrency(monthlyIncome);
        Elements.targetAmountDisplay.textContent = Utils.formatCurrency(targetAmount);
        Elements.goalPercentage.textContent = Utils.formatPercent(goalPercentage);
        Elements.totalInvestedDisplay.textContent = Utils.formatCurrency(totalInvested, 0);
        Elements.interestDisplay.textContent = Utils.formatCurrency(interest, 0);

        // Atualiza barra de progresso
        Elements.progressBar.style.width = goalPercentage + '%';
        Elements.progressText.textContent = goalPercentage >= 10 ?
            Utils.formatPercent(goalPercentage, 0) : '';

        // Atualiza status da meta
        // Atualiza status da meta
        if (willReachGoal) {
            Elements.mainResult.className = 'p-4 sm:p-5 rounded-xl bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900 dark:to-emerald-900 border-2 border-green-200 dark:border-green-700';
            Elements.goalStatus.textContent = '✅ Parabéns! Você atingirá sua meta!';
            Elements.goalStatus.className = 'text-sm font-semibold mt-2 text-green-700 dark:text-green-300';
        } else {
            Elements.mainResult.className = 'p-4 sm:p-5 rounded-xl bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900 dark:to-orange-900 border-2 border-red-200 dark:border-red-700';
            const deficit = targetAmount - futureValue;
            Elements.goalStatus.textContent = `⚠️ Faltam ${Utils.formatCurrency(deficit, 0)} para atingir a meta`;
            Elements.goalStatus.className = 'text-sm font-semibold mt-2 text-red-700 dark:text-red-300';
        }

        // Mostra seção de resultados
        Elements.resultsSection.classList.remove('hidden');
        Elements.premiumBanner.classList.remove('hidden');

        // Scroll suave para resultados
        setTimeout(() => {
            Elements.resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 100);
    },

    /**
     * Atualiza gráfico
     */
    updateChart(inputs, results) {
        const chartData = Calculator.generateChartData(inputs, results);

        Elements.chartContainer.innerHTML = '<canvas id="myChart"></canvas>';
        const ctx = document.getElementById('myChart').getContext('2d');

        if (AppState.chart) {
            AppState.chart.destroy();
        }

        AppState.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: chartData.labels,
                datasets: [{
                    label: 'Seu Patrimônio',
                    data: chartData.patrimonioData,
                    borderColor: '#6366f1',
                    backgroundColor: 'rgba(99, 102, 241, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 3
                }, {
                    label: 'Meta',
                    data: chartData.metaData,
                    borderColor: '#10b981',
                    backgroundColor: 'rgba(16, 185, 129, 0.1)',
                    fill: true,
                    tension: 0.4,
                    borderWidth: 3,
                    borderDash: [5, 5]
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top',
                        labels: {
                            font: {
                                size: 14,
                                family: 'Inter'
                            },
                            padding: 15
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        titleFont: {
                            size: 14
                        },
                        bodyFont: {
                            size: 13
                        },
                        callbacks: {
                            label: function (context) {
                                return context.dataset.label + ': ' +
                                    Utils.formatCurrency(context.parsed.y, 0);
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function (value) {
                                return 'R$ ' + (value / 1000).toFixed(0) + 'k';
                            },
                            font: {
                                size: 12
                            }
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    },
                    x: {
                        ticks: {
                            font: {
                                size: 12
                            }
                        },
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    },

    /**
     * Toggle Premium
     */
    togglePremium(forceState = null) {
        AppState.isPremium = forceState !== null ? forceState : !AppState.isPremium;

        if (AppState.isPremium) {
            Elements.togglePremium.className = 'flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg font-semibold transition-all bg-gradient-to-r from-yellow-400 to-yellow-600 text-white shadow-lg text-sm flex-1 sm:flex-none justify-center';
            Elements.premiumText.textContent = '⭐ Premium';
            performCalculation();
        } else {
            Elements.togglePremium.className = 'flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg font-semibold transition-all bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-200 text-sm flex-1 sm:flex-none justify-center';
            Elements.premiumText.textContent = 'Ativar Premium';
            performCalculation(); // Recalculate to reflect non-premium logic
        }
        AppState.save();
    },

    /**
     * Toggle Dark Mode
     */
    toggleTheme() {
        AppState.isDarkMode = !AppState.isDarkMode;

        if (AppState.isDarkMode) {
            document.documentElement.classList.add('dark');
            Elements.themeIcon.textContent = '☀️';
            Utils.showToast('🌙 Tema escuro ativado', 'info');
        } else {
            document.documentElement.classList.remove('dark');
            Elements.themeIcon.textContent = '🌙';
            Utils.showToast('☀️ Tema claro ativado', 'info');
        }

        AppState.save();
    }
};

// ============================================================================
// MAIN CALCULATION FUNCTION
// ============================================================================

function performCalculation() {
    // Mostra loading
    Elements.btnText.classList.add('hidden');
    Elements.btnLoading.classList.remove('hidden');
    Elements.calculateBtn.disabled = true;

    setTimeout(() => {
        try {
            // Coleta inputs
            // Coleta inputs com valores padrão seguros
            const inputs = {
                currentAge: parseInt(Elements.currentAge.value) || 0,
                retirementAge: parseInt(Elements.retirementAge.value) || 0,
                monthlyExpenses: parseFloat(Elements.monthlyExpenses.value) || 0,
                currentSavings: parseFloat(Elements.currentSavings.value) || 0,
                monthlyInvestment: parseFloat(Elements.monthlyInvestment.value) || 0,
                expectedReturn: parseFloat(Elements.expectedReturn.value) || 10, // Default 10% se vazio
                inflationRate: parseFloat(Elements.inflationRate.value) || 4,   // Default 4% se vazio
                taxRate: parseFloat(Elements.taxRate.value) || 0,
                annualIncreaseRate: parseFloat(Elements.annualIncreaseRate.value) || 0
            };

            // Valida inputs essenciais
            if (!Utils.validateInputs(inputs.currentAge, inputs.retirementAge, inputs.monthlyExpenses)) {
                Utils.showToast('❌ Por favor, preencha todos os campos obrigatórios.', 'error');
                return;
            }

            if (inputs.retirementAge <= inputs.currentAge) {
                Utils.showToast('❌ A idade de aposentadoria deve ser maior que a idade atual.', 'error');
                return;
            }

            // Calcula resultados
            const results = Calculator.calculate(inputs);

            // Atualiza UI
            UI.updateResults(results, inputs);

            // Atualiza gráfico se Premium
            if (AppState.isPremium) {
                UI.updateChart(inputs, results);
                Elements.chartSection.classList.remove('hidden');
            } else {
                Elements.chartSection.classList.add('hidden');
            }

            // Salva estado
            AppState.addCalculation(inputs, results);
            AppState.save();

        } catch (error) {
            console.error('Erro no cálculo:', error);
            Utils.showToast('❌ Erro ao realizar cálculo. Verifique os valores.', 'error');
        } finally {
            // Esconde loading
            Elements.btnText.classList.remove('hidden');
            Elements.btnLoading.classList.add('hidden');
            Elements.calculateBtn.disabled = false;
        }
    }, 500); // Simula processamento
}

// ============================================================================
// EVENT LISTENERS
// ============================================================================

function initializeEventListeners() {
    // Range inputs
    Elements.currentAge.addEventListener('input', (e) => {
        Elements.currentAgeValue.textContent = e.target.value;
        const minRetirement = parseInt(e.target.value) + 1;
        Elements.retirementAge.min = minRetirement;
        if (parseInt(Elements.retirementAge.value) < minRetirement) {
            Elements.retirementAge.value = minRetirement;
            Elements.retirementAgeValue.textContent = minRetirement;
        }
    });

    Elements.retirementAge.addEventListener('input', (e) => {
        Elements.retirementAgeValue.textContent = e.target.value;
    });

    // Buttons
    Elements.calculateBtn.addEventListener('click', performCalculation);
    Elements.togglePremium.addEventListener('click', () => UI.togglePremium());
    Elements.themeToggle.addEventListener('click', () => UI.toggleTheme());

    // Share button
    if (Elements.shareBtn) {
        Elements.shareBtn.addEventListener('click', async () => {
            const shareData = {
                title: 'Calculadora de Independência Financeira',
                text: 'Descubra quando você pode se aposentar!',
                url: window.location.href
            };

            try {
                if (navigator.share) {
                    await navigator.share(shareData);
                    Utils.showToast('✅ Compartilhado com sucesso!', 'success');
                } else {
                    // Fallback: copiar link
                    await navigator.clipboard.writeText(window.location.href);
                    Utils.showToast('✅ Link copiado para a área de transferência!', 'success');
                }
            } catch (error) {
                console.error('Erro ao compartilhar:', error);
            }
        });
    }

    // Export & Download Buttons
    if (Elements.downloadPdfBtn) {
        Elements.downloadPdfBtn.addEventListener('click', () => ExportService.generatePDF());
    }

    if (Elements.exportJsonBtn) {
        Elements.exportJsonBtn.addEventListener('click', () => ExportService.exportData());
    }

    if (Elements.exportCsvBtn) {
        Elements.exportCsvBtn.addEventListener('click', () => ExportService.generateCSV());
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey) {
            const activeElement = document.activeElement;
            if (activeElement.tagName === 'INPUT') {
                performCalculation();
            }
        }
    });
}

// ============================================================================
// INITIALIZATION
// ============================================================================

function initialize() {
    AppState.load();
    UI.initialize();

    // Setup Supabase Session Check
    if (typeof SupabaseService !== 'undefined') {
        SupabaseService.getSession().then(({ data }) => {
            UI.updateAuthStatus(data.session ? data.session.user : null);

            // Logout Handler
            if (Elements.logoutBtn) {
                Elements.logoutBtn.addEventListener('click', async () => {
                    if (confirm('Deseja realmente sair?')) {
                        await SupabaseService.logout();
                        window.location.reload();
                    }
                });
            }
        });
    }

    if (AppState.isDarkMode) {
        document.documentElement.classList.add('dark');
        Elements.themeIcon.textContent = '☀️';
    }

    initializeEventListeners();
    console.log('✅ Aplicação inicializada com sucesso!');
}

// Inicializa quando DOM estiver pronto
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initialize);
} else {
    initialize();
}

// Exporta para uso global (se necessário)
window.FinanceCalculator = {
    AppState,
    Calculator,
    UI,
    Utils
};
