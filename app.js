// StockVision Pro - Main Application Logic

// Global State
const state = {
    currentTheme: 'light',
    currentCurrency: 'USD',
    exchangeRates: {},
    extractedData: {},
    historicalChart: null,
    analysisComplete: false
};

// Currency symbols mapping
const currencySymbols = {
    USD: '$', EUR: '€', GBP: '£', JPY: '¥', INR: '₹',
    AUD: 'A$', CAD: 'C$', CHF: 'Fr', CNY: '¥', SGD: 'S$',
    AED: 'د.إ', SAR: '﷼', BRL: 'R$', MXN: '$', ZAR: 'R',
    KRW: '₩', RUB: '₽', SEK: 'kr', NOK: 'kr', NZD: 'NZ$'
};

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    initializeTheme();
    initializeEventListeners();
    fetchExchangeRates();
    loadMockExchangeRates();
});

// Theme Management
function initializeTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    setTheme(savedTheme);
}

function setTheme(theme) {
    state.currentTheme = theme;
    const html = document.documentElement;
    
    html.classList.remove('light', 'dark', 'black');
    
    if (theme === 'dark') {
        html.classList.add('dark');
    } else if (theme === 'black') {
        html.classList.add('dark', 'black');
    } else {
        html.classList.add('light');
    }
    
    localStorage.setItem('theme', theme);
    document.getElementById('themeDropdown').classList.add('hidden');
    
    // Recreate icons for theme change
    lucide.createIcons();
}

// Event Listeners
function initializeEventListeners() {
    // Theme dropdown
    document.getElementById('themeBtn').addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('themeDropdown').classList.toggle('hidden');
    });
    
    // User dropdown
    document.getElementById('userBtn').addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('userDropdown').classList.toggle('hidden');
    });
    
    // Close dropdowns on outside click
    document.addEventListener('click', () => {
        document.getElementById('themeDropdown').classList.add('hidden');
        document.getElementById('userDropdown').classList.add('hidden');
    });
    
    // File upload drag and drop
    const uploadSection = document.getElementById('uploadSection');
    
    uploadSection.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadSection.classList.add('border-primary-500', 'bg-primary-50', 'dark:bg-primary-900/20');
    });
    
    uploadSection.addEventListener('dragleave', () => {
        uploadSection.classList.remove('border-primary-500', 'bg-primary-50', 'dark:bg-primary-900/20');
    });
    
    uploadSection.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadSection.classList.remove('border-primary-500', 'bg-primary-50', 'dark:bg-primary-900/20');
        
        const files = e.dataTransfer.files;
        if (files.length > 0 && files[0].type.startsWith('image/')) {
            processFile(files[0]);
        }
    });
}

// File Upload Handling
function handleFileUpload(event) {
    const file = event.target.files[0];
    if (file) {
        processFile(file);
    }
}

function processFile(file) {
    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => {
        document.getElementById('previewImage').src = e.target.result;
        startAnalysis();
    };
    reader.readAsDataURL(file);
}

// AI Analysis Simulation
function startAnalysis() {
    document.getElementById('uploadSection').classList.add('hidden');
    document.getElementById('analysisLoading').classList.remove('hidden');
    
    const steps = [
        { text: 'Detecting candlestick patterns...', progress: 15, confidence: 85 },
        { text: 'Reading price levels and axis...', progress: 35, confidence: 89 },
        { text: 'Extracting stock symbol with OCR...', progress: 55, confidence: 92 },
        { text: 'Analyzing volume indicators...', progress: 75, confidence: 94 },
        { text: 'Fetching historical data...', progress: 90, confidence: 96 },
        { text: 'Finalizing analysis...', progress: 100, confidence: 94 }
    ];
    
    let currentStep = 0;
    
    const interval = setInterval(() => {
        if (currentStep >= steps.length) {
            clearInterval(interval);
            completeAnalysis();
            return;
        }
        
        const step = steps[currentStep];
        document.getElementById('analysisStep').textContent = step.text;
        document.getElementById('progressBar').style.width = step.progress + '%';
        document.getElementById('confidenceScore').textContent = step.confidence;
        
        currentStep++;
    }, 800);
}

function completeAnalysis() {
    document.getElementById('analysisLoading').classList.add('hidden');
    document.getElementById('resultsSection').classList.remove('hidden');
    
    state.analysisComplete = true;
    state.extractedData = generateMockData();
    
    // Initialize chart
    initializeChart();
    
    // Scroll to results
    document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth' });
    
    showToast('Analysis completed successfully!');
}

function generateMockData() {
    return {
        stockName: 'AAPL',
        high: 182.50,
        low: 178.25,
        date: '2024-01-15',
        time: '14:30',
        timeframe: '1D',
        avgVolume: '52.3M',
        historicalPeak: 198.23,
        majorDrop: 'Sep-Oct 2023',
        marketPosition: 'Bullish Uptrend',
        originalCurrency: 'USD'
    };
}

// Exchange Rate Management
function loadMockExchangeRates() {
    // Mock exchange rates (in production, fetch from API)
    state.exchangeRates = {
        USD: 1,
        EUR: 0.92,
        GBP: 0.79,
        JPY: 148.50,
        INR: 83.12,
        AUD: 1.52,
        CAD: 1.35,
        CHF: 0.88,
        CNY: 7.19,
        SGD: 1.34,
        AED: 3.67,
        SAR: 3.75,
        BRL: 4.95,
        MXN: 17.05,
        ZAR: 18.90,
        KRW: 1330.50,
        RUB: 91.50,
        SEK: 10.35,
        NOK: 10.55,
        NZD: 1.63
    };
}

async function fetchExchangeRates() {
    // In production, use: https://api.exchangerate-api.com/v4/latest/USD
    // For demo, using mock rates loaded above
    updateExchangeRateDisplay();
}

function convertCurrency() {
    const targetCurrency = document.getElementById('currencySelect').value;
    const originalCurrency = state.extractedData.originalCurrency || 'USD';
    
    if (!state.exchangeRates[targetCurrency]) return;
    
    const rate = state.exchangeRates[targetCurrency] / state.exchangeRates[originalCurrency];
    const symbol = currencySymbols[targetCurrency];
    
    // Update displayed values
    updatePriceField('highPrice', state.extractedData.high, rate, symbol);
    updatePriceField('lowPrice', state.extractedData.low, rate, symbol);
    updatePriceField('historicalPeak', state.extractedData.historicalPeak, rate, symbol);
    
    state.currentCurrency = targetCurrency;
    updateExchangeRateDisplay();
    
    // Update chart if exists
    if (state.historicalChart) {
        updateChartCurrency();
    }
}

function updatePriceField(fieldId, value, rate, symbol) {
    const convertedValue = (value * rate).toFixed(2);
    document.getElementById(fieldId).value = `${symbol}${convertedValue}`;
}

function updateExchangeRateDisplay() {
    const target = document.getElementById('currencySelect').value;
    const rate = state.exchangeRates[target];
    document.getElementById('exchangeRate').textContent = `1 USD = ${rate.toFixed(2)} ${target}`;
    document.getElementById('detectedCurrency').textContent = 'USD';
}

// Chart Initialization
function initializeChart() {
    const ctx = document.getElementById('performanceChart').getContext('2d');
    
    const data = generateChartData(2024);
    
    state.historicalChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: data.labels,
            datasets: [{
                label: 'Stock Price',
                data: data.prices,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}

function generateChartData(year) {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const basePrice = year === 2024 ? 170 : year === 2023 ? 150 : 140;
    
    const prices = months.map((_, i) => {
        const volatility = Math.random() * 20 - 10;
        const trend = i * 2;
        return basePrice + volatility + trend;
    });
    
    return { labels: months, prices };
}

function loadHistoricalData() {
    const year = document.getElementById('yearSelect').value;
    const data = generateChartData(parseInt(year));
    
    state.historicalChart.data.labels = data.labels;
    state.historicalChart.data.datasets[0].data = data.prices;
    state.historicalChart.update();
    
    // Update AI insight
    updateAIInsight(year);
}

function updateAIInsight(year) {
    const insights = {
        '2024': 'In 2024, AAPL has shown strong resilience with a 15% YTD return. The stock recovered from early volatility and established a consistent uptrend supported by strong Q4 earnings and AI initiatives announcement.',
        '2023': '2023 marked a recovery year for AAPL with 48% gains. The stock benefited from Services revenue growth and iPhone 15 cycle, though faced headwinds from China market concerns.',
        '2022': '2022 was challenging with -26% decline amid Fed rate hikes and supply chain issues. However, AAPL outperformed broader tech indices showing relative strength.',
        '2021': '2021 delivered exceptional 34% returns driven by iPhone 12 supercycle and M1 Mac transition. Pandemic-driven digital transformation boosted all product lines.',
        '2020': '2020 saw 80% gains despite COVID-19 volatility. Work-from-home trends accelerated iPad and Mac sales, while Services reached new milestones.'
    };
    
    document.getElementById('insightText').textContent = insights[year] || insights['2024'];
}

function updateChartCurrency() {
    // In production, would fetch historical data in selected currency
    // For demo, applying conversion to current data
    const rate = state.exchangeRates[state.currentCurrency];
    const originalData = state.historicalChart.data.datasets[0].data;
    state.historicalChart.data.datasets[0].data = originalData.map(p => p * rate);
    state.historicalChart.update();
}

// Export Functions
function exportPDF() {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    
    // Add header
    doc.setFontSize(20);
    doc.text('StockVision Pro Analysis', 20, 20);
    
    // Add stock info
    doc.setFontSize(12);
    const stockName = document.getElementById('stockName').value;
    const currency = state.currentCurrency;
    const symbol = currencySymbols[currency];
    
    doc.text(`Stock: ${stockName}`, 20, 40);
    doc.text(`Currency: ${currency}`, 20, 50);
    doc.text(`High: ${document.getElementById('highPrice').value}`, 20, 60);
    doc.text(`Low: ${document.getElementById('lowPrice').value}`, 20, 70);
    doc.text(`Date: ${document.getElementById('stockDate').value}`, 20, 80);
    
    // Add notes
    const strategy = document.getElementById('tradingStrategy').value;
    if (strategy) {
        doc.text('Trading Strategy:', 20, 100);
        doc.setFontSize(10);
        doc.text(strategy.substring(0, 100) + '...', 20, 110);
    }
    
    doc.save(`${stockName}_analysis_${currency}.pdf`);
    showToast('PDF exported successfully!');
}

function exportDOCX() {
    // Simplified DOCX generation
    const content = generateExportContent();
    const blob = new Blob([content], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `analysis_${state.currentCurrency}.doc`;
    a.click();
    
    showToast('Word document exported!');
}

function exportTXT() {
    const content = generateExportContent();
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `analysis_${state.currentCurrency}.txt`;
    a.click();
    
    showToast('Text file exported!');
}

function exportCSV() {
    const stockName = document.getElementById('stockName').value;
    const currency = state.currentCurrency;
    
    const csv = `Field,Value,Currency
Stock Name,${stockName},-
High,${document.getElementById('highPrice').value.replace(/[^0-9.]/g, '')},${currency}
Low,${document.getElementById('lowPrice').value.replace(/[^0-9.]/g, '')},${currency}
Date,${document.getElementById('stockDate').value},-
Time,${document.getElementById('stockTime').value},-
Volume,${document.getElementById('avgVolume').value},-
Historical Peak,${document.getElementById('historicalPeak').value.replace(/[^0-9.]/g, '')},${currency}`;
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${stockName}_data_${currency}.csv`;
    a.click();
    
    showToast('CSV exported successfully!');
}

function generateExportContent() {
    return `STOCKVISION PRO ANALYSIS REPORT
================================

Stock: ${document.getElementById('stockName').value}
Currency: ${state.currentCurrency}

PRICE DATA
----------
High: ${document.getElementById('highPrice').value}
Low: ${document.getElementById('lowPrice').value}
Historical Peak: ${document.getElementById('historicalPeak').value}

TIMING
------
Date: ${document.getElementById('stockDate').value}
Time: ${document.getElementById('stockTime').value}
Timeframe: ${document.getElementById('timeframe').value}

VOLUME
------
Average Daily Volume: ${document.getElementById('avgVolume').value}

MARKET ANALYSIS
---------------
Position: ${document.getElementById('marketPosition').value}
Major Drop Period: ${document.getElementById('majorDrop').value}

PERSONAL NOTES
--------------
Trading Strategy:
${document.getElementById('tradingStrategy').value || 'N/A'}

Risk Observations:
${document.getElementById('riskObservations').value || 'N/A'}

Custom Notes:
${document.getElementById('customNotes').value || 'N/A'}

---
Generated by StockVision Pro
Currency: ${state.currentCurrency} | ${new Date().toLocaleString()}`;
}

// Sharing
function shareAnalysis() {
    document.getElementById('shareModal').classList.remove('hidden');
}

function closeShareModal() {
    document.getElementById('shareModal').classList.add('hidden');
}

function copyLink() {
    const link = document.getElementById('shareLink');
    link.select();
    document.execCommand('copy');
    showToast('Link copied to clipboard!');
}

// Utility Functions
function showToast(message) {
    const toast = document.getElementById('toast');
    document.getElementById('toastMessage').textContent = message;
    toast.classList.remove('hidden');
    
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

function logout() {
    showToast('Logged out successfully');
    // In production, clear auth tokens and redirect
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + U for upload
    if ((e.ctrlKey || e.metaKey) && e.key === 'u') {
        e.preventDefault();
        document.getElementById('fileInput').click();
    }
    
    // Ctrl/Cmd + S for export
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
        e.preventDefault();
        if (state.analysisComplete) {
            exportPDF();
        }
    }
});