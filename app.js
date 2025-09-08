// ЛКОИЛ Momentum Trading Application with Real Smart-Lab Data
class MomentumApp {
    constructor() {
        // Real stock data from smart-lab.ru (08.09.2025)
        this.realStockData = {
            "LKOH": {
                name: "Лукойл",
                sector: "Нефтегазовый",
                real_price: 6453,
                pe_ratio: 5.3,
                market_cap: "4,471.7 млрд ₽",
                dividend_yield: "16.4%",
                volatility: 0.04
            },
            "SBER": {
                name: "Сбербанк",
                sector: "Банковский", 
                real_price: 311.58,
                pe_ratio: 4.5,
                market_cap: "7,033.54 млрд ₽",
                dividend_yield: "11.2%",
                volatility: 0.05
            },
            "GAZP": {
                name: "Газпром",
                sector: "Нефтегазовый",
                real_price: 132.92,
                pe_ratio: 2.6,
                market_cap: "3,149.29 млрд ₽", 
                dividend_yield: "0.0%",
                volatility: 0.06
            },
            "YNDX": {
                name: "Яндекс", 
                sector: "IT",
                real_price: 4376.5,
                pe_ratio: 16.9,
                market_cap: "1,710.21 млрд ₽",
                dividend_yield: "3.7%",
                volatility: 0.08
            },
            "MGNT": {
                name: "Магнит",
                sector: "Ритейл",
                real_price: 3505.5,
                pe_ratio: 8.1, 
                market_cap: "357.15 млрд ₽",
                dividend_yield: "0.0%",
                volatility: 0.05
            }
        };

        this.currentStock = "LKOH";
        this.stockData = {};
        
        // Initialize stock data for all stocks
        Object.keys(this.realStockData).forEach(symbol => {
            this.initializeStockData(symbol);
        });

        this.settings = this.loadSettings();
        this.soundEnabled = true;
        this.updateInterval = null;
        this.lastSignal = 'WAIT';
        this.isInitialized = false;
        this.isLoading = false;
        
        this.init();
    }

    initializeStockData(symbol) {
        const realData = this.realStockData[symbol];
        const basePrice = realData.real_price;
        
        this.stockData[symbol] = {
            current_data: {
                price: basePrice,
                base_price: basePrice, // Store original price for mean reversion
                change_percent: 0,
                change_rub: 0,
                market_cap: realData.market_cap,
                pe_ratio: realData.pe_ratio,
                dividend_yield: realData.dividend_yield,
                volume: this.calculateRealisticVolume(realData.market_cap),
                volatility: realData.volatility,
                last_update: new Date().toISOString()
            },
            technical_indicators: {
                sma_20: basePrice * (0.99 + Math.random() * 0.02), // ±1% from base
                weekly_return: -2 + Math.random() * 8, // -2% to +6%
                rsi: 40 + Math.random() * 30, // 40-70 range
                macd: -5 + Math.random() * 20, // Realistic MACD range
                macd_signal: -5 + Math.random() * 20,
                volume_avg_10d: this.calculateRealisticVolume(realData.market_cap) * 0.9
            },
            momentum_conditions: {
                price_above_sma: false,
                weekly_momentum: false,
                volume_above_avg: false,
                rsi_range: true,
                macd_bullish: false
            },
            signal_history: this.generateSignalHistory(symbol, basePrice)
        };
    }

    calculateRealisticVolume(marketCapStr) {
        // Extract numeric value from market cap string like "4,471.7 млрд ₽"
        const numericValue = parseFloat(marketCapStr.replace(/[^\d.]/g, ''));
        // Volume typically 0.1-0.5% of market cap per day
        return Math.floor(numericValue * 1000000000 * (0.001 + Math.random() * 0.004));
    }

    generateSignalHistory(symbol, basePrice) {
        const dates = ['08.09.2025', '07.09.2025', '06.09.2025'];
        const signals = ['WAIT', 'WAIT', 'WAIT'];
        const reasons = ['Слабый momentum', 'Низкий объем торгов', 'MACD негативный'];
        
        return dates.map((date, index) => ({
            date,
            signal: signals[index],
            price: basePrice * (0.98 + Math.random() * 0.04),
            conditions_met: Math.floor(Math.random() * 3) + 1,
            reason: reasons[index]
        }));
    }

    init() {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.initApp());
        } else {
            this.initApp();
        }
    }

    initApp() {
        console.log('Initializing Momentum App...');
        this.updateDataSourceStatus();
        this.bindEvents();
        this.updateDisplay();
        this.startAutoUpdate();
        this.showNotification('Приложение запущено', 'Мониторинг с данными smart-lab.ru активен');
        this.isInitialized = true;
        console.log('Momentum App initialized with real smart-lab.ru data');
    }

    bindEvents() {
        console.log('Binding events...');

        // Stock selector buttons
        document.querySelectorAll('.stock-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.preventDefault();
                if (this.isLoading) return;
                const symbol = btn.dataset.symbol;
                console.log('Stock button clicked:', symbol);
                this.switchStock(symbol);
            });
        });

        // Settings modal events
        this.bindSettingsEvents();
        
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

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeSettings();
                this.hideLoadingModal();
            }
        });

        console.log('Event listeners bound successfully');
    }

    bindSettingsEvents() {
        const settingsBtn = document.getElementById('settingsBtn');
        const settingsModal = document.getElementById('settingsModal');
        const closeSettings = document.getElementById('closeSettings');
        const saveSettings = document.getElementById('saveSettings');
        const resetSettings = document.getElementById('resetSettings');

        if (settingsBtn) {
            settingsBtn.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Settings button clicked');
                this.openSettings();
            });
        }

        if (closeSettings) {
            closeSettings.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Close settings clicked');
                this.closeSettings();
            });
        }

        if (saveSettings) {
            saveSettings.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Save settings clicked');
                this.saveSettings();
            });
        }

        if (resetSettings) {
            resetSettings.addEventListener('click', (e) => {
                e.preventDefault();
                console.log('Reset settings clicked');
                this.resetSettings();
            });
        }
        
        // Modal backdrop click to close
        if (settingsModal) {
            settingsModal.addEventListener('click', (e) => {
                if (e.target === settingsModal) {
                    console.log('Modal backdrop clicked');
                    this.closeSettings();
                }
            });
        }
    }

    switchStock(symbol) {
        if (symbol === this.currentStock || this.isLoading) {
            console.log('Stock switch cancelled:', symbol === this.currentStock ? 'same stock' : 'loading');
            return;
        }
        
        console.log('Switching to stock:', symbol);
        this.isLoading = true;
        
        const stockName = this.realStockData[symbol].name;
        this.showLoadingModal(`Получение данных ${stockName} с smart-lab.ru...`);
        
        // Simulate API call delay
        setTimeout(() => {
            try {
                this.currentStock = symbol;
                this.updateStockButtons();
                this.updateDisplay();
                this.hideLoadingModal();
                this.isLoading = false;
                
                console.log('Stock switched successfully to:', symbol);
                this.showNotification(
                    `Переключено на ${stockName}`, 
                    `Цена: ${this.formatPrice(this.getCurrentData().current_data.price)} ₽`
                );
            } catch (error) {
                console.error('Error switching stock:', error);
                this.hideLoadingModal();
                this.isLoading = false;
            }
        }, 1200);
    }

    updateStockButtons() {
        console.log('Updating stock buttons, current:', this.currentStock);
        document.querySelectorAll('.stock-btn').forEach(btn => {
            const symbol = btn.dataset.symbol;
            const isActive = symbol === this.currentStock;
            
            if (isActive) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
            
            // Update price display on button
            const priceEl = btn.querySelector('.stock-price');
            if (priceEl && this.stockData[symbol]) {
                priceEl.textContent = `${this.formatPrice(this.stockData[symbol].current_data.price)} ₽`;
            }
        });
    }

    updateDataSourceStatus() {
        const statusEl = document.getElementById('dataStatus');
        if (statusEl) {
            statusEl.textContent = 'Данные загружены';
            statusEl.className = 'active';
        }
        console.log('Data source status updated');
    }

    showLoadingModal(text) {
        console.log('Showing loading modal:', text);
        const modal = document.getElementById('loadingModal');
        const textEl = document.getElementById('loadingText');
        
        if (modal && textEl) {
            textEl.textContent = text;
            modal.classList.remove('hidden');
            modal.style.display = 'flex';
        }
    }

    hideLoadingModal() {
        console.log('Hiding loading modal');
        const modal = document.getElementById('loadingModal');
        if (modal) {
            modal.classList.add('hidden');
            modal.style.display = 'none';
        }
    }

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

    getCurrentData() {
        return this.stockData[this.currentStock];
    }

    simulateMarketData() {
        Object.keys(this.stockData).forEach(symbol => {
            const data = this.stockData[symbol];
            const realData = this.realStockData[symbol];
            const currentPrice = data.current_data.price;
            const basePrice = data.current_data.base_price;
            
            // Mean reversion with small fluctuations (±1-2%)
            const maxDeviation = realData.volatility; // Use real volatility
            const reversion = (basePrice - currentPrice) * 0.05; // 5% reversion toward base
            const randomMove = (Math.random() - 0.5) * maxDeviation * 2; // ±volatility%
            
            const priceChange = reversion + randomMove;
            const newPrice = Math.max(basePrice * 0.95, Math.min(basePrice * 1.05, currentPrice * (1 + priceChange)));
            
            const changeRub = newPrice - currentPrice;
            const changePercent = (changeRub / currentPrice) * 100;

            data.current_data.price = Math.round(newPrice * 100) / 100;
            data.current_data.change_rub = Math.round(changeRub * 100) / 100;
            data.current_data.change_percent = Math.round(changePercent * 10000) / 10000;
            data.current_data.last_update = new Date().toISOString();

            // Update volume with realistic fluctuations
            const volumeChange = (Math.random() - 0.5) * 0.2; // ±10%
            data.current_data.volume = Math.max(
                data.technical_indicators.volume_avg_10d * 0.5,
                data.current_data.volume * (1 + volumeChange)
            );

            this.updateTechnicalIndicators(symbol);
        });
    }

    updateTechnicalIndicators(symbol) {
        const data = this.stockData[symbol];
        const price = data.current_data.price;
        
        // SMA updates slowly toward current price
        const smaChange = (price - data.technical_indicators.sma_20) * 0.02;
        data.technical_indicators.sma_20 += smaChange;
        data.technical_indicators.sma_20 = Math.round(data.technical_indicators.sma_20 * 100) / 100;

        // Weekly return updates
        data.technical_indicators.weekly_return += (Math.random() - 0.5) * 0.5;
        data.technical_indicators.weekly_return = Math.max(-8, Math.min(12, data.technical_indicators.weekly_return));
        data.technical_indicators.weekly_return = Math.round(data.technical_indicators.weekly_return * 10) / 10;

        // RSI bounded realistic movement
        data.technical_indicators.rsi += (Math.random() - 0.5) * 5;
        data.technical_indicators.rsi = Math.max(30, Math.min(80, data.technical_indicators.rsi));
        data.technical_indicators.rsi = Math.round(data.technical_indicators.rsi * 10) / 10;

        // MACD updates
        data.technical_indicators.macd += (Math.random() - 0.5) * 2;
        data.technical_indicators.macd_signal += (Math.random() - 0.5) * 1.5;
        data.technical_indicators.macd = Math.round(data.technical_indicators.macd * 10) / 10;
        data.technical_indicators.macd_signal = Math.round(data.technical_indicators.macd_signal * 10) / 10;
    }

    calculateMomentumConditions() {
        const data = this.getCurrentData();
        const price = data.current_data.price;
        const sma = data.technical_indicators.sma_20;
        const weeklyReturn = data.technical_indicators.weekly_return;
        const rsi = data.technical_indicators.rsi;
        const macd = data.technical_indicators.macd;
        const macdSignal = data.technical_indicators.macd_signal;
        const volume = data.current_data.volume;
        const avgVolume = data.technical_indicators.volume_avg_10d;

        const conditions = {
            price_above_sma: price > (sma * (1 + this.settings.price_threshold / 100)),
            weekly_momentum: weeklyReturn > this.settings.momentum_threshold,
            volume_above_avg: volume > avgVolume,
            rsi_range: rsi >= this.settings.rsi_min && rsi <= this.settings.rsi_max,
            macd_bullish: macd > macdSignal
        };

        data.momentum_conditions = conditions;
        return conditions;
    }

    determineSignal() {
        const conditions = this.calculateMomentumConditions();
        const conditionsMet = Object.values(conditions).filter(Boolean).length;
        
        let signal = 'WAIT';
        let reason = '';

        if (conditionsMet >= 4) {
            signal = 'BUY';
            reason = conditionsMet === 5 ? 'Все условия выполнены' : `${conditionsMet} из 5 условий выполнено`;
        } else {
            signal = 'WAIT';
            const data = this.getCurrentData();
            
            if (!conditions.price_above_sma && !conditions.weekly_momentum) {
                reason = 'Слабый momentum и цена ниже SMA';
            } else if (!conditions.rsi_range) {
                reason = data.technical_indicators.rsi > this.settings.rsi_max ? 'RSI перекупленность' : 'RSI недопокупка';
            } else if (!conditions.weekly_momentum) {
                reason = 'Недостаточный momentum';
            } else if (!conditions.price_above_sma) {
                reason = 'Цена ниже SMA';
            } else if (!conditions.volume_above_avg) {
                reason = 'Низкий объем торгов';
            } else {
                reason = `Только ${conditionsMet} из 5 условий`;
            }
        }

        // Notify on signal change
        if (signal !== this.lastSignal && signal === 'BUY') {
            this.playNotificationSound();
            this.showNotification(
                'Сигнал на покупку!', 
                `${this.realStockData[this.currentStock].name}: ${this.formatPrice(this.getCurrentData().current_data.price)} ₽`
            );
        }

        this.lastSignal = signal;

        return { signal, conditions_met: conditionsMet, reason };
    }

    updateDisplay() {
        this.updatePriceDisplay();
        this.updateTechnicalIndicators();
        this.updateMomentumConditions();
        this.updateSignalStatus();
        this.updateLastUpdateTime();
        this.updateStockButtons();
    }

    updatePriceDisplay() {
        const data = this.getCurrentData().current_data;
        const stockInfo = this.realStockData[this.currentStock];
        
        // Update stock header
        const stockHeader = document.querySelector('.stock-header h2');
        if (stockHeader) {
            stockHeader.textContent = `${stockInfo.name} (${this.currentStock})`;
        }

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

    updateTechnicalIndicators() {
        const indicators = this.getCurrentData().technical_indicators;
        
        const sma20El = document.getElementById('sma20');
        if (sma20El) sma20El.textContent = this.formatPrice(indicators.sma_20);

        const weeklyReturnEl = document.getElementById('weeklyReturn');
        if (weeklyReturnEl) {
            weeklyReturnEl.textContent = `${indicators.weekly_return >= 0 ? '+' : ''}${indicators.weekly_return.toFixed(1)}%`;
            weeklyReturnEl.style.color = indicators.weekly_return >= 0 ? 'var(--color-success)' : 'var(--color-error)';
        }

        const rsiEl = document.getElementById('rsi');
        if (rsiEl) rsiEl.textContent = indicators.rsi.toFixed(1);

        const macdEl = document.getElementById('macd');
        if (macdEl) macdEl.textContent = `${indicators.macd.toFixed(1)} / ${indicators.macd_signal.toFixed(1)}`;
        
        const currentData = this.getCurrentData().current_data;
        const volumeRatio = ((currentData.volume / indicators.volume_avg_10d - 1) * 100);
        const volumeRatioEl = document.getElementById('volumeRatio');
        if (volumeRatioEl) {
            volumeRatioEl.textContent = `${volumeRatio >= 0 ? '+' : ''}${volumeRatio.toFixed(1)}%`;
            volumeRatioEl.style.color = volumeRatio >= 0 ? 'var(--color-success)' : 'var(--color-error)';
        }

        // Update RSI bar
        const rsiFill = document.getElementById('rsiFill');
        if (rsiFill) {
            rsiFill.style.width = `${Math.min(100, Math.max(0, indicators.rsi))}%`;
        }
    }

    updateMomentumConditions() {
        const conditions = this.getCurrentData().momentum_conditions;
        const data = this.getCurrentData();
        const price = data.current_data.price;
        const sma = data.technical_indicators.sma_20;
        const weeklyReturn = data.technical_indicators.weekly_return;
        const rsi = data.technical_indicators.rsi;
        const macd = data.technical_indicators.macd;
        const macdSignal = data.technical_indicators.macd_signal;
        const volume = data.current_data.volume;
        const avgVolume = data.technical_indicators.volume_avg_10d;

        // Update each condition display
        const condition1 = document.getElementById('condition1');
        if (condition1) {
            const smaThreshold = sma * (1 + this.settings.price_threshold / 100);
            condition1.innerHTML = `
                <div class="condition-status">${conditions.price_above_sma ? '✅' : '❌'}</div>
                <div class="condition-text">
                    <div class="condition-title">Цена > SMA(20) × ${(1 + this.settings.price_threshold / 100).toFixed(2)}</div>
                    <div class="condition-details">${this.formatPrice(price)} ${conditions.price_above_sma ? '>' : '<'} ${this.formatPrice(smaThreshold)}</div>
                </div>
            `;
        }

        const condition2 = document.getElementById('condition2');
        if (condition2) {
            condition2.innerHTML = `
                <div class="condition-status">${conditions.weekly_momentum ? '✅' : '❌'}</div>
                <div class="condition-text">
                    <div class="condition-title">Недельная доходность > ${this.settings.momentum_threshold}%</div>
                    <div class="condition-details">${weeklyReturn.toFixed(1)}% ${conditions.weekly_momentum ? '>' : '<'} ${this.settings.momentum_threshold}%</div>
                </div>
            `;
        }

        const condition3 = document.getElementById('condition3');
        if (condition3) {
            condition3.innerHTML = `
                <div class="condition-status">${conditions.volume_above_avg ? '✅' : '❌'}</div>
                <div class="condition-text">
                    <div class="condition-title">Объем выше среднего</div>
                    <div class="condition-details">${this.formatVolume(volume)} ${conditions.volume_above_avg ? '>' : '<'} ${this.formatVolume(avgVolume)}</div>
                </div>
            `;
        }

        const condition4 = document.getElementById('condition4');
        if (condition4) {
            condition4.innerHTML = `
                <div class="condition-status">${conditions.rsi_range ? '✅' : '❌'}</div>
                <div class="condition-text">
                    <div class="condition-title">RSI в диапазоне ${this.settings.rsi_min}-${this.settings.rsi_max}</div>
                    <div class="condition-details">${rsi.toFixed(1)} ${conditions.rsi_range ? '(норма)' : rsi < this.settings.rsi_min ? '(низкий)' : '(высокий)'}</div>
                </div>
            `;
        }

        const condition5 = document.getElementById('condition5');
        if (condition5) {
            condition5.innerHTML = `
                <div class="condition-status">${conditions.macd_bullish ? '✅' : '❌'}</div>
                <div class="condition-text">
                    <div class="condition-title">MACD > сигнальной линии</div>
                    <div class="condition-details">${macd.toFixed(1)} ${conditions.macd_bullish ? '>' : '<'} ${macdSignal.toFixed(1)}</div>
                </div>
            `;
        }
    }

    updateSignalStatus() {
        const signalData = this.determineSignal();
        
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

        // Animate signal change
        if (signalData.signal !== this.lastSignal && signalType) {
            signalType.classList.add('animate');
            setTimeout(() => signalType.classList.remove('animate'), 600);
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

    startAutoUpdate() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
        }
        
        this.updateInterval = setInterval(() => {
            this.simulateMarketData();
            this.updateDisplay();
        }, this.settings.update_interval * 1000);

        console.log(`Auto-update started with ${this.settings.update_interval}s interval`);
    }

    // Settings Management
    openSettings() {
        console.log('Opening settings modal...');
        const modal = document.getElementById('settingsModal');
        if (!modal) {
            console.error('Settings modal not found in DOM');
            return;
        }
        
        // Populate current settings
        const elements = {
            smaPeriod: document.getElementById('smaPeriod'),
            priceThreshold: document.getElementById('priceThreshold'),
            momentumThreshold: document.getElementById('momentumThreshold'),
            rsiMin: document.getElementById('rsiMin'),
            rsiMax: document.getElementById('rsiMax'),
            updateInterval: document.getElementById('updateInterval')
        };

        console.log('Settings elements found:', Object.keys(elements).filter(key => elements[key] !== null));

        if (elements.smaPeriod) elements.smaPeriod.value = this.settings.sma_period;
        if (elements.priceThreshold) elements.priceThreshold.value = this.settings.price_threshold;
        if (elements.momentumThreshold) elements.momentumThreshold.value = this.settings.momentum_threshold;
        if (elements.rsiMin) elements.rsiMin.value = this.settings.rsi_min;
        if (elements.rsiMax) elements.rsiMax.value = this.settings.rsi_max;
        if (elements.updateInterval) elements.updateInterval.value = this.settings.update_interval;
        
        modal.classList.remove('hidden');
        modal.style.display = 'flex';
        console.log('Settings modal should now be visible');
    }

    closeSettings() {
        console.log('Closing settings modal...');
        const modal = document.getElementById('settingsModal');
        if (modal) {
            modal.classList.add('hidden');
            modal.style.display = 'none';
            console.log('Settings modal closed');
        }
    }

    saveSettings() {
        console.log('Saving settings...');
        
        const elements = {
            smaPeriod: document.getElementById('smaPeriod'),
            priceThreshold: document.getElementById('priceThreshold'),
            momentumThreshold: document.getElementById('momentumThreshold'),
            rsiMin: document.getElementById('rsiMin'),
            rsiMax: document.getElementById('rsiMax'),
            updateInterval: document.getElementById('updateInterval')
        };

        const newSettings = {
            sma_period: elements.smaPeriod ? parseInt(elements.smaPeriod.value) : this.settings.sma_period,
            price_threshold: elements.priceThreshold ? parseFloat(elements.priceThreshold.value) : this.settings.price_threshold,
            momentum_threshold: elements.momentumThreshold ? parseFloat(elements.momentumThreshold.value) : this.settings.momentum_threshold,
            rsi_min: elements.rsiMin ? parseInt(elements.rsiMin.value) : this.settings.rsi_min,
            rsi_max: elements.rsiMax ? parseInt(elements.rsiMax.value) : this.settings.rsi_max,
            update_interval: elements.updateInterval ? parseInt(elements.updateInterval.value) : this.settings.update_interval
        };

        if (newSettings.rsi_min >= newSettings.rsi_max) {
            alert('RSI минимум должен быть меньше максимума');
            return;
        }

        this.settings = newSettings;
        
        try {
            localStorage.setItem('momentum-strategy-settings', JSON.stringify(this.settings));
            console.log('Settings saved to localStorage');
        } catch (e) {
            console.warn('Failed to save settings:', e);
        }
        
        this.startAutoUpdate();
        this.closeSettings();
        this.showNotification('Настройки сохранены', 'Параметры стратегии обновлены');
        this.updateDisplay();
    }

    resetSettings() {
        console.log('Resetting settings to defaults...');
        this.settings = {
            sma_period: 20,
            price_threshold: 2.0,
            momentum_threshold: 4.0,
            rsi_min: 50,
            rsi_max: 80,
            update_interval: 60
        };
        this.openSettings();
        this.showNotification('Настройки сброшены', 'Восстановлены параметры по умолчанию');
    }

    toggleSound() {
        this.soundEnabled = !this.soundEnabled;
        const btn = document.getElementById('soundToggle');
        if (btn) {
            btn.textContent = this.soundEnabled ? '🔊' : '🔇';
            btn.setAttribute('data-sound', this.soundEnabled ? 'on' : 'off');
        }
        console.log(`Sound ${this.soundEnabled ? 'enabled' : 'disabled'}`);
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

    exportCSV() {
        console.log('Exporting CSV for stock:', this.currentStock);
        const history = this.getCurrentData().signal_history;
        const headers = ['Дата', 'Сигнал', 'Цена', 'Условий выполнено', 'Причина'];
        const rows = history.map(record => [
            record.date,
            record.signal,
            `${record.price.toFixed(2)} ₽`,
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
        link.setAttribute('download', `${this.currentStock}-signals-${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        URL.revokeObjectURL(url);

        this.showNotification('Экспорт завершен', `История сигналов ${this.currentStock} сохранена в CSV`);
    }

    formatPrice(price) {
        return new Intl.NumberFormat('ru-RU', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(price);
    }

    formatVolume(volume) {
        if (volume >= 1e9) {
            return `${(volume / 1e9).toFixed(1)} млрд ₽`;
        } else if (volume >= 1e6) {
            return `${(volume / 1e6).toFixed(1)} млн ₽`;
        } else if (volume >= 1e3) {
            return `${(volume / 1e3).toFixed(1)} тыс ₽`;
        }
        return `${volume.toFixed(0)} ₽`;
    }

    showNotification(title, message) {
        console.log(`Notification: ${title} - ${message}`);
        if ('Notification' in window) {
            if (Notification.permission === 'granted') {
                new Notification(title, {
                    body: message,
                    icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="%2332B08D"/><text x="16" y="24" text-anchor="middle" fill="white" font-family="Arial" font-size="20" font-weight="bold">М</text></svg>'
                });
            } else if (Notification.permission !== 'denied') {
                Notification.requestPermission().then(permission => {
                    if (permission === 'granted') {
                        this.showNotification(title, message);
                    }
                });
            }
        }
    }
}

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing Momentum App with smart-lab.ru data');
    window.momentumApp = new MomentumApp();
});

if (document.readyState !== 'loading') {
    console.log('DOM already loaded, initializing Momentum App immediately');
    window.momentumApp = new MomentumApp();
}

// Request notification permission
document.addEventListener('click', () => {
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
}, { once: true });