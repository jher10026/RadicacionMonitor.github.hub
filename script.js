/* ================================================================
   SOLARGUARD ANDAHUAYLAS - JAVASCRIPT
   Sistema de medición y alertas de radiación solar
   ================================================================ */
// ===== CONFIGURACIÓN FIREBASE =====
const firebaseConfig = {
    databaseURL: "https://prueba1-c723d-default-rtdb.firebaseio.com/"
};

// Inicializar Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// Variable para saber si hay conexión con Firebase
let firebaseConnected = false;

// ===== VARIABLES GLOBALES =====
let uvUpdateInterval;
let notificationPermission = false;

// ===== INICIALIZACIÓN AL CARGAR LA PÁGINA =====
document.addEventListener('DOMContentLoaded', function() {
    console.log('🌞 SolarGuard Andahuaylas iniciado');
    
    // Inicializar todas las funcionalidades
    initializeApp();
});

// ===== FUNCIÓN PRINCIPAL DE INICIALIZACIÓN =====
function initializeApp() {
    // Configurar datos UV
    setupUVMonitoring();
    
    // Configurar navegación
    setupSmoothScrolling();
    
    // Configurar animaciones
    setupScrollAnimations();
    
    // Configurar efectos hover
    setupHoverEffects();
    
    // Solicitar permisos de notificación
    requestNotificationPermission();
    
    // Configurar eventos del teclado
    setupKeyboardEvents();
    
    console.log('✅ Todas las funcionalidades iniciadas correctamente');
}

// ===== SISTEMA DE MONITOREO UV =====

// Función principal para actualizar datos UV
function updateUVData() {
    const uvValue = document.getElementById('uvValue');
    const lastUpdate = document.getElementById('lastUpdate');
    
    if (!uvValue || !lastUpdate) {
        console.error('❌ Elementos UV no encontrados');
        return;
    }
    
    // Generar valor UV realista según la hora
    const currentUV = generateRealisticUV();
    uvValue.textContent = currentUV;
    
    // Actualizar timestamp
    const now = new Date();
    lastUpdate.textContent = formatTimeSpanish(now);
    
    // Actualizar etiqueta y alerta
    updateUVLabel(parseFloat(currentUV));
    updateAlertBadge(parseFloat(currentUV));
    
    // Mostrar notificación si es necesario
    checkUVNotification(parseFloat(currentUV));
    
    console.log(`📊 UV actualizado: ${currentUV} a las ${formatTimeSpanish(now)}`);
}

// Generar valores UV realistas según la hora del día
// Generar valores UV - ahora lee de Firebase si está disponible
function generateRealisticUV() {
    // Si Firebase está conectado, devolver el valor actual
    if (firebaseConnected) {
        return document.getElementById('uvValue')?.textContent || '0.0';
    }
    
    // Si no hay conexión Firebase, usar valores simulados
    const hour = new Date().getHours();
    const minute = new Date().getMinutes();
    let baseUV;
    
    // Simular variación realista según horario de Andahuaylas
    if (hour >= 5 && hour < 7) {
        baseUV = Math.random() * 2 + 1;
    } else if (hour >= 7 && hour < 9) {
        baseUV = Math.random() * 3 + 3;
    } else if (hour >= 9 && hour < 11) {
        baseUV = Math.random() * 3 + 6;
    } else if (hour >= 11 && hour < 15) {
        baseUV = Math.random() * 2 + 9;
    } else if (hour >= 15 && hour < 17) {
        baseUV = Math.random() * 3 + 6;
    } else if (hour >= 17 && hour < 19) {
        baseUV = Math.random() * 3 + 3;
    } else {
        baseUV = Math.random() * 2 + 0.5;
    }
    
    const minuteVariation = (Math.sin(minute * Math.PI / 30) * 0.5);
    baseUV += minuteVariation;
    
    const cloudFactor = Math.random() * 0.8 + 0.6;
    baseUV *= cloudFactor;
    
    return Math.max(0, Math.min(15, baseUV)).toFixed(1);
}

// Actualizar etiqueta del nivel UV
function updateUVLabel(uvLevel) {
    const uvLabel = document.querySelector('.uv-label');
    if (!uvLabel) return;
    
    if (uvLevel < 3) {
        uvLabel.textContent = 'Bajo';
        uvLabel.style.color = '#27ae60';
    } else if (uvLevel < 6) {
        uvLabel.textContent = 'Moderado';
        uvLabel.style.color = '#f39c12';
    } else if (uvLevel < 8) {
        uvLabel.textContent = 'Alto';
        uvLabel.style.color = '#e67e22';
    } else if (uvLevel < 11) {
        uvLabel.textContent = 'Muy Alto';
        uvLabel.style.color = '#e74c3c';
    } else {
        uvLabel.textContent = 'Extremo';
        uvLabel.style.color = '#8e44ad';
    }
}

// Actualizar badge de alerta según nivel UV
function updateAlertBadge(uvLevel) {
    const alertBadge = document.querySelector('.alert-badge');
    if (!alertBadge) return;
    
    // Configurar mensaje y estilo según nivel
    if (uvLevel < 3) {
        alertBadge.textContent = '✅ BAJO: Protección mínima requerida';
        alertBadge.style.background = '#27ae60';
        alertBadge.style.animation = 'none';
    } else if (uvLevel < 6) {
        alertBadge.textContent = '⚠️ MODERADO: Usar protección solar';
        alertBadge.style.background = '#f39c12';
        alertBadge.style.animation = 'none';
    } else if (uvLevel < 8) {
        alertBadge.textContent = '🔶 ALTO: Protección necesaria';
        alertBadge.style.background = '#e67e22';
        alertBadge.style.animation = 'blink 1.5s infinite';
    } else if (uvLevel < 11) {
        alertBadge.textContent = '⚠️ MUY ALTO: Protección extra';
        alertBadge.style.background = '#e74c3c';
        alertBadge.style.animation = 'blink 1.2s infinite';
    } else {
        alertBadge.textContent = '🚨 EXTREMO: Evitar exposición';
        alertBadge.style.background = '#8e44ad';
        alertBadge.style.animation = 'blink 1s infinite';
    }
}

// Configurar el sistema de monitoreo UV
function setupUVMonitoring() {
    // Actualización inicial
    updateUVData();
    
    // Actualizar cada 5 segundos
    uvUpdateInterval = setInterval(updateUVData, 5000);
    
    console.log('🔄 Monitoreo UV iniciado (actualización cada 5s)');
}

// ===== SISTEMA DE NAVEGACIÓN =====

// Configurar scroll suave
function setupSmoothScrolling() {
    const navLinks = document.querySelectorAll('a[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);
            
            if (targetElement) {
                const headerHeight = document.querySelector('header').offsetHeight;
                const targetPosition = targetElement.offsetTop - headerHeight - 20;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
                
                console.log(`📍 Navegando a: ${targetId}`);
            }
        });
    });
    
    console.log('🧭 Navegación suave configurada');
}

// ===== SISTEMA DE ANIMACIONES =====

// Configurar animaciones de entrada
function setupScrollAnimations() {
    // Configuración del Intersection Observer
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    // Crear observer
    const observer = new IntersectionObserver(function(entries) {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // Aplicar animación de entrada
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                entry.target.classList.add('animate-in');
                
                // Detener observación de este elemento
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);
    
    // Elementos a animar
    const elementsToAnimate = document.querySelectorAll(`
        .problem-card, 
        .solution-card, 
        .team-member, 
        .objective-item, 
        .stat-card
    `);
    
    // Configurar y observar cada elemento
    elementsToAnimate.forEach((element, index) => {
        // Estado inicial
        element.style.opacity = '0';
        element.style.transform = 'translateY(20px)';
        element.style.transition = `opacity 0.6s ease ${index * 0.1}s, transform 0.6s ease ${index * 0.1}s`;
        
        // Observar elemento
        observer.observe(element);
    });
    
    console.log(`🎬 ${elementsToAnimate.length} animaciones configuradas`);
}

// ===== SISTEMA DE EFECTOS HOVER =====

// Configurar efectos hover mejorados
function setupHoverEffects() {
    // Efectos para tarjetas de problema
    setupCardHoverEffects('.problem-card', {
        hoverTransform: 'translateY(-10px) scale(1.02)',
        hoverShadow: '0 20px 40px rgba(255, 107, 107, 0.4)'
    });
    
    // Efectos para tarjetas de solución
    setupCardHoverEffects('.solution-card', {
        hoverTransform: 'translateY(-10px) scale(1.02)',
        hoverShadow: '0 20px 40px rgba(78, 205, 196, 0.4)'
    });
    
    // Efectos para miembros del equipo
    setupCardHoverEffects('.team-member', {
        hoverTransform: 'translateY(-5px) scale(1.05)',
        hoverShadow: '0 15px 30px rgba(0,0,0,0.2)'
    });
    
    // Efectos para estadísticas
    setupCardHoverEffects('.stat-card', {
        hoverTransform: 'translateY(-5px) scale(1.05)',
        hoverShadow: '0 10px 25px rgba(255, 215, 0, 0.3)'
    });
    
    console.log('✨ Efectos hover configurados');
}

// Función auxiliar para configurar hover effects
function setupCardHoverEffects(selector, effects) {
    const cards = document.querySelectorAll(selector);
    
    cards.forEach(card => {
        const originalTransform = card.style.transform || 'translateY(0) scale(1)';
        const originalShadow = getComputedStyle(card).boxShadow;
        
        card.addEventListener('mouseenter', function() {
            this.style.transform = effects.hoverTransform;
            if (effects.hoverShadow) {
                this.style.boxShadow = effects.hoverShadow;
            }
        });
        
        card.addEventListener('mouseleave', function() {
            this.style.transform = originalTransform;
            this.style.boxShadow = originalShadow;
        });
    });
}

// ===== SISTEMA DE NOTIFICACIONES =====

// Solicitar permisos de notificación
function requestNotificationPermission() {
    if ('Notification' in window) {
        Notification.requestPermission().then(permission => {
            notificationPermission = permission === 'granted';
            console.log(`🔔 Permisos de notificación: ${permission}`);
        });
    }
}

// Verificar si mostrar notificación UV
function checkUVNotification(uvLevel) {
    if (!notificationPermission) return;
    
    // Solo notificar para niveles altos
    if (uvLevel >= 8) {
        showUVNotification(uvLevel);
    }
}

// Mostrar notificación UV
function showUVNotification(uvLevel) {
    if (!notificationPermission) return;
    
    let title, body, icon;
    
    if (uvLevel >= 11) {
        title = '🚨 UV EXTREMO';
        body = `Nivel UV: ${uvLevel}. ¡Evita la exposición solar inmediatamente!`;
        icon = '🚨';
    } else if (uvLevel >= 8) {
        title = '⚠️ UV MUY ALTO';
        body = `Nivel UV: ${uvLevel}. Usa protección solar extra.`;
        icon = '⚠️';
    }
    
    try {
        const notification = new Notification(title, {
            body: body,
            icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="%23ffd700"/></svg>',
            badge: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" fill="%23ff4757"/></svg>'
        });
        
        // Auto-cerrar después de 5 segundos
        setTimeout(() => notification.close(), 5000);
        
        console.log(`📢 Notificación enviada: UV ${uvLevel}`);
    } catch (error) {
        console.error('❌ Error al mostrar notificación:', error);
    }
}

// ===== FUNCIONES DE UTILIDAD =====

// Formatear hora en español
function formatTimeSpanish(date) {
    return date.toLocaleTimeString('es-PE', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
    });
}

// Obtener recomendaciones según nivel UV
function getUVRecommendations(uvLevel) {
    if (uvLevel < 3) {
        return {
            level: 'Bajo',
            color: '#27ae60',
            recommendations: [
                'Usar gafas de sol en días brillantes',
                'Protección mínima requerida'
            ]
        };
    } else if (uvLevel < 6) {
        return {
            level: 'Moderado',
            color: '#f39c12',
            recommendations: [
                'Usar protector solar SPF 30+',
                'Buscar sombra durante el mediodía',
                'Usar sombrero y gafas'
            ]
        };
    } else if (uvLevel < 8) {
        return {
            level: 'Alto',
            color: '#e67e22',
            recommendations: [
                'Protector solar SPF 30+ cada 2 horas',
                'Evitar el sol 11AM-3PM',
                'Ropa protectora y sombrero',
                'Gafas de sol UV400'
            ]
        };
    } else if (uvLevel < 11) {
        return {
            level: 'Muy Alto',
            color: '#e74c3c',
            recommendations: [
                'Protector solar SPF 50+ cada hora',
                'Evitar exposición 10AM-4PM',
                'Ropa de manga larga',
                'Sombrero de ala ancha',
                'Gafas certificadas UV400'
            ]
        };
    } else {
        return {
            level: 'Extremo',
            color: '#8e44ad',
            recommendations: [
                'EVITAR exposición solar',
                'Permanecer en interiores',
                'Si debe salir: protección total',
                'Protector solar SPF 50+ constante',
                'Ropa protectora completa'
            ]
        };
    }
}

// ===== EVENTOS DEL TECLADO =====

// Configurar atajos de teclado
function setupKeyboardEvents() {
    document.addEventListener('keydown', function(e) {
        // Atajo para actualizar datos UV (Ctrl + U)
        if (e.ctrlKey && e.key.toLowerCase() === 'u') {
            e.preventDefault();
            updateUVData();
            console.log('⌨️ Actualización manual de UV');
        }
        
        // Atajo para ir al inicio (Ctrl + H)
        if (e.ctrlKey && e.key.toLowerCase() === 'h') {
            e.preventDefault();
            document.getElementById('inicio').scrollIntoView({ behavior: 'smooth' });
            console.log('⌨️ Navegación a inicio');
        }
    });
}

// ===== FUNCIONES DE LIMPIEZA =====

// Limpiar intervalos al cerrar página
window.addEventListener('beforeunload', function() {
    if (uvUpdateInterval) {
        clearInterval(uvUpdateInterval);
        console.log('🧹 Intervalos limpiados');
    }
});

// ===== MANEJO DE ERRORES =====

// Manejo global de errores
window.addEventListener('error', function(e) {
    console.error('❌ Error global:', e.error);
    
    // Intentar recuperación básica
    if (e.error?.message?.includes('UV')) {
        console.log('🔄 Intentando recuperar sistema UV...');
        setTimeout(setupUVMonitoring, 1000);
    }
});

// ===== FUNCIONES DE DESARROLLO =====

// Función para debugging (solo en desarrollo)
function debugInfo() {
    const info = {
        uvUpdateInterval: !!uvUpdateInterval,
        notificationPermission: notificationPermission,
        currentUV: document.getElementById('uvValue')?.textContent,
        timestamp: new Date().toISOString()
    };
    
    console.table(info);
    return info;
}

// Exponer funciones útiles para debugging
if (typeof window !== 'undefined') {
    window.SolarGuard = {
        updateUVData,
        generateRealisticUV,
        debugInfo,
        getUVRecommendations
    };
}
// ===== CONEXIÓN CON FIREBASE =====
function conectarFirebase() {
    console.log('🔥 Conectando con Firebase...');
    
    // Escuchar cambios en tiempo real desde el ESP32
    database.ref('/sensores').on('value', (snapshot) => {
        const datos = snapshot.val();
        
        if (datos && datos.uv !== undefined) {
            firebaseConnected = true;
            
            // Actualizar valor UV
            const uvValue = document.getElementById('uvValue');
            if (uvValue) {
                uvValue.textContent = datos.uv.toFixed(1);
            }
            
            // Actualizar timestamp
            const now = new Date();
            const lastUpdate = document.getElementById('lastUpdate');
            if (lastUpdate) {
                lastUpdate.textContent = formatTimeSpanish(now);
            }
            
            // Actualizar etiqueta y alerta
            updateUVLabel(parseFloat(datos.uv));
            updateAlertBadge(parseFloat(datos.uv));
            
            console.log('✅ Datos recibidos del ESP32:', datos);
        }
    }, (error) => {
        console.error('❌ Error Firebase:', error);
        firebaseConnected = false;
    });
    
    // Verificar estado de conexión
    database.ref('.info/connected').on('value', (snapshot) => {
        if (snapshot.val() === true) {
            console.log('✅ Conectado a Firebase en tiempo real');
        } else {
            console.log('⚠️ Desconectado - usando datos simulados');
            firebaseConnected = false;
        }
    });
}

// Iniciar conexión Firebase
conectarFirebase();

// ===== MENSAJE DE INICIO =====
console.log(`
🌞 ========================================
   SOLARGUARD ANDAHUAYLAS INICIADO
   Sistema de Protección UV Inteligente
   Universidad José María Arguedas - 2025
========================================
`);

console.log('💡 Funciones disponibles en window.SolarGuard');

console.log('⌨️ Atajos: Ctrl+U (actualizar UV), Ctrl+H (inicio)');
