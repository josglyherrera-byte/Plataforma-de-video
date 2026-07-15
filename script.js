const API_BASE = 'http://localhost:8080/api';

let sesionActual = null;
let fontSizeLevel = 0;
let temaOscuro = false;

const authScreen = document.getElementById('auth-screen');
const mainApp = document.getElementById('main-app');
const userDisplay = document.getElementById('display-user');

const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');

const viewEstudiante = document.getElementById('view-estudiante');
const viewProfesor = document.getElementById('view-profesor');

const studentSubjects = document.getElementById('student-subjects');
const studentVideos = document.getElementById('student-videos');
const materiaTitle = document.getElementById('materia-title');
const videoTitulo = document.getElementById('video-titulo');

const barFill = document.getElementById('bar-fill');
const pctText = document.getElementById('pct-text');

let telemetriaTimer = null;
let ultimoPctEnviado = -1;

// ============================================
// 1. FUNCIÓN PARA CAMBIAR ENTRE LOGIN Y REGISTRO
// ============================================
window.toggleFormularios = function(vista) {
    if (vista === 'registro') {
        loginForm.classList.add('hidden');
        registerForm.classList.remove('hidden');
    } else {
        registerForm.classList.add('hidden');
        loginForm.classList.remove('hidden');
    }
};

// ============================================
// 2. LÓGICA DE REGISTRO (ACTUALIZADA CON ROL)
// ============================================
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const nombres = document.getElementById('reg-nombres').value;
    const cedula = document.getElementById('reg-cedula').value;
    const email = document.getElementById('reg-email').value;
    const password = document.getElementById('reg-pass').value;
    const rol = document.getElementById('reg-role').value;

    if (!email.endsWith('@ujgh.edu.ve')) {
        alert('❌ Error: Solo se permiten correos institucionales @ujgh.edu.ve');
        return;
    }
    if (password.length !== 6) {
        alert('❌ Error: La contraseña debe tener exactamente 6 caracteres');
        return;
    }

    try {
        const respuesta = await fetch(`${API_BASE}/auth/registro`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                nombres: nombres, 
                cedula: cedula, 
                correo: email, 
                contrasena: password, 
                rol: rol 
            })
        });

        if (!respuesta.ok) {
            const errorData = await respuesta.json();
            alert('❌ Error: ' + (errorData.error || 'Error en el registro'));
            return;
        }

        const data = await respuesta.json();
        alert('✅ ' + (data.message || 'Registro exitoso. Ya puedes iniciar sesión.'));
        
        registerForm.reset();
        toggleFormularios('login');
        
    } catch (error) {
        alert('❌ Error de conexión con el servidor. Verifica que Spring Boot esté corriendo en el puerto 8080.');
        console.error('Error de registro:', error);
    }
});

// ============================================
// 3. LÓGICA DE LOGIN
// ============================================
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const credencial = document.getElementById('user-input').value.trim();
    const contrasena = document.getElementById('pass-input').value;
    const rolSeleccionado = document.getElementById('role-input').value;

    if (!credencial || !contrasena) {
        alert('⚠️ Ingresa tu correo/cédula y contraseña.');
        return;
    }

    try {
        const respuesta = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                credencial: credencial, 
                contrasena: contrasena 
            })
        });

        if (!respuesta.ok) {
            try {
                const errorData = await respuesta.json();
                alert('❌ ' + (errorData.error || 'Error al iniciar sesión'));
            } catch(e) {
                const errorText = await respuesta.text();
                alert('❌ ' + errorText);
            }
            return;
        }

        sesionActual = await respuesta.json();
        console.log('Sesión iniciada:', sesionActual);

        if (sesionActual.rol && sesionActual.rol.toLowerCase() !== rolSeleccionado.toLowerCase()) {
            alert(`⚠️ Esta cuenta es de tipo "${sesionActual.rol}". Selecciona el rol correcto.`);
            return;
        }

        authScreen.classList.add('hidden');
        mainApp.classList.remove('hidden');
        
        const nombreMostrar = sesionActual.nombres || sesionActual.nombreCompleto || sesionActual.cedula || 'Usuario';
        userDisplay.innerText = nombreMostrar;

        if (sesionActual.rol && sesionActual.rol.toLowerCase() === 'estudiante') {
            viewEstudiante.classList.remove('hidden');
            viewProfesor.classList.add('hidden');
            studentSubjects.classList.remove('hidden');
            studentVideos.classList.add('hidden');
        } else if (sesionActual.rol && sesionActual.rol.toLowerCase() === 'profesor') {
            viewProfesor.classList.remove('hidden');
            viewEstudiante.classList.add('hidden');
            cargarGaleriaProfesor();
        } else {
            alert('⚠️ Rol no reconocido: ' + sesionActual.rol);
        }

    } catch (error) {
        alert('❌ Error de conexión con el servidor. Verifica que Spring Boot esté corriendo en el puerto 8080.');
        console.error('Error de login:', error);
    }
});

// ============================================
// 4. FUNCIONES PARA MATERIAS Y VIDEOS
// ============================================
window.abrirMateria = function(nombreMateria) {
    studentSubjects.classList.add('hidden');
    studentVideos.classList.remove('hidden');
    materiaTitle.innerText = 'Materia: ' + nombreMateria;
    videoTitulo.innerText = 'Clase 1: ' + nombreMateria;
    ultimoPctEnviado = -1;
    cargarStreaming();
};

window.volverMaterias = function() {
    const video = document.getElementById('hls-video');
    if (video) {
        video.pause();
    }
    if (telemetriaTimer) {
        clearInterval(telemetriaTimer);
        telemetriaTimer = null;
    }
    studentVideos.classList.add('hidden');
    studentSubjects.classList.remove('hidden');
};

// ============================================
// 5. STREAMING ADAPTATIVO (VOD)
// ============================================
function cargarStreaming() {
    const video = document.getElementById('hls-video');
    const videoSrc = 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8';

    if (!video) {
        console.error('Elemento video no encontrado');
        return;
    }

    if (!Hls || !Hls.isSupported()) {
        alert('⚠️ Tu navegador no soporta HLS. Usa Chrome, Firefox o Edge actualizado.');
        return;
    }

    if (video.hlsInstance) {
        video.hlsInstance.destroy();
    }

    const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
    });
    
    video.hlsInstance = hls;

    hls.loadSource(videoSrc);
    hls.attachMedia(video);

    hls.on(Hls.Events.LEVEL_SWITCHED, (event, data) => {
        if (hls.levels && hls.levels[data.level]) {
            const levelHeight = hls.levels[data.level].height;
            const qualityInfo = document.getElementById('quality-info');
            if (qualityInfo) {
                qualityInfo.innerText = levelHeight + 'p (Auto)';
            }
        }
    });

    hls.on(Hls.Events.ERROR, (event, data) => {
        console.error('Error HLS:', data);
        if (data.fatal) {
            switch (data.type) {
                case Hls.ErrorTypes.NETWORK_ERROR:
                    console.log('Error de red, intentando recuperar...');
                    hls.startLoad();
                    break;
                case Hls.ErrorTypes.MEDIA_ERROR:
                    console.log('Error de medio, intentando recuperar...');
                    hls.recoverMediaError();
                    break;
                default:
                    console.log('Error fatal, no se puede recuperar');
                    break;
            }
        }
    });

    let tiempoPrevio = 0;

    video.addEventListener('timeupdate', () => {
        if (!video.duration || isNaN(video.duration)) return;

        if (video.currentTime - tiempoPrevio > 3) {
            console.warn(`⚠️ [ANTI-TRAMPA] Salto detectado desde el segundo ${Math.floor(tiempoPrevio)} al ${Math.floor(video.currentTime)}`);
        }
        tiempoPrevio = video.currentTime;

        const pct = Math.floor((video.currentTime / video.duration) * 100);
        
        if (barFill) {
            barFill.style.width = Math.min(pct, 100) + '%';
        }
        if (pctText) {
            pctText.innerText = Math.min(pct, 100) + '% completado';
        }

        if (Math.abs(pct - ultimoPctEnviado) >= 5 || pct === 100) {
            ultimoPctEnviado = pct;
            enviarTelemetria(Math.min(pct, 100), video.currentTime);
        }
    });

    video.play().catch(err => {
        console.log('Reproducción automática bloqueada, esperando interacción del usuario');
    });
}

// ============================================
// 6. TELEMETRÍA - ENVÍO DE PROGRESO AL BACKEND
// ============================================
function enviarTelemetria(porcentaje, segundosActuales = 0) {
    if (!sesionActual || sesionActual.rol !== 'estudiante') {
        return;
    }

    const idVideo = 1;

    const cuerpo = {
        idEstudiante: sesionActual.id,
        idVideo: idVideo,
        porcentajeVisto: porcentaje
    };

    fetch(`${API_BASE}/analiticas/registrar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(cuerpo)
    })
    .then(res => {
        if (!res.ok) {
            console.error('Error en telemetría:', res.status);
            return null;
        }
        return res.json();
    })
    .then(data => {
        if (data && data.totalMinutosVistos !== undefined) {
            let infoExtra = document.getElementById('minutos-info');
            if (!infoExtra) {
                infoExtra = document.createElement('p');
                infoExtra.id = 'minutos-info';
                infoExtra.className = 'text-green';
                infoExtra.style.cssText = 'font-size:0.9rem;margin-top:5px';
                const metricsCard = document.querySelector('.metrics-card');
                if (metricsCard) {
                    metricsCard.appendChild(infoExtra);
                }
            }
            infoExtra.innerText = '⏱️ Tiempo total visto: ' + data.totalMinutosVistos + ' min';
        }
    })
    .catch(err => console.error('Error al enviar telemetría:', err));
}

// ============================================
// 7. GALERÍA DEL PROFESOR
// ============================================
async function cargarGaleriaProfesor() {
    try {
        const res = await fetch(`${API_BASE}/videos`);
        if (res.ok) {
            const videos = await res.json();
            const container = document.querySelector('.video-list');
            if (container && videos.length > 0) {
                container.innerHTML = videos.map(v => `
                    <div class="video-list-item">
                        <div class="vid-icon"><i class="fas fa-play-circle"></i></div>
                        <div class="vid-info">
                            <h4>${v.titulo || 'Sin título'}</h4>
                            <p>${v.materia || 'Sin materia'}</p>
                        </div>
                        <span class="badge badge-green">Publicado</span>
                    </div>
                `).join('');
            }
        }
    } catch (e) {
        console.log('Galería no disponible sin backend', e);
    }
}

// ============================================
// 8. SUBIR VIDEO (PROFESOR)
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    const dropZone = document.getElementById('drop-zone');
    const fileInput = document.getElementById('file-input');
    
    if (dropZone && fileInput) {
        dropZone.addEventListener('click', function() {
            fileInput.click();
        });

        dropZone.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.style.borderColor = '#48bb78';
            this.style.background = '#f0fff4';
        });

        dropZone.addEventListener('dragleave', function(e) {
            e.preventDefault();
            this.style.borderColor = '#1a365d';
            this.style.background = '#ebf8ff';
        });

        dropZone.addEventListener('drop', function(e) {
            e.preventDefault();
            this.style.borderColor = '#1a365d';
            this.style.background = '#ebf8ff';
            
            if (e.dataTransfer.files.length > 0) {
                const file = e.dataTransfer.files[0];
                if (file.type.startsWith('video/')) {
                    fileInput.files = e.dataTransfer.files;
                    const fileName = file.name;
                    dropZone.innerHTML = `
                        <i class="fas fa-check-circle" style="color:#48bb78;"></i>
                        <p>📹 ${fileName}</p>
                        <small>Haz clic para cambiar el archivo</small>
                    `;
                } else {
                    alert('⚠️ Por favor, selecciona un archivo de video.');
                }
            }
        });

        fileInput.addEventListener('change', function() {
            if (this.files.length > 0) {
                const file = this.files[0];
                const fileName = file.name;
                dropZone.innerHTML = `
                    <i class="fas fa-check-circle" style="color:#48bb78;"></i>
                    <p>📹 ${fileName}</p>
                    <small>Haz clic para cambiar el archivo</small>
                `;
            }
        });
    }

    const uploadForm = document.getElementById('upload-form');
    if (uploadForm) {
        uploadForm.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('✅ Función de subida de videos en desarrollo. Próximamente disponible.');
        });
    }

    // ============================================
    // 9. NUEVA: CREAR ACTIVIDAD
    // ============================================
    const activityForm = document.getElementById('activity-form');
    if (activityForm) {
        activityForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const title = document.getElementById('activity-title').value;
            const description = document.getElementById('activity-description').value;
            const deadline = document.getElementById('activity-deadline').value;
            const subject = document.getElementById('activity-subject').value;

            if (!title || !description || !deadline || !subject) {
                alert('⚠️ Por favor, completa todos los campos.');
                return;
            }

            alert(`✅ Actividad "${title}" creada exitosamente para ${subject}\n📅 Fecha límite: ${new Date(deadline).toLocaleString()}`);
            activityForm.reset();
        });
    }

    // ============================================
    // 10. NUEVA: CREAR TEMA DE ESTUDIO
    // ============================================
    const topicForm = document.getElementById('topic-form');
    if (topicForm) {
        topicForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const title = document.getElementById('topic-title').value;
            const subject = document.getElementById('topic-subject').value;
            const content = document.getElementById('topic-content').value;

            if (!title || !subject || !content) {
                alert('⚠️ Por favor, completa todos los campos.');
                return;
            }

            alert(`✅ Tema "${title}" publicado exitosamente para ${subject}`);
            topicForm.reset();
            document.getElementById('topic-content').value = '';
            document.getElementById('image-preview-container').innerHTML = '';
        });
    }

    // ============================================
    // 11. NUEVA: PREVISUALIZACIÓN DE IMÁGENES
    // ============================================
    const imageInput = document.getElementById('topic-image');
    if (imageInput) {
        imageInput.addEventListener('change', function(e) {
            const container = document.getElementById('image-preview-container');
            container.innerHTML = '';
            
            for (const file of this.files) {
                if (file.type.startsWith('image/')) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        const img = document.createElement('img');
                        img.src = e.target.result;
                        img.alt = file.name;
                        container.appendChild(img);
                    };
                    reader.readAsDataURL(file);
                }
            }
        });
    }
});

// ============================================
// 12. ACCESIBILIDAD: CAMBIAR TAMAÑO DE TEXTO
// ============================================
window.cambiarTamanioTexto = function(direccion) {
    const niveles = [-2, -1, 0, 1, 2];
    const nuevaPosicion = fontSizeLevel + direccion;
    
    if (nuevaPosicion >= 0 && nuevaPosicion < niveles.length) {
        fontSizeLevel = nuevaPosicion;
        const root = document.documentElement;
        const baseSize = 16 + (niveles[fontSizeLevel] * 2);
        root.style.setProperty('--font-size-base', baseSize + 'px');
        
        // Actualizar todos los elementos que usan la variable
        document.querySelectorAll('*').forEach(el => {
            if (el.style.fontSize) {
                // No sobrescribir estilos inline
            }
        });
    }
};

// ============================================
// 13. ACCESIBILIDAD: MODO OSCURO/CLARO
// ============================================
window.toggleModoOscuro = function() {
    temaOscuro = !temaOscuro;
    const html = document.documentElement;
    const btn = document.getElementById('theme-toggle');
    
    if (temaOscuro) {
        html.setAttribute('data-theme', 'dark');
        btn.innerHTML = '<i class="fas fa-sun"></i>';
        btn.title = 'Cambiar a modo claro';
    } else {
        html.removeAttribute('data-theme');
        btn.innerHTML = '<i class="fas fa-moon"></i>';
        btn.title = 'Cambiar a modo oscuro';
    }
};

// ============================================
// 14. CERRAR SESIÓN
// ============================================
window.cerrarSesion = function() {
    const video = document.getElementById('hls-video');
    if (video && video.hlsInstance) {
        video.hlsInstance.destroy();
        video.hlsInstance = null;
    }
    
    sesionActual = null;
    ultimoPctEnviado = -1;
    
    if (telemetriaTimer) {
        clearInterval(telemetriaTimer);
        telemetriaTimer = null;
    }
    
    // Restablecer tema y tamaño
    document.documentElement.removeAttribute('data-theme');
    const root = document.documentElement;
    root.style.setProperty('--font-size-base', '16px');
    fontSizeLevel = 0;
    temaOscuro = false;
    const btn = document.getElementById('theme-toggle');
    if (btn) {
        btn.innerHTML = '<i class="fas fa-moon"></i>';
    }
    
    location.reload();
};

console.log('✅ Sistema VOD UJGH inicializado correctamente');
console.log('📡 API Base:', API_BASE);