// app.js - Shared functionality: auth, navigation, toast, smart matching

document.addEventListener('DOMContentLoaded', function() {
    initializeData();
    updateAllMatchScores();
    setupAuthUI();
    setupHamburger();
    setupAuthModal();
    updateNavAuth();
});

// ===== CATEGORY ICONS & ITEM CARDS =====
// Inline SVG icons (stroke style). Previously this returned a single
// category initial ("E", "B", "D"...), which showed up as a stray letter
// next to every item title — e.g. "D ID Card", "K Car Keys".
function getCategoryIcon(category) {
    const paths = {
        'Electronics': '<rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M11 18.5h2"/>',
        'Documents': '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><path d="M9 13h6M9 17h6"/>',
        'Accessories': '<circle cx="12" cy="12" r="5"/><path d="M12 7V3.5M12 20.5V17M9.5 3.5h5M9.5 20.5h5"/>',
        'Bags': '<path d="M5 8h14l-1.2 12a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M8.5 10V6.5a3.5 3.5 0 0 1 7 0V10"/>',
        'Keys': '<circle cx="8" cy="15.5" r="4.5"/><path d="M11.2 12.3 20 3.5M16.5 7l3 3M13.8 9.7l2.2 2.2"/>',
        'Other': '<path d="M12 3 3.5 7.5v9L12 21l8.5-4.5v-9z"/><path d="M3.5 7.5 12 12l8.5-4.5M12 12v9"/>'
    };
    const body = paths[category] || paths['Other'];
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (ch) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
}

function formatCardDate(dateValue) {
    if (!dateValue) return '';
    const parsed = new Date(`${dateValue}T00:00:00`);
    if (Number.isNaN(parsed.getTime())) return String(dateValue);
    return parsed.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

const CARD_ICONS = {
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-5.6-7-11a7 7 0 0 1 14 0c0 5.4-7 11-7 11z"/><circle cx="12" cy="10" r="2.8"/></svg>',
    calendar: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg>',
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13.5 5.5 20 12l-6.5 6.5"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 12.5 9.5 17.5 19.5 6.5"/></svg>'
};

function createItemCard(item) {
    const card = document.createElement('article');
    const typeClass = item.type === 'lost' ? 'lost' : 'found';
    const statusText = item.status === 'returned' ? 'RETURNED' : item.type.toUpperCase();
    const statusClass = item.status === 'returned' ? 'returned' : typeClass;
    card.className = `item-card item-card--${statusClass}`;
    const matchBadge = item.matchScore && item.matchScore >= 40
        ? `<span class="match-badge">${escapeHtml(item.matchScore)}% match</span>`
        : '';
    const media = item.photo
        ? `<img src="${escapeHtml(item.photo)}" alt="${escapeHtml(item.itemName)}" class="item-card-photo" loading="lazy">`
        : `<span class="item-card-placeholder">${getCategoryIcon(item.category)}</span>`;

    card.innerHTML = `
        <div class="item-card-media">
            ${media}
            <span class="item-type ${statusClass}">${statusText}</span>
            ${matchBadge}
        </div>
        <div class="item-card-content">
            <div class="item-card-title-row">
                <h3>${escapeHtml(item.itemName)}</h3>
                <span class="item-card-category">${getCategoryIcon(item.category)}${escapeHtml(item.category)}</span>
            </div>
            <p class="item-card-meta">${CARD_ICONS.pin}<span>${escapeHtml(item.location)}</span></p>
            <p class="item-card-meta item-card-date">${CARD_ICONS.calendar}<span>${escapeHtml(formatCardDate(item.date))}</span></p>
            <a href="details.html?id=${encodeURIComponent(item.id)}" class="btn btn-outline item-card-btn">View Details ${CARD_ICONS.arrow}</a>
        </div>
    `;
    return card;
}

// ===== NAV AUTH UI =====
function setupAuthUI() {
    const navAuth = document.getElementById('navAuth');
    if (!navAuth) return;
    const currentUser = getCurrentUser();
    if (currentUser) {
        navAuth.innerHTML = `
            <span class="nav-user-label">Signed in as <strong>${escapeHtml(currentUser.name)}</strong></span>
            <button class="btn btn-outline nav-logout-btn" id="logoutBtn">Logout</button>
        `;
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function() {
                clearCurrentUser();
                window.location.reload();
            });
        }
    } else {
        navAuth.innerHTML = `
            <button class="btn btn-outline" id="loginBtn">Login</button>
            <button class="btn btn-primary" id="signupBtn">Sign Up</button>
        `;
        document.getElementById('loginBtn')?.addEventListener('click', () => openAuthModal('login'));
        document.getElementById('signupBtn')?.addEventListener('click', () => openAuthModal('signup'));
    }
}

function updateNavAuth() {
    setupAuthUI();
}

// ===== HAMBURGER =====
function setupHamburger() {
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('navLinks');
    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('active');
            hamburger.setAttribute('aria-expanded', String(isOpen));
            hamburger.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
        });
    }
}

// ===== AUTH MODAL =====
let authMode = 'login'; // 'login' or 'signup'
let lastAuthTrigger = null;

function closeAuthModal() {
    const modal = document.getElementById('authModal');
    if (!modal) return;
    modal.style.display = 'none';
    if (lastAuthTrigger && typeof lastAuthTrigger.focus === 'function') {
        lastAuthTrigger.focus();
    }
    lastAuthTrigger = null;
}

function openAuthModal(mode = 'login') {
    authMode = mode;
    const modal = document.getElementById('authModal');
    if (!modal) return;
    if (modal.style.display !== 'flex') {
        lastAuthTrigger = document.activeElement;
    }
    modal.style.display = 'flex';
    document.getElementById('authModalTitle').textContent = mode === 'login' ? 'Welcome Back' : 'Create Account';
    document.getElementById('authModalSubtitle').textContent = mode === 'login' ? 'Sign in to continue' : 'Join FindIt to report items';
    document.getElementById('authNameField').style.display = mode === 'signup' ? 'block' : 'none';
    document.getElementById('authSubmitBtn').textContent = mode === 'login' ? 'Sign In' : 'Sign Up';
    document.getElementById('authToggleText').innerHTML = mode === 'login' 
        ? 'New here? <a href="#" id="authToggleLink">Create an account</a>' 
        : 'Already have an account? <a href="#" id="authToggleLink">Sign in</a>';
    document.getElementById('authToggleLink')?.addEventListener('click', function(e) {
        e.preventDefault();
        openAuthModal(mode === 'login' ? 'signup' : 'login');
    });
}

function setupAuthModal() {
    const modal = document.getElementById('authModal');
    const closeBtn = document.getElementById('authModalClose');
    const form = document.getElementById('authForm');
    if (!modal || !form) return;

    closeBtn.addEventListener('click', closeAuthModal);
    window.addEventListener('click', (e) => {
        if (e.target === modal) closeAuthModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.style.display === 'flex') {
            closeAuthModal();
        }
    });

    // Show/hide password toggle (works in both sign-in and sign-up modes)
    const passwordInput = document.getElementById('authPassword');
    if (passwordInput && !document.getElementById('authPasswordToggle')) {
        const toggle = document.createElement('button');
        toggle.type = 'button';
        toggle.id = 'authPasswordToggle';
        toggle.className = 'btn btn-outline btn-sm';
        toggle.textContent = 'Show';
        toggle.setAttribute('aria-label', 'Show password');
        toggle.setAttribute('aria-pressed', 'false');
        toggle.style.marginTop = '0.4rem';
        toggle.addEventListener('click', function() {
            const showing = passwordInput.type === 'text';
            passwordInput.type = showing ? 'password' : 'text';
            toggle.textContent = showing ? 'Show' : 'Hide';
            toggle.setAttribute('aria-label', showing ? 'Show password' : 'Hide password');
            toggle.setAttribute('aria-pressed', String(!showing));
            passwordInput.focus();
        });
        passwordInput.insertAdjacentElement('afterend', toggle);
    }

    form.addEventListener('submit', function(e) {
        e.preventDefault();
        const email = document.getElementById('authEmail').value;
        const password = document.getElementById('authPassword').value;
        const name = document.getElementById('authName').value;

        let users = getUsers();
        if (authMode === 'signup') {
            if (password.length < 6) {
                showToast('Password must be at least 6 characters.');
                return;
            }
            // Check if user exists
            const existing = users.find(u => u.email === email);
            if (existing) {
                showToast('User already exists. Please login.');
                return;
            }
            const newUser = {
                id: 'user' + Date.now(),
                name: name || email.split('@')[0],
                email,
                password
            };
            users.push(newUser);
            setUsers(users);
            setCurrentUser(newUser);
            showToast('Account created successfully!');
            modal.style.display = 'none';
            updateNavAuth();
        } else {
            // login
            const user = users.find(u => u.email === email && u.password === password);
            if (user) {
                setCurrentUser(user);
                showToast('Welcome back, ' + user.name + '!');
                modal.style.display = 'none';
                updateNavAuth();
            } else {
                showToast('Invalid credentials. Please try again.');
            }
        }
    });

    // Setup auth toggle link
    document.getElementById('authToggleLink')?.addEventListener('click', function(e) {
        e.preventDefault();
        openAuthModal(authMode === 'login' ? 'signup' : 'login');
    });
}

// ===== TOAST =====
function showToast(message) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// ===== SMART MATCHING =====
function calculateMatchScore(lostItem, foundItem) {
    let score = 0;
    const totalWeight = 100;

    // Category match (20%)
    if (lostItem.category && foundItem.category && lostItem.category.toLowerCase() === foundItem.category.toLowerCase()) {
        score += 20;
    }

    // Color match (20%)
    if (lostItem.color && foundItem.color && lostItem.color.toLowerCase() === foundItem.color.toLowerCase()) {
        score += 20;
    }

    // Location match (25%)
    if (lostItem.location && foundItem.location) {
        const loc1 = lostItem.location.toLowerCase();
        const loc2 = foundItem.location.toLowerCase();
        if (loc1 === loc2) {
            score += 25;
        } else if (loc1.includes(loc2) || loc2.includes(loc1)) {
            score += 15;
        }
    }

    // Date similarity (20%)
    if (lostItem.date && foundItem.date) {
        const date1 = new Date(lostItem.date);
        const date2 = new Date(foundItem.date);
        const diffDays = Math.abs((date1 - date2) / (1000 * 60 * 60 * 24));
        if (diffDays <= 1) score += 20;
        else if (diffDays <= 3) score += 15;
        else if (diffDays <= 7) score += 10;
    }

    // Keyword similarity (15%) - compare item names and descriptions
    const text1 = (lostItem.itemName + ' ' + lostItem.description).toLowerCase();
    const text2 = (foundItem.itemName + ' ' + foundItem.description).toLowerCase();
    const words1 = text1.split(/\W+/).filter(w => w.length > 2);
    const words2 = text2.split(/\W+/).filter(w => w.length > 2);
    const common = words1.filter(w => words2.includes(w));
    if (common.length > 0) {
        score += Math.min(15, common.length * 3);
    }

    return Math.min(score, 100);
}

// Find potential matches for a given lost item among found items
function findMatchesForItem(lostItem, allItems) {
    const foundItems = allItems.filter(item => item.type === 'found' && item.status !== 'returned');
    const matches = [];
    foundItems.forEach(foundItem => {
        const score = calculateMatchScore(lostItem, foundItem);
        if (score >= 40) { // threshold
            matches.push({
                item: foundItem,
                score: score
            });
        }
    });
    matches.sort((a, b) => b.score - a.score);
    return matches;
}

// Update all match scores in the data (could be called periodically)
function updateAllMatchScores() {
    const items = getItems();
    const lostItems = items.filter(item => item.type === 'lost' && item.status !== 'returned');
    lostItems.forEach(lostItem => {
        const matches = findMatchesForItem(lostItem, items);
        if (matches.length > 0) {
            lostItem.bestMatch = matches[0].item.id;
            lostItem.matchScore = matches[0].score;
        } else {
            lostItem.bestMatch = null;
            lostItem.matchScore = null;
        }
    });
    setItems(items);
}