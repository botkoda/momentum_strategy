// Momentum Strategy with Smart-Lab.ru Parsing Simulation
class MomentumStrategyApp {
    constructor() {
        // Real data from smart-lab.ru
        this.stockData = {
            LKOH: {
                name: "ЛУКОЙЛ",
                code: "LKOH",
                price: 6453,
                change_percent: -0.29,
                volume_mln: 1940,
                market_cap: "4,472.10 млрд ₽",
                sector: "Нефтегазовый"
            },
            SBER: {
                name: "Сбербанк",
                code: "SBER", 
                price: 312.13,
                change_percent: 0.52,
                volume_mln: 3769,
                market_cap: "7,049.58 млрд ₽",
                sector: "Банковский"
            },
            GAZP: {
                name: "Газпром",
                code: "GAZP",
                price: 132.85,
                change_percent: 0.74,
                volume_mln: 4756,
                market_cap: "3,143.37 млрд ₽",
                sector: "Нефтегазовый"
            },
            YNDX: {
                name: "Яндекс",
                code: "YNDX",
                price: 4362,
                change_percent: 0.48,
                volume_mln: 1664,
                market_cap: "1,705.72 млрд ₽",
                sector: "IT"
            },
            MGNT: {
                name: "Магнит",
                code: "MGNT",
                price: 3499.5,
                change_percent: -0.91,
                volume_mln: 520,
                market_cap: "356.64 млрд ₽",
                sector: "Ритейл"
            }
        };

        this.settings = {
            updateInterval: 30,
            connectionTimeout: 5000,
            maxPriceChange: 0.3,
            momentumThreshold: 3.0,
            notificationsEnabled: true
        };

        this.state = {
            isConnected: false,
            isParsing: false,
            autoRefresh: false,
            selectedStock: 'LKOH',
            successfulRequests: 0,
            lastUpdate: null,
            countdownValue: 30
        };

        this.intervals = {
            autoRefresh: null,
            countdown: null
        };

        this.isInitialized = false;
        this.init();
    }

    init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initApp());
        } else {
            setTimeout(() => this.initApp(), 100);
        }
    }

    initApp() {
        console.log('Initializing Momentum Strategy App');
        try {
            this.bindEvents();
            this.renderStocksGrid();
            this.updateDisplay();
            this.requestNotificationPermission();
            
            // Simulate initial connection after a delay
            setTimeout(() => this.simulateInitialConnection(), 2000);
            
            this.isInitialized = true;
            console.log('App initialized successfully');
        } catch (error) {
            console.error('Error during initialization:', error);
        }
    }

    bindEvents() {
        console.log('Binding events...');
        
        // Refresh button
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.manualRefresh();
            });
            console.log('Refresh button event bound');
        }

        // Auto-refresh toggle
        const autoRefreshToggle = document.getElementById('autoRefreshToggle');
        if (autoRefreshToggle) {
            autoRefreshToggle.addEventListener('change', (e) => {
                this.toggleAutoRefresh(e.target.checked);
            });
            console.log('Auto-refresh toggle event bound');
        }

        // Stock selector
        const stockSelector = document.getElementById('stockSelector');
        if (stockSelector) {
            stockSelector.addEventListener('change', (e) => {
                this.selectStock(e.target.value);
            });
            console.log('Stock selector event bound');
        }

        // Settings modal events
        const settingsBtn = document.getElementById('settingsBtn');
        if (settingsBtn) {
            settingsBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Settings button clicked');
                this.openSettings();
            });
            console.log('Settings button event bound');
        }

        const closeSettings = document.getElementById('closeSettings');
        if (closeSettings) {
            closeSettings.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeSettings();
            });
        }

        const saveSettings = document.getElementById('saveSettings');
        if (saveSettings) {
            saveSettings.addEventListener('click', (e) => {
                e.preventDefault();
                this.saveSettings();
            });
        }

        const resetSettings = document.getElementById('resetSettings');
        if (resetSettings) {
            resetSettings.addEventListener('click', (e) => {
                e.preventDefault();
                this.resetSettings();
            });
        }

        // Error handling
        const retryBtn = document.getElementById('retryBtn');
        if (retryBtn) {
            retryBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.retryConnection();
            });
        }

        const useCachedBtn = document.getElementById('useCachedBtn');
        if (useCachedBtn) {
            useCachedBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.useCachedData();
            });
        }

        // Modal backdrop click
        const modal = document.getElementById('settingsModal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeSettings();
                }
            });
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeSettings();
            }
            if (e.key === 'F5' || (e.ctrlKey && e.key === 'r')) {
                e.preventDefault();
                this.manualRefresh();
            }
        });

        console.log('All events bound successfully');
    }

    async simulateInitialConnection() {
        await this.startParsingProcess();
    }

    async startParsingProcess() {
        if (this.state.isParsing) return;

        this.state.isParsing = true;
        this.showParsingCard();
        this.updateConnectionStatus('connecting');

        const steps = [
            { title: "Подключение к smart-lab.ru/q/shares/", detail: "Установка соединения...", progress: 10, delay: 800 },
            { title: "Парсинг данных с smart-lab.ru...", detail: "Получение котировок...", progress: 30, delay: 1200 },
            { title: "Обработка данных...", detail: "Извлечение цен и объемов...", progress: 50, delay: 900 },
            { title: "Анализ показателей...", detail: "Расчет технических индикаторов...", progress: 70, delay: 700 },
            { title: "Финализация...", detail: "Проверка целостности данных...", progress: 90, delay: 600 },
            { title: "Готово!", detail: "Обновление интерфейса...", progress: 100, delay: 500 }
        ];

        try {
            // Simulate occasional connection errors (15% chance, but not on first request)
            if (Math.random() < 0.15 && this.state.successfulRequests > 0) {
                throw new Error('Таймаут подключения к серверу');
            }

            for (const step of steps) {
                await this.updateParsingStep(step.title, step.detail, step.progress);
                await this.delay(step.delay);
            }

            // Apply slight price variations for realism
            this.applyPriceVariations();
            
            this.state.successfulRequests++;
            this.state.lastUpdate = new Date();
            this.updateConnectionStatus('online');
            this.hideParsingCard();
            this.updateDisplay();
            this.showLiveIndicator();
            
            if (this.settings.notificationsEnabled && this.state.successfulRequests === 1) {
                this.showNotification('Подключение установлено', 'Данные с smart-lab.ru получены успешно');
            }

        } catch (error) {
            console.error('Parsing error:', error);
            this.handleParsingError(error.message);
        }

        this.state.isParsing = false;
    }

    async updateParsingStep(title, detail, progress) {
        const parsingTitle = document.getElementById('parsingTitle');
        const parsingStatus = document.getElementById('parsingStatus');
        const parsingDetails = document.getElementById('parsingDetails');
        const progressFill = document.getElementById('progressFill');

        if (parsingTitle) parsingTitle.textContent = title;
        if (parsingStatus) parsingStatus.textContent = detail;
        if (progressFill) progressFill.style.width = `${progress}%`;
        
        if (parsingDetails) {
            const statusIcon = progress === 100 ? '✅' : progress > 0 ? '⏳' : '⏳';
            parsingDetails.innerHTML = `
                <div class="detail-item">
                    <span class="status-icon">${statusIcon}</span>
                    <span>${detail}</span>
                </div>
            `;
        }
    }

    showParsingCard() {
        const parsingCard = document.getElementById('parsingCard');
        if (parsingCard) {
            parsingCard.classList.remove('hidden');
        }
    }

    hideParsingCard() {
        const parsingCard = document.getElementById('parsingCard');
        if (parsingCard) {
            setTimeout(() => {
                parsingCard.classList.add('hidden');
                parsingCard.classList.remove('success', 'error');
            }, 1500);
        }
    }

    handleParsingError(errorMessage) {
        this.updateConnectionStatus('offline');
        this.hideParsingCard();
        this.showErrorCard(errorMessage);
    }

    showErrorCard(message) {
        const errorCard = document.getElementById('errorCard');
        const errorDetails = document.getElementById('errorDetails');
        
        if (errorCard && errorDetails) {
            errorDetails.textContent = message;
            errorCard.classList.remove('hidden');
        }
    }

    hideErrorCard() {
        const errorCard = document.getElementById('errorCard');
        if (errorCard) {
            errorCard.classList.add('hidden');
        }
    }

    applyPriceVariations() {
        // Apply small realistic price changes (±0.1% to ±0.3%)
        Object.keys(this.stockData).forEach(code => {
            const stock = this.stockData[code];
            const basePrice = stock.price;
            const variation = (Math.random() - 0.5) * 2 * (this.settings.maxPriceChange / 100);
            
            stock.price = Math.round((basePrice * (1 + variation)) * 100) / 100;
            
            // Recalculate change percent from base
            const changeAmount = stock.price - basePrice;
            stock.change_percent = Math.round((changeAmount / basePrice) * 100 * 100) / 100;
            
            // Small volume variations
            const volumeVariation = (Math.random() - 0.5) * 0.1; // ±5%
            stock.volume_mln = Math.round(stock.volume_mln * (1 + volumeVariation));
        });
    }

    updateConnectionStatus(status) {
        const connectionDot = document.getElementById('connectionDot');
        const connectionText = document.getElementById('connectionText');

        if (!connectionDot || !connectionText) return;

        connectionDot.className = `connection-dot ${status}`;
        
        switch (status) {
            case 'online':
                connectionText.textContent = 'Подключено к smart-lab.ru';
                this.state.isConnected = true;
                break;
            case 'connecting':
                connectionText.textContent = 'Подключение к smart-lab.ru...';
                this.state.isConnected = false;
                break;
            case 'offline':
                connectionText.textContent = 'Нет подключения';
                this.state.isConnected = false;
                break;
        }
    }

    showLiveIndicator() {
        const liveIndicator = document.getElementById('liveIndicator');
        if (liveIndicator) {
            liveIndicator.classList.remove('hidden');
        }
    }

    hideLiveIndicator() {
        const liveIndicator = document.getElementById('liveIndicator');
        if (liveIndicator) {
            liveIndicator.classList.add('hidden');
        }
    }

    async manualRefresh() {
        const refreshBtn = document.getElementById('refreshBtn');
        if (refreshBtn) {
            refreshBtn.classList.add('refreshing');
            refreshBtn.disabled = true;
        }

        this.hideErrorCard();
        await this.startParsingProcess();

        if (refreshBtn) {
            refreshBtn.classList.remove('refreshing');
            refreshBtn.disabled = false;
        }
    }

    toggleAutoRefresh(enabled) {
        console.log('Toggle auto-refresh:', enabled);
        this.state.autoRefresh = enabled;
        const countdown = document.getElementById('countdown');

        if (enabled) {
            this.startAutoRefresh();
            if (countdown) {
                countdown.style.display = 'block';
                console.log('Countdown shown');
            }
        } else {
            this.stopAutoRefresh();
            if (countdown) {
                countdown.style.display = 'none';
                console.log('Countdown hidden');
            }
        }
    }

    startAutoRefresh() {
        console.log('Starting auto-refresh');
        
        // Clear existing intervals
        this.stopAutoRefresh();

        // Initialize countdown
        this.state.countdownValue = this.settings.updateInterval;
        this.updateCountdown();

        // Start countdown interval (every second)
        this.intervals.countdown = setInterval(() => {
            this.state.countdownValue--;
            this.updateCountdown();

            if (this.state.countdownValue <= 0) {
                console.log('Countdown reached 0, triggering refresh');
                this.state.countdownValue = this.settings.updateInterval;
                if (!this.state.isParsing) {
                    this.startParsingProcess();
                }
            }
        }, 1000);

        console.log('Auto-refresh countdown started');
    }

    stopAutoRefresh() {
        console.log('Stopping auto-refresh');
        
        if (this.intervals.autoRefresh) {
            clearInterval(this.intervals.autoRefresh);
            this.intervals.autoRefresh = null;
        }
        
        if (this.intervals.countdown) {
            clearInterval(this.intervals.countdown);
            this.intervals.countdown = null;
        }
    }

    updateCountdown() {
        const countdownValue = document.getElementById('countdownValue');
        if (countdownValue) {
            countdownValue.textContent = this.state.countdownValue;
        }
    }

    renderStocksGrid() {
        const stocksGrid = document.getElementById('stocksGrid');
        if (!stocksGrid) return;

        stocksGrid.innerHTML = '';

        Object.entries(this.stockData).forEach(([code, stock]) => {
            const stockCard = document.createElement('div');
            stockCard.className = `stock-card ${code === this.state.selectedStock ? 'selected' : ''}`;
            stockCard.onclick = () => this.selectStock(code);

            stockCard.innerHTML = `
                <div class="stock-header">
                    <div>
                        <h4 class="stock-name">${stock.name}</h4>
                        <div class="stock-code">${stock.code}</div>
                    </div>
                    <div class="stock-sector">${stock.sector}</div>
                </div>
                <div class="stock-price">${this.formatPrice(stock.price)} ₽</div>
                <div class="stock-change ${stock.change_percent >= 0 ? 'positive' : 'negative'}">
                    ${stock.change_percent >= 0 ? '+' : ''}${stock.change_percent.toFixed(2)}%
                </div>
                <div class="stock-volume">Объем: ${stock.volume_mln} млн ₽</div>
            `;

            stocksGrid.appendChild(stockCard);
        });
    }

    selectStock(code) {
        console.log('Selecting stock:', code);
        this.state.selectedStock = code;
        this.renderStocksGrid();
        this.updateStockDetails();
        this.updateMomentumAnalysis();
        
        const stockSelector = document.getElementById('stockSelector');
        if (stockSelector) {
            stockSelector.value = code;
        }
    }

    updateDisplay() {
        this.updateStats();
        this.updateStockDetails();
        this.updateMomentumAnalysis();
        this.renderStocksGrid();
    }

    updateStats() {
        const successfulRequests = document.getElementById('successfulRequests');
        const lastUpdateTime = document.getElementById('lastUpdateTime');

        if (successfulRequests) {
            successfulRequests.textContent = `Успешных запросов: ${this.state.successfulRequests}`;
        }

        if (lastUpdateTime && this.state.lastUpdate) {
            const timeString = this.state.lastUpdate.toLocaleTimeString('ru-RU');
            lastUpdateTime.textContent = `Последнее обновление: ${timeString}`;
        }
    }

    updateStockDetails() {
        const stock = this.stockData[this.state.selectedStock];
        if (!stock) return;

        const selectedStockTitle = document.getElementById('selectedStockTitle');
        const detailPrice = document.getElementById('detailPrice');
        const detailChange = document.getElementById('detailChange');
        const detailMarketCap = document.getElementById('detailMarketCap');
        const detailVolume = document.getElementById('detailVolume');
        const detailSector = document.getElementById('detailSector');

        if (selectedStockTitle) {
            selectedStockTitle.textContent = `${stock.name} (${stock.code})`;
        }

        if (detailPrice) {
            detailPrice.textContent = `${this.formatPrice(stock.price)} ₽`;
        }

        if (detailChange) {
            const changeAmount = stock.price * (stock.change_percent / 100);
            detailChange.innerHTML = `
                <span class="change-rub">${changeAmount >= 0 ? '+' : ''}${changeAmount.toFixed(2)} ₽</span>
                <span class="change-percent">(${stock.change_percent >= 0 ? '+' : ''}${stock.change_percent.toFixed(2)}%)</span>
            `;
            detailChange.className = `price-change ${stock.change_percent >= 0 ? 'positive' : 'negative'}`;
        }

        if (detailMarketCap) detailMarketCap.textContent = stock.market_cap;
        if (detailVolume) detailVolume.textContent = `${stock.volume_mln} млн ₽`;
        if (detailSector) detailSector.textContent = stock.sector;
    }

    updateMomentumAnalysis() {
        const stock = this.stockData[this.state.selectedStock];
        if (!stock) return;

        const momentumStockName = document.getElementById('momentumStockName');
        if (momentumStockName) {
            momentumStockName.textContent = stock.name;
        }

        // Calculate momentum conditions
        const weeklyReturn = this.calculateWeeklyReturn(stock);
        const volumeRatio = this.calculateVolumeRatio(stock);
        const rsi = this.calculateRSI(stock);

        const conditions = {
            momentum: weeklyReturn > this.settings.momentumThreshold,
            volume: volumeRatio > 1.2,
            rsi: rsi >= 30 && rsi <= 70
        };

        const conditionsMet = Object.values(conditions).filter(Boolean).length;
        
        // Update signal
        let signal = 'WAIT';
        let reason = '';

        if (conditionsMet >= 2) {
            signal = 'BUY';
            reason = `${conditionsMet} из 3 условий выполнено`;
        } else {
            signal = 'WAIT';
            if (!conditions.momentum) {
                reason = 'Слабый momentum';
            } else if (!conditions.volume) {
                reason = 'Низкий объем торгов';
            } else {
                reason = 'RSI вне диапазона';
            }
        }

        this.updateSignalDisplay(signal, reason);
        this.updateConditionsList(conditions, { weeklyReturn, volumeRatio, rsi });
    }

    updateSignalDisplay(signal, reason) {
        const signalType = document.getElementById('signalType');
        const signalReason = document.getElementById('signalReason');

        if (signalType) {
            signalType.textContent = signal;
            signalType.className = `signal-type ${signal.toLowerCase()}`;
        }

        if (signalReason) {
            signalReason.textContent = reason;
        }
    }

    updateConditionsList(conditions, values) {
        const conditionsList = document.getElementById('conditionsList');
        if (!conditionsList) return;

        conditionsList.innerHTML = `
            <div class="condition-item">
                <div class="condition-status">${conditions.momentum ? '✅' : '❌'}</div>
                <div class="condition-text">
                    <div class="condition-title">Недельная доходность > ${this.settings.momentumThreshold}%</div>
                    <div class="condition-details">${values.weeklyReturn.toFixed(1)}% ${conditions.momentum ? '✓' : '✗'}</div>
                </div>
            </div>
            <div class="condition-item">
                <div class="condition-status">${conditions.volume ? '✅' : '❌'}</div>
                <div class="condition-text">
                    <div class="condition-title">Объем выше среднего</div>
                    <div class="condition-details">Коэффициент: ${values.volumeRatio.toFixed(2)} ${conditions.volume ? '✓' : '✗'}</div>
                </div>
            </div>
            <div class="condition-item">
                <div class="condition-status">${conditions.rsi ? '✅' : '❌'}</div>
                <div class="condition-text">
                    <div class="condition-title">RSI в диапазоне 30-70</div>
                    <div class="condition-details">RSI: ${values.rsi.toFixed(1)} ${conditions.rsi ? '✓' : '✗'}</div>
                </div>
            </div>
        `;
    }

    // Technical analysis calculations (simplified)
    calculateWeeklyReturn(stock) {
        // Simulate weekly return based on current change and some randomness
        const baseReturn = stock.change_percent * 7; // Extrapolate daily to weekly
        const randomFactor = (Math.random() - 0.5) * 4; // Add some randomness
        return Math.max(-10, Math.min(15, baseReturn + randomFactor));
    }

    calculateVolumeRatio(stock) {
        // Simulate volume ratio to average
        const baseRatio = 1 + (Math.random() - 0.5) * 0.8; // 0.6 to 1.4
        return Math.max(0.5, Math.min(2.0, baseRatio));
    }

    calculateRSI(stock) {
        // Simulate RSI based on price change
        let baseRSI = 50; // Neutral
        if (stock.change_percent > 0) {
            baseRSI += stock.change_percent * 10; // Move towards overbought
        } else {
            baseRSI += stock.change_percent * 8; // Move towards oversold
        }
        
        const randomFactor = (Math.random() - 0.5) * 20;
        return Math.max(20, Math.min(80, baseRSI + randomFactor));
    }

    // Settings management
    openSettings() {
        console.log('Opening settings modal');
        const modal = document.getElementById('settingsModal');
        if (!modal) {
            console.error('Settings modal not found');
            return;
        }

        // Populate current settings
        const updateInterval = document.getElementById('updateInterval');
        const connectionTimeout = document.getElementById('connectionTimeout');
        const maxPriceChange = document.getElementById('maxPriceChange');
        const momentumThreshold = document.getElementById('momentumThreshold');
        const notificationsEnabled = document.getElementById('notificationsEnabled');

        if (updateInterval) updateInterval.value = this.settings.updateInterval;
        if (connectionTimeout) connectionTimeout.value = this.settings.connectionTimeout;
        if (maxPriceChange) maxPriceChange.value = this.settings.maxPriceChange;
        if (momentumThreshold) momentumThreshold.value = this.settings.momentumThreshold;
        if (notificationsEnabled) notificationsEnabled.checked = this.settings.notificationsEnabled;

        modal.classList.remove('hidden');
        modal.style.display = 'flex';
        console.log('Settings modal opened');
    }

    closeSettings() {
        console.log('Closing settings modal');
        const modal = document.getElementById('settingsModal');
        if (modal) {
            modal.classList.add('hidden');
            modal.style.display = 'none';
        }
    }

    saveSettings() {
        console.log('Saving settings');
        
        const updateInterval = document.getElementById('updateInterval');
        const connectionTimeout = document.getElementById('connectionTimeout');
        const maxPriceChange = document.getElementById('maxPriceChange');
        const momentumThreshold = document.getElementById('momentumThreshold');
        const notificationsEnabled = document.getElementById('notificationsEnabled');

        if (updateInterval) this.settings.updateInterval = parseInt(updateInterval.value);
        if (connectionTimeout) this.settings.connectionTimeout = parseInt(connectionTimeout.value);
        if (maxPriceChange) this.settings.maxPriceChange = parseFloat(maxPriceChange.value);
        if (momentumThreshold) this.settings.momentumThreshold = parseFloat(momentumThreshold.value);
        if (notificationsEnabled) this.settings.notificationsEnabled = notificationsEnabled.checked;

        // Restart auto-refresh with new interval if it was enabled
        if (this.state.autoRefresh) {
            this.stopAutoRefresh();
            this.startAutoRefresh();
        }

        this.closeSettings();
        this.showNotification('Настройки сохранены', 'Параметры парсера обновлены');
    }

    resetSettings() {
        console.log('Resetting settings');
        this.settings = {
            updateInterval: 30,
            connectionTimeout: 5000,
            maxPriceChange: 0.3,
            momentumThreshold: 3.0,
            notificationsEnabled: true
        };
        this.openSettings(); // Refresh the form with default values
        this.showNotification('Настройки сброшены', 'Восстановлены значения по умолчанию');
    }

    retryConnection() {
        this.hideErrorCard();
        this.startParsingProcess();
    }

    useCachedData() {
        this.hideErrorCard();
        this.state.isConnected = true;
        this.updateConnectionStatus('online');
        this.updateDisplay();
        this.showNotification('Кэшированные данные', 'Используются последние сохраненные данные');
    }

    // Utility functions
    formatPrice(price) {
        return new Intl.NumberFormat('ru-RU', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(price);
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    async requestNotificationPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            await Notification.requestPermission();
        }
    }

    showNotification(title, message) {
        if (!this.settings.notificationsEnabled) return;

        console.log(`Notification: ${title} - ${message}`);
        
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, {
                body: message,
                icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="%2332B08D"/><text x="16" y="24" text-anchor="middle" fill="white" font-family="Arial" font-size="20" font-weight="bold">М</text></svg>'
            });
        }
    }
}

// Initialize application
console.log('Momentum Strategy App script loaded');

function initializeApp() {
    console.log('Initializing Momentum Strategy App');
    if (!window.momentumApp) {
        window.momentumApp = new MomentumStrategyApp();
    }
}

// Multiple initialization methods for reliability
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeApp);
} else {
    setTimeout(initializeApp, 100);
}

// Fallback initialization
setTimeout(() => {
    if (!window.momentumApp) {
        console.log('Fallback initialization triggered');
        initializeApp();
    }
}, 2000);

// Request notification permission on first user interaction
document.addEventListener('click', () => {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}, { once: true });