# Changelog — Smartys Player (webOS)

## 1.6.13 (29.12.2026) — Pairing mit dem Steuerkreuz erreichbar

- **Ursache:** Die Ansichten `view-pairing` und `view-unlock` hatten keine eigene
  Fokus-Gruppe. Hoch/Runter lief in `ersterFokus()` und suchte die Home-Gruppen
  (Tabs, Kategorien, Sender) — die sind dort ausgeblendet, also passierte nichts.
  „Prüfen — Playlist laden“ war nur mit der Magic-Remote-Maus zu erreichen.
- **Fix:** neue Fokus-Gruppen `pairing` (beide Knöpfe) und `unlock` (Passwortfeld,
  Entschlüsseln, Zurück); beim Öffnen der Ansicht springt der Fokus automatisch
  auf den ersten Knopf, Hoch/Runter und Links/Rechts laufen durch die Knöpfe.


## 1.6.12 (26.12.2026) — Line laedt wieder neben Jellyfin (Fix zu 1.6.10/1.6.11)

- **Ursache:** Die beiden Aenderungen aus 1.6.10/1.6.11 waren nur in der
  Versionszeile im Paket — die Lade-Bedingung pruefte weiter nur auf „Liste
  nicht leer“. Sobald Jellyfin-Filme/Serien drinstanden, galt sie als voll und
  die Line wurde nie geladen. Jetzt zaehlt der Code, ob **Line**-Eintraege fehlen,
  und zeichnet beim Reiterwechsel auch ohne Neuladen.


## 1.6.11 (26.12.2026) — Reiterwechsel zeichnet auch bei geladenen Daten

- `activateTab()` rief `renderMovies()`/`renderSeries()` nur im Lade-Zweig. Waren
  Filme/Serien schon im Speicher (z. B. nach dem Jellyfin-Laden), blieb das Raster
  beim Wechsel leer. Jetzt wird auch ohne Neuladen gezeichnet.


## 1.6.10 (26.12.2026) — Line-Filme laden auch mit Jellyfin im Speicher

- Der Lade-Schalter für Filme/Serien prüfte nur, ob die Liste überhaupt Einträge hat.
  Standen schon Jellyfin-Filme drin, galt sie als voll und die Line wurde nie
  geladen. Jetzt zählt, ob LINE-Einträge fehlen.


## 1.6.9 (26.12.2026) — Jellyfin und Line zusammen, nicht statt

- **Filme/Serien beider Quellen bleiben:** `jfVodLaden()` ersetzte die Listen durch
  Jellyfin-Einträge; danach waren die Line-Filme und -Kategorien weg. Jetzt wird
  gemischt wie in der Tizen-Fassung (Jellyfin vorn, Line hinten, nach Name/ID
  entdoppelt) und `loadVod()`/`loadSeries()` lassen Jellyfin-Einträge und
  -Kategorien stehen.


## 1.6.8 (26.12.2026) — Filme und Serien wieder da

- **Jellyfin wird beim Öffnen der Reiter Filme/Serien geladen:** `jfVodLaden()` lief
  nur nach der Anmeldung und im Demo-Start — nach jedem Neustart der App blieben
  Filme und Serien leer. Jetzt holt `activateTab()` die Jellyfin-Daten, sobald
  Filme oder Serien fehlen (gleiche Logik wie in der Tizen-Fassung).
- **Kamera-Reiter lädt den Kamera-Server nach,** wenn die Liste beim Start leer war.


## 1.6.7 (26.12.2026) — Jellyfin-Anmeldung per QR wieder da

- **Anmelden tut wieder sichtbar etwas:** das Jellyfin-Panel wird beim Klick in den
  sichtbaren Bereich gescrollt (vorher lag es unter dem Bildrand).
- **QR-Code steht direkt im Jellyfin-Panel** (Server-Adresse, QR, Hinweis) statt
  weiter unten in den Einstellungen.
- **LAN-Adresse auch ohne webOSTV.js:** `qrwebIp` fragt zusaetzlich über
  `PalmServiceBridge`, sonst blieb der QR bei „Keine Netzwerkadresse“ leer.
- **Handy-Eingabe nimmt Jellyfin-Zugangsdaten an:** `qrwebUebernehmen` wertet
  `ziel = jf` aus (Server, Benutzer, Passwort) und meldet an.


## 1.6.6 (17.12.2026) — Logo oben rechts

- Das Smartys-Logo steht jetzt oben rechts in der Kopfzeile (vor Profil und
  Einstellungen), nicht mehr links neben dem Titel. Damit beginnt der Titel
  wieder am linken Rand und die Tabs rutschen nicht mehr.
- Reine Layout-Aenderung, keine Funktion geaendert.

## 1.6.5 (15.12.2026) — Qwen-Basis mit allen Features

- Basis wieder der als stabil erprobte Qwen-Stand (1.5.96/1.6.04).
- **Filmansicht „Vorschau Style“** wieder aktiv: eine Reihe, fokussiertes
  Cover wechselt auf 16:9 und spielt die Vorschau mit Ton. Coverwand bleibt
  als Umschalter in den Einstellungen erhalten.
- **Panel-Zugang** wieder sichtbar in den Einstellungen: Player-ID, Passwort,
  QR-Code und „Line neu laden“.
- **Programmnummern** und die Sortierung ausschließlich in den Einstellungen
  bleiben erhalten.
- Zurück aus einem Stream führt in die zugehörige Liste. Das letzte Zurück auf
  der obersten Ebene fragt über `platformBack()` erneut, ob die App beendet
  werden soll.
- Große Film-/Serienlisten behalten das 60-Sekunden-Timeout, damit sie auf
  webOS nicht mehr nach 15 Sekunden abbrechen.

## 1.6.03 (15.12.2026) — VOD Timeout auf webOS behoben

- **Filme und Serien laden wieder.** webOS brach die großen
  `get_vod_streams`-/`get_series`-Antworten nach 15 s ab (FireTV/OkHttp
  schafft das locker). Timeout für VOD/Serien auf **60 s**, Live-Listen
  auf 30 s erhöht. Verifiziert: 36.728 Filme und 8.891 Serien geladen.
- Zurück-Taste und `disableBackHistoryAPI` aus 1.6.02 bleiben aktiv.

## 1.6.02 (15.12.2026) — Zurück-Taste + Leitungs-Timeout

- **Zurück-Taste beendet die App nicht mehr aus der Senderliste.** In
  Live-/Film-/Serienlisten wird Back abgefangen; im Player führt Back
  zurück in die passende Liste (Live, Filme oder Serien).
- `disableBackHistoryAPI` in der appinfo gesetzt, damit webOS die
  Back-Taste nicht als App-Exit interpretiert.
- **Hinweis Leitungen:** „Smartys Testline“ liefert Timeouts bei
  `get_live_streams`/`get_vod_streams`; dadurch schlug der gesamte
  Ladevorgang fehl. Aktive Leitung auf eine funktionierende Line
  (z. B. Alex1) stellen.

## 1.6.01 (14.12.2026) — Panel-Zugang sichtbar + Netzwerkadresse repariert

- **Panel-Zugang steht jetzt ohne Klick direkt in den Einstellungen:**
  Player-ID (MAC), Passwort und QR-Code werden beim Öffnen der Einstellungen
  sofort gefüllt.
- **„Keine Netzwerkadresse“ repariert:** webOSTV.js ist im Paket nicht
  geladen; die LAN-Adresse kommt jetzt über den nativen
  `PalmServiceBridge` (Fallback), damit die Handy-/QR-Adresse wieder
  angezeigt wird.

## 1.6.00 (14.12.2026) — Panel-Zugang in den Einstellungen

- **Player-ID (MAC), Pairing-Passwort und QR-Code stehen jetzt in den
  Einstellungen** unter „Panel-Zugang (Line ändern)“. Damit lässt sich die
  Line nachträglich ändern, ohne die App neu zu installieren oder den
  Pairing-Screen zu suchen.
- **„Line neu laden“** prüft die Panel-Verbindung und lädt die Playlist neu.
- QR-Code wird direkt im Einstellungsfenster angezeigt (scannen →
  panel.smartys.tech).

## 1.5.99 (14.12.2026) — Sortieren nur noch in den Einstellungen

- **Kein Sortier-Menü mehr in der normalen Ansicht.** Der Zeiger-Langdruck
  der LG-Fernbedienung auf einer Gruppe öffnete bisher „Kategorie verwalten“
  inklusive Sortierung — dadurch sprang das Fenster bei Mausnutzung immer
  wieder auf. Dieser Auslöser ist entfernt, ebenso das Menü per
  Doppelklick und gehaltenem OK.
- **Sortierung** gibt es ausschließlich unter Einstellungen →
  „Gruppen sortieren & ausblenden“.
- Kategorie-Verwaltung bleibt bewusst über die MENU-Taste erreichbar.

## 1.5.98 (14.12.2026) — Vorschau mit Ton

- **Vorschau Style spielt jetzt mit Ton** statt stumm (Lautstärke 1.0).

## 1.5.97 (14.12.2026) — Filmansicht: Coverwand oder Vorschau Style

- **Neue Einstellung „Filmansicht“** (Einstellungen → Filme): **Coverwand**
  zeigt das bekannte 2:3-Raster ohne Vorschau; **Vorschau Style** zeigt eine
  einzige horizontale Reihe.
- **Vorschau Style:** Nur das fokussierte Cover wächst auf 16:9 und startet
  nach 1,2 s eine stumme Filmvorschau (ab Minute 10); das vorher gewählte
  Cover fällt automatisch auf sein normales 2:3-Cover zurück. Titel,
  Bewertung und Kurzbeschreibung stehen unter der Vorschau.
- Gelbe Rahmen um die Cover entfallen in beiden Ansichten; der Fokus ist an
  der Größe bzw. der Titelzeile erkennbar.
- „DE -“-Präfixe werden auch in der Filmliste entfernt.
- Vorschau wird beim Verlassen der Filme-Ansicht, beim Tab-Wechsel und beim
  Wechsel der Kategorie sofort freigegeben.


## 1.5.96 (13.12.2026) — 56-Sekunden-Startblockade: die wirkliche Ursache

- **Root Cause (am OLED83C67LA, webOS 26, per A/B-Messung bewiesen):** Die in
  appinfo.json registrierten Zusatz-Felder (`requiredPermissions` u. a.)
  führten bei webOS 26 dazu, dass der System-Splash ~56,5 s über der App lag
  und alle Fernbedienungs-Tasten schluckte. Die App selbst war ab Sekunde 3
  fertig und untätig — gemessen per CDP (readyState complete, 0 pending).
- **Wichtige Messlehre:** webOS liest appinfo.json beim INSTALLIEREN in die
  App-Registrierung ein. Nachträgliche Edits auf dem TV ändern das
  Startverhalten NICHT. A/B-Vergleich mit identischem Launch-API
  (SSAP system.launcher/launch): Hello-World 1,5 s, altes Paket 56,5 s,
  neues Paket mit bereinigter appinfo 1,5 s.
- **Fix:** appinfo.json auf das Kern-Minimum reduziert (id, version, vendor,
  type, main, title, icon, largeIcon). Kein `resolution`, keine
  `requiredPermissions`, kein `splashBackground` (Datei fehlte ohnehin).
- 1.5.93/1.5.94 (resolution-/stageReady-Änderungen) waren Irrwege — die
  Einträge dort sind historisch zu lesen.


## 1.5.93 (13.12.2026) — 60-Sekunden-Startblockade endgültig beseitigt

- **Ursache per Systemlog bewiesen:** `appinfo.json`-Flag `resolution` löste auf
  webOS 26 beim Start ein System-Splash-Fenster (`com.webos.app.splash`) aus,
  das ~56 s über der App lag und alle Fernbedienungs-Tasten schluckte (App
  lief derweil normal; Tasten kamen erst nach dem Splash-Timeout an).
  Homebrew Channel (ohne `resolution`) startete am selben TV sofort.
- **Fix:** `resolution` entfernt. Die 4K-Fläche (3840×2160, DPR 1) bleibt auch
  ohne das Flag identisch — gemessen am OLED83C67LA. Der stageReady()-Handshake
  aus 1.5.92 bleibt als zusätzliche Absicherung drin.


## 1.5.92 (13.12.2026) — Fernbedienung nach Start sofort scharf (webOS 26)

- **stageReady()-Handshake ergänzt.** Ursache der 60–80 s toten Fernbedienung
  nach dem App-Start am OLED83C67LA (webOS 11.2.0 / Chrome 132) gemessen:
  Die WebView lief sofort (Seiten-Debug erreichbar, JS-Herzschlag aktiv),
  echte Tasten kamen aber erst nach ~83 s an — bis dahin hielt webOS 26 die
  Eingabe wegen des fehlenden Start-Handshakes fern. Ältere Firmware
  (Chrome 79, z. B. 1080p-OLED) fragt den Handshake nicht ab — daher trat es
  dort nie auf. Jetzt: `PalmSystem.stageReady()` direkt in init() und noch
  einmal in afterUnlock() (mehrfach = No-Op).


## 1.5.91 (12.12.2026) — EPG-Cache: Sofort-EPG bei jedem Start

- **EPG wird jetzt im IndexedDB gespeichert** (Kanal-Raster-Fenster).
  Bei jedem App-Start ist das EPG damit in ~1 s da — der 30-MB-JSON-Download
  läuft nur noch einmal pro Stunde still im Hintergrund. Vorher wurde bei
  JEDEM Start neu geladen (10–20 s Wartezeit auf die Programmzeilen) — das
  war der wiederkehrende „EPG lädt und lädt“-Eindruck.


## 1.5.90 (12.12.2026) — EPG nach Versionswechsel + Cover-Retrie

- **EPG-Nachzug auf beiden Boot-Wegen:** Vorher hing der automatische
  EPG-Load nur am IndexedDB-Cache-Treffer. Nach einem Versionswechsel ist
  der Cache leer (Cache-Key ändert sich) — dann kam das EPG erst, wenn der
  Nutzer selbst das EPG öffnete (Fehlbefund auf dem Heim-TV bei 1.5.89:
  kein einziger EPG-Request, obwohl die App auf view-home stand). Jetzt
  zieht das EPG in beiden Wegen nach, mit einem In-Flight-Schutz
  (xmltvHatDaten als Wächter).
- **Cover-Wiederholung:** Am 4K-Screen (DPR 1) passen bis zu 20× mehr
  Kacheln sichtbar — viele Cover-XHRs gleichzeitig; auf langsamer Line
  failen einzelne und blieben leer. Filme- und Serien-Poster wiederholen
  den Ladeversuch einmalig nach 2,5 s (plakatFehlgeschlagen), danach wie
  bisher ausgeblendete Kachel.


## 1.5.89 (12.12.2026) — EPG vom eigenen Server (JSON statt XML)

- **Deine-Server-Lösung:** Die App holt das EPG jetzt zuerst vom eigenen
  Panel — `panel.smartys.tech/epg/DE.json` (dieselbe FreEPG-Datenbank, die
  das Panel bereits hinter `/epg/` führt). Kein 37-MB-XML-Download und kein
  XML-Parsen mehr: JSON, natives Einlesen, Aufbau in atemenden Schritten —
  der EPG-Kanal-Raster ist meist nach wenigen Sekunden gefüllt.
- Nur wenn das Panel-JSON scheitert, folgt noch die klassische Kette
  (Anbieter-XMLTV → Panel-XML) mit der bisherigen Prioritätsregeln.
- Hintergrundbefund: die 1.5.88-Verkürzung zeigte, dass die Panel-XML
  (37 MB) auf webOS 26 teils parse-abbricht (byId=0) bzw. den Hauptthread
  zu lange binds — deshalb jetzt JSON-first.


## 1.5.88 (12.12.2026) — EPG-Start ohne Fernbedienungs-Stillstand

- **Worker-Ausfall sofort sichtbar:** Lädt das EPG-Worker-Skript nicht auf
  (webOS 26 / Chrome 132 lädt file://-Worker teils gar nicht), springt die
  App jetzt SOFORT auf den klassischen Weg um — vorher saß der Start 60 s
  still und fror danach beim Sync-Parsen ein (Fernbedienung tot, Nutzer-
  befund am neueren TV ~30–60 s). Zusätzlich fällt der Warne-Timer von
  60 s auf 8 s.
- **Schnellere Fehlversuche im EPG-Load:** toter Anbieter-XHR: 10 s statt
  45 s (Worker) bzw. 12 s statt 30 s (klassisch) — das Panel-EPG, das
  immer mitgeladen wird, liefert dann früher.

## 1.5.87 (12.12.2026) — Randlos-Layout

- **Rand-Spalte um alle Ansichten entfernt:** Der alte Overscan-Schutz
  (`.view`-Padding 12px oben/unten, 24px links/rechts) ließ auf allen vier
  Seiten jeder Ansicht eine Spalte ohne Bild stehen — der Nutzer sah damit
  einen Rahmen um den kompletten Player. Padding ist jetzt 0: Player, Menüs
  und Listen laufen full-bleed (Pixelmessung am TV: 0px an jeder Kante).
- Die Textgrößen-Steuerung A+/A− sitzt (seit 1.5.85) in den Einstellungen
  und lag auf Geräten mit älterem Stand (z. B. Heim-TV 1.5.82) noch nicht vor.

## 1.5.85 (12.12.2026) — UI-Skalierung (A+/A−) + 4K-Layout-Korrektur

- **A+/A− in den Einstellungen:** Root-Zoom in 5%-Schritten (90–130 %),
  persistiert per localStorage (`uiskalierung`). Ziel: lesbar auf allen TVs.
- **4K-Fassung (C6-Experimente):** webOS 26 rendert die 4K-App-Ebene mit
  DPR 1 → alles Mini. Die C6-Variante setzt `<meta name="viewport"
  content="width=1920">` → Layout zurueck auf 1920-CSS, Panel bleibt
  randlos nativ 4K. Der minimale Rest-Rand ist TV-Bildformat (Just Scan).


## 1.5.86 (12.12.2026) — A+/A− Scroll-Hotfix

- Klick auf A+/A− rief renderSettings() neu auf und die Einstellungs-
  Ansicht sprang nach oben. Jetzt: kein Re-Render, scrollTop wird
  beim Zoom-Patch bewahrt, Statustext direkt aktualisiert.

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