
// ---------------- CLOCK ----------------

function updateTime() {

    const now = new Date();

    // Original top bar clock
    const topClock = document.getElementById("timeElement");

    if (topClock) {
        topClock.textContent = now.toLocaleString();
    }

    // Taskbar clock
    const taskbarTime = document.getElementById("time");
    const taskbarDate = document.getElementById("date");

    if (taskbarTime) {
        taskbarTime.textContent = now.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit"
        });
    }

    if (taskbarDate) {
        taskbarDate.textContent = now.toLocaleDateString();
    }

}

updateTime();
setInterval(updateTime, 1000);


// ---------------- OPEN & CLOSE WINDOW ----------------

const windowDiv = document.getElementById("mydiv");

const openButton = document.getElementById("openButton");
const closeButton = document.getElementById("closeButton");

if (windowDiv && closeButton) {

    closeButton.onclick = function () {
        windowDiv.style.display = "none";
    };

}

if (windowDiv && openButton) {

    openButton.onclick = function () {
        windowDiv.style.display = "block";
    };

}


// ---------------- DRAGGABLE WINDOW ----------------

if (windowDiv && document.getElementById("mydivheader")) {
    dragElement(windowDiv);
}

function dragElement(elmnt) {

    let pos1 = 0;
    let pos2 = 0;
    let pos3 = 0;
    let pos4 = 0;

    const header = document.getElementById("mydivheader");

    header.onmousedown = dragMouseDown;

    function dragMouseDown(e) {

        e.preventDefault();

        pos3 = e.clientX;
        pos4 = e.clientY;

        document.onmouseup = closeDragElement;
        document.onmousemove = elementDrag;

    }

    function elementDrag(e) {

        e.preventDefault();

        pos1 = pos3 - e.clientX;
        pos2 = pos4 - e.clientY;

        pos3 = e.clientX;
        pos4 = e.clientY;

        elmnt.style.top = (elmnt.offsetTop - pos2) + "px";
        elmnt.style.left = (elmnt.offsetLeft - pos1) + "px";

    }

    function closeDragElement() {

        document.onmouseup = null;
        document.onmousemove = null;

    }

}


// ---------------- START MENU ----------------

const startBtn = document.getElementById("startBtn");
const startMenu = document.getElementById("startMenu");

if (startBtn && startMenu) {

    startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        startMenu.classList.toggle("show");
    });

    document.addEventListener("click", (e) => {

        if (
            !startMenu.contains(e.target) &&
            !startBtn.contains(e.target)
        ) {
            startMenu.classList.remove("show");
        }

    });

}


// ---------------- TASKBAR APPLICATIONS ----------------

document.querySelectorAll("[data-app]").forEach(app => {

    app.addEventListener("click", () => {

        const appName = app.dataset.app;

        document.querySelectorAll(".taskbar .app").forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.app === appName
            );

        });

        if (startMenu) {
            startMenu.classList.remove("show");
        }

        console.log("Marvos application selected:", appName);

        document.dispatchEvent(
            new CustomEvent("marvos:open-app", {
                detail: { app: appName }
            })
        );

    });

});

/* ==========================
   MARVOS WINDOW MANAGER
========================== */

const windowArea = document.getElementById("window-area");

let windowCount = 0;
let highestZ = 200;
const openWindows = {};

const appIcons = {
    Settings: "⚙️",
    Calendar: "📅",
    Browser: "🌐",
    Gallery: "🖼️",
    Terminal: "⌨️",
    Files: "📁",
    Notes: "📝"
};

// Basic app screens - we will develop each separately
const appScreens = {
    Settings: `
    <div class="settings-app">
        <aside class="settings-sidebar">
            <h2>Settings</h2>
            <button class="settings-nav active" data-section="personalization">
                🎨 Personalization
            </button>
            <button class="settings-nav" data-section="appearance">
                🌓 Appearance
            </button>
            <button class="settings-nav" data-section="about">
                💻 About
            </button>
        </aside>

        <main class="settings-content">

            <section class="settings-section" id="personalization">
                <h2>Personalization</h2>
                <p>Customize your Marvos desktop.</p>

                <h3>Accent Color</h3>
                <div class="accent-options">
                    <button data-color="#8b5cf6" style="background:#8b5cf6"></button>
                    <button data-color="#06b6d4" style="background:#06b6d4"></button>
                    <button data-color="#ec4899" style="background:#ec4899"></button>
                    <button data-color="#22c55e" style="background:#22c55e"></button>
                    <button data-color="#f97316" style="background:#f97316"></button>
                </div>

                <h3>Wallpaper</h3>
                <input type="file" id="wallpaperUpload" accept="image/*">
            </section>

            <section class="settings-section" id="appearance" hidden>
                <h2>Appearance</h2>
                <p>Choose how Marvos looks.</p>

                <select id="appearanceTheme">
                    <option value="dark">Dark Mode</option>
                    <option value="light">Light Mode</option>
                </select>

                <button id="saveAppearance">Apply Theme</button>
            </section>

            <section class="settings-section" id="about" hidden>
                <h2>About Marvos</h2>
                <p>Marvos OS v1.0</p>
                <p>Browser-based desktop environment.</p>
                <p>Designed and developed as a personal project.</p>
            </section>

        </main>
    </div>
`,

    Calendar: `
         <div class="calendar-app">
        <h2>Marvos Calendar</h2>

        <div class="calendar-form">
            <label>Select date</label>
            <input type="date" id="calendarDate">

            <label>Event name</label>
            <input type="text" id="eventName"
                   placeholder="Enter event name">

            <button id="addEvent">Add Event</button>
        </div>

        <h3>Scheduled Events</h3>
        <div id="eventList"></div>
    </div>
`,
    

    Browser: `
    <div class="browser-app">
        <div class="browser-toolbar">
            <button id="browserHome">⌂</button>
            <button id="browserBack">←</button>
            <button id="browserForward">→</button>
            <button id="browserRefresh">⟳</button>

            <input
                type="text"
                id="browserURL"
                placeholder="Search or enter website address"
            >

            <button id="browserGo">Go</button>
        </div>

        <div class="browser-home" id="browserHomePage">
            <h1>Marvos Browser</h1>
            <p>Your space on the internet.</p>
            <input
                type="text"
                id="browserSearch"
                placeholder="Search the web..."
            >
            <button id="browserSearchBtn">Search</button>
        </div>

        <iframe
            id="browserFrame"
            title="Marvos Browser"
            src="about:blank"
        ></iframe>
    </div>
`,

    Gallery: `
    <div class="gallery-app">
        <div class="gallery-header">
            <div>
                <h2>Gallery</h2>
                <p>Your memories, in one place.</p>
            </div>

            <label class="upload-btn">
                + Add Photos
                <input type="file" id="galleryUpload"
                       accept="image/*" multiple hidden>
            </label>
        </div>

        <div class="gallery-grid" id="galleryGrid"></div>
    </div>
`,

    Terminal: `
    <div class="terminal-app">
        <div class="terminal-output" id="terminalOutput">
            <p class="terminal-welcome">MARVOS OS [Version 1.0]</p>
            <p>Welcome to Marvos Terminal.</p>
            <p>Type <span class="terminal-command">help</span> to see commands.</p>
        </div>

        <div class="terminal-input-line">
            <span>user@marvos:~$</span>
            <input type="text" id="terminalInput"
                   placeholder="Enter command..." autocomplete="off">
        </div>
    </div>
`,

    Files: `
    <div class="files-app">
        <div class="files-header">
            <div>
                <h2>My Files</h2>
                <p>Manage your documents and files.</p>
            </div>

            <label class="file-upload-btn">
                + Upload
                <input type="file" id="fileUpload" multiple hidden>
            </label>
        </div>

        <div class="files-toolbar">
            <span>📁 My Computer</span>
            <span id="fileCount">0 files</span>
        </div>

        <div class="files-list" id="filesList"></div>
    </div>
`,

    Notes: `
    <div class="notes-app">

        <div class="notes-sidebar">
            <div class="notes-sidebar-header">
                <h2>My Notes</h2>
                <button id="newNote">+ New</button>
            </div>

            <div id="notesList"></div>
        </div>

        <div class="notes-editor">
            <input
                type="text"
                id="noteTitle"
                placeholder="Untitled Note"
            >

            <textarea
                id="noteContent"
                placeholder="Start writing..."
            ></textarea>

            <div class="notes-status" id="notesStatus">
                All changes saved
            </div>
        </div>

    </div>
`,
};

// Open application
function openMarvosApp(appName) {

    if (!appScreens[appName]) return;

    if (openWindows[appName]) {
        const existing = openWindows[appName];
        existing.classList.remove("minimized");
        existing.style.zIndex = ++highestZ;
        return;
    }

    windowCount++;

    const win = document.createElement("div");

    win.className = "os-window";
    win.style.zIndex = ++highestZ;
    win.style.top = `${40 + (windowCount % 5) * 25}px`;
    win.style.left = `${40 + (windowCount % 5) * 25}px`;
    win.style.transform = "none";

    win.innerHTML = `
        <div class="window-header">
            <span class="window-title">
                ${appIcons[appName]} ${appName}
            </span>

            <div class="window-controls">
                <button class="minimize">−</button>
                <button class="maximize">□</button>
                <button class="close">×</button>
            </div>
        </div>

        <div class="window-content">
            ${appScreens[appName]}
        </div>
    `;

    windowArea.appendChild(win);
    openWindows[appName] = win;

    // Focus window
    win.addEventListener("mousedown", () => {
        win.style.zIndex = ++highestZ;
    });

    // Close
    win.querySelector(".close").onclick = () => {
        win.remove();
        delete openWindows[appName];
    };

    // Minimize
    win.querySelector(".minimize").onclick = () => {
        win.classList.add("minimized");
    };

    // Maximize
    win.querySelector(".maximize").onclick = () => {
        win.classList.toggle("maximized");
    };

    // Drag window
    makeMarvosDraggable(win);

    // Initialize application
    initializeMarvosApp(appName, win);
}

// Drag functionality
function makeMarvosDraggable(win) {

    const header = win.querySelector(".window-header");

    let startX, startY, startLeft, startTop;

    header.addEventListener("mousedown", (e) => {

        if (e.target.closest("button") || win.classList.contains("maximized")) return;

        e.preventDefault();

        startX = e.clientX;
        startY = e.clientY;

        startLeft = win.offsetLeft;
        startTop = win.offsetTop;

        win.style.zIndex = ++highestZ;

        function move(e) {
            win.style.left = `${startLeft + e.clientX - startX}px`;
            win.style.top = `${startTop + e.clientY - startY}px`;
        }

        function stop() {
            document.removeEventListener("mousemove", move);
            document.removeEventListener("mouseup", stop);
        }

        document.addEventListener("mousemove", move);
        document.addEventListener("mouseup", stop);
    });
}

// Listen for taskbar app events
document.addEventListener("marvos:open-app", (e) => {
    openMarvosApp(e.detail.app);
});
function initializeMarvosApp(appName, win) {

    if (appName === "Settings") {
        const themeSelect = win.querySelector("#themeSelect");
        const applyButton = win.querySelector("#applyTheme");

        // Load saved theme
        const savedTheme = localStorage.getItem("marvos-theme") || "dark";

        themeSelect.value = savedTheme;

        applyButton.addEventListener("click", () => {
            const selectedTheme = themeSelect.value;

            document.body.classList.toggle(
                "light-theme",
                selectedTheme === "light"
            );

            localStorage.setItem("marvos-theme", selectedTheme);
        });
    }
    else if (appName === "Calendar") {

    const dateInput = win.querySelector("#calendarDate");
    const eventInput = win.querySelector("#eventName");
    const addButton = win.querySelector("#addEvent");
    const eventList = win.querySelector("#eventList");

    let events = JSON.parse(
        localStorage.getItem("marvos-events") || "[]"
    );

    dateInput.value = new Date().toISOString().split("T")[0];

    function renderEvents() {
        eventList.innerHTML = "";

        const selectedDate = dateInput.value;

        const filteredEvents = events.filter(
            event => event.date === selectedDate
        );

        if (filteredEvents.length === 0) {
            eventList.textContent = "No events scheduled.";
            return;
        }

        filteredEvents.forEach((event) => {
            const item = document.createElement("div");
            item.className = "calendar-event";

            const name = document.createElement("span");
            name.textContent = event.name;

            const remove = document.createElement("button");
            remove.textContent = "Delete";

            remove.addEventListener("click", () => {
                events = events.filter(e => e.id !== event.id);

                localStorage.setItem(
                    "marvos-events",
                    JSON.stringify(events)
                );

                renderEvents();
            });

            item.append(name, remove);
            eventList.appendChild(item);
        });
    }

    addButton.addEventListener("click", () => {
        const name = eventInput.value.trim();
        const date = dateInput.value;

        if (!name || !date) {
            alert("Enter an event name and date.");
            return;
        }

        events.push({
            id: Date.now(),
            name,
            date
        });

        localStorage.setItem(
            "marvos-events",
            JSON.stringify(events)
        );

        eventInput.value = "";
        renderEvents();
    });

    dateInput.addEventListener("change", renderEvents);

    renderEvents();
}
else if (appName === "Browser") {

    const urlInput = win.querySelector("#browserURL");
    const frame = win.querySelector("#browserFrame");
    const homePage = win.querySelector("#browserHomePage");

    let history = [];
    let historyIndex = -1;

    function navigate(value) {
        let url = value.trim();

        if (!url) return;

        if (!url.includes("://")) {
            url = url.includes(".")
                ? "https://" + url
                : "https://www.google.com/search?q=" +
                  encodeURIComponent(url);
        }

        try {
            const parsed = new URL(url);

            if (!["http:", "https:"].includes(parsed.protocol)) {
                throw new Error("Unsupported protocol");
            }

            url = parsed.href;
        } catch {
            alert("Please enter a valid website address.");
            return;
        }

        history = history.slice(0, historyIndex + 1);
        history.push(url);
        historyIndex++;

        frame.src = url;
        urlInput.value = url;
        homePage.style.display = "none";
        frame.style.display = "block";
    }

    function goHome() {
        frame.src = "about:blank";
        urlInput.value = "";
        homePage.style.display = "flex";
        frame.style.display = "none";
    }

    win.querySelector("#browserGo").addEventListener("click", () => {
        navigate(urlInput.value);
    });

    urlInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") navigate(urlInput.value);
    });

    win.querySelector("#browserSearchBtn").addEventListener("click", () => {
        navigate(win.querySelector("#browserSearch").value);
    });

    win.querySelector("#browserSearch").addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            navigate(e.target.value);
        }
    });

    win.querySelector("#browserHome").addEventListener("click", goHome);

    win.querySelector("#browserBack").addEventListener("click", () => {
        if (historyIndex > 0) {
            historyIndex--;
            frame.src = history[historyIndex];
            urlInput.value = history[historyIndex];
        }
    });

    win.querySelector("#browserForward").addEventListener("click", () => {
        if (historyIndex < history.length - 1) {
            historyIndex++;
            frame.src = history[historyIndex];
            urlInput.value = history[historyIndex];
        }
    });

    win.querySelector("#browserRefresh").addEventListener("click", () => {
        frame.contentWindow.location.reload();
    });

    goHome();
}
else if (appName === "Gallery") {

    const uploadInput = win.querySelector("#galleryUpload");
    const galleryGrid = win.querySelector("#galleryGrid");

    // Open local database
    const request = indexedDB.open("MarvosGallery", 1);

    request.onupgradeneeded = (event) => {
        const db = event.target.result;

        if (!db.objectStoreNames.contains("photos")) {
            db.createObjectStore("photos", {
                keyPath: "id",
                autoIncrement: true
            });
        }
    };

    request.onsuccess = (event) => {
        const db = event.target.result;

        function loadPhotos() {
            galleryGrid.replaceChildren();

            const transaction = db.transaction("photos", "readonly");
            const store = transaction.objectStore("photos");
            const getAll = store.getAll();

            getAll.onsuccess = () => {

                if (getAll.result.length === 0) {
                    galleryGrid.textContent = "No photos yet. Add some!";
                    return;
                }

                getAll.result.forEach((photo) => {
                    const card = document.createElement("div");
                    card.className = "gallery-card";

                    const image = document.createElement("img");
                    image.src = URL.createObjectURL(photo.file);
                    image.alt = photo.name;

                    const name = document.createElement("p");
                    name.textContent = photo.name;

                    const deleteButton = document.createElement("button");
                    deleteButton.textContent = "Delete";

                    deleteButton.addEventListener("click", () => {
                        const deleteTransaction =
                            db.transaction("photos", "readwrite");

                        deleteTransaction.objectStore("photos").delete(photo.id);

                        deleteTransaction.oncomplete = loadPhotos;
                    });

                    card.append(image, name, deleteButton);
                    galleryGrid.appendChild(card);
                });
            };
        }

        uploadInput.addEventListener("change", () => {
            const files = Array.from(uploadInput.files);

            files.forEach((file) => {
                if (!file.type.startsWith("image/")) return;

                const transaction = db.transaction("photos", "readwrite");

                transaction.objectStore("photos").add({
                    name: file.name,
                    file: file
                });

                transaction.oncomplete = loadPhotos;
            });

            uploadInput.value = "";
        });

        loadPhotos();
    };

    request.onerror = () => {
        galleryGrid.textContent = "Unable to open Gallery storage.";
    };
}
else if (appName === "Terminal") {

    const output = win.querySelector("#terminalOutput");
    const input = win.querySelector("#terminalInput");

    function print(text, className = "") {
        const line = document.createElement("p");
        line.textContent = text;
        if (className) line.className = className;
        output.appendChild(line);
        output.scrollTop = output.scrollHeight;
    }

    function runCommand(command) {
        const parts = command.trim().split(/\s+/);
        const cmd = parts[0].toLowerCase();
        const argument = command.trim().slice(cmd.length).trim();

        print("user@marvos:~$ " + command, "terminal-entered");

        switch (cmd) {
            case "help":
                print("Available commands:");
                print("help       - Show available commands");
                print("about      - About Marvos OS");
                print("date       - Display current date");
                print("time       - Display current time");
                print("whoami     - Display current user");
                print("version    - Display OS version");
                print("echo       - Print a message");
                print("clear      - Clear terminal");
                print("neofetch   - Display system information");
                break;

            case "about":
                print("Marvos OS - A browser-based desktop environment.");
                break;

            case "date":
                print(new Date().toLocaleDateString());
                break;

            case "time":
                print(new Date().toLocaleTimeString());
                break;

            case "whoami":
                print("user");
                break;

            case "version":
                print("Marvos OS v1.0");
                break;

            case "echo":
                print(argument);
                break;

            case "neofetch":
                print("        M A R V O S");
                print("----------------------------");
                print("OS: Marvos OS 1.0");
                print("Environment: Web Desktop");
                print("Shell: Marvos Shell");
                print("Platform: Browser");
                break;

            case "clear":
                output.replaceChildren();
                break;

            case "":
                break;

            default:
                print("Command not found: " + cmd);
                print("Type 'help' for available commands.");
        }
    }

    input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            const command = input.value;
            input.value = "";
            runCommand(command);
        }
    });

    input.focus();
}
else if (appName === "Files") {

    const uploadInput = win.querySelector("#fileUpload");
    const filesList = win.querySelector("#filesList");
    const fileCount = win.querySelector("#fileCount");

    const request = indexedDB.open("MarvosFiles", 1);

    request.onupgradeneeded = (event) => {
        const db = event.target.result;

        if (!db.objectStoreNames.contains("files")) {
            db.createObjectStore("files", {
                keyPath: "id",
                autoIncrement: true
            });
        }
    };

    request.onsuccess = (event) => {
        const db = event.target.result;

        function loadFiles() {
            filesList.replaceChildren();

            const transaction = db.transaction("files", "readonly");
            const getAll = transaction.objectStore("files").getAll();

            getAll.onsuccess = () => {
                const files = getAll.result;

                fileCount.textContent =
                    `${files.length} ${files.length === 1 ? "file" : "files"}`;

                if (files.length === 0) {
                    filesList.textContent = "No files yet. Upload something!";
                    return;
                }

                files.forEach((fileData) => {
                    const row = document.createElement("div");
                    row.className = "file-row";

                    const info = document.createElement("div");
                    info.className = "file-info";

                    const icon = document.createElement("span");
                    icon.className = "file-icon";
                    icon.textContent = "📄";

                    const details = document.createElement("div");

                    const name = document.createElement("strong");
                    name.textContent = fileData.name;

                    const size = document.createElement("small");
                    size.textContent =
                        `${(fileData.file.size / 1024).toFixed(1)} KB`;

                    details.append(name, size);
                    info.append(icon, details);

                    const actions = document.createElement("div");
                    actions.className = "file-actions";

                    const download = document.createElement("button");
                    download.textContent = "Download";

                    download.addEventListener("click", () => {
                        const url = URL.createObjectURL(fileData.file);
                        const link = document.createElement("a");

                        link.href = url;
                        link.download = fileData.name;
                        link.click();

                        URL.revokeObjectURL(url);
                    });

                    const remove = document.createElement("button");
                    remove.textContent = "Delete";

                    remove.addEventListener("click", () => {
                        const deleteTransaction =
                            db.transaction("files", "readwrite");

                        deleteTransaction.objectStore("files")
                            .delete(fileData.id);

                        deleteTransaction.oncomplete = loadFiles;
                    });

                    actions.append(download, remove);
                    row.append(info, actions);
                    filesList.appendChild(row);
                });
            };
        }

        uploadInput.addEventListener("change", () => {
            const selectedFiles = Array.from(uploadInput.files);

            const transaction = db.transaction("files", "readwrite");
            const store = transaction.objectStore("files");

            selectedFiles.forEach(file => {
                store.add({
                    name: file.name,
                    file: file
                });
            });

            transaction.oncomplete = () => {
                loadFiles();
                uploadInput.value = "";
            };
        });

        loadFiles();
    };

    request.onerror = () => {
        filesList.textContent = "Unable to open file storage.";
    };
}
else if (appName === "Notes") {

    const notesList = win.querySelector("#notesList");
    const titleInput = win.querySelector("#noteTitle");
    const contentInput = win.querySelector("#noteContent");
    const newButton = win.querySelector("#newNote");
    const status = win.querySelector("#notesStatus");

    let notes = JSON.parse(
        localStorage.getItem("marvos-notes") || "[]"
    );

    let activeNoteId = null;

    function saveNotes() {
        localStorage.setItem("marvos-notes", JSON.stringify(notes));
    }

    function createNote() {
        const note = {
            id: Date.now(),
            title: "Untitled Note",
            content: "",
            updated: new Date().toISOString()
        };

        notes.unshift(note);
        activeNoteId = note.id;

        saveNotes();
        renderNotes();
        openNote(note.id);
    }

    function renderNotes() {
        notesList.replaceChildren();

        if (notes.length === 0) {
            notesList.textContent = "No notes yet.";
            return;
        }

        notes.forEach(note => {
            const item = document.createElement("button");
            item.className = "note-item";
            item.classList.toggle("selected", note.id === activeNoteId);

            const title = document.createElement("strong");
            title.textContent = note.title || "Untitled Note";

            const preview = document.createElement("small");
            preview.textContent =
                note.content.slice(0, 45) || "Empty note";

            item.append(title, preview);

            item.addEventListener("click", () => {
                openNote(note.id);
            });

            notesList.appendChild(item);
        });
    }

    function openNote(id) {
        const note = notes.find(n => n.id === id);

        if (!note) return;

        activeNoteId = id;

        titleInput.value = note.title;
        contentInput.value = note.content;

        status.textContent = "All changes saved";

        renderNotes();
    }

    function saveActiveNote() {
        const note = notes.find(n => n.id === activeNoteId);

        if (!note) return;

        note.title = titleInput.value;
        note.content = contentInput.value;
        note.updated = new Date().toISOString();

        saveNotes();
        renderNotes();

        status.textContent = "Saved";
    }

    newButton.addEventListener("click", createNote);

    titleInput.addEventListener("input", saveActiveNote);
    contentInput.addEventListener("input", saveActiveNote);

    renderNotes();

    if (notes.length > 0) {
        openNote(notes[0].id);
    } else {
        createNote();
    }
}
if (appName === "Settings") {

    const navButtons = win.querySelectorAll(".settings-nav");
    const sections = win.querySelectorAll(".settings-section");

    navButtons.forEach(button => {
        button.addEventListener("click", () => {
            navButtons.forEach(b => b.classList.remove("active"));
            button.classList.add("active");

            sections.forEach(section => {
                section.hidden = section.id !== button.dataset.section;
            });
        });
    });

    // Accent colors
    const savedColor = localStorage.getItem("marvos-accent") || "#8b5cf6";

    document.documentElement.style.setProperty("--accent", savedColor);

    win.querySelectorAll("[data-color]").forEach(button => {
        button.addEventListener("click", () => {
            const color = button.dataset.color;

            document.documentElement.style.setProperty("--accent", color);
            localStorage.setItem("marvos-accent", color);
        });
    });

    // Theme
    const themeSelect = win.querySelector("#appearanceTheme");

    themeSelect.value = localStorage.getItem("marvos-theme") || "dark";

    win.querySelector("#saveAppearance").addEventListener("click", () => {
        const theme = themeSelect.value;

        document.body.classList.toggle("light-theme", theme === "light");
        localStorage.setItem("marvos-theme", theme);
    });

    // Wallpaper
    const wallpaperInput = win.querySelector("#wallpaperUpload");

    wallpaperInput.addEventListener("change", () => {
        const file = wallpaperInput.files[0];

        if (!file || !file.type.startsWith("image/")) return;

        const reader = new FileReader();

        reader.onload = () => {
            document.body.style.backgroundImage = `url("${reader.result}")`;
            document.body.style.backgroundSize = "cover";
            document.body.style.backgroundPosition = "center";

            localStorage.setItem("marvos-wallpaper", reader.result);
        };

        reader.readAsDataURL(file);
    });
}
}

// Restore theme when Marvos starts
const savedTheme = localStorage.getItem("marvos-theme") || "dark";

document.body.classList.toggle(
    "light-theme",
    savedTheme === "light"
);
const savedWallpaper = localStorage.getItem("marvos-wallpaper");

if (savedWallpaper) {
    document.body.style.backgroundImage = `url("${savedWallpaper}")`;
    document.body.style.backgroundSize = "cover";
    document.body.style.backgroundPosition = "center";
}