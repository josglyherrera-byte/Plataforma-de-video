// Referencias generales
const authScreen = document.getElementById('auth-screen');
const mainApp = document.getElementById('main-app');
const userDisplay = document.getElementById('display-user');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

const viewEstudiante = document.getElementById('view-estudiante');
const viewProfesor = document.getElementById('view-profesor');

// --- 1. FUNCIÓN PARA CAMBIAR ENTRE LOGIN Y REGISTRO ---
window.toggleFormularios = function(vista) {
    if (vista === 'registro') {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
    } else {
        registerForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
    }
};

// --- 2. LÓGICA DE VALIDACIÓN DE REGISTRO ---
registerForm.addEventListener('submit', (e) => {
    e.preventDefault(); // Evita que la página recargue

    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-pass').value;

    // Validación 1: El correo debe terminar en @ujgh.edu.ve
    if (!email.endsWith('@ujgh.edu.ve')) {
        alert("❌ Error: Solo se permiten correos institucionales de la universidad (deben terminar en @ujgh.edu.ve).");
        return; 
    }

    // Validación 2: La contraseña debe tener exactamente 6 dígitos
    if (password.length !== 6) {
        alert("❌ Error: La contraseña debe tener exactamente 6 caracteres.");
        return; 
    }

    // Si todo está bien:
    alert("✅ ¡Registro exitoso! Ya puedes iniciar sesión con tus datos.");
    toggleFormularios('login'); // Devuelve al usuario a la pantalla de login
    registerForm.reset(); // Limpia los datos escritos
});

// --- 3. LÓGICA DE INICIO DE SESIÓN ---
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const role = document.getElementById('role-input').value;
    const user = document.getElementById('user-input').value;

    authScreen.classList.add('hidden');
    mainApp.classList.remove('hidden');
    userDisplay.innerText = user;

    if (role === 'estudiante') {
        viewEstudiante.classList.remove('hidden');
        cargarStreaming();
    } else {
        viewProfesor.classList.remove('hidden');
    }
});

// --- 4. STREAMING ADAPTATIVO (VOD) ---
function cargarStreaming() {
    const video = document.getElementById('hls-video');
    const videoSrc = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8'; 
    
    if (Hls.isSupported()) {
        const hls = new Hls();
        hls.loadSource(videoSrc);
        hls.attachMedia(video);
        hls.on(Hls.Events.LEVEL_SWITCHED, (event, data) => {
            const levelHeight = hls.levels[data.level].height;
            document.getElementById('quality-info').innerText = levelHeight + "p (Auto)";
        });

        // Analíticas de progreso
        const barFill = document.getElementById('bar-fill');
        const pctText = document.getElementById('pct-text');
        
        video.addEventListener('timeupdate', () => {
            if (video.duration) {
                const pct = Math.floor((video.currentTime / video.duration) * 100);
                barFill.style.width = pct + "%";
                pctText.innerText = pct + "% completado";
            }
        });
    }
}

// Cerrar sesión
window.cerrarSesion = function() {
    location.reload();
};