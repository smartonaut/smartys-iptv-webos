# Changelog — Smartys Player (webOS)

Alle Fassungen im Überblick, neueste oben. Jede Fassung ist als `.ipk` auf
player.smartys.tech (`/download/player_webos`) ausgeliefert; Paketkennung seit
1.5.55x `com.smartys.tech`. Ältere Einträge stehen im Forum-Thread
https://forum.smartys.tech/d/6.

## 1.5.82 — 09.12.2026

- **EPG für Sky Cinema Premiere +24:** Die Line schreibt „SKY CINEMA
  PREMIERE +24 4K“ (ohne „-n“), das Panel-EPG führt ihn als „Sky Cinema
  Premieren +24“ (72 Programmeinträge) — Alias schließt die Brücke.
  Der Provider-EPG führt alle Sky-Cinema-Plätze mit 0 Programmen, deshalb
  greift ausschließlich der Panel-Weg.
- **„No Data“-Platzhalter gefiltert:** Die Panel-Quelle führt 52 Kanäler
  (u. a. Sky Cinema Premieren +24) nur mit „No Data“-Einträgen ohne echte
  Sendungen. Diese Programme werden jetzt beim Parsen verworfen — OSD und
  EPG-Raster zeigen ehrlich „Kein EPG“ statt Fake-Blöcken mit „No Data“.

## 1.5.81 — 09.12.2026

- **EPG für Sky Bundesliga 1–10 wieder da:** Die Line schreibt die
  Bundesliga-Plätze „SKY BUNDESLIGA n (UHD) [EVENTS-ONLY]“, das Panel-EPG führt
  sie als „Sky Sport Bundesliga n“ — die Zuordnung griff nicht. 11 Alias-Einträge
  schließen die Brücke; alle Ziele gegen die echte Panel-Datei verifiziert.
  Betroffen waren auch Sky Bundesliga 4K (Live-Event) und die
  Events-only-Varianten 2–10. Sky Sport 1–10, Premier League und Top Event
  spielten bereits über die übereinstimmenden Panel-IDs.

## 1.5.80 — 06.12.2026

- **EPG-Lücken bei einzelnen Sendern geschlossen:** Das Panel-EPG wird nicht mehr
  nur bei einem komplett leeren Provider-EPG geladen, sondern ergänzt immer alle
  fehlenden Sender. Vorhandene Provider-Daten behalten Vorrang; ein Panel-Fehler
  löscht keine bereits geladenen Daten.
- Regressionstest mit echter Panel-Datei für 19 gemeldete Sender, darunter VOX,
  VOXup, sixx, 3sat, arte, Kabel Eins Classics, HGTV, Sky-Sender, ProSieben MAXX,
  DMAX, KiKA, Syfy, Deluxe Musik, E! Entertainment und n-tv.
- Alias **Deluxe Musik → Deluxe Music** für die abweichende Panel-Schreibweise.

## 1.5.79 — 06.12.2026

- **Panel-EPG ergänzt einzelne Sender:** Das Panel-EPG wird nicht mehr nur
  bei komplett leerem Provider-EPG geladen, sondern ergänzt fehlende Sender
  immer; Provider-Daten behalten Vorrang. Regressionstest mit echter
  Panel-Datei für die 19 gemeldeten Sender (VOX, sixx, 3sat, arte, Sky u. a.).

## 1.5.78 — 05.12.2026

- **Senderliste Layout:** Abstand zwischen Senderlogo und Kanalname vergrößert
  (Gap von 14px auf 22px + 6px extra Margin), sodass das Logo nicht mehr an der Schrift klebt.

## 1.5.77 — 05.12.2026

- **Senderlogos in der Senderübersicht:**
  Jeder Sender zeigt nun links vor Name/Nummer ein dezentes Senderlogo
  (44x38px, `object-fit: contain`, `loading="lazy"`).
  Bei fehlendem Logo oder Ladefehler wird die Box unsichtbar geschaltet,
  ohne das Listenlayout zu stören.

## 1.5.76 — 05.12.2026

- **OSD-Einblendung beim Senderwechsel / Streamstart:**
  Das OSD und die Kopfzeile werden beim Kanalstart direkt eingeblendet (`ui-visible`)
  und via `playing`/`loadedmetadata` Events für volle 5 Sekunden aktiv gehalten,
  sobald der Stream anläuft (statt vorzeitig durch Buffern auszugehen).
- **Kanalwechsel per Channel-Tasten (CH+ / CH-):**
  Unterstützung für KeyCode 33 (ChannelUp) und 34 (ChannelDown) im Player,
  schaltet direkt zum nächsten/vorherigen Sender durch und blendet jeweils das OSD für 5s ein.

## 1.5.75 — 05.12.2026

- **Fernbedienungs-Fokus auf 'Zurück'-Button im Player:**
  Wenn das OSD / die Kopfzeile eingeblendet ist (z. B. nach OK), kann mit
  Pfeiltaste HOCH (oder LINKS im Live-TV) der "← Zurück"-Knopf direkt mit der
  Fernbedienung fokussiert werden (goldener Fokusrahmen).
  Ein Druck auf OK löst ihn dann aus, Pfeiltaste RUNTER gibt den Fokus wieder frei.
  Beim Fokus auf Zurück wird der OSD-Timer verlängert, damit die Leiste nicht
  während der Auswahl verschwindet.

## 1.5.74 — 05.12.2026

- **Internationaler Länder-Prefix-Filter (cleanDisplayTitle):**
  Länderkennungen werden nicht nur für DE, sondern international und formatübergreifend
  bereinigt: Tags wie `[DE]`, `(TR)`, `|UK|`, `[4K]`, sowie `TR - `, `US: `, `FR | `,
  `AT - `, `CH - ` und `DE-` (ohne echte Wörter wie DELUXE oder DELTA zu beschädigen).
  Greift jetzt sowohl im OSD als auch direkt in der Senderliste (`.ch-name`).
- **Fokus & Scroll-Wiederherstellung beim Verlassen des Players:**
  Wird ein Sender abgespielt, merkt sich `playLiveNoGate` die `lastWatchedSid`.
  Beim Druck auf `Zurück` (oder Verlassen des Players) springt der Fokus nicht
  mehr ins Topmenü ("Live TV"), sondern scrollt die Senderliste exakt auf den
  zuletzt geschauten Kanal und fokussiert ihn direkt wieder.

## 1.5.73 — 05.12.2026

- **OSD-Timer:** OSD wird beim Stream-Start (und standardmäßig) für 5 Sekunden
  eingeblendet und schließt sich dann automatisch.
- **EPG in der Senderliste sofort sichtbar:**
  1. `letzteVon` / `letzteBis` im Virtual-Scroller zurückgesetzt, sodass `renderLiveChannels()`
     die Zeilen tatsächlich mit neuen EPG-Daten füllt statt abzuwinken.
  2. `homeViewsFrisch()` baut die Senderliste beim Verlassen des Players immer frisch auf.
  3. `nachXmltvGeladen()` aktualisiert die Liste unabhängig davon, ob `state.currentView`
     noch `view-home` oder bereits `view-player` ist.
  4. Kontrast und Schriftgröße von `.ch-epg` angehoben (15px, helleres Blau/Gold).

## 1.5.72 — 05.12.2026

- **Design an Menüblau angepasst (#10141F / #141A2A / #1A2238):**
  Soliderer bläulicher Verlauf (rgba(16,22,36,0.78) unten bis 0.0 oben), damit
  Texte auch über hellem Videobild glasklar lesbar sind, der Menü-Look erhalten bleibt
  und das Bild bläulich durchscheint.
- **Logo-Abstand vergrößert:** Lücke zwischen Senderlogo und Kanalname verdoppelt (2.0vw),
  sitzt nicht mehr direkt dran.
- **Sendername aufgeräumt:** 'DE -' / 'DE-' Präfix wird in Titelzeile und OSD automatisch
  abgeschnitten (z. B. 'RTL UHD' statt 'DE-RTL UHD').

## 1.5.71 — 05.12.2026

- **webOS Hardware-Rendering Fix:** backdrop-filter komplett entfernt (Chromium
  unter webOS rendert über dem Video-Punch-Through sonst einen opaken/schwarzen Block).
- **Echtes transparentes Königsblau:** linear-gradient auf rgba(10,28,64,0.45) bis 0.0,
  sodass das Bild dahinter wirklich sichtbar durchschimmert.
- **Abstand in der EPG-Zeile vergrößert:** 1.2vw Lücke zwischen Startzeit und Titel.

## 1.5.70 — 05.12.2026

- **OSD blau und deutlich durchsichtiger:** Tönung von Schwarz auf Blau
  (rgba(16,32,60)), Deckkraft unten von 74 % auf 55 %, oben auf 0 % —
  das Bild ist in der Leiste sichtbar. Etwas flacher (Padding oben 1,4 vw).
- **Restzeit in der EPG-Zeile** statt eigener Fußzeile bei Live-TV
  („18:30 · noch 22 min"), dadurch eine Zeile weniger.
- **EPG in der Senderliste:** nach jedem EPG-Laden wird die Liste neu
  gezeichnet (`nachXmltvGeladen()`). Vorher passierte das nur im
  Cache-Pfad — kam das EPG später (oder nach dem Speicher-Wächter), blieb
  die Liste ohne Programmzeilen, während das OSD schon Daten hatte.

## 1.5.69 — 05.12.2026

- **Ersatz-EPG vom eigenen Panel:** schlaegt der Anbieter fehl (seine Domain
  `linemg0tv.xyz` loest nicht mehr auf), wird automatisch
  `https://panel.smartys.tech/epg/DE.xml` geladen — dieselbe Rueckfallebene
  wie in der Android-Fassung, mit den abgeglichenen Zeiten. 692 Sender,
  38 MB, Worker-geparst.
- **Namenszuordnung immer aktiv:** bisher wurde der Sendername nur bei
  Kanaelen OHNE `epg_channel_id` ausgewertet. Beim Panel-EPG heissen die
  Kanaele aber `ComedyCentral.de` & Co., die Anbieter-ID passt nie — jetzt
  greift beides nacheinander (`epgKanalId()`), in OSD und EPG-Raster.
- **Aliase** fuer Sender, die anders heissen: `ARD` → `Das Erste`,
  `Sky Cinema Premieren` → `Sky Cinema Premiere`. Eckige Klammern
  (z. B. `[4K]`) werden beim Normalisieren entfernt.

## 1.5.68 — 05.12.2026

- **OSD ueber die volle Breite, unten verankert** — kein Kasten mehr, sondern
  eine Leiste mit weichem Verlauf nach oben (`rgba(7,10,16)` von 74 % auf 0 %),
  sodass das Bild durchscheint. Blur 0,55 vw, Text mit weichem Schatten.
- **Keine festen Breiten mehr:** saemtliche OSD-Masse (Padding, Logo-Feld,
  Schriftgroessen, Balkenhoehe, Radien, Abstaende) sowie Kopfzeile und
  Playertitel stehen jetzt in `vw` und skalieren mit der Aufloesung.
  Logo-Feld 5,2 × 2,95 vw mit `object-fit: contain` — jede Senderkachel
  gleich gross, unabhaengig vom Seitenverhaeltnis des Logos.
- **Lesbarkeit:** Sekundaertexte von 0,8 auf 0,95 vw und heller (#CBD6EA),
  Balken von 0,3 auf 0,45 vw mit hellerem Track und Gold-Verlauf.

## 1.5.67 — 05.12.2026

- **OSD im Android-Stil („002") übernommen:** 900 px breite Karte unten links,
  `rgba(11,14,20,0.72)` mit Blur, 20 px Radius, weicher Schatten — dieselbe
  Palette wie der Rest (#E8EEFC Text, #6B7A99 gedämpft, #8FA3C8 sekundär,
  #FFC94D Gold, #232C42 Balken). Titel 30 px statt 22 px.
- **Senderlogo in festem Feld** (112 × 64 px, #141A2A): das Bild wird per
  `object-fit: contain` eingepasst, dadurch ist jede Kachel gleich groß.
  Ohne `stream_icon` verschwindet das Feld ganz.
- **Mehr Luft zur Programmanzeige:** EPG-Block mit 22 px Abstand, darin
  Startzeit (gold), Titel, Endzeit, darunter der 6 px hohe Fortschrittsbalken
  mit Gold-Glow und die Zeile „Danach: HH:MM Titel".
- **Kanalzeile** unter dem Titel („Kanal 12 · Kategorie") wie in der
  Android-Fassung.

## 1.5.66 — 05.12.2026

- **Keine Dauer-Kopfzeile mehr:** Titel und Zurueck-Knopf im Player sind
  standardmaessig unsichtbar (Live-TV und VOD gleich) und erscheinen nur bei
  OK bzw. bei Mausbewegung — zusammen mit dem OSD.
- **OSD wieder vollstaendig:** Senderlogo (aus `stream_icon` des Providers),
  Uhrzeit, EPG-Zeile mit laufender und naechster Sendung, Laufbalken,
  Position/Gesamtlaenge und Restzeit. Ursache fuer die abgespeckte Anzeige:
  das `<video>`-Element hatte `controls` — die nativen Regler legten sich
  ueber das OSD und zeigten nur eine nackte Leiste. Regler sind jetzt aus.
- **Play/Pause wieder erreichbar:** da die nativen Regler weg sind, schalten
  die Medientasten (415/19/179) die Wiedergabe um; das OSD zeigt dabei ein ⏸.

## 1.5.65 — 05.12.2026

- **Filme und Serien ohne Dauer-Titel:** die Kopfzeile im Player (Titel +
  Zurueck-Knopf) ist im VOD komplett ausgeblendet. Der Titel steht nur noch im
  OSD, das die OK-Taste ein- und ausblendet — zusammen mit Laufbalken,
  Position/Gesamtlaenge und Restzeit. Live-TV bleibt unveraendert.

## 1.5.63 — 04.12.2026

- **Suchzeile als eigene Stufe der Pfeil-Navigation** (Live-TV, Filme, Serien):
  Tab-Zeile → runter → Suche → runter → Senderliste bzw. Raster, und zurück
  genauso. Vorher war das Feld nur mit Maus oder Magic Remote zu treffen.
- **OK auf der Suchzeile** setzt den Fokus ins Eingabefeld — erst damit öffnet
  der Fernseher die Bildschirmtastatur.
- **Alter Sprung „rechts ins Suchfeld" entfernt**: er war wirkungslos, weil die
  Regel „rechts verlässt das Feld" den Fokus im selben Tastendruck wieder auf
  die Topbar zurückholte. Rechts endet jetzt in den Topbar-Knöpfen.
- **Versionsnummer korrigiert**: in der 1.5.62 stand `APP_VERSION` in
  `js/app.js` auf 1.5.61, die App zeigte innen die falsche Nummer. Jetzt 1.5.63
  in `appinfo.json` und `js/app.js`.
- Bekannt: das ausgelieferte Paket enthält noch neun Editor-Sicherungen
  (`js/app.js.bak` … `.bak8`, `css/style.css.bak`); `build_ipk.sh` schließt sie
  ab dem nächsten Bau aus.

## 1.5.62 — 29.11.2026

- **Vollständiges Paket** (108 Dateien, 805.224 Bytes) — die reduzierte
  193-KB-Demo-Fassung, die kurzzeitig als 1.5.61 ausgeliefert wurde, ist ersetzt
  (Sprachen und Icons wieder enthalten).
- **Ohne Geräte- und Firmendaten**: Übernahme-Tabelle in `js/identity.js` leer,
  `js/geraet.js` nicht versioniert.
- **App-Kennung `com.smartys.tech`** statt `com.smartys.iptv`; Anleitung auf
  player.smartys.tech/webos-install.html entsprechend aktualisiert.
- Features unverändert zur 1.5.61: Filme/Serien nach Nummer oder A–Z sortierbar,
  Gruppenliste hält Scrollposition und Fokuszeile, Programmnummern in der
  Senderliste ein-/ausschaltbar.
