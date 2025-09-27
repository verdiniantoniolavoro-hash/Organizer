javascript
let tasks = [];
let appointments = [];
let notes = [];
let shoppingList = [];
let deadlines = [];
let users = [];

// Classe User
class User {
    constructor(name) {
        this.name = name;
        this.tasks = [];
        this.appointments = [];
        this.deadlines = [];
    }

    addTask(task) {
        this.tasks.push(task);
    }

    addAppointment(appointment) {
        this.appointments.push(appointment);
    }

    addDeadline(deadline) {
        this.deadlines.push(deadline);
    }

    deleteTask(index) {
        this.tasks.splice(index, 1);
    }

    deleteAppointment(index) {
        this.appointments.splice(index, 1);
    }

    deleteDeadline(index) {
        this.deadlines.splice(index, 1);
    }
}

// Funzione per aggiungere un utente
function addUser() {
    const usernameInput = document.getElementById('username');
    const username = usernameInput.value.trim();

    if (username) {
        // Controlla se l'utente esiste già
        if (!users.find(user => user.name === username)) {
            const newUser = new User(username);
            users.push(newUser);
            localStorage.setItem('users', JSON.stringify(users));
            displayUsers();
            usernameInput.value = ''; // Pulisci il campo di input
        } else {
            alert('Utente già esistente!');
        }
    } else {
        alert('Inserisci un nome utente valido!');
    }
}

// Funzione per visualizzare gli utenti
function displayUsers() {
    const userList = document.getElementById('userList');
    userList.innerHTML = ''; // Pulisci la lista esistente

    users.forEach((user, index) => {
        const userDiv = document.createElement('div');
        userDiv.textContent = user.name;

        // Crea un pulsante di eliminazione
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Elimina';
        deleteButton.onclick = function() {
            deleteUser(index);
        };

        userDiv.appendChild(deleteButton);
        userList.appendChild(userDiv);
    });
}

// Funzione per eliminare un utente
function deleteUser(index) {
    users.splice(index, 1); // Rimuovi l'utente dall'array
    localStorage.setItem('users', JSON.stringify(users)); // Aggiorna localStorage
    displayUsers(); // Ricarica la lista degli utenti
}

// Funzione per aggiungere un impegno
function addTask(task) {
    if (task) {
        const user = users[0]; // Associa l'impegno al primo utente
        user.addTask(task);
        localStorage.setItem('tasks', JSON.stringify(user.tasks));
        displayTasks();
    } else {
        alert('Inserisci un impegno valido!');
    }
}

// Funzione per visualizzare gli impegni
function displayTasks() {
    const taskList = document.getElementById('taskList');
    taskList.innerHTML = ''; // Pulisci la lista esistente

    const user = users[0]; // Visualizza gli impegni del primo utente
    user.tasks.forEach((task, index) => {
        const taskDiv = document.createElement('div');
        taskDiv.textContent = task;

        // Crea un pulsante di eliminazione
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Elimina';
        deleteButton.onclick = function() {
            user.deleteTask(index); // Elimina l'impegno dall'oggetto utente
            localStorage.setItem('tasks', JSON.stringify(user.tasks)); // Aggiorna il localStorage
            displayTasks(); // Ricarica la lista degli impegni
        };

        taskDiv.appendChild(deleteButton);
        taskList.appendChild(taskDiv);
    });
}

// Funzione per aggiungere un appuntamento
function addAppointment() {
    const appointmentInput = document.getElementById('appointment');
    const appointmentDateInput = document.getElementById('appointmentDate');
    const appointment = appointmentInput.value.trim();
    const appointmentDate = appointmentDateInput.value;

    if (appointment && appointmentDate) {
        const fullAppointment = `${appointment} - ${appointmentDate}`;
        const user = users[0]; // Associa l'appuntamento al primo utente
        user.addAppointment(fullAppointment);
        localStorage.setItem('appointments', JSON.stringify(user.appointments));
        displayAppointments();
        addAppointmentToCalendar(appointment, appointmentDate); // Aggiungi l'appuntamento al calendario
        appointmentInput.value = ''; // Pulisci il campo di input
        appointmentDateInput.value = ''; // Pulisci il campo di data
    } else {
        alert('Inserisci un appuntamento valido!');
    }
}

// Funzione per visualizzare gli appuntamenti
function displayAppointments() {
    const appointmentList = document.getElementById('appointmentList');
    appointmentList.innerHTML = ''; // Pulisci la lista esistente

    const user = users[0]; // Visualizza gli appuntamenti del primo utente
    user.appointments.forEach((appointment, index) => {
        const appointmentDiv = document.createElement('div');
        appointmentDiv.textContent = appointment;

        // Crea un pulsante di eliminazione
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Elimina';
        deleteButton.onclick = function() {
            user.deleteAppointment(index); // Elimina l'appuntamento dall'oggetto utente
            localStorage.setItem('appointments', JSON.stringify(user.appointments)); // Aggiorna il localStorage
            displayAppointments(); // Ricarica la lista degli appuntamenti
        };

        appointmentDiv.appendChild(deleteButton);
        appointmentList.appendChild(appointmentDiv);
    });
}

// Funzione per aggiungere una scadenza
function addDeadline() {
    const deadlineInput = document.getElementById('deadline');
    const deadlineDateInput = document.getElementById('deadlineDate');
    const deadline = deadlineInput.value.trim();
    const deadlineDate = deadlineDateInput.value;

    if (deadline && deadlineDate) {
        const fullDeadline = `${deadline} - ${deadlineDate}`;
        const user = users[0]; // Associa la scadenza al primo utente
        user.addDeadline(fullDeadline);
        localStorage.setItem('deadlines', JSON.stringify(user.deadlines));
        displayDeadlines();
        deadlineInput.value = ''; // Pulisci il campo di input
        deadlineDateInput.value = ''; // Pulisci il campo di data
    } else {
        alert('Inserisci una scadenza valida!');
    }
}

// Funzione per visualizzare le scadenze
function displayDeadlines() {
    const deadlineList = document.getElementById('deadlineList');
    deadlineList.innerHTML = ''; // Pulisci la lista esistente

    const user = users[0]; // Visualizza le scadenze del primo utente
    user.deadlines.forEach((deadline, index) => {
        const deadlineDiv = document.createElement('div');
        deadlineDiv.textContent = deadline;

        // Crea un pulsante di eliminazione
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Elimina';
        deleteButton.onclick = function() {
            user.deleteDeadline(index); // Elimina la scadenza dall'oggetto utente
            localStorage.setItem('deadlines', JSON.stringify(user.deadlines)); // Aggiorna il localStorage
            displayDeadlines(); // Ricarica la lista delle scadenze
        };

        deadlineDiv.appendChild(deleteButton);
        deadlineList.appendChild(deadlineDiv);
    });
}

// Funzione per aggiungere un appuntamento al calendario
function addAppointmentToCalendar(appointment, date) {
    const calendarEl = document.getElementById('calendar');
    const calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'dayGridMonth',
        events: [
            {
                title: appointment,
                start: date,
            }
        ]
    });
    calendar.render();
}

// Funzione per attivare l'assistente vocale
function startListening() {
    const recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
    recognition.lang = 'it-IT';

    recognition.onstart = function() {
        console.log('Assistente vocale attivato. Parla ora!');
    };

    recognition.onresult = function(event) {
        const transcript = event.results[0][0].transcript.toLowerCase();
        console.log('Hai detto: ', transcript);
        handleVoiceCommand(transcript);
        recognition.start(); // Riavvia il riconoscimento vocale
    };

    recognition.onerror = function(event) {
        console.error('Errore nel riconoscimento vocale: ', event.error);
        recognition.start(); // Riavvia il riconoscimento vocale in caso di errore
    };

    recognition.start();
}

// Funzione per gestire i comandi vocali
function handleVoiceCommand(command) {
    if (command.startsWith('nerdy')) {
        const userCommand = command.replace('nerdy', '').trim(); // Rimuovi "nerdy" dal comando
        if (userCommand.includes('aggiungi utente')) {
            const username = userCommand.replace('aggiungi utente', '').trim();
            document.getElementById('username').value = username; // Imposta il nome utente nel campo
            addUser(); // Chiama la funzione per aggiungere l'utente
        } else if (userCommand.includes('elimina utente')) {
            const username = userCommand.replace('elimina utente', '').trim();
            deleteUserByName(username); // Chiama la funzione per eliminare l'utente per nome
        } else if (userCommand.includes('aggiungi impegno')) {
            const task = userCommand.replace('aggiungi impegno', '').trim();
            addTask(task); // Aggiungi l'impegno direttamente
        } else if (userCommand.includes('elimina impegno')) {
            const task = userCommand.replace('elimina impegno', '').trim();
            deleteTaskByName(task); // Chiama la funzione per eliminare l'impegno per nome
        } else if (userCommand.includes('aggiungi appuntamento')) {
            const appointmentDetails = userCommand.replace('aggiungi appuntamento', '').trim();
            const [appointment, date] = appointmentDetails.split(' per ');
            document.getElementById('appointment').value = appointment.trim();
            document.getElementById('appointmentDate').value = date.trim();
            addAppointment(); // Aggiungi l'appuntamento direttamente
        } else if (userCommand.includes('elimina appuntamento')) {
            const appointment = userCommand.replace('elimina appuntamento', '').trim();
            deleteAppointmentByName(appointment); // Chiama la funzione per eliminare l'appuntamento per nome
        } else if (userCommand.includes('aggiungi scadenza')) {
            const deadlineDetails = userCommand.replace('aggiungi scadenza', '').trim();
            const [deadline, date] = deadlineDetails.split(' per ');
            document.getElementById('deadline').value = deadline.trim();
            document.getElementById('deadlineDate').value = date.trim();
            addDeadline(); // Aggiungi la scadenza
        } else if (userCommand.includes('elimina scadenza')) {
            const deadline = userCommand.replace('elimina scadenza', '').trim();
            deleteDeadlineByName(deadline); // Chiama la funzione per eliminare la scadenza
        } else if (userCommand.includes('quali sono i miei impegni')) {
            displayTasks(); // Mostra gli impegni
        } else if (userCommand.includes('quali sono i miei appuntamenti')) {
            displayAppointments(); // Mostra gli appuntamenti
        } else if (userCommand.includes('quali sono le mie scadenze')) {
            displayDeadlines(); // Mostra le scadenze
        } else {
            alert('Comando non riconosciuto.');
        }
    }
}

// Funzione per eliminare una scadenza per nome
function deleteDeadlineByName(deadline) {
    const index = deadlines.indexOf(deadline);
    if (index !== -1) {
        deadlines.splice(index, 1); // Rimuovi la scadenza dall'array
        localStorage.setItem('deadlines', JSON.stringify(deadlines)); // Aggiorna localStorage
        displayDeadlines(); // Ricarica la lista delle scadenze
        alert(`Scadenza "${deadline}" eliminata.`);
    } else {
        alert(`Scadenza "${deadline}" non trovata.`);
    }
}

// Funzione per visualizzare le scadenze
function displayDeadlines() {
    const deadlineList = document.getElementById('deadlineList');
    deadlineList.innerHTML = ''; // Pulisci la lista esistente

    const user = users[0]; // Visualizza le scadenze del primo utente
    user.deadlines.forEach((deadline, index) => {
        const deadlineDiv = document.createElement('div');
        deadlineDiv.textContent = deadline;

        // Crea un pulsante di eliminazione
        const deleteButton = document.createElement('button');
        deleteButton.textContent = 'Elimina';
        deleteButton.onclick = function() {
            user.deleteDeadline(index); // Elimina la scadenza dall'oggetto utente
            localStorage.setItem('deadlines', JSON.stringify(user.deadlines)); // Aggiorna il localStorage
            displayDeadlines(); // Ricarica la lista delle scadenze
        };

        deadlineDiv.appendChild(deleteButton);
        deadlineList.appendChild(deadlineDiv);
    });
}

// Visualizza gli utenti, gli impegni, gli appuntamenti, le note, la lista della spesa e le scadenze all'avvio
displayUsers();
displayTasks();
displayAppointments();
displayNotes();
displayShoppingList();
displayDeadlines();