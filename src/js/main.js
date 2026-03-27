// ===== AUTO FORMAT NUMBER INPUT =====
function formatNumberInput(input) {
    input.addEventListener('input', function () {
        const raw = this.value.replace(/[^0-9]/g, '');
        if (raw === '') { this.value = ''; return; }
        this.value = Number(raw).toLocaleString('vi-VN');
    });
}

function parseFormattedNumber(id) {
    const val = document.getElementById(id)?.value ?? '';
    return parseFloat(val.replace(/\./g, '').replace(/,/g, '.')) || 0;
}

document.addEventListener('DOMContentLoaded', function () {
    const ids = ['inputSalary', 'inputKW'];
    ids.forEach(id => {
        const el = document.getElementById(id);
        if (el) formatNumberInput(el);
    });
});

// ===== HELPER =====
function showResult(id, html, isError = false) {
    const box = document.getElementById(id);
    if (!box) return;
    box.innerHTML = html;
    box.classList.remove('hidden', 'result-error');
    if (isError) box.classList.add('result-error');
}

function fmtVND(n) {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n);
}

function fmtUSD(n) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

// ===== BÀI 1: TUYỂN SINH =====
function manageAdmission() {
    const threshold = parseFloat(document.getElementById('inputScore1').value);
    const location  = parseFloat(document.getElementById('selLocation').value);
    const category  = parseFloat(document.getElementById('selUser').value);
    const s1 = parseFloat(document.getElementById('inputScore2').value);
    const s2 = parseFloat(document.getElementById('inputScore3').value);
    const s3 = parseFloat(document.getElementById('inputScore4').value);

    if (isNaN(threshold) || isNaN(s1) || isNaN(s2) || isNaN(s3)) {
        showResult('result1', '⚠️ Vui lòng nhập đầy đủ thông tin.', true);
        return;
    }
    if (s1 < 0 || s1 > 10 || s2 < 0 || s2 > 10 || s3 < 0 || s3 > 10) {
        showResult('result1', '⚠️ Điểm mỗi môn phải từ 0 đến 10.', true);
        return;
    }

    if (s1 === 0 || s2 === 0 || s3 === 0) {
        showResult('result1', '❌ Trượt — có môn đạt 0 điểm, tự động không đủ điều kiện.', true);
        return;
    }

    const total = s1 + s2 + s3 + location + category;
    const passed = total >= threshold;

    showResult(
        'result1',
        `📊 Tổng điểm: <b>${(s1 + s2 + s3).toFixed(1)}</b> + ưu tiên <b>${(location + category).toFixed(1)}</b> = <b>${total.toFixed(1)}</b><br>
         ${passed
            ? '✅ <b>Đậu</b> — đủ điều kiện trúng tuyển!'
            : '❌ <b>Trượt</b> — không đủ điểm xét tuyển.'}`,
        !passed
    );
}

// ===== BÀI 2: TIỀN ĐIỆN =====
function calcElecBill() {
    const name = document.getElementById('inputName').value.trim();
    const kw   = parseFormattedNumber('inputKW');

    if (!name) {
        showResult('result2', '⚠️ Vui lòng nhập tên khách hàng.', true);
        return;
    }
    if (!kw || kw < 0) {
        showResult('result2', '⚠️ Vui lòng nhập số kW hợp lệ.', true);
        return;
    }

    let bill = 0;
    if (kw <= 50)        bill = kw * 500;
    else if (kw <= 100)  bill = 50 * 500 + (kw - 50) * 650;
    else if (kw <= 200)  bill = 50 * 500 + 50 * 650 + (kw - 100) * 850;
    else if (kw <= 350)  bill = 50 * 500 + 50 * 650 + 100 * 850 + (kw - 200) * 1100;
    else                 bill = 50 * 500 + 50 * 650 + 100 * 850 + 150 * 1100 + (kw - 350) * 1300;

    showResult(
        'result2',
        `💡 Khách hàng: <b>${name}</b><br>
         Số kW tiêu thụ: <b>${kw} kW</b><br>
         Tiền điện phải trả: <b>${fmtVND(bill)}</b>`
    );
}

// ===== BÀI 3: THUẾ TNCN =====
function calcTax() {
    const name       = document.getElementById('inputName2').value.trim();
    const income     = parseFormattedNumber('inputSalary');
    const dependents = parseInt(document.getElementById('inputUser').value) || 0;

    if (!name) {
        showResult('result3', '⚠️ Vui lòng nhập tên.', true);
        return;
    }
    if (!income || income < 0) {
        showResult('result3', '⚠️ Vui lòng nhập thu nhập hợp lệ.', true);
        return;
    }

    // Giảm trừ theo đề: bản thân 4tr, người phụ thuộc 1.6tr/người
    const deduction = 4_000_000 + dependents * 1_600_000;
    const taxable   = Math.max(0, income - deduction);

    let tax = 0;
    const brackets = [
        [60_000_000,  0.05],
        [60_000_000,  0.10],
        [90_000_000,  0.15],
        [174_000_000, 0.20],
        [240_000_000, 0.25],
        [336_000_000, 0.30],
        [Infinity,    0.35],
    ];

    let remaining = taxable;
    for (const [limit, rate] of brackets) {
        if (remaining <= 0) break;
        const portion = Math.min(remaining, limit);
        tax += portion * rate;
        remaining -= portion;
    }

    showResult(
        'result3',
        `👤 Tên: <b>${name}</b><br>
         Thu nhập năm: <b>${fmtVND(income)}</b><br>
         Giảm trừ: <b>${fmtVND(deduction)}</b> (bản thân + ${dependents} người phụ thuộc)<br>
         Thu nhập chịu thuế: <b>${fmtVND(taxable)}</b><br>
         Thuế TNCN phải nộp: <b>${fmtVND(tax)}</b>`
    );
}

// ===== BÀI 4: TIỀN CÁP =====
function toggleConnectInput() {
    const type  = document.getElementById('selCustomer').value;
    const group = document.getElementById('connectGroup');
    if (type === 'company') {
        group.classList.remove('hidden');
    } else {
        group.classList.add('hidden');
    }
}

function tinhTienCap() {
    const type     = document.getElementById('selCustomer').value;
    const id       = document.getElementById('inputID').value.trim();
    const channels = parseInt(document.getElementById('inputChanel').value) || 0;
    const connects = parseInt(document.getElementById('inputConnect')?.value) || 0;

    if (!type) {
        showResult('result4', '⚠️ Vui lòng chọn loại khách hàng.', true);
        return;
    }
    if (!id) {
        showResult('result4', '⚠️ Vui lòng nhập mã khách hàng.', true);
        return;
    }

    let total = 0;
    let detail = '';

    if (type === 'user') {
        const base    = 4.5;
        const premium = 20.5;
        const chanFee = channels * 7.5;
        total = base + premium + chanFee;
        detail = `Phí cơ bản: <b>$${base}</b> | Gói premium: <b>$${premium}</b> | ${channels} kênh: <b>$${chanFee}</b>`;
    } else {
        const base      = 15;
        const premium   = 75;
        const chanFee   = channels * 50;
        const extraConn = Math.max(0, connects - 10) * 5;
        total = base + premium + chanFee + extraConn;
        detail = `Phí cơ bản: <b>$${base}</b> | Gói premium: <b>$${premium}</b> | ${channels} kênh: <b>$${chanFee}</b> | Kết nối thêm: <b>$${extraConn}</b>`;
    }

    showResult(
        'result4',
        `📡 Mã KH: <b>${id}</b> (${type === 'user' ? 'Nhà dân' : 'Doanh nghiệp'})<br>
         ${detail}<br>
         Tổng phí: <b>${fmtUSD(total)}</b>`
    );
}
