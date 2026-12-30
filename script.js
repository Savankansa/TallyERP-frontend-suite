// Tally ERP Frontend Suite - corrected real stock synchronization
import './parserTests.js';
import Backpack from './Backpack.js';
import Ledger from './Ledger.js';
import parseLedger from './ledgerParser.js';
import parseVoucher from './voucherParser.js';
import parseStockItem from './stockItemParser.js';
import StockItem from './StockItem.js';
import './failureTests.js';
import './queueTests.js';
import './inventoryTests.js';
import './salesInvoiceTests.js';
import './paymentReceiptTests.js';

const everydayPack = new Backpack('everyday backpack', 30, 'gray', 15, 26, 26, false);
console.log('everyday backpack object:', everydayPack);
const cashLedger = new Ledger('Cash', 'Current Assets', 1000, 2500);
console.log('Ledger Object:', cashLedger);
const ledgerXml = `<LEDGER NAME="Cash"><PARENT>Current Assets</PARENT><OPENINGBALANCE>1000</OPENINGBALANCE><CLOSINGBALANCE>2500</CLOSINGBALANCE></LEDGER>`;
console.log('Parsed Ledger:', parseLedger(ledgerXml));
const voucherXml = `<VOUCHER><DATE>20261210</DATE><VOUCHERTYPE>Sales</VOUCHERTYPE><PARTYLEDGER>ABC Traders</PARTYLEDGER><SALESLEDGER>Sales Account</SALESLEDGER><STOCKITEMNAME>Keyboard</STOCKITEMNAME><BILLEDQTY>10 PCS</BILLEDQTY><RATE>500</RATE><AMOUNT>5000</AMOUNT></VOUCHER>`;
console.log('Parsed Voucher:', parseVoucher(voucherXml));
const stockXml = `<STOCKITEM NAME="Keyboard"><UNIT>Nos</UNIT><STOCKGROUP>Hardware</STOCKGROUP><CLOSINGBALANCE>100</CLOSINGBALANCE><RATE>500</RATE></STOCKITEM>`;
console.log('Parsed Stock Item:', parseStockItem(stockXml));

const message = document.getElementById('message');
const content = document.getElementById('content');
const successBtn = document.getElementById('successBtn');
const errorBtn = document.getElementById('errorBtn');
const ledgerBtn = document.getElementById('ledgerBtn');
const stockBtn = document.getElementById('stockBtn');
const createStockBtn = document.getElementById('createStockBtn');
const invoiceBtn = document.getElementById('invoiceBtn');
const paymentBtn = document.getElementById('paymentBtn');
const API = 'http://localhost:3000/api/tally/stock-items';
const ALERT_STORAGE_KEY = 'eventAlerts';
const THRESHOLD_KEY = 'lowStockThreshold';

function setMessage(text) { if (message) message.textContent = text; }
function readThreshold() {
    try {
        const saved = localStorage.getItem(THRESHOLD_KEY);
        if (saved === null) return 10;
        const n = Number(saved);
        return Number.isFinite(n) && n >= 0 ? n : 10;
    } catch (error) { console.error(error); return 10; }
}
let lowStockThreshold = readThreshold();
// Only real Tally records go here. No hardcoded demonstration items.
const stockItems = [];
let stockLoaded = false;

function getEventAlerts() {
    try {
        const events = JSON.parse(localStorage.getItem(ALERT_STORAGE_KEY) || '[]');
        return Array.isArray(events) ? events : [];
    } catch (error) { console.error('Cannot read event alerts:', error); return []; }
}
function saveLowStockAlert(alert) {
    const event = { ...alert, id: `ALERT-${Date.now()}-${Math.random().toString(36).slice(2, 8)}` };
    try {
        const events = getEventAlerts();
        events.push(event);
        localStorage.setItem(ALERT_STORAGE_KEY, JSON.stringify(events));
    } catch (error) { console.error('Cannot save stock alert:', error); }
    return event;
}
function checkAllStockItems() {
    const alerts = [];
    for (const item of stockItems) {
        if (item.closingBalance === null || item.closingBalance === undefined || item.closingBalance === '') continue;
        const alert = item.checkLowStock(lowStockThreshold);
        if (alert) alerts.push(saveLowStockAlert(alert));
    }
    return alerts;
}

function parseTallyStockXML(raw) {
    // Tally can emit XML-invalid control characters, including U+0004.
const cleaned = raw
    .replace(/&#(?:x0*4|0*4);/gi, "")
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, "");
        const doc = new DOMParser().parseFromString(cleaned, 'application/xml');
    const error = doc.querySelector('parsererror');
    if (error) throw new Error(`Invalid Tally XML: ${error.textContent.trim().slice(0, 220)}`);
    const status = doc.querySelector('HEADER > STATUS');
    if (status && status.textContent.trim() === '0') throw new Error('Tally rejected stock export');
    if (doc.querySelector('LINEERROR')) throw new Error(doc.querySelector('LINEERROR').textContent.trim());
    return [...doc.querySelectorAll('COLLECTION > STOCKITEM')].map(node => {
        const name = (node.getAttribute('NAME') || node.querySelector('NAME')?.textContent || '').trim();
        const group = (node.querySelector('PARENT')?.textContent || 'Unknown').replace(/[\x00-\x1F]/g, '').trim() || 'Unknown';
        const unit = (node.querySelector('BASEUNITS')?.textContent || 'Unknown').trim() || 'Unknown';
        const balance = (node.querySelector('CLOSINGBALANCE')?.textContent || '').trim();
        const match = balance.match(/-?\d+(?:\.\d+)?/);
        const quantity = match ? Number(match[0]) : null;
        return { name, group, unit, quantity };
    }).filter(item => item.name);
}

async function loadStockItems() {
    const response = await fetch(API, { cache: 'no-store', signal: AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`Tally API returned HTTP ${response.status}`);
    const raw = await response.text();
    const records = parseTallyStockXML(raw);
    const items = records.map(record => new StockItem(record.name, record.unit, record.group, record.quantity, 0));
    stockItems.splice(0, stockItems.length, ...items);
    stockLoaded = true;
    return items;
}

// Ledger display retained as it was; this list is demonstration data.
// Display real ledgers fetched from Tally
if (ledgerBtn) {
    ledgerBtn.addEventListener('click', async () => {
        setMessage('Loading real Tally ledgers...');
        content.replaceChildren();

        try {
            const response = await fetch(
                'http://127.0.0.1:3001/ledgers',
                {
                    cache: 'no-store',
                    signal: AbortSignal.timeout(15000)
                }
            );

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const xml = await response.text();
            const doc = new DOMParser().parseFromString(
                xml,
                'application/xml'
            );

            if (doc.querySelector('parsererror')) {
                throw new Error('Invalid Tally XML');
            }

            const ledgers = [
                ...doc.querySelectorAll('COLLECTION > LEDGER')
            ].map(node => ({
                name: node.getAttribute('NAME') || '',
                balance: node.querySelector('CLOSINGBALANCE')
                    ?.textContent.trim() || '0'
            }));

            content.innerHTML = `
                <h3>Real Tally Ledgers</h3>
                <input
                    type="text"
                    id="ledgerSearch"
                    placeholder="Search Ledger"
                >
                <ul id="ledgerList"></ul>
            `;

            const list = document.getElementById('ledgerList');

            for (const ledger of ledgers) {
                const li = document.createElement('li');

                li.textContent =
                    `${ledger.name} - Balance: ₹${ledger.balance}`;

                list.appendChild(li);
            }

            document.getElementById('ledgerSearch')
                .addEventListener('input', e => {
                    const value = e.target.value.toLowerCase();

                    list.querySelectorAll('li').forEach(item => {
                        item.style.display =
                            item.textContent.toLowerCase().includes(value)
                                ? ''
                                : 'none';
                    });
                });

            setMessage(
                `${ledgers.length} real Tally ledgers loaded successfully`
            );

        } catch (error) {
            console.error(error);
            setMessage(`Ledger loading failed: ${error.message}`);
        }
    });
}
// View real Tally Stock Items and preserve low-stock threshold UI.
if (stockBtn) {
    stockBtn.addEventListener('click', async () => {
        setMessage('Loading stock items from Tally...');
        try {
            await loadStockItems();
        } catch (error) {
            console.error('Tally stock load error:', error);
            stockLoaded = false;
            stockItems.length = 0;
            setMessage(`Unable to load Tally stock items: ${error.message}`);
            content.replaceChildren();
            const p = document.createElement('p');
            p.textContent = 'Could not load stock records from Tally. Check the backend and browser Console.';
            content.appendChild(p);
            return;
        }
        setMessage('Stock Items loaded successfully from Tally');
        content.replaceChildren();
        const heading = document.createElement('h3');
        heading.textContent = 'Stock Item List';
        const list = document.createElement('ul');
        list.id = 'stockList';
        for (const item of stockItems) {
            const li = document.createElement('li');
            const quantity = item.closingBalance === null || item.closingBalance === undefined ? 'Not available' : `${item.closingBalance} ${item.unit}`;
            li.textContent = `${item.name} - ${item.stockGroup} | Stock: ${quantity}`;
            list.appendChild(li);
        }
        if (!stockItems.length) {
            const li = document.createElement('li');
            li.textContent = 'No Stock Items found in Tally.';
            list.appendChild(li);
        }
        content.append(heading, list);
        const settings = document.createElement('div');
        settings.style.cssText = 'margin:20px 0;padding:18px;border:1px solid #ddd;border-radius:10px;background:#f8f9fa;';
        const thresholdLabel = document.createElement('label');
        thresholdLabel.textContent = 'Low-Stock Alert Threshold: ';
        thresholdLabel.htmlFor = 'lowStockThreshold';
        const thresholdInput = document.createElement('input');
        thresholdInput.type = 'number';
        thresholdInput.id = 'lowStockThreshold';
        thresholdInput.min = '0';
        thresholdInput.step = '1';
        thresholdInput.value = lowStockThreshold;
        thresholdLabel.appendChild(thresholdInput);
        const checkBtn = document.createElement('button');
        checkBtn.type = 'button';
        checkBtn.textContent = 'Check Low Stock';
        checkBtn.style.cssText = 'display:block;margin-top:15px;padding:10px 18px;background:#3949ab;color:white;border:none;border-radius:8px;cursor:pointer;';
        const alertOutput = document.createElement('div');
        alertOutput.id = 'lowStockAlerts';
        alertOutput.setAttribute('aria-live', 'polite');
        settings.append(thresholdLabel, checkBtn, alertOutput);
        content.appendChild(settings);
        checkBtn.addEventListener('click', () => {
            const raw = thresholdInput.value.trim();
            const threshold = Number(raw);
            alertOutput.replaceChildren();
            if (!raw || !Number.isFinite(threshold) || threshold < 0) {
                alertOutput.textContent = 'Please enter a valid threshold.';
                return;
            }
            lowStockThreshold = threshold;
            try { localStorage.setItem(THRESHOLD_KEY, String(threshold)); } catch (error) { console.error(error); }
            const alerts = checkAllStockItems();
            if (!alerts.length) {
                const p = document.createElement('p');
                p.textContent = 'No low-stock alerts found (items without balance are skipped).';
                p.style.color = 'green';
                alertOutput.appendChild(p);
                return;
            }
            const title = document.createElement('h3');
            title.textContent = `Low-Stock Alerts (${alerts.length})`;
            alertOutput.appendChild(title);
            for (const alert of alerts) {
                const box = document.createElement('div');
                box.style.cssText = 'background:#fff3e0;color:#8a4500;padding:15px;border:1px solid #fb8c00;border-left:5px solid #ef6c00;border-radius:10px;margin-top:12px;';
                const h = document.createElement('h4');
                h.textContent = 'Low Stock Warning';
                const p = document.createElement('p');
                p.textContent = alert.message;
                box.append(h, p);
                alertOutput.appendChild(box);
            }
            const note = document.createElement('p');
            note.textContent = 'Alerts saved to Event Alert History.';
            alertOutput.appendChild(note);
        });
    });
}

// Create Stock Item: keep working POST route, use PCS consistently.
if (createStockBtn) {
    createStockBtn.addEventListener('click', () => {
        content.innerHTML = `<h3>Create Stock Item</h3><input id="itemName" placeholder="Item Name"><br><br><input id="itemGroup" placeholder="Stock Group"><br><br><label for="itemStock">Opening Stock (optional)</label><br><input id="itemStock" type="number" min="0" step="any" placeholder="Opening Stock"><br><br><button type="button" id="saveStockItem">Save Stock Item</button><div id="stockFeedback" role="status" aria-live="polite"></div>`;
        document.getElementById('saveStockItem').addEventListener('click', async () => {
            const itemName = document.getElementById('itemName').value.trim();
            const itemGroup = document.getElementById('itemGroup').value.trim();
            const rawStock = document.getElementById('itemStock').value.trim();
            const feedback = document.getElementById('stockFeedback');
            const saveButton = document.getElementById('saveStockItem');
            if (!itemName || !itemGroup) { feedback.textContent = 'Error: Item name and group are required'; return; }
            const quantity = rawStock === '' ? 0 : Number(rawStock);
            if (!Number.isFinite(quantity) || quantity < 0) { feedback.textContent = 'Error: Enter valid opening stock'; return; }
            if (stockLoaded && stockItems.some(item => item.name.toLowerCase() === itemName.toLowerCase())) {
                feedback.textContent = 'Item already exists in Tally stock list.';
                return;
            }
            saveButton.disabled = true;
            feedback.textContent = 'Saving stock item to Tally...';
            try {
                const response = await fetch(API, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name: itemName, unit: 'PCS', group: itemGroup, quantity, rate: 0 }),
                    signal: AbortSignal.timeout(15000)
                });
                const result = await response.json();
                if (!response.ok || result.success !== true) throw new Error(result.error || 'Tally save failed');
                feedback.textContent = 'Stock Item saved successfully in Tally!';
                setMessage(`${itemName} saved in Tally successfully`);
                // Fetch again next time View Stock Items is opened, instead of assuming closing balance.
                stockLoaded = false;
            } catch (error) {
                feedback.textContent = `Save failed: ${error.message}`;
                setMessage('Stock Item could not be saved');
            } finally { saveButton.disabled = false; }
        });
    });
}

// Sales Invoice: existing validation UI retained; no unsupported save claim.
// Sales Invoice with real Tally customer selection
if (invoiceBtn) {
    invoiceBtn.addEventListener('click', async () => {
        content.replaceChildren();
        setMessage('Loading customers from Tally...');

        const heading = document.createElement('h3');
        heading.textContent = 'Create Sales Invoice';

        const customerLabel = document.createElement('label');
        customerLabel.textContent = 'Select Customer: ';
        customerLabel.htmlFor = 'invoiceCustomer';

        const customerSelect = document.createElement('select');
        customerSelect.id = 'invoiceCustomer';
        customerSelect.required = true;
        customerSelect.disabled = true;

        const defaultOption = document.createElement('option');
        defaultOption.value = '';
        defaultOption.textContent = 'Loading Tally customers...';
        customerSelect.appendChild(defaultOption);

        const table = document.createElement('table');
        table.innerHTML = `
            <thead>
                <tr>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Rate</th>
                    <th>Amount</th>
                </tr>
            </thead>
            <tbody id="invoiceItems"></tbody>
        `;

        const totalHeading = document.createElement('h3');
        totalHeading.textContent = 'Total: ₹0.00';

        const saveButton = document.createElement('button');
        saveButton.type = 'button';
        saveButton.textContent = 'Create & Save Invoice';
        saveButton.disabled = true;

        const feedback = document.createElement('div');
        feedback.setAttribute('role', 'status');
        feedback.setAttribute('aria-live', 'polite');

        content.append(
            heading,
            customerLabel,
            customerSelect,
            table,
            totalHeading,
            saveButton,
            feedback
        );

        // Fetch actual ledgers from Tally
        try {
            const response = await fetch(
                'http://127.0.0.1:3001/ledgers',
                {
                    cache: 'no-store',
                    signal: AbortSignal.timeout(15000)
                }
            );

            if (!response.ok) {
                throw new Error(`HTTP ${response.status}`);
            }

            const xml = await response.text();

            const doc = new DOMParser().parseFromString(
                xml,
                'application/xml'
            );

            if (doc.querySelector('parsererror')) {
                throw new Error('Invalid Tally XML');
            }

            if (
                doc.querySelector('HEADER > STATUS')
                    ?.textContent.trim() === '0' ||
                doc.querySelector('LINEERROR')
            ) {
                throw new Error('Tally ledger export failed');
            }

            const ledgers = [
                ...doc.querySelectorAll('COLLECTION > LEDGER')
            ]
                .map(node => node.getAttribute('NAME')?.trim())
                .filter(Boolean);

            customerSelect.replaceChildren();

            const chooseOption = document.createElement('option');
            chooseOption.value = '';
            chooseOption.textContent = '-- Select Customer --';
            customerSelect.appendChild(chooseOption);

            for (const name of ledgers) {
                const option = document.createElement('option');
                option.value = name;
                option.textContent = name;
                customerSelect.appendChild(option);
            }

            if (!ledgers.length) {
                throw new Error('No Tally ledgers found');
            }

            customerSelect.disabled = false;
            saveButton.disabled = false;
            setMessage('Select a customer and enter invoice details');

        } catch (error) {
            customerSelect.replaceChildren();
            const option = document.createElement('option');
            option.value = '';
            option.textContent = 'Customers unavailable';
            customerSelect.appendChild(option);
            feedback.textContent =
                `Unable to load Tally customers: ${error.message}`;
            setMessage('Customer loading failed');
        }

        const tbody = table.querySelector('tbody');
        const invoiceRows = [];

        function calculateTotal() {
            let total = 0;
            let valid = true;

            for (const row of invoiceRows) {
                const qtyRaw = row.qtyInput.value.trim();
                const rateRaw = row.rateInput.value.trim();

                const qty = Number(qtyRaw);
                const rate = Number(rateRaw);

                if (
                    !qtyRaw ||
                    !rateRaw ||
                    !Number.isFinite(qty) ||
                    !Number.isFinite(rate) ||
                    qty < 0 ||
                    rate < 0
                ) {
                    row.amountCell.textContent = 'Invalid';
                    valid = false;
                    continue;
                }

                const amount = qty * rate;
                row.amountCell.textContent = `₹${amount.toFixed(2)}`;
                total += amount;
            }

            totalHeading.textContent = valid
                ? `Total: ₹${total.toFixed(2)}`
                : 'Total: Invalid input';

            return valid ? total : null;
        }

        for (const item of stockItems) {
            const tr = document.createElement('tr');

            const nameCell = document.createElement('td');
            nameCell.textContent = item.name;

            const qtyCell = document.createElement('td');
            const qtyInput = document.createElement('input');
            qtyInput.type = 'number';
            qtyInput.min = '0';
            qtyInput.step = 'any';
            qtyInput.value = '0';
            qtyInput.setAttribute(
                'aria-label',
                `${item.name} quantity`
            );
            qtyCell.appendChild(qtyInput);

            const rateCell = document.createElement('td');
            const rateInput = document.createElement('input');
            rateInput.type = 'number';
            rateInput.min = '0';
            rateInput.step = 'any';
            rateInput.value = String(Number(item.rate) || 0);
            rateInput.setAttribute(
                'aria-label',
                `${item.name} rate`
            );
            rateCell.appendChild(rateInput);

            const amountCell = document.createElement('td');
            amountCell.textContent = '₹0.00';

            tr.append(
                nameCell,
                qtyCell,
                rateCell,
                amountCell
            );

            tbody.appendChild(tr);

            invoiceRows.push({
                item,
                qtyInput,
                rateInput,
                amountCell
            });

            qtyInput.addEventListener('input', calculateTotal);
            rateInput.addEventListener('input', calculateTotal);
        }

        calculateTotal();

        if (!stockLoaded) {
            feedback.textContent =
                'Open View Stock Items first to load the latest Tally items.';
        }

        saveButton.addEventListener('click', async () => {
            const partyLedger = customerSelect.value;

            if (!partyLedger) {
                feedback.textContent =
                    'Please select a customer first.';
                return;
            }

            if (!stockLoaded) {
                feedback.textContent =
                    'Please load real Tally stock items first.';
                return;
            }

            const total = calculateTotal();

            if (total === null) {
                feedback.textContent =
                    'Enter valid quantities and rates.';
                return;
            }

            const selectedItems = invoiceRows
                .filter(row => Number(row.qtyInput.value) > 0)
                .map(row => ({
                    name: row.item.name,
                    quantity: Number(row.qtyInput.value),
                    rate: Number(row.rateInput.value)
                }));

            if (selectedItems.length !== 1) {
                feedback.textContent =
                    'Currently only one item per invoice is supported.';
                return;
            }

            const item = selectedItems[0];

            // Existing invoice date retained
            const date = '20261202';

            saveButton.disabled = true;
            feedback.textContent = 'Saving invoice to Tally...';

            try {
                const response = await fetch(
                    'http://localhost:3000/api/tally/sales-invoices',
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            date,
                            partyLedger,
                            salesLedger: 'Sales Accounts',
                            stockItem: item.name,
                            quantity: item.quantity,
                            rate: item.rate,
                            amount: total
                        }),
                        signal: AbortSignal.timeout(15000)
                    }
                );

                const result = await response.json();

                if (!response.ok || result.success !== true) {
                    throw new Error(
                        result.error || 'Invoice save failed'
                    );
                }

                feedback.textContent =
                    `Sales Invoice saved in Tally for ${partyLedger}!`;

                setMessage(
                    `Sales Invoice saved successfully for ${partyLedger}`
                );

            } catch (error) {
                feedback.textContent =
                    `Invoice save failed: ${error.message}`;
            } finally {
                saveButton.disabled = false;
            }
        });
    });
}
// Real Tally Payment / Receipt Integration
if (paymentBtn) {
    paymentBtn.addEventListener('click', async () => {
        content.replaceChildren();
        setMessage('Loading Tally ledgers...');

        const form = document.createElement('form');
        form.innerHTML = `
            <h3>Payment / Receipt Entry</h3>

            <label>Voucher Type</label><br>
            <select id="voucherType">
                <option value="Payment">Payment</option>
                <option value="Receipt">Receipt</option>
            </select><br><br>

            <label>Select Party</label><br>
            <select id="partyLedger" required>
                <option value="">Select Party</option>
            </select><br><br>

            <label>Cash / Bank</label><br>
            <select id="cashBankLedger">
                <option value="Cash">Cash</option>
                <option value="HDFC Bank">HDFC Bank</option>
            </select><br><br>

            <label>Date</label><br>
            <input type="date" id="voucherDate"
                   value="2026-12-02" required><br><br>

            <label>Amount (₹)</label><br>
            <input type="number" id="voucherAmount"
                   min="0.01" step="0.01" required><br><br>

            <button type="submit">Save Transaction</button>
            <p id="paymentFeedback"></p>
        `;

        content.appendChild(form);

        const partySelect = form.querySelector('#partyLedger');
        const feedback = form.querySelector('#paymentFeedback');

        try {
            const response = await fetch(
                'http://127.0.0.1:3001/ledgers'
            );

            if (!response.ok) {
                throw new Error('Unable to fetch ledgers');
            }

            const xml = await response.text();
            const doc = new DOMParser().parseFromString(
                xml,
                'application/xml'
            );

            if (doc.querySelector('parsererror')) {
                throw new Error('Invalid Tally XML');
            }

            const ledgers = [
                ...doc.querySelectorAll('COLLECTION > LEDGER')
            ];

            for (const ledger of ledgers) {
                const name = ledger.getAttribute('NAME');

                if (!name || name === 'Cash' ||
                    name === 'HDFC Bank') continue;

                const option = document.createElement('option');
                option.value = name;
                option.textContent = name;
                partySelect.appendChild(option);
            }

            setMessage('Payment / Receipt form ready');

        } catch (error) {
            feedback.textContent = error.message;
        }

        form.addEventListener('submit', async event => {
            event.preventDefault();

            const voucherType =
                form.querySelector('#voucherType').value;

            const partyLedger = partySelect.value;

            const cashBankLedger =
                form.querySelector('#cashBankLedger').value;

            const date =
                form.querySelector('#voucherDate')
                    .value.replaceAll('-', '');

            const amount =
                Number(form.querySelector('#voucherAmount').value);

            if (!partyLedger || !Number.isFinite(amount) ||
                amount <= 0) {
                feedback.textContent =
                    'Select party and enter valid amount';
                return;
            }

            feedback.textContent = 'Saving to Tally...';

            try {
                const response = await fetch(
                    'http://localhost:3000/api/tally/payment-receipt',
                    {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            date,
                            voucherType,
                            partyLedger,
                            cashBankLedger,
                            amount
                        })
                    }
                );

                const result = await response.json();

                if (!response.ok || result.success !== true) {
                    throw new Error(
                        result.error || 'Save failed'
                    );
                }

                feedback.textContent =
                    `${voucherType} saved successfully in Tally!`;

                setMessage(`${voucherType} saved in Tally`);

            } catch (error) {
                feedback.textContent =
                    `Save failed: ${error.message}`;
            }
        });
    });
}