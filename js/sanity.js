/* ==========================================================================
   SANITY API CLIENT & GROQ QUERY PROVIDER (Static Vanilla JS)
   ========================================================================== */

const SanityClient = {
    getUrl(query) {
        const { projectId, dataset, apiVersion, useCdn } = window.SANITY_CONFIG;
        const encodedQuery = encodeURIComponent(query);
        const host = useCdn ? 'apicdn.sanity.io' : 'api.sanity.io';
        return `https://${projectId}.${host}/v${apiVersion}/data/query/${dataset}?query=${encodedQuery}`;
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
        const groq = `*[_type == "bio"] | order(_updatedAt desc)[0]{
            "title": image.alt,
            text,
            "imageUrl": image.asset->url
        }`;
        const result = await this.query(groq);
        if (result && result.text) return result;

        // Fallback Bio
        return {
            title: "About bilecolar",
            text: "Bruno Cusumano (bilecolar) is a composer, sound designer, and sound artist working in the field of acousmatic music and electronic sound research. He is currently pursuing a master's degree in Sound Design at the Bologna Conservatory, following his degree in Electronic Music. He has worked as a producer and sound engineer at the record label No Face Studio. His compositions have been featured at experimental music festivals and acousmatic concerts in venues such as Tempo Reale, Napoli Totale Elettronica, ROBOT Festival and SuonoformaDeeply focused on the exploration of timbral possibilities, he shapes his personal sound through processed field recordings, digital synthesis, and generative algorithms. He's currently working on new sonic possibilities in the field of sound art, with a particular focus on the representation of precise virtual environments that reflect inaccessible real ecosystems, to make experimental sound documentaries on the conservation issues geographical areas and social hardships.",
            imageUrl: "asset/pics/foto_bio.jpg"
        };
    },

    // 2. Fetch Works Collections (Acousmatic, A/V, Installations, Release)
    async getWorks(section) {
        const groq = `*[_type == "work" && defined(title)${section ? ` && section == "${section.toLowerCase()}"` : ''}] | order(year desc, _createdAt desc, _id asc){
            _id,
            title,
            "slug": slug.current,
            section,
            year,
            description,
            link,
            "coverUrl": cover.asset->url,
            credits,
            presentedAt
        }`;
        const result = await this.query(groq);
        if (result && result.length > 0) return result.map(w => this.toWork(w));

        // Fallback Works List
        const localWorks = [
            {
                _id: "w1",
                slug: "brassage",
                title: "Brassage",
                date: "2026",
                section: "Acousmatic",
                duration: "9’57’’",
                description: `The piece evokes the physical act of stirring. A flow where matter collides and 
fuses into a new timbral alloy of frictions and hybridizations. Familiar sounds 
encounter strange proximities, revealing hidden perspectives, while other 
elements ferment to recompose themselves into new blends`,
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
                description: `The work serves as a study on the exploratory freedoms of timbres
from various chaotic attractors, resulting from the application of
chaos theory and dynamic systems in the frequency domain. Multiple
dramaturgies are created through sound design and the materials
used.
Twenty-seven different chaotic attractors were programmed in Max
MSP to generate their respective timbres, as well as to function
as LFO modulators.`,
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
                description: `The work attempts to translate "The Imitation Game"discussed by Alan Turing in his paper describing the logic of machine learning 
into an audiovisual medium, aiming to highlight the differences between human and machine. Accordingly, the piece features three 
parts, representing the three subjects of the Turing Test. With recent developments in artificial intelligence across all creative fields, 
art-making is becoming akin to an imitation game that stifles the development of free thought and action.`,              link: "https://vimeo.com/1160273780?share=copy&fl=sv&fe=ci",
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
                description: "Record collection released in collaboration with the sound research centre Tempo Reale. A catalogue of works for tape, live electronics, and acousmatic environments.",
                link: "https://bilecolar.bandcamp.com/",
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
    },

    // 4. Fetch Agenda events, newest first (grouped by year in app.js).
    //    Returns null when Sanity is unavailable, so the static agenda in index.html stays.
    // date is "YYYY-MM-DD" or "upcoming" (as text, "upcoming" sorts before every date, desc);
    // upcomingYear is the year heading chosen for UPCOMING events
    async getAgenda() {
        const groq = `*[_type == "agendaItem" && defined(date)] | order(date desc, _createdAt asc){
            _id,
            date,
            dateLabel,
            upcomingYear,
            text
        }`;
        const result = await this.query(groq);
        return (result && result.length > 0) ? result : null;
    },

    // URL-safe slug, same rule as the "Generate" button in the Studio (studio/schemaTypes/work.js)
    slugify(text) {
        return String(text || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .replace(/[’'`]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '')
            .slice(0, 96);
    },

    // Maps a Sanity "work" document to the shape used by app.js (same as the local fallback works)
    toWork(doc) {
        const c = doc.credits || {};
        const credits = [
            ['Title', c.title],
            ['Author', c.author],
            ['Year', c.year],
            ['Duration', c.duration]
        ].filter(([, value]) => value).map(([label, value]) => ({ label, value }));
        (c.extra || []).forEach(row => {
            if (row && row.label && row.value) credits.push({ label: row.label, value: row.value });
        });

        return {
            _id: doc._id,
            slug: doc.slug || this.slugify(doc.title),
            title: doc.title,
            date: doc.year ? String(doc.year) : '',
            section: doc.section || '',
            description: doc.description || '',
            link: doc.link || '',
            coverUrl: doc.coverUrl || '',
            credits,
            presentedAt: (doc.presentedAt || []).filter(Boolean)
        };
    }
};

window.SanityClient = SanityClient;
