const GRID_SIZE = 20;
const TYPES = ['grass', 'road', 'water', 'start', 'finish'];
let mapData = [];

function showScreen(screenId) {
    const screens = document.querySelectorAll('.screen');
    screens.forEach(function(s) {
        s.classList.add('hidden');
    });
    
    const activeScreen = document.getElementById(screenId);
    activeScreen.classList.remove('hidden');
    
    if (screenId === 'screen-menu') {
        loadSavedMapsList();
    }
}

function startNewMap() {
    mapData = [];
    for (let y = 0; y < GRID_SIZE; y++) {
        let row = [];
        for (let x = 0; x < GRID_SIZE; x++) {
            row.push('grass');
        }
        mapData.push(row);
    }
    renderGrid();
    showScreen('screen-editor');
}

function renderGrid() {
    const grid = document.getElementById('grid');
    grid.style.gridTemplateColumns = 'repeat(' + GRID_SIZE + ', 30px)';
    grid.innerHTML = '';

    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            const tile = document.createElement('div');
            const type = mapData[y][x];
            
            tile.className = 'tile ' + type;
            
            if (type === 'start') {
                tile.innerText = 'S';
            }
            if (type === 'finish') {
                tile.innerText = 'F';
            }

            tile.onclick = function() {
                let currentType = mapData[y][x];
                if (currentType === 'path') {
                    currentType = 'road';
                }

                let currentIndex = TYPES.indexOf(currentType);
                let nextIndex = (currentIndex + 1) % TYPES.length;
                let nextType = TYPES[nextIndex];

                if (nextType === 'start' || nextType === 'finish') {
                    for (let tempY = 0; tempY < GRID_SIZE; tempY++) {
                        for (let tempX = 0; tempX < GRID_SIZE; tempX++) {
                            if (mapData[tempY][tempX] === nextType) {
                                mapData[tempY][tempX] = 'grass';
                            }
                        }
                    }
                }

                mapData[y][x] = nextType;
                renderGrid();
            };
            grid.appendChild(tile);
        }
    }
}

function solvePath() {
    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            if (mapData[y][x] === 'path') {
                mapData[y][x] = 'road';
            }
        }
    }

    let startPos = null;
    let finishPos = null;

    for (let y = 0; y < GRID_SIZE; y++) {
        for (let x = 0; x < GRID_SIZE; x++) {
            if (mapData[y][x] === 'start') {
                startPos = { x: x, y: y };
            }
            if (mapData[y][x] === 'finish') {
                finishPos = { x: x, y: y };
            }
        }
    }

    if (startPos === null || finishPos === null) {
        alert("Musíš umístit Start (S) a Cíl (F)!");
        renderGrid();
        return;
    }

    let queue = [ [startPos] ];
    let visited = new Set();
    visited.add(startPos.x + ',' + startPos.y);

    let foundPath = null;

    while (queue.length > 0) {
        let path = queue.shift();
        let current = path[path.length - 1];

        if (current.x === finishPos.x && current.y === finishPos.y) {
            foundPath = path;
            break;
        }

        const directions = [
            { dx: 0, dy: 1 },
            { dx: 0, dy: -1 },
            { dx: 1, dy: 0 },
            { dx: -1, dy: 0 }
        ];

        for (let i = 0; i < directions.length; i++) {
            let nextX = current.x + directions[i].dx;
            let nextY = current.y + directions[i].dy;

            if (nextX >= 0 && nextX < GRID_SIZE && nextY >= 0 && nextY < GRID_SIZE) {
                let nextType = mapData[nextY][nextX];
                let key = nextX + ',' + nextY;

                if (visited.has(key) === false) {
                    if (nextType === 'road' || nextType === 'finish') {
                        visited.add(key);
                        let newPath = [...path, { x: nextX, y: nextY }];
                        queue.push(newPath);
                    }
                }
            }
        }
    }

    if (foundPath !== null) {
        for (let i = 1; i < foundPath.length - 1; i++) {
            let p = foundPath[i];
            mapData[p.y][p.x] = 'path';
        }
        renderGrid();
    } else {
        alert("Cesta po silnici neexistuje!");
        renderGrid();
    }
}

function saveMap() {
    const name = prompt("Jak se má mapa jmenovat?");
    if (name === null || name === "") {
        return;
    }

    const savedString = localStorage.getItem('carTracks_v1');
    let saved = {};
    if (savedString !== null) {
        saved = JSON.parse(savedString);
    }

    saved[name] = mapData;
    localStorage.setItem('carTracks_v1', JSON.stringify(saved));
    alert("Uloženo!");
    loadSavedMapsList();
}

function loadSavedMapsList() {
    const container = document.getElementById('saved-maps-list');
    const savedString = localStorage.getItem('carTracks_v1');
    let saved = {};
    if (savedString !== null) {
        saved = JSON.parse(savedString);
    }
    
    const keys = Object.keys(saved);
    if (keys.length === 0) {
        container.innerHTML = '<p>Žádné mapy v paměti.</p>';
    } else {
        container.innerHTML = '';
    }

    for (let i = 0; i < keys.length; i++) {
        let name = keys[i];
        const div = document.createElement('div');
        div.className = 'map-item';
        div.innerHTML = '<strong>' + name + '</strong><br><br>' +
            '<button class="btn btn-small" onclick="loadMap(\'' + name + '\')">Otevřít</button> ' +
            '<button class="btn btn-secondary btn-small" onclick="deleteMap(\'' + name + '\')">Smazat</button>';
        container.appendChild(div);
    }
}

function loadMap(name) {
    const savedString = localStorage.getItem('carTracks_v1');
    if (savedString !== null) {
        const saved = JSON.parse(savedString);
        mapData = saved[name];
        renderGrid();
        showScreen('screen-editor');
        document.getElementById('current-map-name').innerText = "Editor: " + name;
    }
}

function deleteMap(name) {
    const confirmDelete = confirm("Smazat mapu " + name + "?");
    if (confirmDelete === true) {
        const savedString = localStorage.getItem('carTracks_v1');
        if (savedString !== null) {
            let saved = JSON.parse(savedString);
            delete saved[name];
            localStorage.setItem('carTracks_v1', JSON.stringify(saved));
            loadSavedMapsList();
        }
    }
}

function exportMap() {
    const jsonString = JSON.stringify(mapData);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = "track-export.json";
    a.click();
    URL.revokeObjectURL(url);
}

function importMap(e) {
    const file = e.target.files[0];
    if (file === undefined) {
        return;
    }
    const reader = new FileReader();
    reader.onload = function(ev) {
        try {
            mapData = JSON.parse(ev.target.result);
            renderGrid();
            showScreen('screen-editor');
            document.getElementById('current-map-name').innerText = "Importovaná mapa";
        } catch(err) {
            alert("Chyba při importu souboru.");
        }
    };
    reader.readAsText(file);
}

loadSavedMapsList();