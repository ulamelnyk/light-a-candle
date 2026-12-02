document.addEventListener('DOMContentLoaded', () => {
    const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
    let selectedColor = '#F4C44E';
    let allCountries = [];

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

    function getCandles() {
        const saved = localStorage.getItem('virtual_candles_v2');
        if (!saved) {
            const now = Date.now();
            const initial = [
                { id: 1, name: 'Elena', country: 'Poland', color: '#F4C44E', expiresAt: now + 22 * 3600 * 1000 },
                { id: 2, name: 'Anonymous', country: 'Italy', color: '#F7F3E8', expiresAt: now + 18 * 3600 * 1000 },
                { id: 3, name: 'Mark', country: 'Canada', color: '#A3B18A', expiresAt: now + 15 * 3600 * 1000 },
                { id: 4, name: 'Sofia', country: 'Spain', color: '#E8A598', expiresAt: now + 9 * 3600 * 1000 },
                { id: 5, name: 'Liam', country: 'Ireland', color: '#E08E45', expiresAt: now + 4 * 3600 * 1000 }
            ];
            localStorage.setItem('virtual_candles_v2', JSON.stringify(initial));
            return initial;
        }
        return JSON.parse(saved);
    }

    function saveCandles(candles) {
        localStorage.setItem('virtual_candles_v2', JSON.stringify(candles));
    }

    function formatRemaining(ms) {
        const totalSeconds = Math.max(0, Math.floor(ms / 1000));
        const hours = String(Math.floor(totalSeconds / 3600)).padStart(2, '0');
        const minutes = String(Math.floor((totalSeconds % 3600) / 60)).padStart(2, '0');
        const seconds = String(totalSeconds % 60).padStart(2, '0');
        return `${hours}:${minutes}:${seconds}`;
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function renderWall() {
        const now = Date.now();
        const activeCandles = getCandles().filter(c => c.expiresAt > now);
        saveCandles(activeCandles);

        const grid = document.getElementById('candlesGrid');
        const countLabel = document.getElementById('activeCount');
        countLabel.textContent = `${activeCandles.length} ${activeCandles.length === 1 ? 'candle' : 'candles'} burning`;

        grid.innerHTML = activeCandles.map(candle => `
      <div class="candle-spot" data-expires="${candle.expiresAt}">
        <div class="candle" style="--candle-color: ${candle.color};">
          <div class="flame"></div>
          <div class="wick"></div>
          <div class="wax"></div>
        </div>
        <div class="mini-holder"></div>
        <div class="candle-author">${escapeHtml(candle.name)}</div>
        <div class="candle-country">${escapeHtml(candle.country)}</div>
        <div class="candle-timer">${formatRemaining(candle.expiresAt - now)}</div>
      </div>
    `).join('');
    }

    setInterval(() => {
        const now = Date.now();
        const items = document.querySelectorAll('.candle-spot');
        let hasExpired = false;

        items.forEach(item => {
            const expires = Number(item.dataset.expires);
            const diff = expires - now;
            if (diff <= 0) {
                hasExpired = true;
            } else {
                item.querySelector('.candle-timer').textContent = formatRemaining(diff);
            }
        });

        if (hasExpired) {
            renderWall();
        }
    }, 1000);

    document.getElementById('candleForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const nameInput = document.getElementById('userName').value.trim();
        const country = document.getElementById('countryValue').value;

        if (!country) {
            document.getElementById('countryError').style.display = 'block';
            return;
        }

        const newCandle = {
            id: Date.now(),
            name: nameInput || 'Anonymous',
            country: country,
            color: selectedColor,
            expiresAt: Date.now() + TWENTY_FOUR_HOURS_MS
        };

        const candles = getCandles();
        candles.unshift(newCandle);
        saveCandles(candles);

        renderWall();

        e.target.reset();
        document.getElementById('countryValue').value = '';
        const textEl = document.getElementById('selectedCountryText');
        textEl.textContent = 'Select your country...';
        textEl.classList.add('placeholder');

        document.getElementById('sanctuarySection').scrollIntoView({ behavior: 'smooth' });
    });

    initColorPicker();
    initCountrySelector();
    renderWall();
});