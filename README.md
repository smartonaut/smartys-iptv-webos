# Smartys IPTV — LG webOS App

Native IPTV-App für LG Smart TVs (webOS) — Parität zu Android 0.8.57 und Desktop 2.4.2.

## Features

- Live-TV & EPG-Infobar (Sendezeit, Fortschrittsbalken, Videoformat)
- **Stillstands-Wächter**: merkt, wenn das Bild einfriert, und verbindet nach 3 s neu
- **Puffer einstellbar** (Automatik oder 3–30 s) — gegen Ruckeln auf schwachen Leitungen
- **Programmraster** mit 6-Stunden-Fenster; Klick auf eine Sendung startet den Sender
- **Staffel abspielen**: Folgeschlange mit Abspann-Hinweis statt stummem Sprung
- **Mehrzeilen-Modus**: Gruppen mehrerer Leitungen werden zusammengefasst
- **IMDb- und Filmstarts-Verweis** als QR-Code (der Fernseher kann keine Links öffnen)
- VOD: Filme & Serien mit Cover, Beschreibung und Trailer
- Suche, Merken & Fortsetzen (Multi-View, Aufnahme und Timeshift gibt es auf
  webOS nicht)
- AES-256-verschlüsselte Lines (Panel-Entschlüsselung)
- Pairing per MAC + Passwort oder QR-Code aus dem Panel
- Abwärtskompatible webOS-APIs (läuft auf webOS 6.0/Chrome 79 aufwärts, also
  ab den 2021er-Modellen wie dem C1, bis webOS 26). Ältere Geräte (webOS 4/5)
  sind wegen fehlendem CSS `min()` und Flex-`gap` nicht mehr garantiert
  pixelgenau; Randfälle deckt der `no-flexgap`-Fallback ab

## Installation (Developer Mode)

1. Kostenloses LG-Developer-Konto auf <https://webostv.developer.lge.com/> anlegen
2. App „Developer Mode" aus dem LG Content Store installieren, mit dem Konto
   anmelden, „Dev Mode Status" = ON, danach „Key Server" = ON
3. `com.smartys.tech_<version>_all.ipk` per `ares-install` oder webOS Dev Manager
   installieren (IP + Passcode stehen in der Developer-Mode-App)
4. Details: [INSTALLATION.md](INSTALLATION.md)

## Versionsstand

Aktuell: **v1.6.01** — siehe [CHANGELOG.md](CHANGELOG.md).

## Sicherheitshinweise

- **Provider-Credentials (IPTV-Leitung):** Nach dem Entsperren liegen
  Server-URL, Benutzername und Passwort der Leitung unverschlüsselt im
  localStorage der App (Parität zu Android, bewusste Design-Entscheidung).
  Wer am TV Dev-Mode-/Debugger-Zugang hat oder ein App-Backup liest, kann
  sie auslesen. Auf geteilten Fernsehern ggf. vor Übergabe abmelden
  (App-Daten löschen). Verschlüsselt geliefert wird die Zeile vom Panel
  (AES-256-GCM, gerätegebunden) — die Klartextablage ist nur der lokale Cache.
- **Jellyfin:** seit 1.5.97 wird nur der langlebige AccessToken gespeichert,
  nie das Passwort (ein einst gespeicherter Klartextwert wird
  beim nächsten Anmelden entfernt).

## Lizenz

MIT — siehe [LICENSE](LICENSE).
