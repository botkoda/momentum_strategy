// Multi-Stock Momentum Trading Application
class MomentumTradingApp {
    constructor() {
        // Stock profiles with realistic data
        this.stockProfiles = {
            "LKOH": {
                "name": "Лукойл",
                "sector": "Нефтегазовый",
                "base_price": 6460,
                "volatility": 0.08,
                "market_cap": "4.48T",
                "pe_ratio": 8.18,
                "dividend_yield": "8.4%"
            },
            "SBER": {
                "name": "Сбербанк",
                "sector": "Банковский",
                "base_price": 280,
                "volatility": 0.12,
                "market_cap": "6.2T",
                "pe_ratio": 3.5,
                "dividend_yield": "12.8%"
            },
            "GAZP": {
                "name": "Газпром",
                "sector": "Нефтегазовый",
                "base_price": 128,
                "volatility": 0.15,
                "market_cap": "3.1T",
                "pe_ratio": 2.8,
                "dividend_yield": "15.2%"
            },
            "YNDX": {
                "name": "Яндекс",
                "sector": "IT",
                "base_price": 3850,
                "volatility": 0.18,
                "market_cap": "1.8T",
                "pe_ratio": 12.5,
                "dividend_yield": "0%"
            },
            "MGNT": {
                "name": "Магнит",
                "sector": "Ритейл",
                "base_price": 6200,
                "volatility": 0.10,
                "market_cap": "580B",
                "pe_ratio": 15.2,
                "dividend_yield": "4.8%"
            }
        };

        // Current application state
        this.trackedStocks = ['LKOH']; // Default stock
        this.currentStock = 'LKOH';
        this.stocksData = {};
        this.signalHistory = [];
        this.settings = this.loadSettings();
        this.soundEnabled = true;
        this.updateInterval = null;
        
        // Initialize data for all tracked stocks
        this.initializeStocksData();
        this.init();
    }

    init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initApp());
        } else {
            this.initApp();
        }
    }

    initApp() {
        this.bindEvents();
        this.updateStockSelector();
        this.updateTrackedStocksDisplay();
        this.switchToStock(this.currentStock);
        this.startAutoUpdate();
        this.showToast('Приложение запущено', 'Мониторинг акций активен');
        console.log('Multi-Stock Momentum App initialized successfully');
    }

    // Stock Management Methods
    initializeStocksData() {
        for (const ticker of this.trackedStocks) {
            if (!this.stocksData[ticker]) {
                this.stocksData[ticker] = this.generateStockData(ticker);
            }
        }
    }

    generateStockData(ticker) {
        const profile = this.stockProfiles[ticker];
        if (!profile) {
            console.error('Unknown stock ticker:', ticker);
            return null;
        }

        const basePrice = profile.base_price;
        const initialChange = (Math.random() - 0.5) * 0.04; // ±2%
        const currentPrice = basePrice * (1 + initialChange);
        
        return {
            ticker,
            profile,
            current_data: {
                price: Math.round(currentPrice * 100) / 100,
                change_percent: Math.round(initialChange * 10000) / 100,
                change_rub: Math.round((currentPrice - basePrice) * 100) / 100,
                market_cap: profile.market_cap,
                pe_ratio: profile.pe_ratio,
                dividend_yield: profile.dividend_yield,
                volume: this.generateVolume(basePrice),
                last_update: new Date().toISOString()
            },
            technical_indicators: {
                sma_20: basePrice * (0.95 + Math.random() * 0.1),
                weekly_return: (Math.random() - 0.3) * 10, // -3% to +7%
                rsi: 30 + Math.random() * 40, // 30-70
                macd: (Math.random() - 0.5) * 100,
                macd_signal: (Math.random() - 0.5) * 80,
                volume_avg_10d: this.generateVolume(basePrice) * (0.8 + Math.random() * 0.4)
            }
        };
    }

    generateVolume(basePrice) {
        // Generate realistic volume based on stock price
        const baseVolume = Math.max(500000000, 50000000000 / basePrice);
        return Math.round(baseVolume * (0.7 + Math.random() * 0.6));
    }

    parseStockURL(url) {
        try {
            const urlPattern = /^https:\/\/smart-lab\.ru\/forum\/([A-Z]+)$/i;
            const match = url.match(urlPattern);
            
            if (match) {
                const ticker = match[1].toUpperCase();
                if (this.stockProfiles[ticker]) {
                    return ticker;
                }
            }
            return null;
        } catch (e) {
            console.error('Error parsing URL:', e);
            return null;
        }
    }

    async addStock(url) {
        const ticker = this.parseStockURL(url);
        
        if (!ticker) {
            this.showToast('Ошибка URL', 'Некорректная ссылка или неподдерживаемая акция');
            return false;
        }

        if (this.trackedStocks.includes(ticker)) {
            this.showToast('Акция уже добавлена', `${ticker} уже отслеживается`);
            return false;
        }

        // Simulate loading delay
        await this.delay(1500);

        // Add stock to tracked list
        this.trackedStocks.push(ticker);
        this.stocksData[ticker] = this.generateStockData(ticker);
        
        // Update UI
        this.updateStockSelector();
        this.updateTrackedStocksDisplay();
        this.updateOverview();
        this.saveTrackedStocks();
        
        const stockName = this.stockProfiles[ticker].name;
        this.showToast('Акция добавлена', `${stockName} (${ticker}) успешно добавлена`);
        
        return true;
    }

    removeStock(ticker) {
        if (this.trackedStocks.length <= 1) {
            this.showToast('Невозможно удалить', 'Должна остаться хотя бы одна акция');
            return;
        }

        const index = this.trackedStocks.indexOf(ticker);
        if (index === -1) return;

        this.trackedStocks.splice(index, 1);
        delete this.stocksData[ticker];

        // Switch to another stock if current was removed
        if (this.currentStock === ticker) {
            this.switchToStock(this.trackedStocks[0]);
        }

        this.updateStockSelector();
        this.updateTrackedStocksDisplay();
        this.updateOverview();
        this.updateSignalHistory();
        this.saveTrackedStocks();

        const stockName = this.stockProfiles[ticker].name;
        this.showToast('Акция удалена', `${stockName} (${ticker}) удалена из отслеживания`);
    }

    switchToStock(ticker) {
        if (!this.stocksData[ticker]) return;
        
        this.currentStock = ticker;
        this.updateCurrentStockDisplay();
        this.updateActiveStockChip();
        this.updateSignalHistory();
        console.log(`Switched to stock: ${ticker}`);
    }

    // UI Update Methods
    updateStockSelector() {
        const selector = document.getElementById('stockSelector');
        if (!selector) return;

        selector.innerHTML = '';
        for (const ticker of this.trackedStocks) {
            const profile = this.stockProfiles[ticker];
            const option = document.createElement('option');
            option.value = ticker;
            option.textContent = `${profile.name} (${ticker}) - ${profile.sector}`;
            if (ticker === this.currentStock) {
                option.selected = true;
            }
            selector.appendChild(option);
        }
    }

    updateTrackedStocksDisplay() {
        const container = document.getElementById('trackedStocks');
        if (!container) return;

        container.innerHTML = '';
        
        for (const ticker of this.trackedStocks) {
            const profile = this.stockProfiles[ticker];
            const stockData = this.stocksData[ticker];
            const signal = this.determineSignalForStock(ticker);
            
            const chip = document.createElement('div');
            chip.className = `stock-chip ${ticker === this.currentStock ? 'active' : ''}`;
            chip.setAttribute('data-ticker', ticker);
            
            chip.innerHTML = `
                <span class="chip-ticker">${ticker}</span>
                <span class="chip-name">${profile.name}</span>
                <span class="chip-signal ${signal.signal.toLowerCase()}">${signal.signal}</span>
                <button class="chip-remove" data-ticker="${ticker}">×</button>
            `;
            
            container.appendChild(chip);
        }

        // Update summary
        const trackedCount = document.getElementById('trackedCount');
        const activeSignals = document.getElementById('activeSignals');
        
        if (trackedCount) trackedCount.textContent = this.trackedStocks.length;
        
        if (activeSignals) {
            const buySignals = this.trackedStocks.filter(ticker => {
                const signal = this.determineSignalForStock(ticker);
                return signal.signal === 'BUY';
            }).length;
            activeSignals.textContent = buySignals;
        }
    }

    updateActiveStockChip() {
        document.querySelectorAll('.stock-chip').forEach(chip => {
            const ticker = chip.getAttribute('data-ticker');
            chip.classList.toggle('active', ticker === this.currentStock);
        });
    }

    updateCurrentStockDisplay() {
        const stockData = this.stocksData[this.currentStock];
        if (!stockData) return;

        this.updatePriceDisplay(stockData);
        this.updateTechnicalIndicators(stockData);
        this.updateMomentumConditions(stockData);
        this.updateSignalStatus(stockData);
        this.updateLastUpdateTime();
    }

    updatePriceDisplay(stockData) {
        const profile = stockData.profile;
        const data = stockData.current_data;

        // Update stock header
        const stockTitle = document.getElementById('stockTitle');
        if (stockTitle) {
            stockTitle.textContent = `${profile.name} (${stockData.ticker})`;
        }

        const stockSector = document.getElementById('stockSector');
        if (stockSector) {
            stockSector.textContent = profile.sector;
        }

        // Update price data
        const currentPriceEl = document.getElementById('currentPrice');
        if (currentPriceEl) {
            currentPriceEl.textContent = `${this.formatPrice(data.price)} ₽`;
        }

        const marketCapEl = document.getElementById('marketCap');
        if (marketCapEl) marketCapEl.textContent = data.market_cap;

        const peRatioEl = document.getElementById('peRatio');
        if (peRatioEl) peRatioEl.textContent = data.pe_ratio;

        const divYieldEl = document.getElementById('divYield');
        if (divYieldEl) divYieldEl.textContent = data.dividend_yield;

        const volumeEl = document.getElementById('volume');
        if (volumeEl) volumeEl.textContent = this.formatVolume(data.volume);

        const changeElement = document.getElementById('priceChange');
        if (changeElement) {
            changeElement.innerHTML = `
                <span class="change-rub">${data.change_rub >= 0 ? '+' : ''}${data.change_rub.toFixed(2)} ₽</span>
                <span class="change-percent">(${data.change_percent >= 0 ? '+' : ''}${data.change_percent.toFixed(2)}%)</span>
            `;
            changeElement.className = `price-change ${data.change_percent >= 0 ? 'positive' : 'negative'}`;
        }
    }

    updateTechnicalIndicators(stockData) {
        const indicators = stockData.technical_indicators;
        
        const sma20El = document.getElementById('sma20');
        if (sma20El) sma20El.textContent = this.formatPrice(indicators.sma_20);

        const weeklyReturnEl = document.getElementById('weeklyReturn');
        if (weeklyReturnEl) weeklyReturnEl.textContent = `${indicators.weekly_return >= 0 ? '+' : ''}${indicators.weekly_return.toFixed(1)}%`;

        const rsiEl = document.getElementById('rsi');
        if (rsiEl) rsiEl.textContent = indicators.rsi.toFixed(1);

        const macdEl = document.getElementById('macd');
        if (macdEl) macdEl.textContent = `${indicators.macd.toFixed(1)} / ${indicators.macd_signal.toFixed(1)}`;
        
        const volumeRatio = ((stockData.current_data.volume / indicators.volume_avg_10d - 1) * 100);
        const volumeRatioEl = document.getElementById('volumeRatio');
        if (volumeRatioEl) volumeRatioEl.textContent = `${volumeRatio >= 0 ? '+' : ''}${volumeRatio.toFixed(1)}%`;

        // Update RSI bar
        const rsiFill = document.getElementById('rsiFill');
        if (rsiFill) {
            rsiFill.style.width = `${Math.min(100, Math.max(0, indicators.rsi))}%`;
        }
    }

    updateMomentumConditions(stockData) {
        const conditions = this.calculateMomentumConditions(stockData);
        const price = stockData.current_data.price;
        const sma = stockData.technical_indicators.sma_20;
        const weeklyReturn = stockData.technical_indicators.weekly_return;
        const rsi = stockData.technical_indicators.rsi;
        const macd = stockData.technical_indicators.macd;
        const macdSignal = stockData.technical_indicators.macd_signal;
        const volume = stockData.current_data.volume;
        const avgVolume = stockData.technical_indicators.volume_avg_10d;

        // Update each condition
        const smaThreshold = sma * (1 + this.settings.price_threshold / 100);
        this.updateCondition('condition1', conditions.price_above_sma, 
            `Цена > SMA(20) × ${(1 + this.settings.price_threshold / 100).toFixed(2)}`,
            `${this.formatPrice(price)} ${conditions.price_above_sma ? '>' : '<'} ${this.formatPrice(smaThreshold)}`
        );

        this.updateCondition('condition2', conditions.weekly_momentum,
            `Недельная доходность > ${this.settings.momentum_threshold}%`,
            `${weeklyReturn.toFixed(1)}% ${conditions.weekly_momentum ? '>' : '<'} ${this.settings.momentum_threshold}%`
        );

        this.updateCondition('condition3', conditions.volume_above_avg,
            'Объем выше среднего',
            `${this.formatVolume(volume)} ${conditions.volume_above_avg ? '>' : '<'} ${this.formatVolume(avgVolume)}`
        );

        this.updateCondition('condition4', conditions.rsi_range,
            `RSI в диапазоне ${this.settings.rsi_min}-${this.settings.rsi_max}`,
            `${rsi.toFixed(1)} ${conditions.rsi_range ? '(норма)' : rsi < this.settings.rsi_min ? '(низкий)' : '(высокий)'}`
        );

        this.updateCondition('condition5', conditions.macd_bullish,
            'MACD > сигнальной линии',
            `${macd.toFixed(1)} ${conditions.macd_bullish ? '>' : '<'} ${macdSignal.toFixed(1)}`
        );
    }

    updateCondition(elementId, isTrue, title, details) {
        const element = document.getElementById(elementId);
        if (!element) return;

        element.innerHTML = `
            <div class="condition-status">${isTrue ? '✅' : '❌'}</div>
            <div class="condition-text">
                <div class="condition-title">${title}</div>
                <div class="condition-details">${details}</div>
            </div>
        `;
    }

    updateSignalStatus(stockData) {
        const signalData = this.determineSignalForStock(stockData.ticker);
        
        const signalType = document.getElementById('signalType');
        const signalConditions = document.getElementById('signalConditions');
        const signalReason = document.getElementById('signalReason');

        if (signalType) {
            signalType.textContent = signalData.signal;
            signalType.className = `signal-type ${signalData.signal.toLowerCase()}`;
        }

        if (signalConditions) {
            signalConditions.textContent = `${signalData.conditions_met} из 5 условий`;
        }

        if (signalReason) {
            signalReason.textContent = signalData.reason;
        }
    }

    updateOverview() {
        const container = document.getElementById('overviewGrid');
        if (!container) return;

        container.innerHTML = '';

        for (const ticker of this.trackedStocks) {
            const stockData = this.stocksData[ticker];
            const signal = this.determineSignalForStock(ticker);
            
            const item = document.createElement('div');
            item.className = 'overview-item';
            item.setAttribute('data-ticker', ticker);
            
            item.innerHTML = `
                <div class="overview-header">
                    <span class="overview-ticker">${ticker}</span>
                    <span class="overview-signal ${signal.signal.toLowerCase()}">${signal.signal}</span>
                </div>
                <div class="overview-price">${this.formatPrice(stockData.current_data.price)} ₽</div>
                <div class="overview-change ${stockData.current_data.change_percent >= 0 ? 'positive' : 'negative'}">
                    ${stockData.current_data.change_percent >= 0 ? '+' : ''}${stockData.current_data.change_percent.toFixed(2)}%
                </div>
                <div class="overview-conditions">${signal.conditions_met}/5 условий</div>
            `;
            
            container.appendChild(item);
        }
    }

    updateSignalHistory() {
        const tableBody = document.getElementById('historyTable');
        const filter = document.getElementById('historyStockFilter');
        
        if (!tableBody) return;

        // Update filter options
        if (filter) {
            const currentValue = filter.value;
            filter.innerHTML = '<option value="all">Все акции</option>';
            
            for (const ticker of this.trackedStocks) {
                const option = document.createElement('option');
                option.value = ticker;
                option.textContent = ticker;
                if (ticker === currentValue) option.selected = true;
                filter.appendChild(option);
            }
        }

        // Filter and display history
        const selectedStock = filter ? filter.value : 'all';
        const filteredHistory = selectedStock === 'all' 
            ? this.signalHistory 
            : this.signalHistory.filter(record => record.ticker === selectedStock);

        tableBody.innerHTML = '';
        
        if (filteredHistory.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; color: var(--color-text-secondary);">
                        История сигналов пуста
                    </td>
                </tr>
            `;
            return;
        }

        for (const record of filteredHistory.slice(-10)) { // Show last 10 records
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${record.date}</td>
                <td>${record.ticker}</td>
                <td><span class="signal-badge ${record.signal.toLowerCase()}">${record.signal}</span></td>
                <td>${record.price} ₽</td>
                <td>${record.conditions_met}/5</td>
                <td>${record.reason}</td>
            `;
            tableBody.appendChild(row);
        }
    }

    updateLastUpdateTime() {
        const now = new Date();
        const timeString = now.toLocaleTimeString('ru-RU', { 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit'
        });
        const updateEl = document.getElementById('lastUpdate');
        if (updateEl) {
            updateEl.textContent = `Обновлено: ${timeString}`;
        }
    }

    // Signal Analysis Methods
    calculateMomentumConditions(stockData) {
        const price = stockData.current_data.price;
        const sma = stockData.technical_indicators.sma_20;
        const weeklyReturn = stockData.technical_indicators.weekly_return;
        const rsi = stockData.technical_indicators.rsi;
        const macd = stockData.technical_indicators.macd;
        const macdSignal = stockData.technical_indicators.macd_signal;
        const volume = stockData.current_data.volume;
        const avgVolume = stockData.technical_indicators.volume_avg_10d;

        return {
            price_above_sma: price > (sma * (1 + this.settings.price_threshold / 100)),
            weekly_momentum: weeklyReturn > this.settings.momentum_threshold,
            volume_above_avg: volume > avgVolume,
            rsi_range: rsi >= this.settings.rsi_min && rsi <= this.settings.rsi_max,
            macd_bullish: macd > macdSignal
        };
    }

    determineSignalForStock(ticker) {
        const stockData = this.stocksData[ticker];
        if (!stockData) return { signal: 'WAIT', conditions_met: 0, reason: 'Нет данных' };

        const conditions = this.calculateMomentumConditions(stockData);
        const conditionsMet = Object.values(conditions).filter(Boolean).length;
        
        let signal = 'WAIT';
        let reason = '';

        if (conditionsMet >= 4) {
            signal = 'BUY';
            reason = conditionsMet === 5 ? 'Все условия выполнены' : `${conditionsMet} из 5 условий выполнено`;
        } else {
            if (!conditions.price_above_sma && !conditions.weekly_momentum) {
                reason = 'Слабый momentum и цена ниже SMA';
            } else if (!conditions.rsi_range) {
                const rsi = stockData.technical_indicators.rsi;
                reason = rsi > this.settings.rsi_max ? 'RSI перекупленность' : 'RSI недопокупка';
            } else if (!conditions.weekly_momentum) {
                reason = 'Недостаточный momentum';
            } else if (!conditions.price_above_sma) {
                reason = 'Цена ниже SMA';
            } else {
                reason = `Только ${conditionsMet} из 5 условий`;
            }
        }

        return { signal, conditions_met: conditionsMet, reason };
    }

    // Data Simulation Methods
    simulateMarketData() {
        for (const ticker of this.trackedStocks) {
            this.simulateStockData(ticker);
        }
    }

    simulateStockData(ticker) {
        const stockData = this.stocksData[ticker];
        if (!stockData) return;

        const profile = stockData.profile;
        const volatility = profile.volatility;

        // Simulate price changes
        const priceChange = (Math.random() - 0.5) * 2 * volatility; // ±volatility range
        const newPrice = stockData.current_data.price * (1 + priceChange);
        const changeRub = newPrice - stockData.current_data.price;
        const changePercent = (changeRub / stockData.current_data.price) * 100;

        stockData.current_data.price = Math.round(newPrice * 100) / 100;
        stockData.current_data.change_rub = Math.round(changeRub * 100) / 100;
        stockData.current_data.change_percent = Math.round(changePercent * 100) / 100;
        stockData.current_data.last_update = new Date().toISOString();

        // Simulate volume changes
        const volumeChange = (Math.random() - 0.5) * 0.3; // ±15%
        stockData.current_data.volume = Math.max(
            100000000,
            stockData.current_data.volume * (1 + volumeChange)
        );

        // Update technical indicators
        this.updateTechnicalIndicatorsData(stockData);

        // Check for signal changes and record history
        this.checkSignalChange(ticker);
    }

    updateTechnicalIndicatorsData(stockData) {
        const price = stockData.current_data.price;
        const indicators = stockData.technical_indicators;
        
        // Simulate SMA updates (slow change)
        const smaChange = (price - indicators.sma_20) * 0.05;
        indicators.sma_20 += smaChange;
        indicators.sma_20 = Math.round(indicators.sma_20 * 100) / 100;

        // Update weekly return
        indicators.weekly_return += (Math.random() - 0.5) * 1; // ±0.5%
        indicators.weekly_return = Math.max(-15, Math.min(20, indicators.weekly_return));
        indicators.weekly_return = Math.round(indicators.weekly_return * 10) / 10;

        // Update RSI (bounded 0-100)
        indicators.rsi += (Math.random() - 0.5) * 8;
        indicators.rsi = Math.max(20, Math.min(85, indicators.rsi));
        indicators.rsi = Math.round(indicators.rsi * 10) / 10;

        // Update MACD
        indicators.macd += (Math.random() - 0.5) * 5;
        indicators.macd_signal += (Math.random() - 0.5) * 3;
    }

    checkSignalChange(ticker) {
        const currentSignal = this.determineSignalForStock(ticker);
        const lastRecord = this.signalHistory.filter(r => r.ticker === ticker).slice(-1)[0];
        
        // Record signal if it changed or if it's the first record for this stock
        if (!lastRecord || lastRecord.signal !== currentSignal.signal) {
            const stockData = this.stocksData[ticker];
            const record = {
                date: new Date().toLocaleDateString('ru-RU'),
                ticker: ticker,
                signal: currentSignal.signal,
                price: stockData.current_data.price.toFixed(2),
                conditions_met: currentSignal.conditions_met,
                reason: currentSignal.reason
            };
            
            this.signalHistory.push(record);
            
            // Limit history to last 100 records
            if (this.signalHistory.length > 100) {
                this.signalHistory = this.signalHistory.slice(-100);
            }

            // Show notification for BUY signals
            if (currentSignal.signal === 'BUY') {
                this.playNotificationSound();
                const stockName = this.stockProfiles[ticker].name;
                this.showToast(
                    'Сигнал на покупку!', 
                    `${stockName} (${ticker}): ${this.formatPrice(stockData.current_data.price)} ₽`
                );
            }
        }
    }

    // Event Binding
    bindEvents() {
        // Stock management events
        const addStockBtn = document.getElementById('addStockBtn');
        const stockUrl = document.getElementById('stockUrl');
        const stockSelector = document.getElementById('stockSelector');
        const historyFilter = document.getElementById('historyStockFilter');

        if (addStockBtn) {
            addStockBtn.addEventListener('click', () => this.handleAddStock());
        }

        if (stockUrl) {
            stockUrl.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleAddStock();
                }
            });
        }

        if (stockSelector) {
            stockSelector.addEventListener('change', (e) => {
                this.switchToStock(e.target.value);
            });
        }

        if (historyFilter) {
            historyFilter.addEventListener('change', () => {
                this.updateSignalHistory();
            });
        }

        // Example URL buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('example-url')) {
                const url = e.target.getAttribute('data-url');
                const urlInput = document.getElementById('stockUrl');
                if (urlInput) {
                    urlInput.value = url;
                    urlInput.classList.add('success');
                    setTimeout(() => urlInput.classList.remove('success'), 2000);
                }
            }

            // Stock chip clicks
            if (e.target.closest('.stock-chip') && !e.target.classList.contains('chip-remove')) {
                const ticker = e.target.closest('.stock-chip').getAttribute('data-ticker');
                if (ticker) {
                    this.switchToStock(ticker);
                }
            }

            // Remove stock buttons
            if (e.target.classList.contains('chip-remove')) {
                e.stopPropagation();
                const ticker = e.target.getAttribute('data-ticker');
                if (ticker) {
                    this.removeStock(ticker);
                }
            }

            // Overview item clicks
            if (e.target.closest('.overview-item')) {
                const ticker = e.target.closest('.overview-item').getAttribute('data-ticker');
                if (ticker) {
                    this.switchToStock(ticker);
                }
            }
        });

        // Settings and other existing events
        this.bindSettingsEvents();
        this.bindUtilityEvents();
    }

    bindSettingsEvents() {
        const settingsBtn = document.getElementById('settingsBtn');
        const closeSettings = document.getElementById('closeSettings');
        const saveSettings = document.getElementById('saveSettings');
        const resetSettings = document.getElementById('resetSettings');
        const settingsModal = document.getElementById('settingsModal');

        if (settingsBtn) {
            settingsBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.openSettings();
            });
        }

        if (closeSettings) {
            closeSettings.addEventListener('click', (e) => {
                e.preventDefault();
                this.closeSettings();
            });
        }

        if (saveSettings) {
            saveSettings.addEventListener('click', (e) => {
                e.preventDefault();
                this.saveSettings();
            });
        }

        if (resetSettings) {
            resetSettings.addEventListener('click', (e) => {
                e.preventDefault();
                this.resetSettings();
            });
        }

        if (settingsModal) {
            settingsModal.addEventListener('click', (e) => {
                if (e.target === settingsModal) {
                    this.closeSettings();
                }
            });
        }
    }

    bindUtilityEvents() {
        // Sound toggle
        const soundToggle = document.getElementById('soundToggle');
        if (soundToggle) {
            soundToggle.addEventListener('click', (e) => {
                e.preventDefault();
                this.toggleSound();
            });
        }
        
        // Export CSV
        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.exportCSV();
            });
        }

        // Toast close
        const toastClose = document.getElementById('toastClose');
        if (toastClose) {
            toastClose.addEventListener('click', () => {
                this.hideToast();
            });
        }

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeSettings();
                this.hideToast();
            }
        });
    }

    // Stock Management Handlers
    async handleAddStock() {
        const urlInput = document.getElementById('stockUrl');
        const addBtn = document.getElementById('addStockBtn');
        const btnText = document.getElementById('addBtnText');
        const btnLoader = document.getElementById('addBtnLoader');

        if (!urlInput || !addBtn || !btnText || !btnLoader) return;

        const url = urlInput.value.trim();
        if (!url) {
            urlInput.classList.add('error');
            setTimeout(() => urlInput.classList.remove('error'), 2000);
            return;
        }

        // Show loading state
        addBtn.disabled = true;
        btnText.textContent = 'Добавление...';
        btnLoader.classList.remove('hidden');
        urlInput.disabled = true;

        try {
            const success = await this.addStock(url);
            
            if (success) {
                urlInput.value = '';
                urlInput.classList.add('success');
                setTimeout(() => urlInput.classList.remove('success'), 2000);
            } else {
                urlInput.classList.add('error');
                setTimeout(() => urlInput.classList.remove('error'), 2000);
            }
        } catch (error) {
            console.error('Error adding stock:', error);
            this.showToast('Ошибка', 'Не удалось добавить акцию');
            urlInput.classList.add('error');
            setTimeout(() => urlInput.classList.remove('error'), 2000);
        } finally {
            // Reset loading state
            addBtn.disabled = false;
            btnText.textContent = 'Добавить акцию';
            btnLoader.classList.add('hidden');
            urlInput.disabled = false;
        }
    }

    // Settings Management
    loadSettings() {
        const defaultSettings = {
            sma_period: 20,
            price_threshold: 2.0,
            momentum_threshold: 4.0,
            rsi_min: 50,
            rsi_max: 80,
            update_interval: 60
        };

        try {
            const saved = localStorage.getItem('momentum-strategy-settings');
            return saved ? { ...defaultSettings, ...JSON.parse(saved) } : defaultSettings;
        } catch (e) {
            console.warn('Failed to load settings:', e);
            return defaultSettings;
        }
    }

    saveSettingsToStorage() {
        try {
            localStorage.setItem('momentum-strategy-settings', JSON.stringify(this.settings));
        } catch (e) {
            console.warn('Failed to save settings:', e);
        }
    }

    saveTrackedStocks() {
        try {
            localStorage.setItem('momentum-tracked-stocks', JSON.stringify(this.trackedStocks));
        } catch (e) {
            console.warn('Failed to save tracked stocks:', e);
        }
    }

    loadTrackedStocks() {
        try {
            const saved = localStorage.getItem('momentum-tracked-stocks');
            return saved ? JSON.parse(saved) : ['LKOH'];
        } catch (e) {
            console.warn('Failed to load tracked stocks:', e);
            return ['LKOH'];
        }
    }

    openSettings() {
        const modal = document.getElementById('settingsModal');
        if (!modal) return;
        
        // Populate current settings
        const elements = {
            smaPeriod: document.getElementById('smaPeriod'),
            priceThreshold: document.getElementById('priceThreshold'),
            momentumThreshold: document.getElementById('momentumThreshold'),
            rsiMin: document.getElementById('rsiMin'),
            rsiMax: document.getElementById('rsiMax'),
            updateInterval: document.getElementById('updateInterval')
        };

        Object.keys(elements).forEach(key => {
            const element = elements[key];
            const settingKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
            if (element && this.settings[settingKey] !== undefined) {
                element.value = this.settings[settingKey];
            }
        });
        
        modal.classList.remove('hidden');
    }

    closeSettings() {
        const modal = document.getElementById('settingsModal');
        if (modal) {
            modal.classList.add('hidden');
        }
    }

    saveSettings() {
        const elements = {
            smaPeriod: document.getElementById('smaPeriod'),
            priceThreshold: document.getElementById('priceThreshold'),
            momentumThreshold: document.getElementById('momentumThreshold'),
            rsiMin: document.getElementById('rsiMin'),
            rsiMax: document.getElementById('rsiMax'),
            updateInterval: document.getElementById('updateInterval')
        };

        const newSettings = {};
        Object.keys(elements).forEach(key => {
            const element = elements[key];
            const settingKey = key.replace(/([A-Z])/g, '_$1').toLowerCase();
            if (element) {
                newSettings[settingKey] = element.type === 'number' 
                    ? parseFloat(element.value) 
                    : element.value;
            }
        });

        // Validate settings
        if (newSettings.rsi_min >= newSettings.rsi_max) {
            this.showToast('Ошибка настроек', 'RSI минимум должен быть меньше максимума');
            return;
        }

        this.settings = { ...this.settings, ...newSettings };
        this.saveSettingsToStorage();
        
        // Restart auto-update with new interval
        this.stopAutoUpdate();
        this.startAutoUpdate();
        
        this.closeSettings();
        this.showToast('Настройки сохранены', 'Параметры стратегии обновлены');
        
        // Update display with new settings
        this.updateCurrentStockDisplay();
    }

    resetSettings() {
        this.settings = {
            sma_period: 20,
            price_threshold: 2.0,
            momentum_threshold: 4.0,
            rsi_min: 50,
            rsi_max: 80,
            update_interval: 60
        };
        this.openSettings(); // Refresh the form
        this.showToast('Настройки сброшены', 'Восстановлены параметры по умолчанию');
    }

    // Auto-update Management
    startAutoUpdate() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
        
        this.updateInterval = setInterval(() => {
            this.simulateMarketData();
            this.updateCurrentStockDisplay();
            this.updateTrackedStocksDisplay();
            this.updateOverview();
        }, this.settings.update_interval * 1000);
    }

    stopAutoUpdate() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    }

    // Utility Methods
    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        const btn = document.getElementById('soundToggle');
        if (btn) {
            btn.textContent = this.soundEnabled ? '🔊' : '🔇';
            btn.setAttribute('data-sound', this.soundEnabled ? 'on' : 'off');
        }
    }

    playNotificationSound() {
        if (!this.soundEnabled) return;
        
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
            oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
            oscillator.frequency.setValueAtTime(800, audioContext.currentTime + 0.2);
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.3);
        } catch (e) {
            console.warn('Could not play notification sound:', e);
        }
    }

    showToast(title, message) {
        const toast = document.getElementById('toast');
        const toastTitle = document.getElementById('toastTitle');
        const toastMessage = document.getElementById('toastMessage');

        if (!toast || !toastTitle || !toastMessage) return;

        toastTitle.textContent = title;
        toastMessage.textContent = message;

        toast.classList.remove('hidden');
        toast.offsetHeight; // Force reflow
        toast.classList.add('show');

        // Auto-hide after 5 seconds
        setTimeout(() => {
            this.hideToast();
        }, 5000);
    }

    hideToast() {
        const toast = document.getElementById('toast');
        if (!toast) return;

        toast.classList.remove('show');
        setTimeout(() => {
            toast.classList.add('hidden');
        }, 300);
    }

    exportCSV() {
        const headers = ['Дата', 'Тикер', 'Сигнал', 'Цена', 'Условий выполнено', 'Причина'];
        const rows = this.signalHistory.map(record => [
            record.date,
            record.ticker,
            record.signal,
            `${record.price} ₽`,
            `${record.conditions_met}/5`,
            record.reason
        ]);

        const csvContent = [headers, ...rows]
            .map(row => row.map(cell => `"${cell}"`).join(','))
            .join('\n');

        const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        
        link.setAttribute('href', url);
        link.setAttribute('download', `momentum-signals-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        this.showToast('Экспорт завершен', 'История сигналов сохранена в CSV');
    }

    formatPrice(price) {
        return new Intl.NumberFormat('ru-RU', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(price);
    }

    formatVolume(volume) {
        if (volume >= 1e9) {
            return `${(volume / 1e9).toFixed(1)}B`;
        } else if (volume >= 1e6) {
            return `${(volume / 1e6).toFixed(1)}M`;
        } else if (volume >= 1e3) {
            return `${(volume / 1e3).toFixed(1)}K`;
        }
        return volume.toString();
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing Multi-Stock Momentum App');
    window.momentumApp = new MomentumTradingApp();
});

// Fallback initialization
if (document.readyState !== 'loading') {
    console.log('DOM already loaded, initializing Multi-Stock Momentum App immediately');
    window.momentumApp = new MomentumTradingApp();
}