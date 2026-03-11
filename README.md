# Fiume Magazin – PWA & Mobile App

> *Literarisches Magazin – Gedanken, die fließen.*

Eine **Progressive Web App (PWA)** und native **Android/iOS App** für [fiume-magazin.com](https://fiume-magazin.com), gebaut mit React + Vite + TypeScript + Tailwind CSS. Mobile-First-Design mit nativer App-Qualität (Bottom-Navigation, Swipe-Gesten, Offline-Unterstützung) und eleganter literarischer Ästhetik.

---

## Inhaltsverzeichnis

1. [Features](#features)
2. [Tech-Stack](#tech-stack)
3. [Schnellstart](#schnellstart)
4. [Supabase Setup](#supabase-setup)
5. [PWA – Install auf dem Handy](#pwa--install-auf-dem-handy)
6. [APK erstellen mit Capacitor](#apk-erstellen-mit-capacitor)
7. [Deploy (Netlify / Vercel)](#deploy-netlify--vercel)
8. [Projektstruktur](#projektstruktur)
9. [Design-System](#design-system)
10. [UI/UX-Entscheidungen](#uiux-entscheidungen)
11. [Supabase RLS-Beispiele](#supabase-rls-beispiele)

---

## Features

| Feature | Details |
|---------|---------|
| **Content** | Lädt Posts/Kategorien/Seiten via WordPress REST API |
| **Dark Mode** | Standard aktiviert, toggle persistent in localStorage |
| **Bookmarks** | Toggle per Artikel, sync via Supabase oder localStorage |
| **Auth** | E-Mail/Passwort Login/Register/Reset via Supabase |
| **Kommentare** | Nur für eingeloggte User, moderiert via `approved`-Flag |
| **Suche** | Debounced Suche via WP-API `/posts?search=` |
| **Offline** | Service Worker + localStorage-Cache für Artikel |
| **PWA** | Installierbar (Add to Home Screen), Manifest, Icons |
| **APK/IPA** | Capacitor-Integration für nativen App-Export |
| **DSGVO** | Consent-Banner (Essential / Analytics / Ablehnen) |
| **Infinite Scroll** | IntersectionObserver-basiert auf Home-Seite |
| **Responsive** | Mobile → Tablet → Desktop Grid-Layouts |

---

## Tech-Stack

```
Frontend:  React 18 + TypeScript + Vite 5
Styling:   Tailwind CSS 3 (Custom Design Tokens)
Routing:   React Router v6 (SPA)
State:     Zustand (leichtgewichtig, persistent)
Backend:   WordPress REST API (fiume-magazin.com, public)
Auth/DB:   Supabase (Auth + PostgreSQL + RLS)
Icons:     Lucide React
PWA:       vite-plugin-pwa + Workbox
Native:    Capacitor v6 (Android + iOS)
Fonts:     Libre Baskerville + Cormorant Garamond + Inter (Google Fonts)
```

---

## Schnellstart

### 1. Repository klonen / Projekt einrichten

```bash
git clone <dein-repo>
cd fiume_

# Dependencies installieren
npm install
```

### 2. Umgebungsvariablen konfigurieren

```bash
cp .env.example .env
```

Trage deine Werte ein:

```env
VITE_SUPABASE_URL=https://xyz.supabase.co
VITE_SUPABASE_ANON_KEY=eyJ...
VITE_WP_API_BASE=https://fiume-magazin.com/wp-json/wp/v2
```

> **Ohne Supabase**: Die App funktioniert auch ohne Supabase – Bookmarks werden dann in `localStorage` gespeichert, Auth und Kommentare sind deaktiviert.

### 3. Entwicklungsserver starten

```bash
npm run dev
# → http://localhost:3000
```

### 4. Icons generieren (einmalig)

Für echte PNG-Icons (notwendig für PWA-Installation):

```bash
npm install -D sharp
node scripts/generate-icons.js
```

Alternativ: Lade dein Logo auf [realfavicongenerator.net](https://realfavicongenerator.net) hoch und ersetze die Icons in `public/icons/`.

### 5. Production-Build

```bash
npm run build
# → dist/ Ordner
npm run preview  # lokale Vorschau
```

---

## Supabase Setup

### 1. Projekt erstellen

1. Gehe zu [app.supabase.com](https://app.supabase.com)
2. "New Project" → Region wählen (z.B. Frankfurt)
3. URL und `anon key` aus **Project Settings → API** kopieren

### 2. Datenbank-Schema einrichten

Führe `supabase/schema.sql` im **Supabase SQL-Editor** aus:

```sql
-- Öffne: Supabase Dashboard → SQL Editor → New query
-- Kopiere den Inhalt von supabase/schema.sql und führe ihn aus
```

Das Schema erstellt:
- `public.users` – Nutzerprofile (Name, Bio)
- `public.bookmarks` – Gespeicherte Artikel per User
- `public.comments` – Kommentare (mit Moderation)
- Row Level Security (RLS) für alle Tabellen
- Trigger: Auto-Profil-Erstellung bei Registrierung

### 3. Auth-Einstellungen

In **Supabase → Authentication → Settings**:
- Email Confirmation: nach Belieben an/aus
- Site URL: `http://localhost:3000` (dev) / deine Produktions-URL

---

## PWA – Install auf dem Handy

### Android (Chrome)

1. Öffne die App-URL in Chrome auf Android
2. Tippe auf **„Zum Startbildschirm hinzufügen"** (Banner unten oder Menü → „App installieren")
3. Die App erscheint als Icon auf dem Homescreen

### iOS (Safari)

1. Öffne die App-URL in **Safari** (nicht Chrome!)
2. Tippe das **Teilen-Symbol** (Kasten mit Pfeil nach oben)
3. Wähle **„Zum Home-Bildschirm"**
4. Name bestätigen → Hinzufügen

### Desktop (Chrome/Edge)

1. Adressleiste: Klicke auf das Installations-Icon (Computer-Symbol)
2. Oder: Menü → „App installieren"

### Testen mit DevTools

```
Chrome DevTools → Anwendung (Application) → Service Worker / Manifest
→ „Offline" simulieren, Cache prüfen
```

---

## APK erstellen mit Capacitor

### Voraussetzungen

- [Android Studio](https://developer.android.com/studio) installiert
- Java JDK 17+ (kommt mit Android Studio)
- `JAVA_HOME` und `ANDROID_HOME` in PATH gesetzt

### Schritt-für-Schritt

```bash
# 1. Capacitor + Android installieren
npm install @capacitor/core @capacitor/cli @capacitor/android

# 2. Capacitor initialisieren (falls nicht vorhanden)
npx cap init "Fiume Magazin" com.fiume.magazin --web-dir dist

# 3. Android-Plattform hinzufügen
npx cap add android

# 4. Production-Build erstellen
npm run build

# 5. Web-Assets in Android-Projekt kopieren
npx cap sync android

# 6. Android Studio öffnen
npx cap open android
```

### In Android Studio: APK bauen

```
Build → Build Bundle(s) / APK(s) → Build APK(s)
```

Die **Debug-APK** findest du unter:
```
android/app/build/outputs/apk/debug/app-debug.apk
```

### APK direkt auf Handy installieren

```bash
# Via ADB (Handy per USB angeschlossen, USB-Debugging aktiv)
adb install android/app/build/outputs/apk/debug/app-debug.apk

# Oder: APK-Datei auf Handy übertragen und öffnen
# → "Aus unbekannten Quellen installieren" aktivieren
```

### Release-APK (signiert, für Play Store)

```bash
# Keystore erstellen (einmalig)
keytool -genkey -v -keystore release.keystore -alias fiume -keyalg RSA -keysize 2048 -validity 10000

# In android/app/build.gradle eintragen:
# signingConfigs {
#   release {
#     storeFile file('../../release.keystore')
#     storePassword 'dein-passwort'
#     keyAlias 'fiume'
#     keyPassword 'dein-passwort'
#   }
# }

# Build → Generate Signed Bundle / APK
```

> ⚠️ `release.keystore` ist in `.gitignore` – niemals committen!

### Live Reload während Entwicklung

```bash
# In capacitor.config.ts: server.url einkommentieren
# URL = deine lokale IP (z.B. http://192.168.1.100:3000)

npm run dev &
npx cap run android --livereload --external
```

---

## Deploy (Netlify / Vercel)

### Netlify

```bash
# Via CLI
npm install -g netlify-cli
npm run build
netlify deploy --prod --dir=dist

# Oder: Netlify Dashboard → "Import from Git"
# Build Command: npm run build
# Publish Directory: dist
```

Erstelle `netlify.toml`:

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200
```

### Vercel

```bash
npm install -g vercel
npm run build
vercel --prod
```

Erstelle `vercel.json`:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

### Environment Variables (Produktion)

Setze in Netlify/Vercel Dashboard:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_WP_API_BASE` (optional, Default ist fiume-magazin.com)

---

## Projektstruktur

```
fiume_/
├── public/
│   ├── icons/                 # PWA-Icons (SVG-Vorlage + generierte PNGs)
│   │   ├── favicon.svg        # Quell-SVG (goldenes F auf dunklem Grund)
│   │   ├── icon-192.png       # Generiert via scripts/generate-icons.js
│   │   └── icon-512.png
│   └── manifest.webmanifest   # PWA-Manifest
│
├── src/
│   ├── types/
│   │   └── index.ts           # TypeScript-Typen (WP-API, Supabase, UI)
│   │
│   ├── services/
│   │   ├── api.ts             # WordPress REST API (Posts, Kategorien, Seiten, Suche)
│   │   └── supabase.ts        # Auth, Bookmarks, Kommentare
│   │
│   ├── store/
│   │   └── index.ts           # Zustand Store (Theme, Auth, Posts, Bookmarks, Toasts)
│   │
│   ├── components/
│   │   ├── ui/
│   │   │   ├── BottomNav.tsx      # iOS/Android-style Bottom-Navigation
│   │   │   ├── ScrollTabs.tsx     # Horizontale Kategorie-Tabs (snap scroll)
│   │   │   ├── AuthorChip.tsx     # Autor-Avatar + Name + Datum
│   │   │   ├── BookmarkButton.tsx # Toggle-Bookmark mit Animation
│   │   │   ├── LoadingSpinner.tsx # Spinner + Shimmer-Skeletons
│   │   │   ├── Toast.tsx          # Toast-Benachrichtigungen
│   │   │   ├── ThemeToggle.tsx    # Dark/Light Mode Toggle
│   │   │   └── ConsentBanner.tsx  # DSGVO Consent Banner
│   │   ├── PostCard.tsx           # Artikel-Karte (3 Varianten)
│   │   └── HeroPost.tsx           # Full-Screen Hero-Artikel
│   │
│   ├── pages/
│   │   ├── Home.tsx               # Startseite (Hero + Infinite Scroll)
│   │   ├── Article.tsx            # Artikel-Detail + Kommentare
│   │   ├── Categories.tsx         # Rubriken-Übersicht + gefilterte Liste
│   │   ├── Search.tsx             # Suche (debounced)
│   │   ├── Profile.tsx            # Nutzerprofil / Einstellungen
│   │   ├── Auth.tsx               # Login / Register / Passwort-Reset
│   │   ├── Bookmarks.tsx          # Gespeicherte Artikel
│   │   └── LegalPage.tsx          # Impressum / Datenschutz (WP-Seiten)
│   │
│   ├── App.tsx                # Routing + globale Layouts
│   ├── main.tsx               # React-Einstiegspunkt
│   └── index.css              # CSS Custom Properties + Tailwind + Utilities
│
├── supabase/
│   └── schema.sql             # Vollständiges DB-Schema mit RLS
│
├── scripts/
│   └── generate-icons.js      # Icon-Generator (sharp)
│
├── capacitor.config.ts        # Capacitor-Konfiguration
├── vite.config.ts             # Vite + PWA-Plugin
├── tailwind.config.js         # Tailwind + Fiume Design-Tokens
├── tsconfig.json
├── .env.example
└── README.md
```

---

## Design-System

### Farben (CSS Custom Properties)

| Token | Dark Mode | Light Mode | Verwendung |
|-------|-----------|------------|------------|
| `--bg` | `#1a1a1a` | `#fafaf8` | Seiten-Hintergrund |
| `--bg-card` | `#2a2a2a` | `#ffffff` | Karten, Inputs |
| `--bg-elevated` | `#333333` | `#f5f2ed` | Modals, Chips |
| `--text` | `#f5f5f0` | `#1a1a1a` | Haupttext |
| `--text-secondary` | `#a8a8a0` | `#4a4a42` | Sekundärtext |
| `--text-muted` | `#6b6b63` | `#8a8a82` | Labels, Meta |
| `--gold` | `#d4af37` | `#d4af37` | Akzentfarbe |
| `--border` | `#3a3a3a` | `#e0ddd8` | Trennlinien |

### Typografie

| Schrift | Gewichte | Verwendung |
|---------|---------|------------|
| **Libre Baskerville** | 400, 700, 400i | Überschriften, Artikel-Body |
| **Cormorant Garamond** | 300–600, italic | Display-Titel, Zitate, Logo |
| **Inter** | 300–600 | UI, Navigation, Labels |

### Spacing & Radii

- Cards: `12px` border-radius
- Chips/Tags: `6px`
- Pills (Tabs): `50px`
- Touch-Targets: mindestens `44px × 44px`

---

## UI/UX-Entscheidungen

### Native App-Feel

- **Bottom Navigation** (iOS/Android-Muster) mit Gold-Akzent auf aktivem Tab
- **Touch-Feedback**: `active:scale-0.98` auf Karten, `active:opacity-70` auf Links
- **Safe Area Insets**: `env(safe-area-inset-*)` für iPhone-Notch
- **-webkit-tap-highlight-color: transparent** – kein blaues Flash
- **overscroll-behavior: none** – kein Over-Scroll-Bounce auf der App-Shell

### Scrollbare Tabs

`ScrollTabs.tsx` implementiert:
- Horizontales CSS-Snap-Scrolling (`scroll-snap-type: x mandatory`)
- Auto-scroll des aktiven Tabs ins Sichtfeld (`scrollIntoView`)
- Keine Scrollbar sichtbar (`::-webkit-scrollbar: none`)
- Aktiver Tab mit Gold-Hintergrund + leichtem Box-Shadow

### Hero-Section

- 100dvh Höhe (Dynamic Viewport für iOS Safari)
- Mehrschichtige Gradient-Overlays für Lesbarkeit
- `fetchPriority="high"` auf Hero-Bild für schnelles LCP
- Scroll-Indicator mit CSS-Bounce-Animation

### Autoren-Integration

- `AuthorChip.tsx`: Avatar (Gravatar aus WP-API) + Name + Datum
- Non-intrusiv unter dem Artikel-Titel platziert
- Fallback: Initials-Avatar bei fehlender Gravatar-URL
- Graceful: Bei fehlendem Autor wird "Fiume" angezeigt

### Offline-First

- `api.ts` speichert alle API-Antworten in `localStorage` (15 min TTL)
- Service Worker (via Workbox): `NetworkFirst` für API, `CacheFirst` für Bilder
- Bei Offline werden gecachte Daten angezeigt

### Dark Mode

- Standardmäßig dunkel (`dark`-Klasse auf `<html>`)
- Inline-Script in `index.html` verhindert FOUC (Flash of Unstyled Content)
- CSS Custom Properties – alle Farben via `var(--...)` für sofortigen Wechsel
- Transitions: `background-color 0.3s ease, color 0.3s ease` auf `body`

---

## Supabase RLS-Beispiele

### User kann nur eigene Bookmarks sehen

```sql
create policy "Users can view own bookmarks"
  on public.bookmarks for select
  using (auth.uid() = user_id);
```

### Kommentare erst nach Freigabe sichtbar

```sql
create policy "Anyone can read approved comments"
  on public.comments for select
  using (approved = true);
```

### Kommentar freischalten (als Admin im SQL-Editor)

```sql
-- Alle ausstehenden Kommentare anzeigen
select c.id, c.text, c.post_id, u.name, c.created_at
from public.comments c
join public.users u on c.user_id = u.id
where c.approved = false
order by c.created_at desc;

-- Kommentar freischalten
update public.comments set approved = true where id = 'comment-uuid-here';
```

---

## Mobile Testing

### Browser DevTools (Empfohlen)

```
Chrome → DevTools (F12) → Gerät-Symbol (Toggle Device Toolbar)
→ iPhone 14 Pro / Samsung Galaxy S23 wählen
→ Netzwerk-Throttling: "Fast 3G" oder "Offline" testen
```

### Echtes Gerät (mit Dev-Server)

```bash
# Lokale IP herausfinden
ipconfig  # Windows
ifconfig  # Mac/Linux

# Dev-Server für Netzwerk zugänglich machen
npm run dev -- --host

# Auf Handy: http://192.168.1.XXX:3000 öffnen
```

### iOS Safari Debug

```
Mac: Safari → Entwickler → [iPhone-Name] → localhost
→ Web Inspector für Remote-Debugging
```

---

## Geplante Erweiterungen

- [ ] Push-Benachrichtigungen (Capacitor Push Notifications + Supabase Edge Functions)
- [ ] Offline-Artikel-Speicherung (vollständiger Content gecacht)
- [ ] Biometrische Authentifizierung (Capacitor Biometric Auth)
- [ ] Teilen-Intent für native Share Sheets
- [ ] Apple Sign-In / Google Sign-In via Supabase OAuth
- [ ] Analytics (Plausible, Privacy-first)

---

*Fiume Magazin App – Entwickelt mit ❤️ für das literarische Web*
