"use strict";

/**
 * Main Orchestrator for Smartys Player v2
 */
var App = (function() {
    var currentView = null;
    var activeCategory = "all";
    var activeVodCategory = "all";
    var activeCamSource = "firmen"; // 'firmen', 'frei', 'streams'

    // Search Manager for all lists
    var Search = {
        filter: function(data, query, key) {
            if (!query) return data;
            var q = query.toLowerCase();
            return data.filter(function(item) {
                return (item[key] || "").toLowerCase().indexOf(q) !== -1;
            });
        }
    };

    // Preview Helpers
    var Preview = {
        show: function(data) {
            if (!Store.get('preview_enabled')) return;
            var box = document.getElementById('preview-box');
            if (!box) return;
            box.classList.remove('hidden');
            var title = document.getElementById('pv-title');
            if (title) title.textContent = data.name || 'Vorschau';
            PlaybackEngine.playPreview(data);
        },
        hide: function() {
            var box = document.getElementById('preview-box');
            if (box) box.classList.add('hidden');
            PlaybackEngine.stopPreview();
        }
    };

    // View Definitions
    var Views = {
        pairing: {
            render: function() {
                var container = document.getElementById('app-container');
                container.innerHTML = '';
                
                var wrapper = UI.createEl('div', 'view-wrapper');
                var title = UI.createEl('h1', 'view-title', 'Willkommen im Smartys Player');
                
                var macInput = UI.createEl('input', 'input-field');
                macInput.placeholder = 'MAC Adresse';
                macInput.id = 'pairing-mac';
                
                var pwInput = UI.createEl('input', 'input-field');
                pwInput.placeholder = 'Passwort';
                pwInput.type = 'password';
                pwInput.id = 'pairing-pw';
                
                var btn = UI.createEl('button', 'btn-primary', 'Aktivieren');
                
                btn.onclick = function() {
                    var mac = document.getElementById('pairing-mac').value;
                    var pw = document.getElementById('pairing-pw').value;
                    
                    API.panel.pair(mac, pw).then(function(res) {
                        if (res.status === 'success') {
                            Store.set('token', res.token);
                            Store.set('paired', true);
                            Store.syncWithLocal('token', 'player_token');
                            Store.syncWithLocal('paired', 'player_paired');
                            showView('dashboard');
                        } else {
                            alert('Fehler: ' + res.message);
                        }
                    }).catch(function(err) {
                        alert('Netzwerkfehler beim Pairing');
                    });
                };
                
                wrapper.appendChild(title);
                wrapper.appendChild(macInput);
                wrapper.appendChild(pwInput);
                wrapper.appendChild(btn);
                container.appendChild(wrapper);
                
                UI.setFocus(macInput);
            }
        },
        dashboard: {
            render: function() {
                var container = document.getElementById('app-container');
                container.innerHTML = '';
                
                var wrapper = UI.createEl('div', 'view-wrapper');
                var title = UI.createEl('h1', 'view-title', 'Hauptmenü');
                
                var grid = UI.createEl('div', 'menu-grid');
                
                var items = [
                    { label: 'Live TV', action: function() { showView('live'); } },
                    { label: 'Filme', action: function() { showView('movies'); } },
                    { label: 'Serien', action: function() { showView('series'); } },
                    { label: 'Downloads', action: function() { showView('downloads'); } },
                    { label: 'Kameras', action: function() { showView('cams'); } },
                    { label: 'Einstellungen', action: function() { showView('settings'); } }
                ];
                
                items.forEach(function(item) {
                    var btn = UI.createEl('button', 'menu-item', item.label);
                    btn.onclick = item.action;
                    grid.appendChild(btn);
                });
                
                wrapper.appendChild(title);
                wrapper.appendChild(grid);
                container.appendChild(wrapper);
                
                UI.setFocus(grid.firstChild);
            }
        },
        live: {
            render: function() {
                var container = document.getElementById('app-container');
                container.innerHTML = '';
                
                var wrapper = UI.createEl('div', 'view-wrapper');
                var title = UI.createEl('h1', 'view-title', 'Live TV');
                
                var cols = UI.createEl('div', 'columns');
                
                var sidebar = UI.createEl('div', 'sidebar');
                var listContainer = UI.createEl('div', 'channellist');
                
                var searchInput = UI.createEl('input', 'search');
                searchInput.placeholder = 'Sender suchen...';
                
                wrapper.appendChild(title);
                wrapper.appendChild(searchInput);
                cols.appendChild(sidebar);
                cols.appendChild(listContainer);
                wrapper.appendChild(cols);
                container.appendChild(wrapper);
                
                var catList = new UI.VirtualList(sidebar, {
                    itemHeight: 40,
                    renderItem: function(data, el) {
                        el.className = 'cat-item' + (activeCategory === data.category_id ? ' active' : '');
                        el.textContent = data.category_name;
                        el.onclick = function() {
                            activeCategory = data.category_id;
                            updateList(searchInput.value);
                            catList.setData(Store.get('live_categories') || []);
                        };
                    }
                });
                
                var vlist = new UI.VirtualList(listContainer, {
                    itemHeight: 74,
                    renderItem: function(data, el) {
                        el.className = 'list-item';
                        el.innerHTML = '<span class=\"item-name\">' + (data.name || 'Unbekannter Sender') + '</span>';
                        el.tabIndex = 0;
                        el.onfocus = function() { Preview.show({ url: data.url, name: data.name, kind: 'live' }); };
                        el.onblur = function() { Preview.hide(); };
                        el.onclick = function() {
                            Store.set('currentPlayback', { url: data.url, kind: 'live' });
                            PlaybackEngine.play(Store.get('currentPlayback'));
                        };
                    }
                });
                
                function updateList(query) {
                    API.xtream.getLiveStreams(Store.get('server'), Store.get('user'), Store.get('pass')).then(function(res) {
                        var filtered = res;
                        if (activeCategory !== 'all') {
                            filtered = filtered.filter(function(item) {
                                return item.category_id === activeCategory;
                            });
                        }
                        filtered = Search.filter(filtered, query, 'name');
                        vlist.setData(filtered);
                    });
                }
                
                API.xtream.getLiveCategories(Store.get('server'), Store.get('user'), Store.get('pass')).then(function(res) {
                    var cats = [{ category_id: 'all', category_name: 'Alle Sender' }].concat(res);
                    Store.set('live_categories', cats);
                    catList.setData(cats);
                });
                
                searchInput.oninput = function() {
                    updateList(this.value);
                };
                
                updateList('');
                UI.setFocus(searchInput);
            }
        },
        movies: {
            render: function() {
                var container = document.getElementById('app-container');
                container.innerHTML = '';
                
                var wrapper = UI.createEl('div', 'view-wrapper');
                var title = UI.createEl('h1', 'view-title', 'Filme');
                
                var cols = UI.createEl('div', 'columns');
                var sidebar = UI.createEl('div', 'sidebar');
                var gridContainer = UI.createEl('div', 'grid');
                
                var searchInput = UI.createEl('input', 'search');
                searchInput.placeholder = 'Film suchen...';
                
                wrapper.appendChild(title);
                wrapper.appendChild(searchInput);
                cols.appendChild(sidebar);
                cols.appendChild(gridContainer);
                wrapper.appendChild(cols);
                container.appendChild(wrapper);
                
                var catList = new UI.VirtualList(sidebar, {
                    itemHeight: 40,
                    renderItem: function(data, el) {
                        el.className = 'cat-item' + (activeVodCategory === data.category_id ? ' active' : '');
                        el.textContent = data.category_name;
                        el.onclick = function() {
                            activeVodCategory = data.category_id;
                            updateGrid(searchInput.value);
                            catList.setData(Store.get('vod_categories') || []);
                        };
                    }
                });
                
                var vgrid = new UI.VirtualGrid(gridContainer, {
                    itemWidth: 160,
                    itemHeight: 240,
                    renderItem: function(data, el) {
                        el.className = 'grid-item';
                        el.innerHTML = '<img src=\"' + (data.cover || 'img/no-cover.png') + '\" class=\"item-cover\">' +
                                       '<div class=\"item-label\">' + (data.name || 'Unbekannt') + '</div>';
                        el.tabIndex = 0;
                        el.onfocus = function() { Preview.show({ url: data.url, name: data.name, kind: 'vod' }); };
                        el.onblur = function() { Preview.hide(); };
                        el.onclick = function() {
                            showDetail('movie', data);
                        };
                    }
                });
                
                function updateGrid(query) {
                    API.xtream.getLiveStreams(Store.get('server'), Store.get('user'), Store.get('pass')).then(function(res) {
                        var filtered = res;
                        if (activeVodCategory !== 'all') {
                            filtered = filtered.filter(function(item) { return item.category_id === activeVodCategory; });
                        }
                        filtered = Search.filter(filtered, query, 'name');
                        vgrid.setData(filtered);
                    });
                }
                
                API.xtream.getLiveCategories(Store.get('server'), Store.get('user'), Store.get('pass')).then(function(res) {
                    var cats = [{ category_id: 'all', category_name: 'Alle Filme' }].concat(res);
                    Store.set('vod_categories', cats);
                    catList.setData(cats);
                });
                
                searchInput.oninput = function() {
                    updateGrid(this.value);
                };
                
                updateGrid('');
                UI.setFocus(searchInput);
            }
        },
        movieDetail: {
            render: function(data) {
                var container = document.getElementById('app-container');
                container.innerHTML = '';
                
                var wrapper = UI.createEl('div', 'detail');
                var cover = UI.createEl('img', 'detail-cover');
                cover.src = data.cover || 'img/no-cover.png';
                
                var info = UI.createEl('div', 'detail-info');
                var title = UI.createEl('h2', 'detail-title', data.name);
                var desc = UI.createEl('p', 'detail-desc', data.description || 'Keine Beschreibung verfügbar.');
                
                var btnPlay = UI.createEl('button', 'btn-primary', '▶ Abspielen');
                btnPlay.onclick = function() {
                    Store.set('currentPlayback', { url: data.url, kind: 'vod' });
                    PlaybackEngine.play(Store.get('currentPlayback'));
                };
                
                var btnDl = UI.createEl('button', 'btn-ghost', '⬇ Download');
                btnDl.onclick = function() {
                    var filename = data.name.replace(/[^a-z0-9]/gi, '_') + '.ts';
                    API.agent.download(data.url, filename).then(function() {
                        alert('Download gestartet: ' + filename);
                    }).catch(function() {
                        alert('Download fehlgeschlagen');
                    });
                };
                
                var btnBack = UI.createEl('button', 'btn-ghost', '← Zurück');
                btnBack.onclick = function() { showView('movies'); };
                
                info.appendChild(title);
                info.appendChild(desc);
                info.appendChild(btnPlay);
                info.appendChild(btnDl);
                info.appendChild(btnBack);
                
                wrapper.appendChild(cover);
                wrapper.appendChild(info);
                container.appendChild(wrapper);
                
                UI.setFocus(btnPlay);
            }
        },
        series: {
            render: function() {
                var container = document.getElementById('app-container');
                container.innerHTML = '';
                
                var wrapper = UI.createEl('div', 'view-wrapper');
                var title = UI.createEl('h1', 'view-title', 'Serien');
                
                var cols = UI.createEl('div', 'columns');
                var sidebar = UI.createEl('div', 'sidebar');
                var gridContainer = UI.createEl('div', 'grid');
                
                var searchInput = UI.createEl('input', 'search');
                searchInput.placeholder = 'Serie suchen...';
                
                wrapper.appendChild(title);
                wrapper.appendChild(searchInput);
                cols.appendChild(sidebar);
                cols.appendChild(gridContainer);
                wrapper.appendChild(cols);
                container.appendChild(wrapper);
                
                var catList = new UI.VirtualList(sidebar, {
                    itemHeight: 40,
                    renderItem: function(data, el) {
                        el.className = 'cat-item' + (activeVodCategory === data.category_id ? ' active' : '');
                        el.textContent = data.category_name;
                        el.onclick = function() {
                            activeVodCategory = data.category_id;
                            updateGrid(searchInput.value);
                            catList.setData(Store.get('vod_categories') || []);
                        };
                    }
                });
                
                var vgrid = new UI.VirtualGrid(gridContainer, {
                    itemWidth: 160,
                    itemHeight: 240,
                    renderItem: function(data, el) {
                        el.className = 'grid-item';
                        el.innerHTML = '<img src=\"' + (data.cover || 'img/no-cover.png') + '\" class=\"item-cover\">' +
                                       '<div class=\"item-label\">' + (data.name || 'Unbekannt') + '</div>';
                        el.tabIndex = 0;
                        el.onfocus = function() { Preview.show({ url: data.url, name: data.name, kind: 'vod' }); };
                        el.onblur = function() { Preview.hide(); };
                        el.onclick = function() {
                            showDetail('series', data);
                        };
                    }
                });
                
                function updateGrid(query) {
                    API.xtream.getLiveStreams(Store.get('server'), Store.get('user'), Store.get('pass')).then(function(res) {
                        var filtered = res;
                        if (activeVodCategory !== 'all') {
                            filtered = filtered.filter(function(item) { return item.category_id === activeVodCategory; });
                        }
                        filtered = Search.filter(filtered, query, 'name');
                        vgrid.setData(filtered);
                    });
                }
                
                API.xtream.getLiveCategories(Store.get('server'), Store.get('user'), Store.get('pass')).then(function(res) {
                    var cats = [{ category_id: 'all', category_name: 'Alle Serien' }].concat(res);
                    Store.set('vod_categories', cats);
                    catList.setData(cats);
                });
                
                searchInput.oninput = function() {
                    updateGrid(this.value);
                };
                
                updateGrid('');
                UI.setFocus(searchInput);
            }
        },
        seriesDetail: {
            render: function(data) {
                var container = document.getElementById('app-container');
                container.innerHTML = '';
                
                var wrapper = UI.createEl('div', 'detail');
                var cover = UI.createEl('img', 'detail-cover');
                cover.src = data.cover || 'img/no-cover.png';
                
                var info = UI.createEl('div', 'detail-info');
                var title = UI.createEl('h2', 'detail-title', data.name);
                var desc = UI.createEl('p', 'detail-desc', data.description || 'Keine Beschreibung verfügbar.');
                
                var seasonContainer = UI.createEl('div', 'season-list');
                seasonContainer.innerHTML = '<div class=\"section-title\">Staffeln</div>';
                
                var seasons = [{ id: 1, name: 'Staffel 1' }, { id: 2, name: 'Staffel 2' }];
                seasons.forEach(function(s) {
                    var sBtn = UI.createEl('button', 'btn-ghost', s.name);
                    sBtn.onclick = function() { showView('episodes', { series: data, season: s.id }); };
                    seasonContainer.appendChild(sBtn);
                });
                
                var btnBack = UI.createEl('button', 'btn-ghost', '← Zurück');
                btnBack.onclick = function() { showView('series'); };
                
                info.appendChild(title);
                info.appendChild(desc);
                info.appendChild(seasonContainer);
                info.appendChild(btnBack);
                
                wrapper.appendChild(cover);
                wrapper.appendChild(info);
                container.appendChild(wrapper);
                
                UI.setFocus(seasonContainer.firstChild);
            }
        },
        episodes: {
            render: function(data) {
                var container = document.getElementById('app-container');
                container.innerHTML = '';
                
                var wrapper = UI.createEl('div', 'view-wrapper');
                var title = UI.createEl('h1', 'view-title', data.series.name + ' - Staffel ' + data.season);
                
                var listContainer = UI.createEl('div', 'channellist');
                
                var vlist = new UI.VirtualList(listContainer, {
                    itemHeight: 74,
                    renderItem: function(ep, el) {
                        el.className = 'list-item';
                        el.innerHTML = '<span class=\"item-name\">' + (ep.name || 'Episode') + '</span>';
                        el.tabIndex = 0;
                        el.onfocus = function() { Preview.show({ url: ep.url, name: ep.name, kind: 'vod' }); };
                        el.onblur = function() { Preview.hide(); };
                        el.onclick = function() {
                            Store.set('currentPlayback', { url: ep.url, kind: 'vod' });
                            PlaybackEngine.play(Store.get('currentPlayback'));
                        };
                    }
                });
                
                wrapper.appendChild(title);
                wrapper.appendChild(listContainer);
                container.appendChild(wrapper);
                
                var eps = [{ name: 'Episode 1', url: '#' }, { name: 'Episode 2', url: '#' }];
                vlist.setData(eps);
                
                UI.setFocus(listContainer);
            }
        },
        cams: {
            render: function() {
                var container = document.getElementById('app-container');
                container.innerHTML = '';
                
                var wrapper = UI.createEl('div', 'view-wrapper');
                var title = UI.createEl('h1', 'view-title', 'Kameras');
                
                var srcBar = UI.createEl('div', 'src-bar');
                var sources = [
                    { id: 'firmen', label: 'Firmen-Kameras' },
                    { id: 'frei', label: 'Freie Kameras' },
                    { id: 'streams', label: 'Freie Streams' }
                ];
                
                var renderSrcBar = function() {
                    srcBar.innerHTML = '';
                    sources.forEach(function(s) {
                        var btn = UI.createEl('button', 'btn-ghost' + (activeCamSource === s.id ? ' active' : ''), s.label);
                        btn.onclick = function() {
                            activeCamSource = s.id;
                            updateGrid();
                            renderSrcBar();
                        };
                        srcBar.appendChild(btn);
                    });
                };
                
                var gridContainer = UI.createEl('div', 'grid');
                
                var wallBtn = UI.createEl('button', 'btn-primary small', 'Kamera-Wand öffnen');
                wallBtn.onclick = function() { showView('camWall'); };
                
                wrapper.appendChild(title);
                wrapper.appendChild(srcBar);
                wrapper.appendChild(wallBtn);
                wrapper.appendChild(gridContainer);
                container.appendChild(wrapper);
                
                var vgrid = new UI.VirtualGrid(gridContainer, {
                    itemWidth: 160,
                    itemHeight: 240,
                    renderItem: function(data, el) {
                        el.className = 'grid-item';
                        el.innerHTML = '<img src=\"' + (data.cover || 'img/no-cover.png') + '\" class=\"item-cover\">' +
                                       '<div class=\"item-label\">' + (data.name || 'Unbekannt') + '</div>';
                        el.tabIndex = 0;
                        el.onfocus = function() { Preview.show({ url: data.url, name: data.name, kind: 'live' }); };
                        el.onblur = function() { Preview.hide(); };
                        el.onclick = function() {
                            Store.set('currentPlayback', { url: data.url, kind: 'live' });
                            PlaybackEngine.play(Store.get('currentPlayback'));
                        };
                    }
                });
                
                function updateGrid() {
                    var mockCams = [
                        { name: 'Cam 1', url: 'http://...', cover: 'img/cam1.jpg' },
                        { name: 'Cam 2', url: 'http://...', cover: 'img/cam2.jpg' },
                        { name: 'Cam 3', url: 'http://...', cover: 'img/cam3.jpg' },
                        { name: 'Cam 4', url: 'http://...', cover: 'img/cam4.jpg' }
                    ];
                    vgrid.setData(mockCams);
                }
                
                renderSrcBar();
                updateGrid();
                UI.setFocus(srcBar.firstChild);
            }
        },
        camWall: {
            render: function() {
                var container = document.getElementById('app-container');
                container.innerHTML = '';
                
                var wrapper = UI.createEl('div', 'cam-wall');
                var head = UI.createEl('div', 'cam-wall-head');
                
                var btnBack = UI.createEl('button', 'btn-ghost', '← Zurück');
                btnBack.onclick = function() { showView('cams'); };
                
                var colLabel = UI.createEl('span', 'wall-label', ' Spalten:');
                var colContainer = UI.createEl('div', 'wall-cols');
                
                [1, 2, 3, 4].forEach(function(n) {
                    var btn = UI.createEl('button', 'btn-ghost', n);
                    btn.onclick = function() { updateWall(n); };
                    colContainer.appendChild(btn);
                });
                
                head.appendChild(btnBack);
                head.appendChild(colLabel);
                head.appendChild(colContainer);
                
                var wallGrid = UI.createEl('div', 'cam-wall-grid');
                wrapper.appendChild(head);
                wrapper.appendChild(wallGrid);
                container.appendChild(wrapper);
                
                function updateWall(cols) {
                    wallGrid.innerHTML = '';
                    wallGrid.className = 'cam-wall-grid grid-cols-' + cols;
                    
                    var cams = [
                        { url: 'http://...', name: 'Cam 1' },
                        { url: 'http://...', name: 'Cam 2' },
                        { url: 'http://...', name: 'Cam 3' },
                        { url: 'http://...', name: 'Cam 4' },
                        { url: 'http://...', name: 'Cam 5' },
                        { url: 'http://...', name: 'Cam 6' },
                        { url: 'http://...', name: 'Cam 7' },
                        { url: 'http://...', name: 'Cam 8' }
                    ];
                    
                    cams.forEach(function(c) {
                        var v = UI.createEl('video', 'wall-video');
                        v.src = c.url;
                        v.autoplay = true;
                        v.muted = true;
                        v.playsInline = true;
                        wallGrid.appendChild(v);
                    });
                }
                
                updateWall(2);
                UI.setFocus(btnBack);
            }
        },        downloads: {
            render: function() {
                var container = document.getElementById('app-container');
                container.innerHTML = '';
                
                var wrapper = UI.createEl('div', 'view-wrapper');
                var title = UI.createEl('h1', 'view-title', 'Downloads');
                
                var listContainer = UI.createEl('div', 'downloads-list');
                
                wrapper.appendChild(title);
                wrapper.appendChild(listContainer);
                container.appendChild(wrapper);
                
                API.agent.checkStorage().then(function(res) {
                    if (res.ready) {
                        API.agent.listDownloads().then(function(files) {
                            if (!files || files.length === 0) {
                                listContainer.innerHTML = '<p class=\"empty\">Keine Downloads gefunden.</p>';
                                return;
                            }
                            
                            files.forEach(function(file) {
                                var item = UI.createEl('div', 'dl-item');
                                var name = UI.createEl('span', 'dl-name', file);
                                
                                var btnPlay = UI.createEl('button', 'btn-ghost small', '▶');
                                btnPlay.onclick = function() {
                                    // For local files, we assume the agent serves them or they are on a known path.
                                    // In webOS, root-agent might proxy the file.
                                    Store.set('currentPlayback', { url: 'http://192.168.1.86:8099/storage/serve?file=' + encodeURIComponent(file), kind: 'vod' });
                                    PlaybackEngine.play(Store.get('currentPlayback'));
                                };
                                
                                var btnDel = UI.createEl('button', 'btn-ghost small danger', '🗑');
                                btnDel.onclick = function() {
                                    if (confirm('Datei löschen?')) {
                                        API.agent.deleteDownload(file).then(function() {
                                            // Refresh list
                                            item.remove();
                                        });
                                    }
                                };
                                
                                item.appendChild(name);
                                item.appendChild(btnPlay);
                                item.appendChild(btnDel);
                                listContainer.appendChild(item);
                            });
                        });
                    } else {
                        listContainer.innerHTML = '<p class=\"empty\">Kein USB-Speicher erkannt.</p>';
                    }
                }).catch(function() {
                    listContainer.innerHTML = '<p class=\"empty\">Agent nicht erreichbar.</p>';
                });
                
                var btnBack = UI.createEl('button', 'btn-ghost', '← Zurück');
                btnBack.onclick = function() { showView('dashboard'); };
                wrapper.appendChild(btnBack);
                
                UI.setFocus(listContainer.firstChild || btnBack);
            }
        },

        settings: {
            render: function() {
                var container = document.getElementById('app-container');
                container.innerHTML = '';
                
                var wrapper = UI.createEl('div', 'view-wrapper');
                var title = UI.createEl('h1', 'view-title', 'Einstellungen');
                
                var settingsList = UI.createEl('div', 'settings-list');
                
                var options = [
                    { label: 'Vorschaufenster', key: 'preview_enabled', type: 'toggle' },
                    { label: 'Programmnummern', key: 'show_nums', type: 'toggle' },
                    { label: 'Sprache', key: 'lang', type: 'select' },
                    { label: 'Abmelden', action: function() { 
                        Store.set('paired', false); 
                        Store.syncWithLocal('paired', 'player_paired');
                        showView('pairing'); 
                    } }
                ];
                
                options.forEach(function(opt) {
                    var row = UI.createEl('div', 'settings-row');
                    var label = UI.createEl('span', '', opt.label);
                    
                    if (opt.action) {
                        var btn = UI.createEl('button', 'btn-ghost danger', 'Jetzt');
                        btn.onclick = opt.action;
                        row.appendChild(label);
                        row.appendChild(btn);
                    } else {
                        var val = UI.createEl('span', 'settings-val', Store.get(opt.key) || 'Aus');
                        var btn = UI.createEl('button', 'btn-ghost', 'Ändern');
                        btn.onclick = function() {
                            var newVal = !Store.get(opt.key);
                            Store.set(opt.key, newVal);
                            Store.syncWithLocal(opt.key, 'set_' + opt.key);
                            val.textContent = newVal ? 'An' : 'Aus';
                        };
                        row.appendChild(label);
                        row.appendChild(val);
                        row.appendChild(btn);
                    }
                    settingsList.appendChild(row);
                });
                
                var btnBack = UI.createEl('button', 'btn-ghost', '← Zurück');
                btnBack.onclick = function() { showView('dashboard'); };
                
                wrapper.appendChild(title);
                wrapper.appendChild(settingsList);
                wrapper.appendChild(btnBack);
                container.appendChild(wrapper);
                
                UI.setFocus(settingsList.firstChild);
            }
        }
    };

    function showView(viewId, data) {
        currentView = viewId;
        Preview.hide(); // Always kill preview on view change to prevent background play
        if (Views[viewId]) {
            Views[viewId].render(data);
        }
    }

    function showDetail(type, data) {
        if (type === 'movie') {
            showView('movieDetail', data);
        } else if (type === 'series') {
            showView('seriesDetail', data);
        }
    }

    function init() {
        Store.syncWithLocal('token', 'player_token');
        Store.syncWithLocal('paired', 'player_paired');
        
        if (Store.get('paired')) {
            showView('dashboard');
        } else {
            showView('pairing');
        }
        
        document.addEventListener('keydown', function(e) {
            if (e.keyCode === 461) {
                if (currentView !== 'dashboard') {
                    showView('dashboard');
                }
            }
        });
    }

    return {
        init: init,
        showView: showView
    };
})();

var APP = App;
