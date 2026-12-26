/*
 * qrweb/server.js — Eingabe am Handy fuer Smartys Player (webOS)
 *
 * Laeuft auf dem TV (Node v8.12, Port 8080) und liefert eine kleine Seite,
 * auf der man am Handy Suchbegriff, Playlist-, EPG-Adresse, Freitext und
 * Jellyfin-Zugangsdaten eintippt. Die App pollt http://127.0.0.1:8080/get.
 *
 *   GET  /        Formular
 *   POST /set     { ziel: "jf"|"search"|"playlist"|"epg"|"text", ... }
 *   GET  /get     zuletzt gesendete Eingabe als JSON
 *
 * Nichts verlaesst das Heimnetz.
 */
var http = require("http");
var PORT = 8080;

var last = { ts: 0 };

function esc(s) {
    return String(s == null ? "" : s)
        .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}

function seite() {
    return "<!doctype html><html lang=\"de\"><head><meta charset=\"utf-8\">" +
"<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">" +
"<title>Smartys Player — Handy-Eingabe</title><style>" +
"*{box-sizing:border-box}" +
"body{margin:0;padding:18px;background:#0B0E14;color:#E6EDF3;font:16px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}" +
"h1{font-size:20px;margin:0 0 4px}p.lead{margin:0 0 18px;color:#8FA3C8;font-size:14px}" +
"section{background:#10141F;border-radius:12px;padding:14px;margin-bottom:14px}" +
"h2{font-size:15px;margin:0 0 10px;color:#FFC94D;letter-spacing:.03em;text-transform:uppercase}" +
"label{display:block;font-size:13px;color:#8FA3C8;margin:8px 0 4px}" +
"input{width:100%;padding:12px;border-radius:8px;border:1px solid #2A3247;background:#0B0E14;color:#E6EDF3;font-size:16px}" +
"button{margin-top:12px;width:100%;padding:13px;border:0;border-radius:8px;background:#FFC94D;color:#10141F;font-size:16px;font-weight:700}" +
"button:active{opacity:.75}" +
".msg{margin-top:10px;font-size:14px;color:#6FCF9F;min-height:18px}" +
".msg.err{color:#E5484D}" +
"</style></head><body>" +
"<h1>Smartys Player</h1>" +
"<p class=\"lead\">Eingabe fuer den Fernseher — nichts verlaesst das Heimnetz.</p>" +

"<section><h2>Jellyfin-Anmeldung</h2>" +
"<label for=\"jf-server\">Server (leer = der am TV eingestellte)</label>" +
"<input id=\"jf-server\" autocapitalize=\"off\" autocorrect=\"off\" spellcheck=\"false\" placeholder=\"http://192.168.1.238:8096\">" +
"<label for=\"jf-user\">Benutzer</label>" +
"<input id=\"jf-user\" autocapitalize=\"off\" autocorrect=\"off\" spellcheck=\"false\">" +
"<label for=\"jf-pw\">Passwort</label>" +
"<input id=\"jf-pw\" type=\"password\" autocapitalize=\"off\" autocorrect=\"off\" spellcheck=\"false\">" +
"<button type=\"button\" onclick=\"sende('jf')\">Am TV anmelden</button>" +
"<div class=\"msg\" id=\"m-jf\"></div></section>" +

"<section><h2>Suche</h2>" +
"<input id=\"search\" autocapitalize=\"off\" autocorrect=\"off\" spellcheck=\"false\" placeholder=\"Sendername oder Film\">" +
"<button type=\"button\" onclick=\"sende('search')\">Suchen</button>" +
"<div class=\"msg\" id=\"m-search\"></div></section>" +

"<section><h2>Playlist-Adresse</h2>" +
"<input id=\"url\" autocapitalize=\"off\" autocorrect=\"off\" spellcheck=\"false\" placeholder=\"http://…/get.php?username=…\">" +
"<button type=\"button\" onclick=\"sende('playlist')\">Speichern</button>" +
"<div class=\"msg\" id=\"m-playlist\"></div></section>" +

"<section><h2>EPG-Adresse</h2>" +
"<input id=\"epg\" autocapitalize=\"off\" autocorrect=\"off\" spellcheck=\"false\" placeholder=\"http://…/xmltv.php?…\">" +
"<button type=\"button\" onclick=\"sende('epg')\">Speichern</button>" +
"<div class=\"msg\" id=\"m-epg\"></div></section>" +

"<section><h2>Freitext an den TV</h2>" +
"<input id=\"text\" placeholder=\"Kurze Nachricht\">" +
"<button type=\"button\" onclick=\"sende('text')\">Senden</button>" +
"<div class=\"msg\" id=\"m-text\"></div></section>" +

"<script>" +
"function sende(ziel){" +
"  var d={ziel:ziel}, m=document.getElementById('m-'+ziel);" +
"  if(ziel==='jf'){d.server=document.getElementById('jf-server').value.trim();" +
"    d.user=document.getElementById('jf-user').value.trim();" +
"    d.pw=document.getElementById('jf-pw').value;}" +
"  if(ziel==='search'){d.search=document.getElementById('search').value.trim(); if(!d.search) return;}" +
"  if(ziel==='playlist'){d.url=document.getElementById('url').value.trim(); if(!d.url) return;}" +
"  if(ziel==='epg'){d.epg=document.getElementById('epg').value.trim(); if(!d.epg) return;}" +
"  if(ziel==='text'){d.text=document.getElementById('text').value.trim(); if(!d.text) return;}" +
"  if(ziel==='jf'&&(!d.user||!d.pw)){m.className='msg err';m.textContent='Benutzer und Passwort fehlen.';return;}" +
"  var x=new XMLHttpRequest();" +
"  x.open('POST','/set',true);" +
"  x.setRequestHeader('Content-Type','application/json');" +
"  x.onload=function(){" +
"    if(x.status===200){m.className='msg';m.textContent='An den Fernseher geschickt.';" +
"      if(ziel==='jf')document.getElementById('jf-pw').value='';}" +
"    else {m.className='msg err';m.textContent='Fehler '+x.status;}};" +
"  x.onerror=function(){m.className='msg err';m.textContent='Keine Verbindung zum Fernseher.';};" +
"  x.send(JSON.stringify(d));" +
"}" +
"</script></body></html>";
}

var server = http.createServer(function (req, res) {
    var pfad = String(req.url || "/").split("?")[0];

    if (pfad === "/get") {
        var body = JSON.stringify(last);
        res.writeHead(200, {
            "Content-Type": "application/json; charset=utf-8",
            "Access-Control-Allow-Origin": "*",
            "Cache-Control": "no-store"
        });
        res.end(body);
        return;
    }

    if (pfad === "/set" && req.method === "POST") {
        var roh = "";
        req.on("data", function (c) {
            roh += c;
            if (roh.length > 20000) { try { req.destroy(); } catch (e) {} }
        });
        req.on("end", function () {
            var d = null;
            try { d = JSON.parse(roh); } catch (e) { d = null; }
            if (!d || !d.ziel) {
                res.writeHead(400, { "Content-Type": "application/json" });
                res.end('{"ok":false}');
                return;
            }
            d.ts = Date.now();
            last = d;
            console.log("set:", d.ziel, d.ziel === "jf" ? ("user=" + d.user) : "");
            res.writeHead(200, {
                "Content-Type": "application/json; charset=utf-8",
                "Access-Control-Allow-Origin": "*"
            });
            res.end('{"ok":true}');
        });
        return;
    }

    if (pfad === "/" || pfad === "/index.html") {
        res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
        res.end(seite());
        return;
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("not found");
});

server.on("error", function (e) {
    console.log("qrweb Fehler:", e && e.message);
});

server.listen(PORT, function () {
    console.log("qrweb laeuft auf :" + PORT);
});
