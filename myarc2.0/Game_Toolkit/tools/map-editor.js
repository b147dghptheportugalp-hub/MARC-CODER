/* =========================================
   GAME TOOLKIT
   MAP EDITOR
========================================= */

(function () {

    "use strict";

    let canvas;
    let ctx;

    let mapWidth = 20;
    let mapHeight = 15;

    let tileSize = 32;

    let selectedTile = "grass";

    let showGrid = true;

    let isDrawing = false;

    let mapData = [];

    let history = [];
    let historyIndex = -1;


    /* =========================================
       TILE DATA
    ========================================= */

    const tiles = {

        grass: {
            name: "Grass",
            icon: "🌿",
            color: "#4b9b45"
        },

        dirt: {
            name: "Dirt",
            icon: "🟫",
            color: "#9a6a42"
        },

        water: {
            name: "Water",
            icon: "💧",
            color: "#3f83d8"
        },

        stone: {
            name: "Stone",
            icon: "🪨",
            color: "#777f8c"
        },

        sand: {
            name: "Sand",
            icon: "🏖️",
            color: "#d8bf70"
        },

        tree: {
            name: "Tree",
            icon: "🌳",
            color: "#2f7137"
        },

        wall: {
            name: "Wall",
            icon: "🧱",
            color: "#a65d55"
        },

        lava: {
            name: "Lava",
            icon: "🌋",
            color: "#d9533f"
        },

        road: {
            name: "Road",
            icon: "🛣️",
            color: "#4b4b52"
        },

        void: {
            name: "Empty",
            icon: "⬛",
            color: "#161a24"
        }

    };


    /* =========================================
       OPEN MAP EDITOR
    ========================================= */

    window.openMapEditor = function () {

        openCustomTool(
            "🗺️ Map Editor",

            `
            <div class="map-editor">

                <!-- TOOLBAR -->

                <div class="map-toolbar">

                    <div class="map-toolbar-section">

                        <strong>Tiles</strong>

                        <div
                            id="map-tile-list"
                            class="map-tile-list"
                        ></div>

                    </div>


                    <div class="map-toolbar-section">

                        <label>
                            Width

                            <input
                                id="map-width"
                                type="number"
                                min="5"
                                max="60"
                                value="20"
                            >
                        </label>


                        <label>
                            Height

                            <input
                                id="map-height"
                                type="number"
                                min="5"
                                max="60"
                                value="15"
                            >
                        </label>


                        <button id="map-resize">
                            📐 Resize
                        </button>

                    </div>


                    <div class="map-toolbar-section">

                        <button
                            id="map-undo"
                            title="Undo"
                        >
                            ↩️
                        </button>

                        <button
                            id="map-redo"
                            title="Redo"
                        >
                            ↪️
                        </button>

                        <button id="map-clear">
                            🗑️ Clear
                        </button>

                        <button id="map-grid">
                            🕸️ Grid
                        </button>

                    </div>


                    <div class="map-toolbar-section">

                        <button id="map-save">
                            💾 Save JSON
                        </button>

                    </div>

                </div>


                <!-- MAP -->

                <div class="map-editor-area">

                    <div class="map-canvas-wrapper">

                        <canvas
                            id="map-canvas"
                        ></canvas>

                    </div>

                </div>


                <!-- STATUS -->

                <div class="map-status">

                    <span id="map-selected-status">
                        🌿 Grass
                    </span>

                    <span id="map-size-status">
                        20 × 15
                    </span>

                    <span>
                        🖱️ Paint
                    </span>

                </div>

            </div>
            `
        );


        setTimeout(
            initializeMapEditor,
            0
        );

    };


    /* =========================================
       INITIALIZE
    ========================================= */

    function initializeMapEditor() {

        canvas =
            document.getElementById(
                "map-canvas"
            );

        if (!canvas) {
            return;
        }

        ctx =
            canvas.getContext("2d");

        createEmptyMap();

        buildTileButtons();

        setupControls();

        setupDrawing();

        drawMap();

        saveHistory();

    }


    /* =========================================
       CREATE MAP
    ========================================= */

    function createEmptyMap() {

        mapData = [];

        for (
            let y = 0;
            y < mapHeight;
            y++
        ) {

            const row = [];

            for (
                let x = 0;
                x < mapWidth;
                x++
            ) {

                row.push("grass");

            }

            mapData.push(row);

        }

    }


    /* =========================================
       TILE BUTTONS
    ========================================= */

    function buildTileButtons() {

        const container =
            document.getElementById(
                "map-tile-list"
            );

        if (!container) {
            return;
        }

        container.innerHTML = "";

        Object.entries(tiles).forEach(
            ([id, tile]) => {

                const button =
                    document.createElement(
                        "button"
                    );

                button.className =
                    "map-tile-button";

                if (
                    id === selectedTile
                ) {

                    button.classList.add(
                        "active"
                    );

                }

                button.dataset.tile = id;

                button.innerHTML = `
                    <span>
                        ${tile.icon}
                    </span>

                    <small>
                        ${tile.name}
                    </small>
                `;

                button.addEventListener(
                    "click",
                    function () {

                        selectedTile = id;

                        document
                            .querySelectorAll(
                                ".map-tile-button"
                            )
                            .forEach(
                                btn =>
                                    btn.classList.remove(
                                        "active"
                                    )
                            );

                        button.classList.add(
                            "active"
                        );

                        updateStatus();

                    }
                );

                container.appendChild(
                    button
                );

            }
        );

    }


    /* =========================================
       DRAW MAP
    ========================================= */

    function drawMap() {

        if (!canvas || !ctx) {
            return;
        }

        canvas.width =
            mapWidth * tileSize;

        canvas.height =
            mapHeight * tileSize;


        for (
            let y = 0;
            y < mapHeight;
            y++
        ) {

            for (
                let x = 0;
                x < mapWidth;
                x++
            ) {

                drawTile(
                    x,
                    y,
                    mapData[y][x]
                );

            }

        }


        if (showGrid) {

            drawGrid();

        }

    }


    /* =========================================
       DRAW TILE
    ========================================= */

    function drawTile(
        x,
        y,
        tileId
    ) {

        const tile =
            tiles[tileId];

        if (!tile) {
            return;
        }

        const px =
            x * tileSize;

        const py =
            y * tileSize;


        ctx.fillStyle =
            tile.color;

        ctx.fillRect(
            px,
            py,
            tileSize,
            tileSize
        );


        /*
            Simple visual texture
        */

        if (
            tileId === "grass"
        ) {

            ctx.fillStyle =
                "rgba(255,255,255,0.08)";

            ctx.fillRect(
                px + 5,
                py + 6,
                3,
                3
            );

            ctx.fillRect(
                px + 19,
                py + 17,
                3,
                3
            );

        }


        if (
            tileId === "water"
        ) {

            ctx.strokeStyle =
                "rgba(255,255,255,0.16)";

            ctx.lineWidth = 2;

            ctx.beginPath();

            ctx.moveTo(
                px + 5,
                py + 12
            );

            ctx.lineTo(
                px + 14,
                py + 12
            );

            ctx.lineTo(
                px + 23,
                py + 12
            );

            ctx.stroke();

        }


        if (
            tileId === "stone"
        ) {

            ctx.strokeStyle =
                "rgba(0,0,0,0.15)";

            ctx.strokeRect(
                px + 5,
                py + 5,
                tileSize - 10,
                tileSize - 10
            );

        }


        if (
            tileId === "road"
        ) {

            ctx.strokeStyle =
                "rgba(255,255,255,0.15)";

            ctx.lineWidth = 2;

            ctx.beginPath();

            ctx.moveTo(
                px + tileSize / 2,
                py + 3
            );

            ctx.lineTo(
                px + tileSize / 2,
                py + tileSize - 3
            );

            ctx.stroke();

        }

    }


    /* =========================================
       GRID
    ========================================= */

    function drawGrid() {

        ctx.strokeStyle =
            "rgba(255,255,255,0.16)";

        ctx.lineWidth = 1;


        for (
            let x = 0;
            x <= mapWidth;
            x++
        ) {

            ctx.beginPath();

            ctx.moveTo(
                x * tileSize + 0.5,
                0
            );

            ctx.lineTo(
                x * tileSize + 0.5,
                canvas.height
            );

            ctx.stroke();

        }


        for (
            let y = 0;
            y <= mapHeight;
            y++
        ) {

            ctx.beginPath();

            ctx.moveTo(
                0,
                y * tileSize + 0.5
            );

            ctx.lineTo(
                canvas.width,
                y * tileSize + 0.5
            );

            ctx.stroke();

        }

    }


    /* =========================================
       DRAWING
    ========================================= */

    function setupDrawing() {

        canvas.addEventListener(
            "mousedown",
            function (event) {

                isDrawing = true;

                paintFromMouse(
                    event
                );

            }
        );


        canvas.addEventListener(
            "mousemove",
            function (event) {

                if (!isDrawing) {
                    return;
                }

                paintFromMouse(
                    event
                );

            }
        );


        canvas.addEventListener(
            "mouseup",
            stopDrawing
        );


        canvas.addEventListener(
            "mouseleave",
            stopDrawing
        );


        canvas.addEventListener(
            "touchstart",
            function (event) {

                event.preventDefault();

                isDrawing = true;

                paintFromTouch(
                    event
                );

            },
            {
                passive: false
            }
        );


        canvas.addEventListener(
            "touchmove",
            function (event) {

                event.preventDefault();

                if (!isDrawing) {
                    return;
                }

                paintFromTouch(
                    event
                );

            },
            {
                passive: false
            }
        );


        canvas.addEventListener(
            "touchend",
            stopDrawing
        );


        window.addEventListener(
            "mouseup",
            stopDrawing
        );

    }


    /* =========================================
       MOUSE PAINT
    ========================================= */

    function paintFromMouse(
        event
    ) {

        const rect =
            canvas.getBoundingClientRect();

        const scaleX =
            canvas.width /
            rect.width;

        const scaleY =
            canvas.height /
            rect.height;

        const x =
            (event.clientX - rect.left) *
            scaleX;

        const y =
            (event.clientY - rect.top) *
            scaleY;


        paintTile(
            x,
            y
        );

    }


    /* =========================================
       TOUCH PAINT
    ========================================= */

    function paintFromTouch(
        event
    ) {

        if (
            !event.touches.length
        ) {
            return;
        }

        const touch =
            event.touches[0];

        const rect =
            canvas.getBoundingClientRect();

        const scaleX =
            canvas.width /
            rect.width;

        const scaleY =
            canvas.height /
            rect.height;

        const x =
            (touch.clientX - rect.left) *
            scaleX;

        const y =
            (touch.clientY - rect.top) *
            scaleY;


        paintTile(
            x,
            y
        );

    }


    /* =========================================
       PAINT TILE
    ========================================= */

    function paintTile(
        x,
        y
    ) {

        const tileX =
            Math.floor(
                x / tileSize
            );

        const tileY =
            Math.floor(
                y / tileSize
            );


        if (
            tileX < 0 ||
            tileY < 0 ||
            tileX >= mapWidth ||
            tileY >= mapHeight
        ) {
            return;
        }


        if (
            mapData[tileY][tileX] ===
            selectedTile
        ) {
            return;
        }


        mapData[tileY][tileX] =
            selectedTile;


        drawMap();

    }


    /* =========================================
       STOP DRAWING
    ========================================= */

    function stopDrawing() {

        if (!isDrawing) {
            return;
        }

        isDrawing = false;

        saveHistory();

    }


    /* =========================================
       CONTROLS
    ========================================= */

    function setupControls() {

        const resize =
            document.getElementById(
                "map-resize"
            );

        const undo =
            document.getElementById(
                "map-undo"
            );

        const redo =
            document.getElementById(
                "map-redo"
            );

        const clear =
            document.getElementById(
                "map-clear"
            );

        const grid =
            document.getElementById(
                "map-grid"
            );

        const save =
            document.getElementById(
                "map-save"
            );


        resize.addEventListener(
            "click",
            resizeMap
        );


        undo.addEventListener(
            "click",
            undoMap
        );


        redo.addEventListener(
            "click",
            redoMap
        );


        clear.addEventListener(
            "click",
            clearMap
        );


        grid.addEventListener(
            "click",
            function () {

                showGrid =
                    !showGrid;

                drawMap();

            }
        );


        save.addEventListener(
            "click",
            saveMap
        );

    }


    /* =========================================
       RESIZE MAP
    ========================================= */

    function resizeMap() {

        const widthInput =
            document.getElementById(
                "map-width"
            );

        const heightInput =
            document.getElementById(
                "map-height"
            );


        const newWidth =
            Math.max(
                5,
                Math.min(
                    60,
                    parseInt(
                        widthInput.value
                    ) || 20
                )
            );


        const newHeight =
            Math.max(
                5,
                Math.min(
                    60,
                    parseInt(
                        heightInput.value
                    ) || 15
                )
            );


        mapWidth =
            newWidth;

        mapHeight =
            newHeight;


        createEmptyMap();

        history = [];

        historyIndex = -1;

        drawMap();

        saveHistory();

        updateStatus();

    }


    /* =========================================
       CLEAR MAP
    ========================================= */

    function clearMap() {

        if (
            !confirm(
                "Clear the entire map?"
            )
        ) {
            return;
        }


        for (
            let y = 0;
            y < mapHeight;
            y++
        ) {

            for (
                let x = 0;
                x < mapWidth;
                x++
            ) {

                mapData[y][x] =
                    "void";

            }

        }


        drawMap();

        saveHistory();

    }


    /* =========================================
       HISTORY
    ========================================= */

    function saveHistory() {

        const snapshot =
            JSON.stringify(
                mapData
            );


        if (
            historyIndex <
            history.length - 1
        ) {

            history =
                history.slice(
                    0,
                    historyIndex + 1
                );

        }


        history.push(
            snapshot
        );


        if (
            history.length > 50
        ) {

            history.shift();

        }


        historyIndex =
            history.length - 1;

    }


    /* =========================================
       RESTORE HISTORY
    ========================================= */

    function restoreHistory(
        index
    ) {

        if (
            index < 0 ||
            index >= history.length
        ) {
            return;
        }


        mapData =
            JSON.parse(
                history[index]
            );


        mapHeight =
            mapData.length;

        mapWidth =
            mapData[0].length;


        const widthInput =
            document.getElementById(
                "map-width"
            );

        const heightInput =
            document.getElementById(
                "map-height"
            );


        widthInput.value =
            mapWidth;

        heightInput.value =
            mapHeight;


        drawMap();

        updateStatus();

    }


    /* =========================================
       UNDO
    ========================================= */

    function undoMap() {

        if (
            historyIndex <= 0
        ) {
            return;
        }

        historyIndex--;

        restoreHistory(
            historyIndex
        );

    }


    /* =========================================
       REDO
    ========================================= */

    function redoMap() {

        if (
            historyIndex >=
            history.length - 1
        ) {
            return;
        }

        historyIndex++;

        restoreHistory(
            historyIndex
        );

    }


    /* =========================================
       SAVE JSON
    ========================================= */

    function saveMap() {

        const map = {

            name:
                "My Game Map",

            width:
                mapWidth,

            height:
                mapHeight,

            tileSize:
                tileSize,

            tiles:
                mapData

        };


        const json =
            JSON.stringify(
                map,
                null,
                4
            );


        const blob =
            new Blob(
                [json],
                {
                    type:
                        "application/json"
                }
            );


        const url =
            URL.createObjectURL(
                blob
            );


        const link =
            document.createElement(
                "a"
            );

        link.href =
            url;

        link.download =
            "game-map.json";

        link.click();


        URL.revokeObjectURL(
            url
        );

    }


    /* =========================================
       STATUS
    ========================================= */

    function updateStatus() {

        const selected =
            document.getElementById(
                "map-selected-status"
            );

        const size =
            document.getElementById(
                "map-size-status"
            );


        if (selected) {

            const tile =
                tiles[selectedTile];

            selected.textContent =
                `${tile.icon} ${tile.name}`;

        }


        if (size) {

            size.textContent =
                `${mapWidth} × ${mapHeight}`;

        }

    }

})();