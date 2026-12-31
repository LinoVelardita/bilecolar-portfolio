/* ==========================================================================
   BILECOLAR PORTFOLIO - APPLICATION CONTROLLER & ROUTER
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // State Store
    const AppState = {
        allWorks: [],
        bioData: null,
        currentSection: 'home',
        currentWorksTab: 'all'
    };

    // DOM Elements
    const views = {
        home: document.getElementById('view-home'),
        about: document.getElementById('view-about'),
        works: document.getElementById('view-works'),
        workDetail: document.getElementById('view-work-detail'),
        agenda: document.getElementById('view-agenda'),
        contacts: document.getElementById('view-contacts')
    };

    const worksOverlay = document.getElementById('works-overlay');
    const mobileMenuOverlay = document.getElementById('mobile-menu-overlay');
    const hamburgerBtn = document.getElementById('hamburger-btn');
    const searchModal = document.getElementById('search-modal');
    const searchInput = document.getElementById('search-input');
    const searchResults = document.getElementById('search-results');
    const bgVideo = document.getElementById('bg-video');
    const bgPoster = document.getElementById('bg-poster');

    function slugify(text) {
        return (text || '')
            .toLowerCase()
            .replace(/’/g, '')
            .replace(/'/g, '')
            .replace(/#/g, '')
            .replace(/\./g, '')
            .replace(/…/g, '')
            .trim()
            .replace(/\s+/g, '-');
    }

    function findWorkBySlug(slug) {
        if (!slug || !AppState.allWorks) return null;
        const normalized = slug.toLowerCase().trim();
        return AppState.allWorks.find(w => {
            const wSlug = (w.slug || slugify(w.title)).toLowerCase();
            if (wSlug === normalized) return true;
            if (normalized === 'sinestesia' && wSlug.includes('sinestesia')) return true;
            if (normalized === 'learning' && wSlug.includes('learning')) return true;
            if (normalized === 'tempo-reale' && wSlug.includes('tempo-reale')) return true;
            return false;
        });
    }

    /* --------------------------------------------------------------------------
       1. ROUTING & NAVIGATION
       -------------------------------------------------------------------------- */
    // Mark the menu items of the current section (desktop nav, mobile menu and Works menu).
    // style.css makes them blink softly. The home page has no marked item.
    function markCurrentSection(route, worksTab) {
        document.querySelectorAll('.nav-link, .overlay-nav-link').forEach(link => {
            const target = (link.getAttribute('href') || '').replace('#', '');
            const isCurrent = route !== 'home' &&
                (target === route || (!!worksTab && target === `works/${worksTab}`));
            if (isCurrent) link.setAttribute('aria-current', 'page');
            else link.removeAttribute('aria-current');
        });
    }

    function handleRouteChange() {
        const hash = window.location.hash.replace('#', '') || 'home';
        const parts = hash.split('/');
        const mainRoute = parts[0];
        const subRoute = parts[1] || '';

        // Close overlays on navigation
        closeAllOverlays();

        // Check for dedicated work detail page: #works/{slug}
        if (mainRoute === 'works' && subRoute) {
            const work = findWorkBySlug(subRoute);
            if (work) {
                Object.keys(views).forEach(key => {
                    if (views[key]) {
                        views[key].classList.remove('active-view');
                    }
                });
                if (views.workDetail) {
                    views.workDetail.classList.add('active-view');
                    renderWorkDetail(work);
                }
                document.body.classList.remove('is-homepage');
                AppState.currentSection = 'work-detail';
                markCurrentSection('works', (work.section || '').toLowerCase());
                window.scrollTo({ top: 0, behavior: 'smooth' });
                return;
            }
        }

        // Handle standard views
        Object.keys(views).forEach(key => {
            if (views[key]) {
                if (key === mainRoute) {
                    views[key].classList.add('active-view');
                } else {
                    views[key].classList.remove('active-view');
                }
            }
        });

        AppState.currentSection = mainRoute;

        // Toggle homepage video background visibility / blend mode style
        if (mainRoute === 'home') {
            document.body.classList.add('is-homepage');
        } else {
            document.body.classList.remove('is-homepage');
        }

        // Works section tab switching
        if (mainRoute === 'works') {
            const validTabs = ['acousmatic', 'av', 'installations', 'release'];
            const targetTab = (subRoute && validTabs.includes(subRoute.toLowerCase())) ? subRoute : 'acousmatic';
            switchWorksTab(targetTab);
        }

        markCurrentSection(mainRoute, mainRoute === 'works' ? AppState.currentWorksTab.toLowerCase() : '');

        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    window.addEventListener('hashchange', handleRouteChange);

    /* --------------------------------------------------------------------------
       2. OVERLAY CONTROLLER (Works & Mobile Hamburger Menu)
       -------------------------------------------------------------------------- */
    let isTransitioning = false;
    let worksOpenedFromMobile = false;

    function openWorksOverlay(fromMobile = false) {
        if (isTransitioning) return;
        worksOpenedFromMobile = fromMobile;

        if (!fromMobile) {
            mobileMenuOverlay.classList.remove('active', 'is-closing');
            hamburgerBtn.classList.remove('active');
        }

        worksOverlay.classList.remove('is-closing');
        worksOverlay.classList.add('active');
        document.body.classList.add('overlay-open');
    }

    function openMobileMenuOverlay() {
        if (isTransitioning) return;
        worksOpenedFromMobile = false;
        worksOverlay.classList.remove('active', 'is-closing');
        mobileMenuOverlay.classList.remove('is-closing');
        mobileMenuOverlay.classList.add('active');
        hamburgerBtn.classList.add('active');
        document.body.classList.add('overlay-open');
    }

    function closeOverlayWithAnimation(overlay, callback) {
        if (!overlay || !overlay.classList.contains('active')) {
            if (callback) callback();
            return;
        }

        isTransitioning = true;
        overlay.classList.add('is-closing');
        overlay.classList.remove('active');

        const onTransitionEnd = (e) => {
            if (e.target !== overlay) return;
            overlay.removeEventListener('transitionend', onTransitionEnd);
            overlay.classList.remove('is-closing');
            isTransitioning = false;
            const remaining = document.querySelectorAll('.fullscreen-overlay.active');
            if (remaining.length === 0) {
                document.body.classList.remove('overlay-open');
            }
            if (callback) callback();
        };

        // Fallback timeout in case transitionend does not fire (e.g. reduced motion)
        const fallbackTimer = setTimeout(() => {
            overlay.removeEventListener('transitionend', onTransitionEnd);
            overlay.classList.remove('is-closing');
            isTransitioning = false;
            const remaining = document.querySelectorAll('.fullscreen-overlay.active');
            if (remaining.length === 0) {
                document.body.classList.remove('overlay-open');
            }
            if (callback) callback();
        }, 550);

        overlay.addEventListener('transitionend', (e) => {
            clearTimeout(fallbackTimer);
            onTransitionEnd(e);
        });
    }

    function closeAllOverlays(callback) {
        worksOpenedFromMobile = false;
        document.body.classList.remove('overlay-open');
        let pending = 0;
        const checkDone = () => {
            pending--;
            if (pending <= 0) {
                hamburgerBtn.classList.remove('active');
                searchModal.classList.remove('active');
                if (callback) callback();
            }
        };

        const activeOverlays = [worksOverlay, mobileMenuOverlay].filter(o => o && o.classList.contains('active'));
        if (activeOverlays.length === 0) {
            hamburgerBtn.classList.remove('active');
            searchModal.classList.remove('active');
            if (callback) callback();
            return;
        }

        pending = activeOverlays.length;
        activeOverlays.forEach(overlay => closeOverlayWithAnimation(overlay, checkDone));
    }

    // Hamburger Button click
    if (hamburgerBtn) {
        hamburgerBtn.addEventListener('click', () => {
            if (isTransitioning) return;
            if (mobileMenuOverlay.classList.contains('active') || worksOverlay.classList.contains('active')) {
                closeAllOverlays();
            } else {
                openMobileMenuOverlay();
            }
        });
    }

    // Works overlay trigger links
    document.querySelectorAll('[data-trigger="works-overlay"]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const fromMobile = !!link.closest('#mobile-menu-overlay');
            openWorksOverlay(fromMobile);
        });
    });

    // Back buttons / close links inside overlays
    document.querySelectorAll('[data-action="close-overlay"]').forEach(btn => {
        btn.addEventListener('click', (e) => {
            if (isTransitioning) {
                e.preventDefault();
                return;
            }

            const overlay = btn.closest('.fullscreen-overlay');

            // If BACK in works overlay was opened from mobile menu, return to mobile menu (§8)
            if (overlay === worksOverlay && worksOpenedFromMobile && !btn.hasAttribute('href')) {
                e.preventDefault();
                closeOverlayWithAnimation(worksOverlay, () => {
                    worksOpenedFromMobile = false;
                });
                return;
            }

            // If user clicked a category link inside works-overlay or link in mobile menu
            if (btn.hasAttribute('href') || overlay === mobileMenuOverlay) {
                closeAllOverlays();
                return;
            }

            // Normal overlay close (e.g. desktop BACK)
            if (overlay) {
                closeOverlayWithAnimation(overlay);
            } else {
                closeAllOverlays();
            }
        });
    });

    document.querySelectorAll('[data-action="back-to-menu"]').forEach(btn => {
        btn.addEventListener('click', () => {
            if (isTransitioning) return;
            closeOverlayWithAnimation(worksOverlay, openMobileMenuOverlay);
        });
    });

    /* --------------------------------------------------------------------------
       3. DATA LOADING & RENDERING
       -------------------------------------------------------------------------- */
    async function initData() {
        // Fetch Homepage Settings
        const settings = await window.SanityClient.getHomepageSettings();
        if (settings && settings.videoUrl && bgVideo) {
            bgVideo.src = settings.videoUrl;
            playBackgroundVideo();
        }

        // Fetch Bio
        AppState.bioData = await window.SanityClient.getBio();
        renderBio(AppState.bioData);

        // Fetch Works
        AppState.allWorks = await window.SanityClient.getWorks();
        renderWorksList(AppState.allWorks);

        // Fetch Agenda (if Sanity is unavailable the static agenda in index.html is kept)
        const agendaItems = await window.SanityClient.getAgenda();
        if (agendaItems) renderAgenda(agendaItems);

        // Assign IDs to agenda items for search targeting
        document.querySelectorAll('.agenda-item').forEach((item, index) => {
            if (!item.id) {
                item.id = `agenda-item-${index + 1}`;
            }
        });

        // Initial Route Trigger
        handleRouteChange();
    }

    function renderBio(bio) {
        const bioTextEl = document.getElementById('bio-text-container');
        const bioImgEl = document.getElementById('bio-img');

        if (bioTextEl && bio) {
            bioTextEl.innerHTML = `<p class="about-bio-paragraph">${bio.text}</p>`;
        }
        if (bioImgEl && bio && bio.imageUrl) {
            bioImgEl.src = bio.imageUrl;
            bioImgEl.alt = bio.title || 'bilecolar Bio Photo';
        }
    }

    function escapeHtml(value) {
        return String(value == null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    // Agenda "text" (Portable Text from Sanity) -> inline HTML, links styled as .agenda-link
    function agendaTextToHtml(blocks) {
        return (blocks || [])
            .filter(block => block && block._type === 'block')
            .map(block => {
                const links = {};
                (block.markDefs || []).forEach(def => {
                    if (def && def._type === 'link' && def.href) links[def._key] = def.href;
                });
                return (block.children || []).map(span => {
                    const text = escapeHtml(span.text);
                    const linkKey = (span.marks || []).find(mark => links[mark]);
                    return linkKey
                        ? `<a href="${escapeHtml(links[linkKey])}" target="_blank" rel="noopener noreferrer" class="agenda-link">${text}</a>`
                        : text;
                }).join('');
            })
            .join(' ');
    }

    // "2026-11-13" -> "13/11", unless a custom label (e.g. "16-17/05") is set in Sanity
    // Agenda "date" from Sanity: "YYYY-MM-DD", or "upcoming" (any case) for events without a date yet
    function isUpcomingAgendaItem(item) {
        return String(item.date || '').trim().toLowerCase() === 'upcoming';
    }

    // Year heading of an agenda item: from its date, or the year chosen in the Studio for UPCOMING events
    function getAgendaYear(item) {
        if (isUpcomingAgendaItem(item)) {
            const year = Number(item.upcomingYear);
            return String(Number.isInteger(year) && year > 0 ? year : new Date().getFullYear());
        }
        return (item.date || '').slice(0, 4);
    }

    function formatAgendaDate(item) {
        if (item.dateLabel) return item.dateLabel;
        if (isUpcomingAgendaItem(item)) return 'UPCOMING';
        const [, month, day] = (item.date || '').split('-');
        return `${day}/${month}`;
    }

    function renderAgendaList(items) {
        return `
                <ul class="agenda-list">
                    ${items.map(item => `<li class="agenda-item">${escapeHtml(formatAgendaDate(item))} • ${agendaTextToHtml(item.text)}</li>`).join('\n                    ')}
                </ul>
        `;
    }

    function renderAgenda(items) {
        const container = document.querySelector('#view-agenda .agenda-container');
        if (!container || !items || items.length === 0) return;

        // Items arrive sorted by date, newest first, with UPCOMING events before every date.
        // Order them by year (newest first) keeping that order within each year, so UPCOMING
        // events open the year chosen for them, then group them under year headings.
        const sorted = items
            .map((item, index) => ({ item, index, year: getAgendaYear(item) }))
            .sort((a, b) => b.year.localeCompare(a.year) || a.index - b.index);

        const groups = [];
        sorted.forEach(({ item, year }) => {
            const last = groups[groups.length - 1];
            if (last && last.year === year) last.items.push(item);
            else groups.push({ year, items: [item] });
        });

        container.innerHTML = groups.map(group => `
                <h2 class="agenda-year-heading">${escapeHtml(group.year)}</h2>${renderAgendaList(group.items)}`).join('');
    }

    const WORK_DATES = {
        'sinestesia': '2025',
        'tempo reale': '2025',
        'brassage': '2026',
        'learning': '2024'
    };

    function getWorkDate(work) {
        if (work.date) return work.date;
        const t = (work.title || '').toLowerCase();
        for (const [key, val] of Object.entries(WORK_DATES)) {
            if (t.includes(key)) return val;
        }
        return '';
    }

    function renderWorksList(works) {
        const worksGrid = document.getElementById('works-grid');
        if (!worksGrid) return;

        worksGrid.innerHTML = '';

        if (!works || works.length === 0) {
            worksGrid.innerHTML = '<p class="search-no-results">No projects available.</p>';
            return;
        }

        works.forEach((work, index) => {
            const card = document.createElement('div');
            card.className = 'work-card';
            card.dataset.section = (work.section || '').toLowerCase();
            const slug = work.slug || slugify(work.title);
            card.dataset.slug = slug;
            card.id = `work-card-${work._id || index}`;

            // Make card interactive and accessible (§5)
            card.setAttribute('role', 'button');
            card.setAttribute('tabindex', '0');
            card.setAttribute('aria-label', `${work.title} - ${getWorkDate(work)}`);

            card.innerHTML = `
                <div class="work-cover-wrapper">
                    <img src="${work.coverUrl || 'asset/pics/Brassage.jpg'}" alt="${work.title}" class="work-cover-img" loading="lazy">
                    <div class="work-card-hover-overlay">
                        <span class="work-card-hover-title">${work.title}</span>
                        <span class="work-card-hover-year">${getWorkDate(work)}</span>
                    </div>
                </div>
            `;

            // On click: navigate to dedicated work detail page (#works/{slug})
            card.addEventListener('click', () => {
                window.location.hash = `#works/${slug}`;
            });

            // Keyboard accessibility (Enter / Space)
            card.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    window.location.hash = `#works/${slug}`;
                }
            });

            worksGrid.appendChild(card);
        });
    }

    function renderWorkDetail(work) {
        const container = document.getElementById('work-detail-content');
        if (!container || !work) return;

        const presentedHtml = (work.presentedAt && work.presentedAt.length > 0) ? `
            <div class="work-detail-block work-detail-presented">
                <h2 class="work-detail-block-title">PRESENTED AT</h2>
                <ul class="work-detail-presented-list">
                    ${work.presentedAt.map(item => `<li>${item}</li>`).join('')}
                </ul>
            </div>
        ` : '';

        const creditsHtml = (work.credits && work.credits.length > 0) ? `
            <div class="work-detail-block work-detail-credits">
                <h2 class="work-detail-block-title">CREDITS</h2>
                <div class="work-detail-credits-list">
                    ${work.credits.map(c => `
                        <div class="work-detail-credit-row">
                            <span class="work-detail-credit-label">${c.label}</span>
                            <span class="work-detail-credit-value">${c.value}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        ` : '';

        container.innerHTML = `
            <h1 class="work-detail-title">${work.title}</h1>
            <div class="work-detail-grid">
                <div class="work-detail-info">
                    <div class="work-detail-description">
                        <p>${work.description || ''}</p>
                    </div>
                    ${presentedHtml}
                    ${creditsHtml}
                </div>
                <div class="work-detail-media">
                    <div class="work-detail-cover-wrapper">
                        <img src="${work.coverUrl || 'asset/pics/Brassage.jpg'}" alt="${work.title}" class="work-detail-cover-img">
                    </div>
                    ${work.link ? `
                    <a href="${work.link}" target="_blank" rel="noopener noreferrer" class="work-detail-action-link">
                        Listen / View project →
                    </a>` : ''}
                </div>
            </div>
        `;
    }

    function switchWorksTab(tabName) {
        const targetTab = (!tabName || tabName === 'all') ? 'acousmatic' : tabName;
        const tabs = document.querySelectorAll('.works-tab-btn');
        tabs.forEach(tab => {
            if (tab.dataset.tab.toLowerCase() === targetTab.toLowerCase()) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });

        const cards = document.querySelectorAll('.work-card');
        cards.forEach(card => {
            if (card.dataset.section === targetTab.toLowerCase()) {
                card.style.display = 'flex';
            } else {
                card.style.display = 'none';
            }
        });

        AppState.currentWorksTab = targetTab;
    }

    // Works tab clicks
    document.querySelectorAll('.works-tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const tab = btn.dataset.tab;
            window.location.hash = `#works/${tab.toLowerCase()}`;
        });
    });

    /* --------------------------------------------------------------------------
       4. SEARCH WITH AUTOCOMPLETE
       -------------------------------------------------------------------------- */
    const searchTriggerBtn = document.getElementById('search-trigger-btn');
    const searchCloseBtn = document.getElementById('search-close-btn');

    if (searchTriggerBtn) {
        searchTriggerBtn.addEventListener('click', () => {
            searchModal.classList.add('active');
            setTimeout(() => searchInput.focus(), 150);
        });
    }

    if (searchCloseBtn) {
        searchCloseBtn.addEventListener('click', () => {
            searchModal.classList.remove('active');
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            performSearch(query);
        });
    }

    function performSearch(query) {
        if (!searchResults) return;

        if (!query) {
            searchResults.innerHTML = '';
            return;
        }

        const matches = [];

        // Search Bio
        if (AppState.bioData && AppState.bioData.text) {
            if (AppState.bioData.text.toLowerCase().includes(query) || 'about bio biografia'.includes(query)) {
                matches.push({
                    title: 'Bio / About',
                    snippet: AppState.bioData.text.substring(0, 110) + '...',
                    badge: 'Bio',
                    hash: '#about'
                });
            }
        }

        // Search Works
        AppState.allWorks.forEach(work => {
            const titleMatch = (work.title || '').toLowerCase().includes(query);
            const descMatch = (work.description || '').toLowerCase().includes(query);
            const secMatch = (work.section || '').toLowerCase().includes(query);

            if (titleMatch || descMatch || secMatch) {
                const slug = work.slug || slugify(work.title);
                matches.push({
                    title: work.title,
                    snippet: work.description ? work.description.substring(0, 90) + '...' : '',
                    badge: work.section || 'Work',
                    hash: `#works/${slug}`
                });
            }
        });

        // Search Agenda (§7: index agenda items)
        const agendaItems = document.querySelectorAll('.agenda-item');
        agendaItems.forEach((item, index) => {
            const text = item.textContent || '';
            if (text.toLowerCase().includes(query)) {
                // Find year heading
                const yearHeading = item.closest('.agenda-list')?.previousElementSibling;
                const year = yearHeading ? yearHeading.textContent.trim() : 'Agenda';
                
                // Truncate or use meaningful snippet
                let snippet = text.replace(/\s+/g, ' ').trim();
                if (snippet.length > 100) {
                    const matchIndex = snippet.toLowerCase().indexOf(query);
                    const start = Math.max(0, matchIndex - 30);
                    snippet = (start > 0 ? '...' : '') + snippet.substring(start, start + 90) + '...';
                }

                // First few words as title
                const parts = text.split('•');
                const title = parts.length > 1 ? `${parts[0].trim()} • ${parts[1].trim().split(',')[0]}` : text.substring(0, 40);

                matches.push({
                    title: `${title} (${year})`,
                    snippet: snippet,
                    badge: 'Agenda',
                    hash: '#agenda',
                    elementId: item.id || null
                });
            }
        });

        // Render Results
        if (matches.length === 0) {
            searchResults.innerHTML = '<div class="search-no-results">No results found</div>';
            return;
        }

        searchResults.innerHTML = matches.map((match, idx) => `
            <div class="search-result-item" data-hash="${match.hash}" data-element-id="${match.elementId || ''}">
                <div>
                    <div class="search-result-title">${match.title}</div>
                    <div class="search-result-snippet">${match.snippet}</div>
                </div>
                <span class="search-result-badge">${match.badge}</span>
            </div>
        `).join('');

        // Result Item Click
        searchResults.querySelectorAll('.search-result-item').forEach(item => {
            item.addEventListener('click', () => {
                const targetHash = item.dataset.hash;
                const elementId = item.dataset.elementId;
                searchModal.classList.remove('active');
                searchInput.value = '';
                searchResults.innerHTML = '';
                window.location.hash = targetHash;

                if (elementId) {
                    setTimeout(() => {
                        const targetEl = document.getElementById(elementId);
                        if (targetEl) {
                            targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
                            targetEl.style.transition = 'background 0.5s ease';
                            targetEl.style.background = 'rgba(197, 240, 225, 0.15)';
                            setTimeout(() => { targetEl.style.background = ''; }, 2000);
                        }
                    }, 300);
                }
            });
        });
    }

    /* --------------------------------------------------------------------------
       5. CONTACT FORM SUBMISSION
       -------------------------------------------------------------------------- */
    const contactForm = document.getElementById('contact-form');
    const formStatus = document.getElementById('form-status');

    if (contactForm) {
        contactForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const submitBtn = contactForm.querySelector('.submit-btn');
            if (submitBtn) submitBtn.disabled = true;

            if (formStatus) {
                formStatus.style.display = 'block';
                formStatus.textContent = 'Sending message...';
            }

            // Simulate submission
            setTimeout(() => {
                if (formStatus) {
                    formStatus.textContent = '✓ Thank you! Your message has been sent to bilecolar.';
                }
                contactForm.reset();
                if (submitBtn) submitBtn.disabled = false;
            }, 1000);
        });
    }

    /* --------------------------------------------------------------------------
       6. PRELOADER SCREEN (Vincenzo Pizzi Reference: Slit Reveal)
       -------------------------------------------------------------------------- */
    // Starts the background video. In low power mode iPhones refuse to start any video
    // until the visitor touches the page: #bg-poster (the first frame) stays visible
    // meanwhile, and the video starts at the first tap or key press. The <video> has no
    // autoplay attribute on purpose: with it, iOS draws its own play button, which cannot
    // be hidden. Its poster attribute is not used either: iOS drops it on currentTime = 0.
    const VIDEO_UNLOCK_EVENTS = ['touchend', 'click', 'keydown'];

    function playBackgroundVideo(onBlocked) {
        const p = bgVideo.play();
        if (p === undefined) return;
        p.then(() => {
            VIDEO_UNLOCK_EVENTS.forEach(type => document.removeEventListener(type, unlockBackgroundVideo, true));
        }).catch(err => {
            if (err.name !== 'NotAllowedError') return;
            VIDEO_UNLOCK_EVENTS.forEach(type => document.addEventListener(type, unlockBackgroundVideo, true));
            if (onBlocked) onBlocked();
        });
    }

    function unlockBackgroundVideo() {
        playBackgroundVideo();
    }

    // Uncovers the video only once its frames are actually moving
    function hidePosterWhenPlaying() {
        if (bgVideo.paused || bgVideo.currentTime === 0) return;
        bgVideo.removeEventListener('timeupdate', hidePosterWhenPlaying);
        bgPoster.classList.add('is-hidden');
    }

    if (bgVideo && bgPoster) {
        bgVideo.addEventListener('timeupdate', hidePosterWhenPlaying);
    }

    function initPreloader() {
        const preloader = document.getElementById('preloader');
        const preloaderLine = document.getElementById('preloader-line');
        const preloaderPercent = document.getElementById('preloader-percent');
        const preloaderText = document.getElementById('preloader-text');
        if (!preloader) return;

        // Assets to monitor: first frame of the video, work covers and bio image
        const assetsToPreload = [
            'asset/background_video/background_poster.jpg',
            'asset/pics/Brassage.jpg',
            'asset/pics/Sinestesia.jpg',
            'asset/pics/learning.png',
            'asset/pics/Tempo_Reale_Collection.jpg',
            'asset/pics/foto_bio.jpg'
        ];

        let loadedCount = 0;
        const totalAssets = assetsToPreload.length + 1; // +1 for bgVideo
        let isComplete = false;
        let visualProgress = 0;

        function markAssetLoaded() {
            loadedCount++;
        }

        assetsToPreload.forEach(src => {
            const img = new Image();
            img.onload = markAssetLoaded;
            img.onerror = markAssetLoaded;
            img.src = src;
        });

        if (bgVideo) {
            let isVideoCounted = false;
            const onVideoReady = () => {
                bgVideo.removeEventListener('canplay', onVideoReady);
                bgVideo.removeEventListener('loadeddata', onVideoReady);
                if (isVideoCounted) return;
                isVideoCounted = true;
                markAssetLoaded();
            };
            if (bgVideo.readyState >= 3) {
                onVideoReady();
            } else {
                bgVideo.addEventListener('canplay', onVideoReady);
                bgVideo.addEventListener('loadeddata', onVideoReady);
            }
            // If the video is blocked there is nothing to wait for: the poster is shown
            playBackgroundVideo(onVideoReady);
        } else {
            markAssetLoaded();
        }

        const startTime = performance.now();
        const maxDuration = 8000; // max 8s as requested
        const minDuration = 1000; // smooth minimum so users enjoy the clean animation

        function updateProgress(now) {
            if (isComplete) return;

            const elapsed = now - startTime;
            const assetRatio = Math.min(loadedCount / totalAssets, 1);

            let targetProgress = 0;
            if (elapsed >= maxDuration) {
                targetProgress = 100;
            } else if (assetRatio === 1 && elapsed >= minDuration) {
                targetProgress = 100;
            } else {
                const timeProgress = (elapsed / maxDuration) * 100;
                const assetProgress = assetRatio * 100;
                targetProgress = Math.min(Math.floor(assetProgress * 0.7 + timeProgress * 0.3), 99);
            }

            if (visualProgress < targetProgress) {
                visualProgress += Math.max(1, Math.ceil((targetProgress - visualProgress) * 0.15));
                if (visualProgress > 100) visualProgress = 100;
            }

            if (preloaderLine) preloaderLine.style.width = visualProgress + '%';
            if (preloaderPercent) preloaderPercent.textContent = visualProgress + '%';

            if (visualProgress >= 100) {
                isComplete = true;
                finishPreloader();
                return;
            }

            requestAnimationFrame(updateProgress);
        }

        requestAnimationFrame(updateProgress);

        function finishPreloader() {
            if (preloaderText) {
                preloaderText.classList.add('is-visible');
            }

            setTimeout(() => {
                preloader.classList.add('is-revealing');

                if (bgVideo) {
                    try {
                        bgVideo.currentTime = 0;
                        playBackgroundVideo();
                    } catch (e) {
                        console.warn("Video restart handled:", e);
                    }
                }

                setTimeout(() => {
                    preloader.classList.add('is-hidden');
                    preloader.setAttribute('aria-hidden', 'true');
                }, 900);
            }, 500);
        }
    }

    // Start App & Preloader
    initPreloader();
    initData();
});
