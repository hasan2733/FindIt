// report.js - Report item page functionality
// Premium overhaul 2026-12-13: fixed clock (12h mapping, AM/PM toggle,
// starts at current time, smooth drag), photo stored as a resized data URL,
// matching runs for found reports too, full validation, double-submit guard.

document.addEventListener('DOMContentLoaded', function() {
    // Date + clock initialise BEFORE the login guard so a logged-out
    // visitor never sees a broken-looking flash (clock "--:--", AM
    // selected, empty date) during the redirect delay.
    const dateInput = document.getElementById('date');
    if (dateInput) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        dateInput.max = `${yyyy}-${mm}-${dd}`;
        if (!dateInput.value) dateInput.value = `${yyyy}-${mm}-${dd}`;
        dateInput.addEventListener('change', () => validateField('date'));
    }
    const resetClock = initializeClockPicker();

    const user = getCurrentUser();
    if (!user) {
        showToast('Please login to report an item.');
        setTimeout(() => window.location.href = 'index.html', 1500);
        return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    const type = urlParams.get('type');
    if (type === 'lost' || type === 'found') {
        document.getElementById(type + 'Radio').checked = true;
    }

    // Edit mode: pre-fill the form from an existing own report (Dashboard > Edit)
    const editId = urlParams.get('edit');
    const editingItem = editId ? getItems().find(i => i.id === editId && i.userId === user.id) : null;
    if (editId && !editingItem) {
        showToast('That report was not found or is not yours.');
        setTimeout(() => window.location.href = 'dashboard.html', 1200);
        return;
    }
    if (editingItem) {
        const setVal = (id, value) => { const el = document.getElementById(id); if (el && value != null) el.value = value; };
        const radio = document.getElementById(editingItem.type + 'Radio');
        if (radio) radio.checked = true;
        setVal('itemName', editingItem.itemName);
        setVal('category', editingItem.category);
        setVal('description', editingItem.description);
        setVal('location', editingItem.location);
        setVal('date', editingItem.date);
        setVal('time', editingItem.time);
        setVal('color', editingItem.color);
        setVal('brand', editingItem.brand);
        setVal('uniqueFeatures', editingItem.uniqueFeatures);
        setVal('contactPref', editingItem.contactPref);
        setVal('identifiable', editingItem.identifiable);
        const submitLabel = document.querySelector('#reportForm button[type="submit"]');
        if (submitLabel) submitLabel.textContent = 'Save Changes';
    }

    setupFormValidation();
    setupPhotoPreview();
    setupCharCounter();

    const form = document.getElementById('reportForm');
    const submitBtn = form.querySelector('button[type="submit"]');
    let submitting = false;

    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        if (submitting) return;
        if (!validateForm()) return;

        const currentUser = getCurrentUser();
        if (!currentUser) {
            showToast('Please login first.');
            return;
        }

        submitting = true;
        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = 'Submitting...';
        }

        try {
            const reportType = document.querySelector('input[name="reportType"]:checked').value;
            const photoFile = document.getElementById('photo').files[0];

            // Store a resized data URL so the photo actually shows on the
            // card / details / dashboard (previously only the file name was
            // saved, which rendered as a broken image everywhere).
            let photoData = null;
            let photoDropped = false;
            if (photoFile) {
                photoData = await processPhoto(photoFile);
                if (!photoData) photoDropped = true;
            }

            const newItem = {
                id: editingItem ? editingItem.id : 'item' + Date.now(),
                type: reportType,
                itemName: document.getElementById('itemName').value.trim(),
                category: document.getElementById('category').value,
                description: document.getElementById('description').value.trim(),
                location: document.getElementById('location').value,
                date: document.getElementById('date').value,
                time: document.getElementById('time').value,
                color: document.getElementById('color').value.trim(),
                brand: document.getElementById('brand').value.trim(),
                uniqueFeatures: document.getElementById('uniqueFeatures').value.trim(),
                contactPref: document.getElementById('contactPref').value,
                identifiable: document.getElementById('identifiable').value.trim(),
                photo: photoData || (editingItem ? editingItem.photo : null),
                status: editingItem && editingItem.status === 'returned' ? 'returned' : reportType,
                userId: currentUser.id,
                createdAt: editingItem ? editingItem.createdAt : new Date().toISOString(),
                matchScore: null
            };

            const items = getItems();
            if (editingItem) {
                const idx = items.findIndex(i => i.id === editingItem.id);
                if (idx >= 0) items[idx] = newItem; else items.push(newItem);
            } else {
                items.push(newItem);
            }

            // Matching runs both ways: a lost report matches found items,
            // and a found report matches existing lost items.
            let matchMessage = '';
            if (reportType === 'lost') {
                const matches = findMatchesForItem(newItem, items);
                if (matches.length > 0) {
                    newItem.bestMatch = matches[0].item.id;
                    newItem.matchScore = matches[0].score;
                    matchMessage = ` We found a potential match (${matches[0].score}%)!`;
                } else {
                    matchMessage = ' We will notify you when a match is found.';
                }
            } else {
                const lostMatches = items
                    .filter(item => item.type === 'lost' && item.status !== 'returned' && item.id !== newItem.id)
                    .map(lostItem => ({ item: lostItem, score: calculateMatchScore(lostItem, newItem) }))
                    .filter(match => match.score >= 40)
                    .sort((a, b) => b.score - a.score);
                if (lostMatches.length > 0) {
                    const best = lostMatches[0];
                    if (!best.item.matchScore || best.score > best.item.matchScore) {
                        best.item.bestMatch = newItem.id;
                        best.item.matchScore = best.score;
                    }
                    matchMessage = ` This may match a lost report (${best.score}%)!`;
                }
            }

            // localStorage quota guard: if the photo makes the save fail,
            // retry without it instead of losing the whole report.
            try {
                setItems(items);
            } catch (storageError) {
                newItem.photo = null;
                photoDropped = true;
                setItems(items);
            }

            showToast(editingItem ? `Report updated!${matchMessage}` : `Report submitted!${matchMessage}`);
            if (photoDropped) {
                setTimeout(() => showToast('Photo was too large to save, so the report was saved without it.'), 600);
            }

            form.reset();
            const preview = document.getElementById('photoPreview');
            preview.classList.remove('visible');
            preview.removeAttribute('src');
            document.getElementById('charCount').textContent = '0 / 500';
            form.querySelectorAll('.form-group.has-error').forEach(group => group.classList.remove('has-error'));
            if (typeof resetClock === 'function') resetClock();
            if (dateInput) {
                const now = new Date();
                dateInput.value = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
            }
            setTimeout(() => window.location.href = 'dashboard.html', 1200);
        } catch (error) {
            submitting = false;
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = 'Submit Report';
            }
            showToast('Something went wrong. Please try again.');
        }
    });
});

// Resize/compress an uploaded photo to a data URL that fits localStorage.
function processPhoto(file) {
    return new Promise((resolve) => {
        if (!file || !file.type.startsWith('image/')) {
            resolve(null);
            return;
        }
        const reader = new FileReader();
        reader.onerror = () => resolve(null);
        reader.onload = function(e) {
            const img = new Image();
            img.onerror = () => resolve(null);
            img.onload = function() {
                try {
                    const maxSize = 800;
                    const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.max(1, Math.round(img.width * scale));
                    canvas.height = Math.max(1, Math.round(img.height * scale));
                    const ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#ffffff';
                    ctx.fillRect(0, 0, canvas.width, canvas.height);
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    let dataUrl = canvas.toDataURL('image/jpeg', 0.8);
                    // Still huge (very detailed photo): shrink once more.
                    if (dataUrl.length > 400000) {
                        dataUrl = canvas.toDataURL('image/jpeg', 0.6);
                    }
                    resolve(dataUrl.length > 600000 ? null : dataUrl);
                } catch (err) {
                    resolve(null);
                }
            };
            img.src = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

const touchedFields = new Set();

function setupFormValidation() {
    const requiredFields = ['itemName', 'category', 'description', 'location', 'date'];
    requiredFields.forEach(id => {
        const el = document.getElementById(id);
        // Errors only appear after the user leaves a field or submits,
        // and clear the moment the field becomes valid again.
        el.addEventListener('blur', () => {
            touchedFields.add(id);
            validateField(id);
        });
        ['input', 'change'].forEach(eventName => {
            el.addEventListener(eventName, () => {
                if (touchedFields.has(id) || el.closest('.form-group').classList.contains('has-error')) {
                    validateField(id);
                }
            });
        });
    });
}

function validateField(fieldId) {
    const el = document.getElementById(fieldId);
    const group = el.closest('.form-group');
    const errorEl = group.querySelector('.form-error');
    let isValid = true;
    let message = '';

    if (el.hasAttribute('required') && !el.value.trim()) {
        isValid = false;
        message = 'This field is required.';
    }

    const timeGroup = document.querySelector('.time-group');
    const timeError = document.getElementById('timeError');
    if (fieldId === 'date' && el.value) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const selectedDate = new Date(`${el.value}T00:00:00`);
        if (selectedDate > today) {
            isValid = false;
            message = 'Date cannot be in the future.';
        } else {
            const timeValue = document.getElementById('time')?.value || '00:00';
            const selected = new Date(`${el.value}T${timeValue}:00`);
            if (!Number.isNaN(selected.getTime()) && selected > new Date()) {
                // Blame the clock, not the (correctly filled) date field.
                isValid = false;
                if (timeGroup) timeGroup.classList.add('has-error');
                if (timeError) timeError.textContent = 'That time is still in the future. Pick an earlier time, or an earlier date.';
                group.classList.remove('has-error');
                if (errorEl) errorEl.textContent = '';
                return false;
            }
        }
    }
    if (fieldId === 'date' && isValid) {
        if (timeGroup) timeGroup.classList.remove('has-error');
        if (timeError) timeError.textContent = '';
    }

    if (fieldId === 'description' && el.value.length > 500) {
        isValid = false;
        message = 'Description must be 500 characters or less.';
    }

    group.classList.toggle('has-error', !isValid);
    if (errorEl) errorEl.textContent = message;

    return isValid;
}

function validateForm() {
    const fields = ['itemName', 'category', 'description', 'location', 'date'];
    // Validate every field (no short-circuit) so all errors show at once,
    // then focus the first invalid one.
    fields.forEach(id => touchedFields.add(id));
    const results = fields.map(id => ({ id, valid: validateField(id) }));
    const firstInvalid = results.find(result => !result.valid);
    if (firstInvalid) {
        const el = document.getElementById(firstInvalid.id);
        el.focus();
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return false;
    }
    return true;
}

function setupPhotoPreview() {
    const photoInput = document.getElementById('photo');
    const preview = document.getElementById('photoPreview');

    photoInput.addEventListener('change', function() {
        const file = this.files[0];
        if (!file) {
            preview.classList.remove('visible');
            preview.removeAttribute('src');
            return;
        }
        if (!file.type.startsWith('image/')) {
            showToast('Please choose an image file.');
            this.value = '';
            preview.classList.remove('visible');
            preview.removeAttribute('src');
            return;
        }

        const reader = new FileReader();
        reader.onload = function(e) {
            preview.src = e.target.result;
            preview.classList.add('visible');
        };
        reader.readAsDataURL(file);
    });
}

function setupCharCounter() {
    const textarea = document.getElementById('description');
    const counter = document.getElementById('charCount');

    textarea.addEventListener('input', () => {
        const len = textarea.value.length;
        counter.textContent = `${len} / 500`;
        counter.classList.toggle('near-limit', len > 450);
    });
}

// ===== Circular clock picker =====
// One full circle = 12 hours, so the hands land exactly where you click
// (3 o'clock = 3:15-ish position of the hour hand, minute hand follows).
// AM/PM is chosen with the toggle pills or by typing "9:41 AM".
// Starts at the current local time. Returns a reset() function.
function initializeClockPicker() {
    const clock = document.getElementById('circularClock');
    const hiddenInput = document.getElementById('time');
    const hourHand = document.getElementById('clockHourHand');
    const minuteHand = document.getElementById('clockMinuteHand');
    const digital = document.getElementById('clockDigital');
    const timeEntry = document.getElementById('timeEntry');
    const amBtn = document.getElementById('amBtn');
    const pmBtn = document.getElementById('pmBtn');

    if (!clock || !hiddenInput || !hourHand || !minuteHand || !digital || !timeEntry) {
        return null;
    }

    const now = new Date();
    let currentMinutes = now.getHours() * 60 + now.getMinutes();
    let visualMinutes = currentMinutes % 720;
    let animationFrameId = null;
    let dragging = false;

    function createClockTicks() {
        const ticks = clock.querySelector('#clockTicks');
        if (!ticks || ticks.childElementCount > 0) return;

        const namespace = 'http://www.w3.org/2000/svg';
        for (let index = 0; index < 60; index += 1) {
            const angle = (index * 6 - 90) * Math.PI / 180;
            const isMajor = index % 5 === 0;
            const outerRadius = 84;
            const innerRadius = isMajor ? 75 : 80;
            const tick = document.createElementNS(namespace, 'line');
            tick.setAttribute('x1', String(100 + Math.cos(angle) * outerRadius));
            tick.setAttribute('y1', String(100 + Math.sin(angle) * outerRadius));
            tick.setAttribute('x2', String(100 + Math.cos(angle) * innerRadius));
            tick.setAttribute('y2', String(100 + Math.sin(angle) * innerRadius));
            tick.setAttribute('class', `clock-tick ${isMajor ? 'major' : 'minor'}`);
            ticks.appendChild(tick);
        }
    }

    function formatInputTime(minutes) {
        const hour = Math.floor(minutes / 60) % 24;
        const minute = minutes % 60;
        return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    }

    function formatDisplayTime(minutes) {
        const hour24 = Math.floor(minutes / 60) % 24;
        const minute = minutes % 60;
        const suffix = hour24 >= 12 ? 'PM' : 'AM';
        const hour12 = ((hour24 + 11) % 12) + 1;
        return `${hour12}:${String(minute).padStart(2, '0')} ${suffix}`;
    }

    function renderClockHands(minutes12) {
        const hourAngle = (minutes12 / 60) * 30;
        const minuteAngle = (minutes12 % 60) * 6;
        hourHand.setAttribute('x2', String(100 + Math.cos((hourAngle - 90) * Math.PI / 180) * 52));
        hourHand.setAttribute('y2', String(100 + Math.sin((hourAngle - 90) * Math.PI / 180) * 52));
        minuteHand.setAttribute('x2', String(100 + Math.cos((minuteAngle - 90) * Math.PI / 180) * 74));
        minuteHand.setAttribute('y2', String(100 + Math.sin((minuteAngle - 90) * Math.PI / 180) * 74));
    }

    // Single source of truth: state, hidden input, digital readout, typed
    // entry, AM/PM pills and ARIA all update together, immediately.
    function syncClockUI() {
        hiddenInput.value = formatInputTime(currentMinutes);
        digital.textContent = formatDisplayTime(currentMinutes);
        if (document.activeElement !== timeEntry) {
            timeEntry.value = formatDisplayTime(currentMinutes);
        }
        const isPM = currentMinutes >= 720;
        if (amBtn && pmBtn) {
            amBtn.classList.toggle('active', !isPM);
            pmBtn.classList.toggle('active', isPM);
            amBtn.setAttribute('aria-pressed', String(!isPM));
            pmBtn.setAttribute('aria-pressed', String(isPM));
        }
        clock.setAttribute('aria-valuenow', String(currentMinutes));
        clock.setAttribute('aria-valuetext', formatDisplayTime(currentMinutes));
        // Keep the date+time future check honest while the clock moves.
        const dateGroup = document.getElementById('date')?.closest('.form-group');
        const timeGroup = document.querySelector('.time-group');
        if ((dateGroup && dateGroup.classList.contains('has-error')) ||
            (timeGroup && timeGroup.classList.contains('has-error'))) {
            validateField('date');
        }
    }

    function setTime(minutes, animate = false) {
        currentMinutes = ((Math.round(minutes) % 1440) + 1440) % 1440;
        syncClockUI();

        const targetVisual = currentMinutes % 720;
        if (!animate || dragging) {
            if (animationFrameId) cancelAnimationFrame(animationFrameId);
            animationFrameId = null;
            visualMinutes = targetVisual;
            renderClockHands(visualMinutes);
            return;
        }

        const startVisual = visualMinutes;
        const delta = ((targetVisual - startVisual + 360 + 720) % 720) - 360;
        const duration = 380;
        const startTime = performance.now();
        if (animationFrameId) cancelAnimationFrame(animationFrameId);

        function animateHands(frameTime) {
            const progress = Math.min((frameTime - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            visualMinutes = ((startVisual + delta * eased) % 720 + 720) % 720;
            renderClockHands(visualMinutes);
            if (progress < 1) {
                animationFrameId = requestAnimationFrame(animateHands);
            } else {
                animationFrameId = null;
                visualMinutes = targetVisual;
                renderClockHands(visualMinutes);
            }
        }
        animationFrameId = requestAnimationFrame(animateHands);
    }

    function getPointerAngle(clientX, clientY) {
        const rect = clock.querySelector('.clock-svg').getBoundingClientRect();
        const dx = clientX - (rect.left + rect.width / 2);
        const dy = clientY - (rect.top + rect.height / 2);
        return (Math.atan2(dy, dx) * 180 / Math.PI + 450) % 360;
    }

    // Angle -> time on a 12-hour dial, snapped to 5 minutes, keeping the
    // currently selected AM/PM half of the day.
    function timeFromPointer(clientX, clientY) {
        const angle = getPointerAngle(clientX, clientY);
        const minutes12 = (Math.round((angle / 360 * 720) / 5) * 5) % 720;
        const halfDayOffset = currentMinutes >= 720 ? 720 : 0;
        return halfDayOffset + minutes12;
    }

    function parseEnteredTime(value) {
        const match = value.trim().match(/^(\d{1,2})(?::([0-5]\d))?\s*(AM|PM)$/i);
        if (!match) return null;
        const hour = Number(match[1]);
        const minute = match[2] ? Number(match[2]) : 0;
        if (hour < 1 || hour > 12) return null;
        const isPM = match[3].toUpperCase() === 'PM';
        return ((hour % 12) + (isPM ? 12 : 0)) * 60 + minute;
    }

    function commitEnteredTime() {
        if (!timeEntry.value.trim()) {
            timeEntry.value = formatDisplayTime(currentMinutes);
            return;
        }
        const enteredMinutes = parseEnteredTime(timeEntry.value);
        if (enteredMinutes === null) {
            timeEntry.setCustomValidity('Enter a time like 9:41 AM or 2:05 PM.');
            timeEntry.reportValidity();
            return;
        }
        timeEntry.setCustomValidity('');
        setTime(enteredMinutes, true);
        timeEntry.value = formatDisplayTime(currentMinutes);
    }

    timeEntry.addEventListener('input', () => timeEntry.setCustomValidity(''));
    timeEntry.addEventListener('change', commitEnteredTime);
    timeEntry.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            event.preventDefault();
            commitEnteredTime();
            timeEntry.blur();
        }
    });
    timeEntry.addEventListener('blur', commitEnteredTime);

    if (amBtn && pmBtn) {
        amBtn.addEventListener('click', () => setTime(currentMinutes % 720, true));
        pmBtn.addEventListener('click', () => setTime((currentMinutes % 720) + 720, true));
    }

    clock.addEventListener('pointerdown', (event) => {
        event.preventDefault();
        dragging = true;
        clock.classList.add('dragging');
        try { clock.setPointerCapture(event.pointerId); } catch (err) { /* older browsers */ }
        setTime(timeFromPointer(event.clientX, event.clientY), false);
    });
    clock.addEventListener('pointermove', (event) => {
        if (!dragging) return;
        setTime(timeFromPointer(event.clientX, event.clientY), false);
    });
    function stopDrag() {
        dragging = false;
        clock.classList.remove('dragging');
    }
    clock.addEventListener('pointerup', stopDrag);
    clock.addEventListener('pointercancel', stopDrag);

    clock.addEventListener('keydown', (event) => {
        const step = event.shiftKey ? 15 : 5;
        if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
            event.preventDefault();
            setTime(currentMinutes + step, true);
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
            event.preventDefault();
            setTime(currentMinutes - step, true);
        } else if (event.key === 'PageUp') {
            event.preventDefault();
            setTime(currentMinutes + 60, true);
        } else if (event.key === 'PageDown') {
            event.preventDefault();
            setTime(currentMinutes - 60, true);
        }
    });

    createClockTicks();
    setTime(currentMinutes, false);

    return function resetClock() {
        const resetNow = new Date();
        setTime(resetNow.getHours() * 60 + resetNow.getMinutes(), false);
    };
}
