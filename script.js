// Rule of 72 calculator logic
// - Validates that the interest rate is > 0
// - Computes years = 72 / rate
// - Displays the result without reloading the page

(function () {
	'use strict';

	/** @type {HTMLFormElement | null} */
	const form = document.getElementById('calculator-form');
	/** @type {HTMLInputElement | null} */
	const rateInput = document.getElementById('interestRate');
	/** @type {HTMLInputElement | null} */
	const amountInput = document.getElementById('amount');
	/** @type {HTMLSelectElement | null} */
	const languageSelect = document.getElementById('language');
	/** @type {HTMLSelectElement | null} */
	const currencySelect = document.getElementById('currency');

	// UI labels we will switch based on language
	const uiText = {
		en: {
			language: 'Language',
			currency: 'Currency',
			amount: 'Amount (USD)',
			amountHelp: 'Enter a positive amount (greater than 0). Values are treated as USD.',
			rate: 'Annual interest rate (%)',
			calculate: 'Calculate',
			footer: 'Formula used:',
			result: (amountStr, doubledStr, yearsStr, rate) => `Your ${amountStr} will double to ${doubledStr} in about ${yearsStr} year${Number(yearsStr) >= 1.5 ? 's' : ''} at ${rate}% interest.`,
			errors: {
				amount: 'Please enter a valid amount greater than 0.',
				rate: 'Please enter a valid interest rate greater than 0.'
			}
		},
		ne: {
			language: 'भाषा',
			currency: 'मुद्रा',
			amount: 'रकम (NPR)',
			amountHelp: '० भन्दा ठूलो सकारात्मक रकम लेख्नुहोस्। मानहरू नेपाली रुपैयाँ (NPR) मा हो।',
			rate: 'वार्षिक ब्याज दर (%)',
			calculate: 'हिसाब गर्नुहोस्',
			footer: 'प्रयोग गरिएको सूत्र:',
			result: (amountStr, doubledStr, yearsStr, rate) => `तपाईंको ${amountStr} लगभग ${yearsStr} वर्षमा ${rate}% ब्याजदरमा ${doubledStr} हुन्छ।`,
			errors: {
				amount: 'कृपया ० भन्दा ठूलो मान्य रकम लेख्नुहोस्।',
				rate: 'कृपया ० भन्दा ठूलो मान्य ब्याज दर लेख्नुहोस्।'
			}
		}
	};
	/** @type {HTMLDivElement | null} */
	const result = document.getElementById('result');

	if (!form || !rateInput || !amountInput || !result) return;

	function setResult(message, isError) {
		result.textContent = message;
		result.classList.remove('success', 'error');
		result.classList.add(isError ? 'error' : 'success');
	}

	function formatYears(years) {
		// Keep it readable: if years < 10 show 2 decimals, else 1 decimal
		if (!isFinite(years)) return '—';
		const decimals = years < 10 ? 2 : 1;
		return years.toFixed(decimals);
	}

	form.addEventListener('submit', function (event) {
		event.preventDefault();

		const rateValue = rateInput.value.trim();
		const amountValue = amountInput.value.trim();
		const rate = Number(rateValue);
		const amount = Number(amountValue);

		// Basic validation
		if (!amountValue || Number.isNaN(amount) || amount <= 0) {
			setResult('Please enter a valid amount greater than 0.', true);
			return;
		}
		if (!rateValue || Number.isNaN(rate) || rate <= 0) {
			setResult('Please enter a valid interest rate greater than 0.', true);
			return;
		}

		// Core calculation: Years = 72 / Interest Rate
		const years = 72 / rate;
		const formattedYears = formatYears(years);
		const { formatter, localeCurrency } = buildFormatter();
		const amountStr = formatter.format(amount);
		const doubledStr = formatter.format(amount * 2);
		const lang = getLanguage();
		setResult(uiText[lang].result(amountStr, doubledStr, formattedYears, rate), false);
	});

	function getLanguage() {
		const value = (languageSelect && languageSelect.value) || 'en';
		return value === 'ne' ? 'ne' : 'en';
	}

	function getCurrency() {
		const value = (currencySelect && currencySelect.value) || 'USD';
		return value === 'NPR' ? 'NPR' : 'USD';
	}

	function buildFormatter() {
		const lang = getLanguage();
		const currency = getCurrency();
		const locale = lang === 'ne' ? 'ne-NP' : (currency === 'USD' ? 'en-US' : 'en-NP');
		const formatter = new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 2 });
		return { formatter, localeCurrency: currency };
	}

	function syncUILabels() {
		const lang = getLanguage();
		const currency = getCurrency();
		const amountLabel = document.getElementById('amount-label');
		const amountHelp = document.getElementById('amount-help');
		const rateLabel = document.getElementById('rate-label');
		const calcBtn = document.getElementById('calculate-btn');
		const languageLabel = document.getElementById('language-label');
		const currencyLabel = document.getElementById('currency-label');
		const footerLabel = document.getElementById('footer-label');

		if (languageLabel) languageLabel.textContent = uiText[lang].language;
		if (currencyLabel) currencyLabel.textContent = uiText[lang].currency;
		if (amountLabel) amountLabel.textContent = lang === 'ne' ? 'रकम (' + currency + ')' : `Amount (${currency})`;
		if (amountHelp) amountHelp.textContent = lang === 'ne' ? uiText.ne.amountHelp : (currency === 'USD' ? uiText.en.amountHelp : 'Enter a positive amount (greater than 0). Values are treated as NPR.');
		if (rateLabel) rateLabel.textContent = uiText[lang].rate;
		if (calcBtn) calcBtn.textContent = uiText[lang].calculate;
		if (footerLabel) footerLabel.textContent = uiText[lang].footer;
	}

	// Update labels and currency when language/currency changes
	if (languageSelect) languageSelect.addEventListener('change', syncUILabels);
	if (currencySelect) currencySelect.addEventListener('change', syncUILabels);
	// Initialize on load
	syncUILabels();

})();


