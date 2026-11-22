/* ==========================================================================
   SANITY API CLIENT & GROQ QUERY PROVIDER (Static Vanilla JS)
   ========================================================================== */

const SanityClient = {
    getUrl(query) {
        const { projectId, dataset, apiVersion } = window.SANITY_CONFIG;
        const encodedQuery = encodeURIComponent(query);
        return `https://${projectId}.api.sanity.io/v${apiVersion}/data/query/${dataset}?query=${encodedQuery}`;
    },

    async query(groq) {
        try {
            const url = this.getUrl(groq);
            const response = await fetch(url);
            if (!response.ok) throw new Error(`Sanity fetch error: ${response.status}`);
            const data = await response.json();
            return data.result || [];
        } catch (err) {
            console.warn("Sanity query error, using local fallback data:", err);
            return null;
        }
    },

    // 1. Fetch Bio Document
    async getBio() {
        const groq = `*[_type == "bio"][0]{
            title,
            text,
            "imageUrl": image.asset->url
        }`;
        const result = await this.query(groq);
        if (result) return result;

        // Fallback Bio
        return {
            title: "About bilecolar",
            text: "Bruno Cusumano, in arte bilecolar, è un Sound Designer e Music Producer la cui ricerca esplora i territori dell'acustica spaziale, del sound design sperimentale per arti visive e della composizione acusmatica. Attraverso sintesi modulare, elaborazione di registrazioni sul campo ed esplorazioni timbre/spazio, crea ambienti sonori immersivi e strutture compositive ad alta densità dinamica.",
            imageUrl: "asset/pics/foto_bio.jpg"
        };
    },

    // 2. Fetch Works Collections (Acousmatic, A/V, Release)
    async getWorks(section) {
        const groq = `*[_type == "work"${section ? ` && section == "${section}"` : ''}]{
            _id,
            title,
            section,
            description,
            date,
            link,
            "coverUrl": cover.asset->url
        }`;
        const result = await this.query(groq);
        if (result && result.length > 0) return result;

        // Fallback Works List
        const localWorks = [
            {
                _id: "w1",
                slug: "brassage",
                title: "Brassage",
                date: "2026",
                section: "Acousmatic",
                duration: "9’57’’",
                description: "Composizione acusmatica fondata sulla tecnica del granulator brassage: micro-frammenti di materia sonora vengono ricombinati in tessiture timbriche in continua evoluzione spaziale.",
                link: "https://on.soundcloud.com/YxACer4QDmnk7pfU3M",
                coverUrl: "asset/pics/Brassage.jpg",
                credits: [
                    { label: "Title", value: "Brassage" },
                    { label: "Author", value: "Bruno Cusumano" },
                    { label: "Year", value: "2026" },
                    { label: "Duration", value: "9’57’’" }
                ],
                presentedAt: [
                    "27/09/26 — PAYSAGES | COMPOSÉS 2026, APNÉES, Grenoble (France)",
                    "09/05/26 — Marginale, Napoli Totale, Opificio Puca, Sant’Arpino (Italy)",
                    "20/03/26 — Magnetica 2026, Tempo Reale, Florence (Italy)",
                    "14/02/26 — Suonoforma, Conservatorio G.B. Martini, Bologna (Italy)"
                ]
            },
            {
                _id: "w2",
                slug: "sinestesia-1",
                title: "Sinestesia #1",
                date: "2025",
                section: "Acousmatic",
                duration: "8’20’’",
                description: "Studio elettroacustico sulla percezione tattile del suono. Frequenze sub-basse e transitori acuti dialogano in uno spazio tridimensionale ad alta definizione drammaturgica.",
                link: "https://on.soundcloud.com/YxACer4QDmnk7pfU3M",
                coverUrl: "asset/pics/Sinestesia.jpg",
                credits: [
                    { label: "Title", value: "Sinestesia #1" },
                    { label: "Author", value: "Bruno Cusumano" },
                    { label: "Year", value: "2025" },
                    { label: "Duration", value: "8’20’’" }
                ],
                presentedAt: [
                    "14/12/25 — Suonoforma, Conservatorio G.B. Martini, Bologna (Italy)",
                    "13/12/25 — Audio Art Festival, PSeME/CIME, Kraków (Poland)",
                    "04/06/25 — Maggio Elettrico, Tempo Reale, Florence (Italy)",
                    "15/03/25 — Magnetica 2025, Tempo Reale, Florence (Italy)"
                ]
            },
            {
                _id: "w3",
                slug: "im-learning",
                title: "I’m learning…",
                date: "2024",
                section: "av",
                description: "Performance Audio/Video interattiva che indaga l'apprendimento computazionale e il rapporto percettivo uomo-macchina tramite frammenti video e sintesi granulare in tempo reale.",
                link: "https://vimeo.com/1160273780?share=copy&fl=sv&fe=ci",
                coverUrl: "asset/pics/learning.png",
                credits: [
                    { label: "Title", value: "I’m learning…" },
                    { label: "Author", value: "Bruno Cusumano" },
                    { label: "Year", value: "2024" }
                ],
                presentedAt: [
                    "13/11/26 — Noise//e, Milan (Italy)",
                    "26/09/26 — Sintonie, Auditorium Filla, Bologna (Italy)",
                    "11/04/26 — ANTRO, Turin (Italy)",
                    "08/02/26 — Mani Pulsanti x Art City, Bologna (Italy)",
                    "08/06/25 — Suono Domenica 2025, Conservatorio G.B. Martini, Bologna (Italy)"
                ]
            },
            {
                _id: "w4",
                slug: "tempo-reale-collection",
                title: "Tempo Reale Collection",
                date: "2024",
                section: "Release",
                duration: "7’45’’",
                audioSpecs: "stereo",
                description: "Raccolta discografica pubblicata in collaborazione con il centro di ricerca sonoro Tempo Reale. Un catalogo di opere per nastro, elettronica dal vivo e ambienti acusmatici.",
                link: "https://bandcamp.com/bilecolar",
                coverUrl: "asset/pics/Tempo_Reale_Collection.jpg",
                credits: [
                    { label: "Title", value: "Tempo Reale Collection" },
                    { label: "Author", value: "Bruno Cusumano" },
                    { label: "Year", value: "2024" },
                    { label: "Duration", value: "7’45’’" },
                    { label: "Audio specs", value: "stereo" }
                ],
                presentedAt: []
            }
        ];

        if (section) {
            return localWorks.filter(w => w.section.toLowerCase() === section.toLowerCase());
        }
        return localWorks;
    },

    // 3. Fetch Homepage Settings (Background video)
    async getHomepageSettings() {
        const groq = `*[_type == "homepageSettings"][0]{
            subtitle,
            "videoUrl": backgroundVideo.asset->url
        }`;
        const result = await this.query(groq);
        if (result) return result;

        return {
            subtitle: "Sound Designer / Music Producer",
            videoUrl: "asset/background_video/background_lp.mp4"
        };
    }
};

window.SanityClient = SanityClient;
