const API_BASE = '/api';
let currentUser = null;

function showLogin() {
    document.getElementById('login-section').classList.remove('hidden');
    document.getElementById('register-section').classList.add('hidden');
    document.getElementById('dashboard-section').classList.add('hidden');
    document.getElementById('subtitle').innerText = "Secure. Modern. Simple.";
    hideError();
}

function showRegister() {
    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('register-section').classList.remove('hidden');
    hideError();
}

function showDashboard(user) {
    currentUser = user;
    document.getElementById('login-section').classList.add('hidden');
    document.getElementById('register-section').classList.add('hidden');
    document.getElementById('dashboard-section').classList.remove('hidden');
    document.getElementById('subtitle').innerText = `Welcome back, ${user.username}`;
    fetchTasks();
}

function showError(msg) {
    const el = document.getElementById('error-msg');
    el.innerText = msg; el.classList.remove('hidden');
}
function hideError() { document.getElementById('error-msg').classList.add('hidden'); }

async function register() {
    const username = document.getElementById('reg-username').value;
    const password = document.getElementById('reg-password').value;
    if(!username || !password) return showError("Please fill all fields");

    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        if (response.ok) { alert("Registration Successful!"); showLogin(); }
        else { showError("Username exists or invalid data."); }
    } catch (e) { showError("Server error."); }
}

async function login() {
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        if (response.ok) { const user = await response.json(); showDashboard(user); }
        else { showError("Invalid credentials."); }
    } catch (e) { showError("Login failed."); }
}

async function fetchTasks() {
    if (!currentUser) return;
    const response = await fetch(`${API_BASE}/tasks/${currentUser.id}`);
    const tasks = await response.json();
    renderTasks(tasks);
}

async function addTask() {
    const input = document.getElementById('new-task-input');
    const description = input.value;
    if (!description) return;
    await fetch(`${API_BASE}/tasks/${currentUser.id}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description, isCompleted: false })
    });
    input.value = ''; fetchTasks();
}

async function deleteTask(taskId) {
    await fetch(`${API_BASE}/tasks/${taskId}`, { method: 'DELETE' });
    fetchTasks();
}

function logout() {
    currentUser = null;
    document.getElementById('login-username').value = '';
    document.getElementById('login-password').value = '';
    showLogin();
}

function renderTasks(tasks) {
    const container = document.getElementById('task-list');
    container.innerHTML = '';
    if (tasks.length === 0) { container.innerHTML = '<p class="text-center text-gray-500 italic mt-4">No tasks yet.</p>'; return; }
    tasks.forEach(task => {
        const div = document.createElement('div');
        div.className = 'flex items-center justify-between bg-gray-800 bg-opacity-40 p-4 rounded-xl border border-gray-700 hover:bg-opacity-60 transition-all group';
        div.innerHTML = `
            <div class="flex items-center gap-3"><div class="w-4 h-4 rounded-full border-2 border-purple-500"></div><span class="text-gray-200">${task.description}</span></div>
            <button onclick="deleteTask(${task.id})" class="text-gray-500 hover:text-red-400 transition-colors p-2"><i class="fas fa-trash"></i></button>`;
        container.appendChild(div);
    });
}