document.addEventListener('DOMContentLoaded', () => {
    const API_URL = '/api/candles';
    const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
    const SOCKETS_PER_ROW = 7;
    const MIN_ROWS = 3;

    let selectedColor = '#F4C44E';
    let allCountries = [];
    let activeCandles = [];

    function initColorPicker() {
        const colorDots = document.querySelectorAll('.color-dot');
        const previewCandle = document.getElementById('previewCandle');

        colorDots.forEach(dot => {
            dot.addEventListener('click', () => {
                colorDots.forEach(d => d.classList.remove('active'));
                dot.classList.add('active');
                selectedColor = dot.dataset.color;
                if (previewCandle) {
                    previewCandle.style.setProperty('--candle-color', selectedColor);
                }
            });
        });
    }

    function initCountrySelector() {
        const countryCodes = [
            "AF","AL","DZ","AD","AO","AG","AR","AM","AU","AT","AZ","BS","BH","BD","BB","BY","BE","BZ","BJ","BT",
            "BO","BA","BW","BR","BN","BG","BF","BI","CV","KH","CM","CA","CF","TD","CL","CN","CO","KM","CG","CD",
            "CR","CI","HR","CU","CY","CZ","DK","DJ","DM","DO","EC","EG","SV","GQ","ER","EE","SZ","ET","FJ","FI",
            "FR","GA","GM","GE","DE","GH","GR","GD","GT","GN","GW","GY","HT","HN","HU","IS","IN","ID","IR","IQ",
            "IE","IL","IT","JM","JP","JO","KZ","KE","KI","KP","KR","KW","KG","LA","LV","LB","LS","LR","LY","LI",
            "LT","LU","MG","MW","MY","MV","ML","MT","MH","MR","MU","MX","FM","MD","MC","MN","ME","MA","MZ","MM",
            "NA","NR","NP","NL","NZ","NI","NE","NG","MK","NO","OM","PK","PW","PS","PA","PG","PY","PE","PH","PL",
            "PT","QA","RO","RU","RW","KN","LC","VC","WS","SM","ST","SA","SN","RS","SC","SL","SG","SK","SI","SB",
            "SO","ZA","SS","ES","LK","SD","SR","SE","CH","SY","TW","TJ","TZ","TH","TL","TG","TO","TT","TN","TR",
            "TM","TV","UG","UA","AE","GB","US","UY","UZ","VU","VA","VE","VN","YE","ZM","ZW"
        ];

        try {
            const regionNames = new Intl.DisplayNames(['en'], { type: 'region' });
            allCountries = countryCodes
                .map(code => regionNames.of(code))
                .filter(Boolean)
                .sort((a, b) => a.localeCompare(b));
        } catch (err) {
            allCountries = ["Canada", "France", "Germany", "Italy", "Poland", "Spain", "Ukraine", "United Kingdom", "United States"];
        }

        renderCountryOptions(allCountries);

        const customSelect = document.getElementById('customCountrySelect');
        const trigger = document.getElementById('selectTrigger');
        const searchInput = document.getElementById('countrySearch');

        trigger.addEventListener('click', (e) => {
            e.stopPropagation();
            customSelect.classList.toggle('open');
            if (customSelect.classList.contains('open')) {
                searchInput.value = '';
                renderCountryOptions(allCountries);
                searchInput.focus();
            }
        });

        searchInput.addEventListener('click', (e) => {
            e.stopPropagation();
        });

        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            const filtered = allCountries.filter(c => c.toLowerCase().includes(query));
            renderCountryOptions(filtered);
        });

        document.addEventListener('click', (e) => {
            if (!customSelect.contains(e.target)) {
                customSelect.classList.remove('open');
            }
        });
    }

    function renderCountryOptions(list) {
        const optionsList = document.getElementById('countryOptions');
        const currentVal = document.getElementById('countryValue').value;

        if (list.length === 0) {
            optionsList.innerHTML = `<li class="country-option" style="color: var(--text-muted); cursor: default;">No country found</li>`;
            return;
        }

        optionsList.innerHTML = list.map(country => `
            <li class="country-option ${country === currentVal ? 'selected' : ''}" data-value="${country}">
                ${country}
            </li>
        `).join('');

        optionsList.querySelectorAll('.country-option[data-value]').forEach(item => {
            item.addEventListener('click', (e) => {
                e.stopPropagation();
                const value = item.dataset.value;
                document.getElementById('countryValue').value = value;
                const textEl = document.getElementById('selectedCountryText');
                textEl.textContent = value;
                textEl.classList.remove('placeholder');
                document.getElementById('countryError').style.display = 'none';
                document.getElementById('customCountrySelect').classList.remove('open');
            });
        });
    }

    async function fetchCandles() {
        try {
            const response = await fetch(API_URL);
            if (!response.ok) return;
            activeCandles = await response.json();
            renderCandelabra();
        } catch (error) {
            console.error('Failed to load candles:', error);
        }
    }

    function formatRemaining(ms) {
        const totalSeconds = Math.max(0, Math.floor(ms / 1000));
        const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
        const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
        const seconds = String(totalSeconds % 60).padStart(2, '0');
        return `${hours}:${minutes}:${seconds}`;
    }

    function calculateWaxHeight(remainingMs) {
        const ratio = Math.max(0.25, Math.min(1, remainingMs / TWENTY_FOUR_HOURS_MS));
        return Math.round(28 + ratio * 62);
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function renderCandelabra() {
        const now = Date.now();
        activeCandles = activeCandles.filter(c => c.expiresAt > now);

        const grid = document.getElementById('candlesGrid');
        const countLabel = document.getElementById('activeCount');
        countLabel.textContent = `${activeCandles.length} ${activeCandles.length === 1 ? 'candle' : 'candles'} burning`;

        const totalRows = Math.max(MIN_ROWS, Math.ceil(activeCandles.length / SOCKETS_PER_ROW));
        const totalSockets = totalRows * SOCKETS_PER_ROW;

        // Place candles starting from center sockets outward for balanced visual composition
        const slots = new Array(totalSockets).fill(null);
        const centerOrder = buildCenterOutOrder(totalRows, SOCKETS_PER_ROW);

        activeCandles.forEach((candle, idx) => {
            if (idx < centerOrder.length) {
                slots[centerOrder[idx]] = candle;
            }
        });

        let html = '';
        for (let r = 0; r < totalRows; r++) {
            let tierClass = 'tier-front';
            if (r === 0 && totalRows >= 3) tierClass = 'tier-back';
            else if (r < totalRows - 1) tierClass = 'tier-mid';

            html += `<div class="tier-row ${tierClass}">`;
            for (let c = 0; c < SOCKETS_PER_ROW; c++) {
                const slotIndex = r * SOCKETS_PER_ROW + c;
                const candle = slots[slotIndex];

                if (candle) {
                    const remaining = candle.expiresAt - now;
                    const waxHeight = calculateWaxHeight(remaining);
                    html += `
                        <div class="socket-slot occupied" tabindex="0" data-expires="${candle.expiresAt}">
                            <div class="candle-tooltip">
                                <div class="tooltip-author">${escapeHtml(candle.name)}</div>
                                <div class="tooltip-country">${escapeHtml(candle.country)}</div>
                                <div class="tooltip-timer">${formatRemaining(remaining)}</div>
                            </div>
                            <div class="candle" style="--candle-color: ${candle.color};">
                                <div class="flame"></div>
                                <div class="wick"></div>
                                <div class="wax" style="height: ${waxHeight}px;"></div>
                            </div>
                            <div class="brass-socket"></div>
                        </div>
                    `;
                } else {
                    html += `
                        <div class="socket-slot empty" title="Available candle holder">
                            <div class="brass-socket"></div>
                        </div>
                    `;
                }
            }
            html += `</div>`;
        }

        grid.innerHTML = html;
    }

    function buildCenterOutOrder(rows, cols) {
        const order = [];
        const midCol = Math.floor(cols / 2);
        const colSequence = [midCol];
        for (let offset = 1; offset <= midCol; offset++) {
            if (midCol - offset >= 0) colSequence.push(midCol - offset);
            if (midCol + offset < cols) colSequence.push(midCol + offset);
        }
        // Fill middle row first, then front, then back
        const rowSequence = [];
        const midRow = Math.floor(rows / 2);
        rowSequence.push(midRow);
        for (let r = 0; r < rows; r++) {
            if (r !== midRow) rowSequence.push(r);
        }

        for (const r of rowSequence) {
            for (const c of colSequence) {
                order.push(r * cols + c);
            }
        }
        return order;
    }

    setInterval(() => {
        const now = Date.now();
        const occupiedSlots = document.querySelectorAll('.socket-slot.occupied');
        let hasExpired = false;

        occupiedSlots.forEach(slot => {
            const expires = Number(slot.dataset.expires);
            const diff = expires - now;
            if (diff <= 0) {
                hasExpired = true;
            } else {
                const timerEl = slot.querySelector('.tooltip-timer');
                if (timerEl) {
                    timerEl.textContent = formatRemaining(diff);
                }
            }
        });

        if (hasExpired) {
            renderCandelabra();
        }
    }, 1000);

    document.getElementById('candleForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('userName').value.trim();
        const country = document.getElementById('countryValue').value;
        const submitBtn = e.target.querySelector('.btn-light');

        if (!country) {
            document.getElementById('countryError').style.display = 'block';
            return;
        }

        submitBtn.disabled = true;
        const originalText = submitBtn.textContent;
        submitBtn.textContent = 'Lighting...';

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    name: nameInput,
                    country: country,
                    color: selectedColor
                })
            });

            if (!response.ok) {
                alert('Server error: ' + response.status + '. Please try again in a moment.');
                return;
            }

            const createdCandle = await response.json();
            activeCandles.unshift(createdCandle);
            renderCandelabra();

            e.target.reset();
            document.getElementById('countryValue').value = '';
            const textEl = document.getElementById('selectedCountryText');
            textEl.textContent = 'Select your country...';
            textEl.classList.add('placeholder');

            document.getElementById('sanctuarySection').scrollIntoView({ behavior: 'smooth' });
        } catch (error) {
            console.error('Failed to light candle:', error);
            alert('Error: ' + error.message);
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        }
    });

    initColorPicker();
    initCountrySelector();
    fetchCandles();
});