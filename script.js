// --- Global State ---
let audioPlaying = false;
let currentTrackIndex = 0;
const playlist = [
    {
        title: "Subhanallah",
        artist: "Yeh Jawaani Hai Deewani",
        src: "./subhanallah-yeh-jawaani-hai-deewani-320-kbps_q4okAtfO.mp3"
    },
    {
        title: "Gymnopédie No. 1",
        artist: "Kevin MacLeod (Erik Satie)",
        src: "https://incompetech.com/music/royalty-free/mp3-royaltyfree/Gymnopedie%20No%201.mp3"
    }
];

// Polaroid metadata for lightbox descriptions
const polaroidData = [
    {
        src: "./WhatsApp Image 2026-07-09 at 10.56.46 AM.jpeg",
        caption: "Our Sweet Beginning... ✨",
        description: "Looking back at the very start of us. Every single memory is a treasure, babe. ❤️"
    },
    {
        src: "./WhatsApp Image 2026-07-09 at 10.56.46 AM (1).jpeg",
        caption: "That smile melts my heart 😍",
        description: "You have the most beautiful smile in the world. It lights up even my darkest days."
    },
    {
        src: "./WhatsApp Image 2026-07-09 at 10.57.23 AM.jpeg",
        caption: "My warm happy place 🥺💞",
        description: "Whenever I'm with you, all my stress fades away. You are my absolute home."
    },
    {
        src: "./WhatsApp Image 2026-07-09 at 10.56.47 AM.jpeg",
        caption: "My future great doctor! 🩺❤️",
        description: "You work so incredibly hard for your dreams. I know you will be an amazing doctor, baby. Keep shining!"
    },
    {
        src: "./WhatsApp Image 2026-07-09 at 10.58.03 AM.jpeg",
        caption: "Next stop: Our vacation! ✈️🌊",
        description: "Counting down the days until we escape together. Just you and me, making memories under the sun."
    }
];

let activeLightboxIndex = 0;

// Web Audio API Synthesizer for cute interactions
let audioCtx = null;
function playInteractionTone(frequency = 330, type = 'sine', duration = 0.4) {
    try {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        
        osc.type = type;
        osc.frequency.setValueAtTime(frequency, audioCtx.currentTime);
        
        // Make sound sweet and fading
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
        console.log("Audio synthesis error:", e);
    }
}

// Play cute double heartbeat sound
function playHeartbeatSound() {
    playInteractionTone(150, 'triangle', 0.15);
    setTimeout(() => {
        playInteractionTone(120, 'triangle', 0.25);
    }, 150);
}

// --- Canvas Heart Particle System ---
const canvas = document.getElementById('heartCanvas');
const ctx = canvas.getContext('2d');

let particles = [];
let mouse = { x: null, y: null };

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class HeartParticle {
    constructor(x, y, isExplosion = false) {
        this.x = x || Math.random() * canvas.width;
        this.y = y || canvas.height + 20;
        this.size = Math.random() * 15 + 8;
        
        if (isExplosion) {
            // High velocity radial burst for hug button
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 8 + 3;
            this.speedX = Math.cos(angle) * speed;
            this.speedY = Math.sin(angle) * speed - 2; // Bias upwards
            this.size = Math.random() * 20 + 10;
        } else {
            // Default drifting particles
            this.speedX = Math.random() * 1.5 - 0.75;
            this.speedY = -(Math.random() * 1.5 + 0.5);
        }
        
        this.opacity = 1;
        this.decay = Math.random() * 0.015 + 0.005;
        this.color = this.getRandomColor();
        this.rotation = Math.random() * Math.PI;
        this.rotationSpeed = Math.random() * 0.02 - 0.01;
    }

    getRandomColor() {
        const colors = [
            'rgba(255, 75, 110, ',   // Rose Pink
            'rgba(247, 168, 184, ',  // Soft Blush
            'rgba(212, 175, 55, ',   // Champagne Gold
            'rgba(224, 59, 91, ',    // Deep Red
            'rgba(255, 192, 203, '   // Pastel Pink
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        ctx.fillStyle = this.color + this.opacity + ')';
        ctx.beginPath();
        
        // Bezier curve to draw a perfect heart
        const size = this.size;
        ctx.moveTo(0, -size / 4);
        ctx.bezierCurveTo(-size / 2, -size / 2, -size, -size / 4, -size, size / 4);
        ctx.bezierCurveTo(-size, size * 0.6, -size / 4, size * 0.8, 0, size);
        ctx.bezierCurveTo(size / 4, size * 0.8, size, size * 0.6, size, size / 4);
        ctx.bezierCurveTo(size, -size / 4, size / 2, -size / 2, 0, -size / 4);
        
        ctx.fill();
        ctx.restore();
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;
        this.opacity -= this.decay;
        this.rotation += this.rotationSpeed;
        
        // Add a gentle side-to-side drift to floating particles
        if (Math.abs(this.speedX) < 2) {
            this.speedX += Math.sin(this.y / 30) * 0.02;
        }
    }
}

// Add a stream of regular floating hearts
function handleParticles() {
    // Generate new background particles slowly
    if (particles.length < 60 && Math.random() < 0.05) {
        particles.push(new HeartParticle());
    }

    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw();
        
        // Remove faded particles
        if (particles[i].opacity <= 0 || particles[i].y < -20 || particles[i].x < -20 || particles[i].x > canvas.width + 20) {
            particles.splice(i, 1);
        }
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    handleParticles();
    requestAnimationFrame(animate);
}
animate();

// --- Envelope Open Trigger ---
const openSeal = document.getElementById('open-seal');
const envelopeWrapper = document.querySelector('.envelope-wrapper');
const envelopeOverlay = document.getElementById('envelope-overlay');
const mainContent = document.getElementById('main-content');
const bgAudio = document.getElementById('bg-audio');

openSeal.addEventListener('click', () => {
    // 1. Play cute audio seal cracking sound
    playInteractionTone(520, 'sine', 0.2);
    setTimeout(() => playInteractionTone(660, 'sine', 0.3), 100);
    
    // 2. Add open animation class
    envelopeWrapper.classList.add('open');
    
    // 3. Initiate music playing (satisfies user interaction rule)
    playMusic();

    // 4. Fade envelope out, reveal main webpage content
    setTimeout(() => {
        envelopeOverlay.classList.add('fade-out');
    }, 1500);

    setTimeout(() => {
        envelopeOverlay.classList.add('hidden');
        mainContent.classList.remove('hidden');
        // Small timeout for CSS transition to kick in
        setTimeout(() => {
            mainContent.classList.add('reveal');
            // Trigger a romantic splash of hearts
            triggerHeartExplosion(window.innerWidth / 2, window.innerHeight / 2, 40);
        }, 100);
    }, 2300);
});

// Trigger a burst of heart particles
function triggerHeartExplosion(x, y, count = 50) {
    for (let i = 0; i < count; i++) {
        particles.push(new HeartParticle(x, y, true));
    }
}

// Track mouse for a tiny particle trail
window.addEventListener('mousemove', (e) => {
    if (Math.random() < 0.15) {
        particles.push(new HeartParticle(e.clientX, e.clientY));
    }
});

// --- Custom Audio Player Core Logic ---
const playBtn = document.getElementById('play-btn');
const playIcon = document.getElementById('play-icon');
const pauseIcon = document.getElementById('pause-icon');
const nextBtn = document.getElementById('next-btn');
const prevBtn = document.getElementById('prev-btn');
const volumeSlider = document.getElementById('volume-slider');
const progressBar = document.getElementById('progress-bar');
const progressContainer = document.getElementById('progress-container');
const vinylDisc = document.getElementById('vinyl-disc');
const playerNeedle = document.getElementById('player-needle');
const currentTimeEl = document.getElementById('current-time');
const durationTimeEl = document.getElementById('duration-time');
const songTitleEl = document.getElementById('song-title');
const songArtistEl = document.getElementById('song-artist');
const miniPlayerToggle = document.getElementById('mini-player-toggle');

// Play/Pause function
function playMusic() {
    bgAudio.play().then(() => {
        audioPlaying = true;
        playIcon.classList.add('hidden');
        pauseIcon.classList.remove('hidden');
        vinylDisc.classList.add('playing');
        playerNeedle.classList.add('active');
        miniPlayerToggle.classList.remove('hidden');
    }).catch(err => {
        console.log("Audio failed to auto-play: ", err);
    });
}

function pauseMusic() {
    bgAudio.pause();
    audioPlaying = false;
    playIcon.classList.remove('hidden');
    pauseIcon.classList.add('hidden');
    vinylDisc.classList.remove('playing');
    playerNeedle.classList.remove('active');
}

playBtn.addEventListener('click', () => {
    playInteractionTone(440, 'triangle', 0.1);
    if (audioPlaying) {
        pauseMusic();
    } else {
        playMusic();
    }
});

// Load song metadata details
function loadTrack(index) {
    const track = playlist[index];
    bgAudio.src = track.src;
    songTitleEl.textContent = track.title;
    songArtistEl.textContent = track.artist;
    progressBar.style.width = '0%';
    currentTimeEl.textContent = "0:00";
    
    // Play immediately if we were already playing
    if (audioPlaying) {
        playMusic();
    }
}

// Next / Previous controls
nextBtn.addEventListener('click', () => {
    playInteractionTone(480, 'sine', 0.15);
    currentTrackIndex = (currentTrackIndex + 1) % playlist.length;
    loadTrack(currentTrackIndex);
    playMusic();
});

prevBtn.addEventListener('click', () => {
    playInteractionTone(400, 'sine', 0.15);
    currentTrackIndex = (currentTrackIndex - 1 + playlist.length) % playlist.length;
    loadTrack(currentTrackIndex);
    playMusic();
});

// Sync Progress Timeline Bar
bgAudio.addEventListener('timeupdate', () => {
    if (bgAudio.duration) {
        const progressPercent = (bgAudio.currentTime / bgAudio.duration) * 100;
        progressBar.style.width = `${progressPercent}%`;
        
        // Update Time display stamps
        currentTimeEl.textContent = formatTime(bgAudio.currentTime);
        durationTimeEl.textContent = formatTime(bgAudio.duration);
    }
});

// Load duration if available immediately
bgAudio.addEventListener('loadedmetadata', () => {
    durationTimeEl.textContent = formatTime(bgAudio.duration);
});

// Format Time display helpers
function formatTime(seconds) {
    const min = Math.floor(seconds / 60);
    const sec = Math.floor(seconds % 60);
    return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

// Seek directly on Timeline click
progressContainer.addEventListener('click', (e) => {
    const width = progressContainer.clientWidth;
    const clickX = e.offsetX;
    const duration = bgAudio.duration;
    
    if (duration) {
        bgAudio.currentTime = (clickX / width) * duration;
        playMusic();
    }
});

// Volume Sync slider
volumeSlider.addEventListener('input', (e) => {
    bgAudio.volume = e.target.value;
});

// Sync Floating Mini Player Toggle clicks
miniPlayerToggle.addEventListener('click', () => {
    playInteractionTone(440, 'triangle', 0.1);
    const widgetPos = document.querySelector('.music-player-card').getBoundingClientRect();
    window.scrollTo({
        top: window.scrollY + widgetPos.top - 100,
        behavior: 'smooth'
    });
    
    // Pulse animation on actual player card to draw eyes
    const playerCard = document.querySelector('.music-player-card');
    playerCard.style.transform = 'scale(1.05)';
    setTimeout(() => {
        playerCard.style.transform = 'none';
    }, 400);
});

// --- Polaroid Lightbox Modal Gallery ---
const lightbox = document.getElementById('lightbox');
const lightboxImg = document.getElementById('lightbox-img');
const lightboxCaption = document.getElementById('lightbox-caption');

function openLightbox(index) {
    playInteractionTone(500, 'sine', 0.1);
    activeLightboxIndex = index;
    const target = polaroidData[index];
    
    lightboxImg.src = target.src;
    lightboxCaption.innerHTML = `<strong>${target.caption}</strong><br><span style="font-size:0.95rem; font-family:var(--font-sans); opacity:0.85; font-weight:normal; margin-top:5px; display:inline-block;">${target.description}</span>`;
    
    lightbox.style.display = "flex";
}

function closeLightbox() {
    playInteractionTone(350, 'sine', 0.1);
    lightbox.style.display = "none";
}

function navigateLightbox(dir) {
    playInteractionTone(480, 'sine', 0.08);
    activeLightboxIndex = (activeLightboxIndex + dir + polaroidData.length) % polaroidData.length;
    openLightbox(activeLightboxIndex);
}

// Close lightbox on Escape key, navigate on arrows
window.addEventListener('keydown', (e) => {
    if (lightbox.style.display === "flex") {
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowLeft") navigateLightbox(-1);
        if (e.key === "ArrowRight") navigateLightbox(1);
    }
});

// --- Virtual Hug Exploding Effect ---
const hugTrigger = document.getElementById('hug-trigger');
const hugOverlay = document.getElementById('hug-overlay');

hugTrigger.addEventListener('click', (e) => {
    // 1. Play heartbeat sounds
    playHeartbeatSound();

    // 2. Explode custom canvas particles at click position
    const rect = hugTrigger.getBoundingClientRect();
    const btnCenterX = rect.left + rect.width / 2;
    const btnCenterY = rect.top + rect.height / 2;
    
    // Spawn 100 explosion hearts on the background canvas
    triggerHeartExplosion(btnCenterX, btnCenterY, 80);

    // 3. Show full-screen warm hug modal overlay
    setTimeout(() => {
        hugOverlay.classList.remove('hidden');
    }, 450);
});

function closeHugOverlay() {
    playInteractionTone(440, 'sine', 0.12);
    hugOverlay.classList.add('hidden');
    
    // Play a secondary sweet sound
    setTimeout(() => {
        playInteractionTone(520, 'sine', 0.2);
    }, 100);
}
