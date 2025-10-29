// ===================================================
// === ALLGEMEENE HILFSFUNKTIONEN & NAVIGATION =======
// ===================================================

const pad = (num) => num.toString().padStart(2, '0');

function formatTime(ms) {
    let totalSeconds = Math.floor(ms / 1000);
    let hours = Math.floor(totalSeconds / 3600);
    let minutes = Math.floor((totalSeconds % 3600) / 60);
    let seconds = totalSeconds % 60;
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`; 
}

function formatCountdownTime(ms) {
    if (ms < 0) ms = 0; 
    let totalSeconds = Math.floor(ms / 1000);
    let hours = Math.floor(totalSeconds / 3600);
    let minutes = Math.floor((totalSeconds % 3600) / 60);
    let seconds = totalSeconds % 60;
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`; 
}

// Navigations-Logik
const menuToggle = document.getElementById('menu-toggle');
const sidebarMenu = document.getElementById('sidebar-menu');
const menuButtons = sidebarMenu.querySelectorAll('button');
const sections = document.querySelectorAll('.app-section');

menuToggle.addEventListener('click', () => {
    sidebarMenu.classList.toggle('open');
});

menuButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        const targetId = e.target.getAttribute('data-target');
        
        sections.forEach(section => section.classList.remove('active-section'));
        document.getElementById(targetId).classList.add('active-section');
        sidebarMenu.classList.remove('open');
        menuButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        
        if (targetId === 'weight-tracker-section') {
            renderWeightChart();
        } else if (targetId === 'home-section') {
            updateHomeDashboard(); 
        } else if (targetId === 'settings-section') {
            updateSettingsDisplay();
        } else if (targetId === 'training-section') {
            renderCurrentSession(); // Rendert die aktuelle Session beim Aufrufen des Logs
        }
        
        stopCountdown();
        stopStopwatch();
    });
});

document.getElementById('home-section').classList.add('active-section');
document.querySelector('#sidebar-menu button[data-target="home-section"]').classList.add('active');


// ===================================================
// === ZEITMESSUNG: TAB-LOGIK ========================
// ===================================================

const tabButtons = document.querySelectorAll('.tab-btn');
const tabContents = document.querySelectorAll('.tab-content');

tabButtons.forEach(button => {
    button.addEventListener('click', (e) => {
        const targetTab = e.target.getAttribute('data-tab');
        
        tabButtons.forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        
        tabContents.forEach(content => content.classList.remove('active'));
        document.getElementById(`${targetTab}-tab`).classList.add('active');
        
        if (targetTab === 'stopwatch') {
            stopCountdown();
        } else {
            stopStopwatch();
        }
    });
});


// ===================================================
// === ZEITMESSUNG: STOPPUHR LOGIK ===================
// ===================================================

let startTimeStopwatch; 
let elapsedTimeStopwatch = 0; 
let stopwatchInterval;
let isStopwatchRunning = false;

const timerDisplay = document.getElementById('timer-display');
const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-btn');
const resetBtn = document.getElementById('reset-btn');

function updateStopwatch() {
    const now = Date.now();
    elapsedTimeStopwatch += now - startTimeStopwatch; 
    startTimeStopwatch = now; 
    timerDisplay.textContent = formatTime(elapsedTimeStopwatch);
}

function startStopwatch() {
    stopCountdown();
    if (isStopwatchRunning) return;
    isStopwatchRunning = true;
    startTimeStopwatch = Date.now();
    stopwatchInterval = setInterval(updateStopwatch, 1000); 
}

function stopStopwatch() {
    if (!isStopwatchRunning) return;
    isStopwatchRunning = false;
    clearInterval(stopwatchInterval);
}

function resetStopwatch() {
    stopStopwatch();
    elapsedTimeStopwatch = 0;
    timerDisplay.textContent = formatTime(elapsedTimeStopwatch);
}

startBtn.addEventListener('click', startStopwatch);
stopBtn.addEventListener('click', stopStopwatch);
resetBtn.addEventListener('click', resetStopwatch);


// ===================================================
// === ZEITMESSUNG: TIMER LOGIK ======================
// ===================================================

let countdownTimeLeftMs = 0; 
let countdownInterval;
let isCountdownRunning = false;

const hoursInput = document.getElementById('hours-input');
const minutesInput = document.getElementById('minutes-input');
const secondsInput = document.getElementById('seconds-input');
const timePickerRolls = document.querySelector('.time-picker-rolls'); 

const countdownDisplay = document.getElementById('countdown-display');
const countdownStartBtn = document.getElementById('countdown-start-btn');
const countdownResetBtn = document.getElementById('countdown-reset-btn');

function initializeCountdown() {
    countdownDisplay.style.display = 'none';
    timePickerRolls.style.display = 'flex';
    
    const hours = parseInt(hoursInput.value) || 0;
    const minutes = parseInt(minutesInput.value) || 0;
    const seconds = parseInt(secondsInput.value) || 0;

    countdownTimeLeftMs = (hours * 3600 + minutes * 60 + seconds) * 1000;
    
    if (countdownTimeLeftMs <= 0) {
        countdownTimeLeftMs = 25 * 60 * 1000; 
        minutesInput.value = 25; 
        hoursInput.value = 0;
        secondsInput.value = 0;
    }
    
    countdownDisplay.textContent = formatCountdownTime(countdownTimeLeftMs);
}

function updateCountdown() {
    countdownTimeLeftMs -= 1000;
    countdownDisplay.textContent = formatCountdownTime(countdownTimeLeftMs);

    if (countdownTimeLeftMs <= 0) {
        stopCountdown();
        countdownDisplay.textContent = "00:00:00";
        alert("Timer abgelaufen!"); 
        initializeCountdown();
    }
}

function stopCountdown() {
    clearInterval(countdownInterval);
    isCountdownRunning = false;
    countdownStartBtn.textContent = "Start"; 
    countdownStartBtn.setAttribute('data-running', 'false');
    countdownResetBtn.textContent = "Cancel";
}

function toggleCountdown() {
    stopStopwatch(); 

    if (isCountdownRunning) {
        stopCountdown();
    } else {
        if (countdownTimeLeftMs <= 0) {
            initializeCountdown();
        }
        
        if (countdownTimeLeftMs > 0) {
            isCountdownRunning = true;
            countdownStartBtn.textContent = "Stop"; 
            countdownStartBtn.setAttribute('data-running', 'true');
            countdownInterval = setInterval(updateCountdown, 1000);
            
            timePickerRolls.style.display = 'none';
            countdownDisplay.style.display = 'block';
            
            countdownResetBtn.textContent = "Cancel";
        }
    }
}

function resetCountdown() {
    stopCountdown();
    initializeCountdown(); 
    countdownStartBtn.textContent = "Start";
    countdownStartBtn.setAttribute('data-running', 'false');
    countdownResetBtn.textContent = "Cancel"; 
    
    timePickerRolls.style.display = 'flex';
    countdownDisplay.style.display = 'none';
}

hoursInput.addEventListener('change', initializeCountdown);
minutesInput.addEventListener('change', initializeCountdown);
secondsInput.addEventListener('change', initializeCountdown);

initializeCountdown();

countdownStartBtn.addEventListener('click', toggleCountdown);
countdownResetBtn.addEventListener('click', resetCountdown);


// ===================================================
// === NOTIZ-LOGIK ===================================
// ===================================================

const noteInput = document.getElementById('note-input');
const noteTitleInput = document.getElementById('current-note-title');
const saveNoteBtn = document.getElementById('save-note-btn');
const clearNoteBtn = document.getElementById('delete-note-btn');
const newNoteBtn = document.getElementById('new-note-btn');
const noteListContainer = document.getElementById('note-list-container');
const noteStatus = document.getElementById('note-status');

const NOTES_KEY = 'multiFileNotes'; 
let notes = []; 
let currentNoteId = null; 

function saveAllNotes() {
    saveCurrentNoteContent();
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
    noteStatus.textContent = 'Gespeichert: ' + noteTitleInput.value + ' (' + new Date().toLocaleTimeString() + ')';
    
    setTimeout(() => {
        noteStatus.textContent = '';
    }, 3000);
    renderNoteList();
}

function loadAllNotes() {
    const savedNotes = localStorage.getItem(NOTES_KEY);
    if (savedNotes) {
        notes = JSON.parse(savedNotes);
        if (notes.length > 0) {
            loadNote(notes.sort((a, b) => b.id - a.id)[0].id);
        } else {
            createNewNote(false);
        }
    } else {
        createNewNote(false);
    }
    renderNoteList();
}

function createNewNote(switchAfterCreation = true) {
    if (currentNoteId !== null) {
        saveCurrentNoteContent();
    }

    const newId = Date.now();
    const newNote = {
        id: newId,
        title: "Neue Notiz",
        content: ""
    };

    notes.push(newNote);
    
    if (switchAfterCreation) {
        loadNote(newId);
    }
    
    saveAllNotes();
}

function loadNote(id) {
    if (currentNoteId !== null && currentNoteId !== id) {
        saveCurrentNoteContent();
    }

    const noteToLoad = notes.find(n => n.id === id);
    if (noteToLoad) {
        currentNoteId = id;
        noteTitleInput.value = noteToLoad.title;
        noteInput.value = noteToLoad.content;
    }
}

function saveCurrentNoteContent() {
    if (currentNoteId === null) return;
    
    const noteIndex = notes.findIndex(n => n.id === currentNoteId);
    if (noteIndex !== -1) {
        notes[noteIndex].title = noteTitleInput.value.trim() || "Unbenannte Notiz";
        notes[noteIndex].content = noteInput.value;
    }
}

function deleteCurrentNote() {
    if (currentNoteId === null) return;
    
    if (confirm(`Soll die Notiz "${noteTitleInput.value}" wirklich gelöscht werden?`)) {
        notes = notes.filter(n => n.id !== currentNoteId);
        
        if (notes.length > 0) {
            loadNote(notes.sort((a, b) => b.id - a.id)[0].id);
        } else {
            createNewNote(true);
        }
        
        saveAllNotes();
    }
}

function renderNoteList() {
    noteListContainer.innerHTML = '';
    
    notes.sort((a, b) => b.id - a.id).forEach(note => {
        const item = document.createElement('div');
        item.className = (note.id === currentNoteId) ? 'note-item active' : 'note-item';
        item.setAttribute('data-id', note.id);
        
        const titleSpan = document.createElement('span');
        titleSpan.className = 'note-title';
        titleSpan.textContent = note.title;

        titleSpan.addEventListener('click', () => {
            loadNote(note.id);
            renderNoteList(); 
        });

        item.appendChild(titleSpan);
        noteListContainer.appendChild(item);
    });
}

saveNoteBtn.addEventListener('click', saveAllNotes);
clearNoteBtn.addEventListener('click', deleteCurrentNote);
newNoteBtn.addEventListener('click', () => createNewNote(true));
noteTitleInput.addEventListener('input', saveCurrentNoteContent);
noteInput.addEventListener('input', saveCurrentNoteContent);


// ===================================================
// === TO-DO LISTE LOGIK =============================
// ===================================================

const TODO_KEY = 'simpleToDoList';
const todoInputField = document.getElementById('todo-input-field');
const addTodoBtn = document.getElementById('add-todo-btn');
const todoList = document.getElementById('todo-list');

function saveToDoList(list) {
    localStorage.setItem(TODO_KEY, JSON.stringify(list));
    renderToDoList();
}

function addTask() {
    const text = todoInputField.value.trim();
    if (text === "") return;
    
    const list = JSON.parse(localStorage.getItem(TODO_KEY)) || [];
    list.push({ text: text, completed: false });
    
    todoInputField.value = "";
    saveToDoList(list);
}

function toggleTask(index) {
    const list = JSON.parse(localStorage.getItem(TODO_KEY)) || [];
    if (list[index]) {
        list[index].completed = !list[index].completed;
        saveToDoList(list);
    }
}

function deleteTask(index) {
    const list = JSON.parse(localStorage.getItem(TODO_KEY)) || [];
    list.splice(index, 1);
    saveToDoList(list);
}

function renderToDoList() {
    const list = JSON.parse(localStorage.getItem(TODO_KEY)) || [];
    todoList.innerHTML = '';
    
    if (list.length === 0) {
        todoList.innerHTML = `<li style="color: #7d7d7d;">Keine Aufgaben. Füge eine hinzu!</li>`;
        return;
    }

    list.forEach((task, index) => {
        const li = document.createElement('li');
        li.className = task.completed ? 'completed' : '';
        li.setAttribute('onclick', `toggleTask(${index})`);
        
        const taskSpan = document.createElement('span');
        taskSpan.textContent = task.text;
        li.appendChild(taskSpan);

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-todo-btn';
        deleteBtn.textContent = '✕';
        deleteBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Verhindert, dass toggleTask ausgelöst wird
            deleteTask(index);
        });
        li.appendChild(deleteBtn);

        todoList.appendChild(li);
    });
}

addTodoBtn.addEventListener('click', addTask);


// ===================================================
// === TRAININGS LOGIK (STRONG-STYLE WORKFLOW) =======
// ===================================================

const WORKOUT_KEY = 'workoutLogData';
const SESSION_KEY = 'currentTrainingSession'; 
const workoutTypeInput = document.getElementById('workout-type-input');
const exerciseInput = document.getElementById('exercise-input');
const logWeightInput = document.getElementById('log-weight-input');
const logSetsInput = document.getElementById('log-sets-input');
const logRepsInput = document.getElementById('log-reps-input');
const logSetBtn = document.getElementById('log-set-btn');
const completeWorkoutBtn = document.getElementById('complete-workout-btn');

const workoutLogDisplay = document.getElementById('workout-log-display');
const currentSessionDisplay = document.getElementById('current-session-display');
const currentSessionTitle = document.getElementById('current-session-title');

let currentSession = JSON.parse(localStorage.getItem(SESSION_KEY)) || []; 

/**
 * Fügt ein Set zur aktuellen Übung der temporären Session hinzu.
 */
function logSet() {
    const workoutType = workoutTypeInput.value.trim();
    const exercise = exerciseInput.value.trim();
    const weight = parseFloat(logWeightInput.value);
    const sets = parseInt(logSetsInput.value);
    const reps = parseInt(logRepsInput.value);

    if (!workoutType || !exercise || isNaN(weight) || isNaN(sets) || isNaN(reps) || weight <= 0 || sets <= 0 || reps <= 0) {
        alert('Bitte Workout-Typ, Übung, Gewicht, Sets und Reps korrekt ausfüllen.');
        return;
    }
    
    const normalizedWorkoutType = workoutType.charAt(0).toUpperCase() + workoutType.slice(1).toLowerCase();
    workoutTypeInput.value = normalizedWorkoutType; // UI-Update

    // Suche, ob die Übung bereits in der Session existiert
    let exerciseEntry = currentSession.find(e => e.exercise === exercise);
    let isNewExercise = false;

    if (!exerciseEntry) {
        isNewExercise = true;
        exerciseEntry = {
            exercise: exercise,
            sets: []
        };
        currentSession.unshift(exerciseEntry); // Fügt neue Übung oben ein
    }

    // Set-Details hinzufügen
    exerciseEntry.sets.push({
        setNumber: exerciseEntry.sets.length + 1,
        weight: weight,
        reps: reps,
        targetSets: sets
    });
    
    // Nächste Set-Nummer und altes Gewicht für schnelle Eingabe vorbelegen
    logSetsInput.value = sets;
    logWeightInput.value = weight;
    // logRepsInput.value bleibt bestehen

    saveCurrentSession();
    
    // Optional: Fokus auf Reps für schnelles nächstes Set
    if (!isNewExercise) {
        logRepsInput.focus();
    }
}

/**
 * Speichert die aktuelle Session im temporären Local Storage.
 */
function saveCurrentSession() {
    localStorage.setItem(SESSION_KEY, JSON.stringify(currentSession));
    renderCurrentSession();
    
    // Aktiviert den "Abschließen" Button
    if (currentSession.length > 0) {
        completeWorkoutBtn.disabled = false;
        currentSessionTitle.textContent = `Aktive Session: ${currentSession[0].workoutType}`;
    } else {
        completeWorkoutBtn.disabled = true;
        currentSessionTitle.textContent = 'Kein Workout aktiv';
    }
}

/**
 * Rendert die aktuelle, noch nicht abgeschlossene Session.
 */
function renderCurrentSession() {
    if (currentSession.length === 0) {
        currentSessionDisplay.innerHTML = '<p style="color: #7d7d7d;">Beginne dein Workout, indem du den Typ und die erste Übung loggst.</p>';
        return;
    }

    let html = '';
    
    // Geht alle geloggten Übungen der Session durch (neueste zuerst)
    currentSession.forEach(ex => {
        if (ex.sets && ex.sets.length > 0) {
            html += `<h4>${ex.exercise}</h4><ul class="list-area">`;
            
            // Zeigt jedes Set an (neuestes Set zuerst)
            ex.sets.reverse().forEach(set => {
                html += `<li>Set ${set.setNumber}: ${set.weight} kg x ${set.reps} Wdh.</li>`;
            });
            ex.sets.reverse(); // Zurückdrehen für korrekte Logik
            html += `</ul>`;
        }
    });
    
    currentSessionDisplay.innerHTML = html;
    
    // Stellt sicher, dass der Workout-Typ Input auf dem aktuellen Typ bleibt
    if (currentSession.length > 0) {
        workoutTypeInput.value = currentSession[0].workoutType;
    }
}

/**
 * Schließt die aktuelle Session ab und verschiebt sie in den permanenten Log.
 */
function completeWorkout() {
    if (currentSession.length === 0) {
        alert("Bitte logge zuerst mindestens eine Übung.");
        return;
    }
    
    const workoutType = currentSession[0].workoutType;
    
    if (!confirm(`Workout "${workoutType}" abschließen?`)) {
        return;
    }

    const date = new Date().toLocaleDateString('de-DE');
    
    // Erstellt den finalen Log-Eintrag für die History
    const finalLogEntry = {
        date: date,
        type: workoutType,
        exercises: currentSession // Die gesamte Übungsstruktur der Session
    };

    // Lädt permanenten Log und speichert den neuen Eintrag
    let logData = JSON.parse(localStorage.getItem(WORKOUT_KEY)) || {};
    logData[workoutType] = logData[workoutType] || [];
    logData[workoutType].unshift(finalLogEntry);
    localStorage.setItem(WORKOUT_KEY, JSON.stringify(logData));
    
    // Temporäre Session leeren und UI zurücksetzen
    currentSession = [];
    localStorage.removeItem(SESSION_KEY);
    
    // Felder leeren
    workoutTypeInput.value = '';
    exerciseInput.value = '';
    logWeightInput.value = '';
    logSetsInput.value = '1';
    logRepsInput.value = '';
    
    // UI aktualisieren
    renderCurrentSession();
    renderWorkoutLog();
}

/**
 * Rendert die History (permanenter Log).
 */
function renderWorkoutLog() {
    const logData = JSON.parse(localStorage.getItem(WORKOUT_KEY)) || {};
    workoutLogDisplay.innerHTML = '';

    const workoutTypes = Object.keys(logData).sort();

    if (workoutTypes.length === 0) {
        workoutLogDisplay.innerHTML = '<p style="color: #7d7d7d;">Keine abgeschlossenen Workouts protokolliert.</p>';
        return;
    }
    
    workoutTypes.forEach(workoutType => {
        const workoutEntries = logData[workoutType];
        if (!workoutEntries || workoutEntries.length === 0) return;

        let workoutHtml = `<div class="workout-group"><h4>💪 ${workoutType}</h4>`;
        
        workoutEntries.forEach(log => {
            // Log ist jetzt der gesamte abgeschlossene Workout-Eintrag
            workoutHtml += `<h5>${log.date} (${log.exercises.length} Übungen)</h5><ul class="list-area">`;
            
            log.exercises.forEach(ex => {
                const totalSets = ex.sets ? ex.sets.length : 0;
                const lastSet = ex.sets[ex.sets.length - 1]; 
                
                workoutHtml += `<li>${ex.exercise}: ${totalSets} Sets (letztes: ${lastSet.weight} kg x ${lastSet.reps} Wdh.)</li>`;
            });
            workoutHtml += `</ul>`;
        });
        
        workoutHtml += `</div>`;
        workoutLogDisplay.innerHTML += workoutHtml;
    });
}

// Event Listener für Log-Button
logSetBtn.addEventListener('click', logSet);
completeWorkoutBtn.addEventListener('click', completeWorkout);


// ===================================================
// === GEWICHTS-TRACKER LOGIK =========================
// ===================================================

const WEIGHT_KEY = 'weightTrackerData';
let weightData = []; 

const weightInput = document.getElementById('weight-input');
const addWeightBtn = document.getElementById('add-weight-btn');
const weightStatus = document.getElementById('weight-status');
const weightListUl = document.getElementById('weight-list');

let weightChartInstance = null; 


// --- NEUE KONSTANTEN FÜR SETTINGS ---
const WEIGHT_GOAL_KEY = 'userWeightGoal';
const CHART_PERIOD_KEY = 'userChartPeriod';
const DASHBOARD_LAYOUT_KEY = 'userDashboardLayout'; 

function loadWeightData() {
    const savedData = localStorage.getItem(WEIGHT_KEY);
    if (savedData) {
        weightData = JSON.parse(savedData).sort((a, b) => new Date(a.date) - new Date(b.date));
    } else {
        weightData = [];
    }
    renderWeightHistory();
}

function saveWeightData() {
    localStorage.setItem(WEIGHT_KEY, JSON.stringify(weightData));
}

function addWeightEntry() {
    const weightValue = parseFloat(weightInput.value);
    
    if (isNaN(weightValue) || weightValue < 30 || weightValue > 300) {
        weightStatus.textContent = "⚠️ Ungültiger Gewichtswert (30-300 kg)";
        return;
    }
    
    const today = new Date();
    const dateString = today.toISOString().split('T')[0]; 

    const existingIndex = weightData.findIndex(entry => entry.date === dateString);

    const newEntry = { date: dateString, weight: weightValue };

    if (existingIndex !== -1) {
        weightData[existingIndex] = newEntry;
        weightStatus.textContent = `Gewicht für heute (${weightValue} kg) aktualisiert!`;
    } else {
        weightData.push(newEntry);
        weightStatus.textContent = `Gewicht von ${weightValue} kg eingetragen!`;
    }
    
    weightData.sort((a, b) => new Date(a.date) - new Date(b.date));
    saveWeightData();
    renderWeightHistory();
    renderWeightChart();
    
    setTimeout(() => {
        weightStatus.textContent = '';
    }, 3000);
}

function renderWeightHistory() {
    weightListUl.innerHTML = '';
    
    const recentEntries = [...weightData].reverse().slice(0, 10); 
    
    recentEntries.forEach(entry => {
        const li = document.createElement('li');
        const displayDate = new Date(entry.date).toLocaleDateString('de-DE', {day: '2-digit', month: '2-digit'});
        li.innerHTML = `<span>${displayDate}</span> <span>${entry.weight.toFixed(1)} kg</span>`;
        weightListUl.appendChild(li);
    });
}

function renderWeightChart() {
    const ctx = document.getElementById('weight-chart').getContext('2d');
    const period = localStorage.getItem(CHART_PERIOD_KEY) || 'all'; // Holt den Einstellwert
    let maxDays = Infinity;
    if (period === '30') maxDays = 30;
    if (period === '90') maxDays = 90;
    
    let chartData = [...weightData];

    if (maxDays !== Infinity) {
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - maxDays);
        chartData = weightData.filter(entry => new Date(entry.date) >= startDate);
    }
    
    const labels = chartData.map(entry => new Date(entry.date).toLocaleDateString('de-DE', {day: '2-digit', month: '2-digit'}));
    const weights = chartData.map(entry => entry.weight);

    if (weightChartInstance) {
        weightChartInstance.destroy();
    }
    
    const isDarkMode = document.body.getAttribute('data-theme') === 'dark';
    const axisColor = isDarkMode ? '#b0b0b0' : '#666'; 
    const gridColor = isDarkMode ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';

    if (typeof Chart === 'undefined') {
        return;
    }
    
    weightChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Gewicht (kg)',
                borderColor: '#007aff', 
                data: weights,
                borderWidth: 2,
                pointRadius: 4,
                pointBackgroundColor: '#007aff',
                tension: 0.3, 
                fill: false
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: false,
                    title: {
                        display: true,
                        text: 'Gewicht (kg)',
                        color: axisColor
                    },
                    ticks: { color: axisColor },
                    grid: { color: gridColor }
                },
                x: {
                    title: {
                        display: true,
                        text: 'Datum',
                        color: axisColor
                    },
                    ticks: { color: axisColor },
                    grid: { color: gridColor }
                }
            },
            plugins: {
                legend: {
                    display: false
                }
            }
        }
    });
}

addWeightBtn.addEventListener('click', addWeightEntry);


// ===================================================
// === HOME DASHBOARD LOGIK ==========================
// ===================================================

function updateHomeDashboard() {
    const layout = localStorage.getItem(DASHBOARD_LAYOUT_KEY) || 'default';
    const goal = localStorage.getItem(WEIGHT_GOAL_KEY);
    let htmlContent = '';
    
    // --- Widget 1: Gewicht/Ziel ---
    let currentWeightWidget = `
        <div class="card-container home-widget tracker-widget">
            <h3>Gewichtsstatus (Total)</h3>
            <p id="home-weight-status" class="status-value">Noch keine Daten.</p>
            <p id="home-weight-diff" class="status-detail">Bitte trage dein erstes Gewicht ein.</p>
        </div>`;
        
    let goalWidget = '';
    if (goal && weightData.length > 0) {
        const lastWeight = weightData[weightData.length - 1].weight;
        const diffToGoal = (lastWeight - parseFloat(goal)).toFixed(1);
        const goalClass = (diffToGoal > 0) ? 'red' : 'green';
        
        goalWidget = `
            <div class="card-container home-widget goal-widget">
                <h3>Ziel: ${goal} kg</h3>
                <p class="status-value" style="color: var(--${goalClass}-color)">
                    ${diffToGoal > 0 ? '+' : ''}${diffToGoal} kg
                </p>
                <p class="status-detail">Differenz zum Zielgewicht</p>
            </div>`;
    }

    // --- Widget 2: Letzte Notiz ---
    let noteWidget = `
        <div class="card-container home-widget note-widget">
            <h3>Zuletzt bearbeitete Notiz</h3>
            <p id="home-last-note" class="status-value">Keine Notizen gespeichert.</p>
        </div>`;
        
    // --- Widget 3: Quick Links ---
    let linksWidget = `
        <div class="card-container home-widget quick-links">
            <h3>Aktionen</h3>
            <div class="controls">
                <button data-target="notes-section">📓 Notizen öffnen</button>
                <button data-target="weight-tracker-section">📈 Gewicht eintragen</button>
            </div>
        </div>`;
        
    // ---- Zusammenstellung basierend auf Layout ----
    
    // Dashboard: Der Container, der die Widgets hält
    const dashboardContainer = document.getElementById('dashboard-widgets');
    
    if (layout === 'default') {
        htmlContent += currentWeightWidget;
        if (goal) htmlContent += goalWidget;
        htmlContent += noteWidget;
        htmlContent += linksWidget;
    } else if (layout === 'minimal') {
        htmlContent += currentWeightWidget;
        if (goal) htmlContent += goalWidget;
    } else if (layout === 'notes-only') {
        htmlContent += noteWidget;
        htmlContent += linksWidget;
    }

    dashboardContainer.innerHTML = htmlContent;
    
    // Füllt die tatsächlichen Daten in die gerenderten Widgets
    const homeWeightStatus = document.getElementById('home-weight-status');
    const homeWeightDiff = document.getElementById('home-weight-diff');
    const homeLastNote = document.getElementById('home-last-note');
    
    if (weightData.length > 0 && homeWeightStatus) {
        const lastWeight = weightData[weightData.length - 1].weight;
        const firstWeight = weightData[0].weight;
        const diff = lastWeight - firstWeight;
        
        homeWeightStatus.textContent = `${lastWeight.toFixed(1)} kg`;
        
        if (diff > 0.1) {
            homeWeightDiff.textContent = `▲ +${diff.toFixed(1)} kg Zunahme (Total)`;
            homeWeightDiff.style.color = '#ff3b30'; 
        } else if (diff < -0.1) {
            homeWeightDiff.textContent = `▼ ${Math.abs(diff).toFixed(1)} kg Abnahme (Total)`;
            homeWeightDiff.style.color = '#34c759'; 
        } else {
            homeWeightDiff.textContent = `± 0 kg Veränderung.`;
            homeWeightDiff.style.color = document.body.getAttribute('data-theme') === 'dark' ? '#ffffff' : '#1c1c1e';
        }
    }

    if (notes.length > 0 && homeLastNote) {
        const latestNote = notes.sort((a, b) => b.id - a.id)[0];
        homeLastNote.textContent = latestNote.title;
    }
}


// ===================================================
// === EINSTELLUNGEN LOGIK ===========================
// ===================================================

const themeToggle = document.getElementById('dark-mode-toggle');
const themeStatus = document.getElementById('theme-status');
const THEME_KEY = 'userPreferredTheme';

// NEUE ELEMENTE
const weightGoalInput = document.getElementById('weight-goal-input');
const saveWeightGoalBtn = document.getElementById('save-weight-goal-btn');
const chartPeriodSelect = document.getElementById('chart-period-select');
const dashboardLayoutSelect = document.getElementById('dashboard-layout-select');


function loadSettings() {
    // 1. Dark Mode
    const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
    saveTheme(savedTheme);
    themeToggle.checked = (savedTheme === 'dark');
    
    // 2. Gewichtsziel
    const savedGoal = localStorage.getItem(WEIGHT_GOAL_KEY);
    if (weightGoalInput && savedGoal) {
        weightGoalInput.value = savedGoal;
    }

    // 3. Diagramm-Zeitraum
    const savedPeriod = localStorage.getItem(CHART_PERIOD_KEY) || 'all';
    if (chartPeriodSelect) {
        chartPeriodSelect.value = savedPeriod;
    }

    // 4. Dashboard-Layout
    const savedLayout = localStorage.getItem(DASHBOARD_LAYOUT_KEY) || 'default';
    if (dashboardLayoutSelect) {
        dashboardLayoutSelect.value = savedLayout;
    }
    
    updateSettingsDisplay();
}

function saveWeightGoal() {
    const goal = weightGoalInput.value.trim();
    if (goal && !isNaN(parseFloat(goal)) && parseFloat(goal) > 0) {
        localStorage.setItem(WEIGHT_GOAL_KEY, parseFloat(goal));
        updateHomeDashboard();
        alert(`Gewichtsziel von ${goal} kg gespeichert.`);
    } else {
        alert('Bitte ein gültiges Gewichtsziel (> 0) eingeben.');
    }
}

function saveChartPeriod(e) {
    const period = e.target.value;
    localStorage.setItem(CHART_PERIOD_KEY, period);
    renderWeightChart(); // Diagramm neu rendern
}

function saveDashboardLayout(e) {
    const layout = e.target.value;
    localStorage.setItem(DASHBOARD_LAYOUT_KEY, layout);
    updateHomeDashboard();
}

// --- Event Listener für Einstellungen ---
themeToggle.addEventListener('change', toggleTheme);
if (saveWeightGoalBtn) saveWeightGoalBtn.addEventListener('click', saveWeightGoal);
if (chartPeriodSelect) chartPeriodSelect.addEventListener('change', saveChartPeriod);
if (dashboardLayoutSelect) dashboardLayoutSelect.addEventListener('change', saveDashboardLayout);


// --- Bestehende Theme Logik ---
function saveTheme(theme) {
    localStorage.setItem(THEME_KEY, theme);
    document.body.setAttribute('data-theme', theme);
}

function loadTheme() {
    const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
    saveTheme(savedTheme);
    themeToggle.checked = (savedTheme === 'dark');
    updateSettingsDisplay();
}

function toggleTheme() {
    const currentTheme = document.body.getAttribute('data-theme');
    const newTheme = (currentTheme === 'light') ? 'dark' : 'light';
    saveTheme(newTheme);
    updateSettingsDisplay();

    if (document.getElementById('weight-tracker-section').classList.contains('active-section') || weightChartInstance) {
        renderWeightChart();
    }
}

function updateSettingsDisplay() {
    const currentTheme = document.body.getAttribute('data-theme');
    const themeLabel = document.querySelector('#settings-section .setting-item span');
    
    if (currentTheme === 'dark') {
        themeLabel.innerHTML = 'Oberflächendesign 🌙'; 
        themeStatus.textContent = 'Aktuelles Thema: Dunkel';
        themeToggle.checked = true;
    } else {
        themeLabel.innerHTML = 'Oberflächendesign ☀️'; 
        themeStatus.textContent = 'Aktuelles Thema: Hell';
        themeToggle.checked = false;
    }
    
    if (document.getElementById('home-section').classList.contains('active-section')) {
        updateHomeDashboard();
    }
}


// ===================================================
// === INITIALISIERUNG ===============================
// ===================================================

window.onload = function() {
    loadSettings(); 
    loadAllNotes();
    loadWeightData();
    renderToDoList();
    renderWorkoutLog(); 
    renderCurrentSession();
    updateHomeDashboard(); // Muss als letztes, nach dem Laden der Daten, aufgerufen werden
};
