/**
 * BookShop Cinematic Opening Intro
 * =================================
 * Plays a 4-act animated intro sequence when the site opens:
 *   Act 1: Sunlit artisan desk & illuminated parchment + swirling brushstrokes
 *   Act 2: Illuminated open hardcover book rising with golden kintsugi aura
 *   Act 3: Golden luminous ribbon sweep across the manuscript
 *   Act 4: BookShop logo reveal -> smooth dissolve into the Dashboard
 */

(function () {
    const INTRO_DURATION = 7800; // ms total

    let animFrame = null;
    let startTime = null;
    let isPlaying = false;
    let deskImg = null;
    let logoImg = null;
    let particles = [];
    let soundEnabled = false;
    let audioCtx = null;

    function loadAssets() {
        if (!deskImg) {
            deskImg = new Image();
            deskImg.src = '/assets/intro-desk.jpg';
        }
        if (!logoImg) {
            logoImg = new Image();
            logoImg.src = '/assets/bookshop-logo.jpg';
        }
    }

    function easeOutCubic(t) {
        return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
    }

    function easeInOutCubic(t) {
        t = Math.max(0, Math.min(1, t));
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }

    function clamp01(v) {
        return Math.max(0, Math.min(1, v));
    }

    function initParticles(count, w, h) {
        particles = [];
        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * w,
                y: Math.random() * h,
                vx: (Math.random() - 0.35) * 0.45,
                vy: -0.2 - Math.random() * 0.45,
                r: 1.2 + Math.random() * 2.6,
                alpha: 0.25 + Math.random() * 0.6,
                twinkle: Math.random() * Math.PI * 2
            });
        }
    }

    function playWarmChime(freq, delaySec = 0) {
        if (!soundEnabled) return;
        try {
            if (!audioCtx) {
                const AudioContext = window.AudioContext || window.webkitAudioContext;
                audioCtx = new AudioContext();
            }
            if (audioCtx.state === 'suspended') audioCtx.resume();
            const now = audioCtx.currentTime + delaySec;
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(freq, now);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(0.06, now + 0.05);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.1);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start(now);
            osc.stop(now + 1.15);
        } catch (_) {
            // Audio optional
        }
    }

    function drawBrushSwirl(ctx, w, h, progress, color, offsetAngle, radiusScale) {
        if (progress <= 0) return;
        ctx.save();
        ctx.translate(w / 2, h / 2);
        const steps = 42;
        const maxSteps = Math.floor(steps * easeOutCubic(progress));
        if (maxSteps < 2) {
            ctx.restore();
            return;
        }
        ctx.beginPath();
        for (let i = 0; i <= maxSteps; i++) {
            const p = i / steps;
            const angle = offsetAngle + p * Math.PI * 2.35;
            const radius = (1 - p * 0.62) * Math.min(w, h) * radiusScale;
            const x = Math.cos(angle) * radius * 1.35;
            const y = Math.sin(angle) * radius * 0.72;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = Math.max(4, Math.min(w, h) * 0.016 * (1 - progress * 0.35));
        ctx.lineCap = 'round';
        ctx.shadowColor = 'rgba(212, 155, 53, 0.45)';
        ctx.shadowBlur = 14;
        ctx.globalAlpha = 0.85 * (1 - Math.max(0, progress - 0.75) * 2.5);
        ctx.stroke();
        ctx.restore();
    }

    function drawOpenIlluminatedBook(ctx, cx, cy, scale, alpha, t) {
        if (alpha <= 0) return;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        ctx.globalAlpha = alpha;

        // Soft warm aura behind open book
        const aura = ctx.createRadialGradient(0, -10, 12, 0, -10, 190);
        aura.addColorStop(0, 'rgba(245, 196, 81, 0.45)');
        aura.addColorStop(0.6, 'rgba(184, 74, 39, 0.16)');
        aura.addColorStop(1, 'rgba(245, 196, 81, 0)');
        ctx.fillStyle = aura;
        ctx.beginPath();
        ctx.arc(0, -10, 190, 0, Math.PI * 2);
        ctx.fill();

        // Outer hardcover binding (indigo + gold border)
        ctx.shadowColor = 'rgba(20, 10, 5, 0.42)';
        ctx.shadowBlur = 24;
        ctx.fillStyle = '#1E3A5F';
        ctx.beginPath();
        ctx.moveTo(-150, -68);
        ctx.quadraticCurveTo(-75, -82, 0, -60);
        ctx.quadraticCurveTo(75, -82, 150, -68);
        ctx.lineTo(160, 74);
        ctx.quadraticCurveTo(80, 56, 0, 78);
        ctx.quadraticCurveTo(-80, 56, -160, 74);
        ctx.closePath();
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.strokeStyle = '#D49B35';
        ctx.lineWidth = 3;
        ctx.stroke();

        // Left parchment page
        const leftGrad = ctx.createLinearGradient(-145, 0, 0, 0);
        leftGrad.addColorStop(0, '#F3E5CE');
        leftGrad.addColorStop(0.85, '#FAF4E8');
        leftGrad.addColorStop(1, '#E2CEB0');
        ctx.fillStyle = leftGrad;
        ctx.beginPath();
        ctx.moveTo(-140, -62);
        ctx.quadraticCurveTo(-70, -76, -3, -55);
        ctx.lineTo(-3, 66);
        ctx.quadraticCurveTo(-70, 48, -148, 65);
        ctx.closePath();
        ctx.fill();

        // Right parchment page
        const rightGrad = ctx.createLinearGradient(0, 0, 145, 0);
        rightGrad.addColorStop(0, '#E2CEB0');
        rightGrad.addColorStop(0.15, '#FAF4E8');
        rightGrad.addColorStop(1, '#F3E5CE');
        ctx.fillStyle = rightGrad;
        ctx.beginPath();
        ctx.moveTo(3, -55);
        ctx.quadraticCurveTo(70, -76, 140, -62);
        ctx.lineTo(148, 65);
        ctx.quadraticCurveTo(70, 48, 3, 66);
        ctx.closePath();
        ctx.fill();

        // Illuminated calligraphy lines on pages
        ctx.strokeStyle = 'rgba(30, 58, 95, 0.35)';
        ctx.lineWidth = 2;
        for (let i = 0; i < 5; i++) {
            const ly = -34 + i * 18;
            ctx.beginPath();
            ctx.moveTo(-118, ly);
            ctx.quadraticCurveTo(-68, ly - 5, -22, ly + 2);
            ctx.stroke();

            ctx.beginPath();
            ctx.moveTo(22, ly + 2);
            ctx.quadraticCurveTo(68, ly - 5, 118, ly);
            ctx.stroke();
        }

        // Terracotta bookmark ribbon flowing down
        const wave = Math.sin(t * 3.5) * 4;
        ctx.fillStyle = '#B84A27';
        ctx.beginPath();
        ctx.moveTo(6, -54);
        ctx.quadraticCurveTo(22 + wave, 10, 14 + wave, 96);
        ctx.lineTo(2 + wave, 86);
        ctx.lineTo(-8 + wave, 96);
        ctx.quadraticCurveTo(0, 10, -2, -54);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
    }

    function renderFrame(ctx, canvas, elapsed) {
        const w = canvas.width;
        const h = canvas.height;
        const dpr = window.devicePixelRatio || 1;
        const vw = w / dpr;
        const vh = h / dpr;

        ctx.save();
        ctx.scale(dpr, dpr);

        ctx.fillStyle = '#23150E';
        ctx.fillRect(0, 0, vw, vh);

        const t = elapsed / 1000;

        // 1. Desk image backdrop (0s -> 5.6s, dissolves into parchment)
        const deskFadeOut = t > 4.6 ? clamp01(1 - (t - 4.6) / 0.95) : 1;
        if (deskImg && deskImg.complete && deskImg.naturalWidth > 0 && deskFadeOut > 0) {
            ctx.save();
            const zoom = 1 + clamp01(t / 6.5) * 0.08;
            const imgRatio = deskImg.naturalWidth / deskImg.naturalHeight;
            const viewRatio = vw / vh;
            let dw, dh;
            if (viewRatio > imgRatio) {
                dw = vw * zoom;
                dh = dw / imgRatio;
            } else {
                dh = vh * zoom;
                dw = dh * imgRatio;
            }
            ctx.globalAlpha = deskFadeOut;
            ctx.drawImage(deskImg, (vw - dw) / 2, (vh - dh) / 2, dw, dh);

            const vig = ctx.createRadialGradient(vw / 2, vh / 2, vw * 0.18, vw / 2, vh / 2, vw * 0.72);
            vig.addColorStop(0, 'rgba(35, 21, 14, 0.06)');
            vig.addColorStop(1, 'rgba(24, 13, 8, 0.58)');
            ctx.fillStyle = vig;
            ctx.fillRect(0, 0, vw, vh);
            ctx.restore();
        }

        // Parchment transition sheet (4.3s -> end)
        if (t > 4.3) {
            const pAlpha = easeInOutCubic(clamp01((t - 4.3) / 0.95));
            ctx.save();
            ctx.globalAlpha = pAlpha;
            const parchGrad = ctx.createRadialGradient(vw / 2, vh / 2, 40, vw / 2, vh / 2, Math.max(vw, vh) * 0.75);
            parchGrad.addColorStop(0, '#FAF4E8');
            parchGrad.addColorStop(1, '#EFE2CC');
            ctx.fillStyle = parchGrad;
            ctx.fillRect(0, 0, vw, vh);

            const pad = Math.min(vw, vh) * 0.045;
            ctx.strokeStyle = 'rgba(184, 74, 39, 0.32)';
            ctx.lineWidth = 2;
            ctx.strokeRect(pad, pad, vw - pad * 2, vh - pad * 2);
            ctx.strokeStyle = 'rgba(212, 155, 53, 0.45)';
            ctx.lineWidth = 1;
            ctx.strokeRect(pad + 6, pad + 6, vw - (pad + 6) * 2, vh - (pad + 6) * 2);
            ctx.restore();
        }

        // Act 1 -> 2 Brushstroke Swirls (0.6s -> 3.0s)
        if (t > 0.6 && t < 3.1) {
            const bp = clamp01((t - 0.6) / 2.2);
            drawBrushSwirl(ctx, vw, vh, bp, '#B84A27', -0.4, 0.42);
            drawBrushSwirl(ctx, vw, vh, clamp01(bp - 0.1), '#1E3A5F', 1.8, 0.36);
            drawBrushSwirl(ctx, vw, vh, clamp01(bp - 0.18), '#D49B35', 0.7, 0.31);
        }

        // Act 2: Illuminated Open Book Centerpiece (1.5s -> 4.7s)
        if (t >= 1.5 && t <= 4.9) {
            const enter = easeOutCubic(clamp01((t - 1.5) / 0.8));
            const exit = t > 4.0 ? clamp01(1 - (t - 4.0) / 0.8) : 1;
            const bookAlpha = enter * exit;
            const scale = (Math.min(vw, vh) / 620) * (0.88 + enter * 0.16);
            drawOpenIlluminatedBook(ctx, vw / 2, vh / 2 - (1 - enter) * 18, Math.max(0.7, scale), bookAlpha, t);
        }

        // Act 3: Golden Luminous Thread Sweep (3.9s -> 5.6s)
        if (t >= 3.9 && t <= 5.8) {
            const gp = clamp01((t - 3.9) / 1.6);
            ctx.save();
            ctx.beginPath();
            const pts = 48;
            const maxPts = Math.floor(pts * easeInOutCubic(gp));
            for (let i = 0; i <= maxPts; i++) {
                const f = i / pts;
                const x = vw * (-0.05 + f * 1.1);
                const y = vh * 0.52 + Math.sin(f * Math.PI * 3.2) * vh * 0.14;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = '#F5C451';
            ctx.lineWidth = 4.5;
            ctx.lineCap = 'round';
            ctx.shadowColor = '#F5C451';
            ctx.shadowBlur = 22;
            ctx.globalAlpha = 1 - Math.max(0, gp - 0.72) * 3.2;
            ctx.stroke();
            ctx.restore();
        }

        // Act 4: BookShop Logo Reveal (4.9s -> end)
        if (t >= 4.9) {
            const lp = easeOutCubic(clamp01((t - 4.9) / 1.1));
            ctx.save();
            const logoMaxW = Math.min(440, vw * 0.65);
            const logoMaxH = Math.min(310, vh * 0.48);

            if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
                const ratio = logoImg.naturalWidth / logoImg.naturalHeight;
                let lw = logoMaxW;
                let lh = lw / ratio;
                if (lh > logoMaxH) {
                    lh = logoMaxH;
                    lw = lh * ratio;
                }
                const scale = 0.88 + lp * 0.12;
                lw *= scale;
                lh *= scale;

                ctx.globalAlpha = lp;
                ctx.globalCompositeOperation = 'multiply';
                ctx.drawImage(logoImg, (vw - lw) / 2, (vh - lh) / 2 - 22, lw, lh);
                ctx.globalCompositeOperation = 'source-over';
            }

            const subP = easeOutCubic(clamp01((t - 5.5) / 0.8));
            ctx.globalAlpha = subP;
            ctx.fillStyle = '#4A2E1F';
            ctx.font = '600 15px "Playfair Display", Georgia, serif';
            ctx.textAlign = 'center';
            ctx.fillText('ARTISAN LIBRARY  •  BOOKSHOP MANAGEMENT SYSTEM', vw / 2, vh / 2 + Math.min(165, vh * 0.25));
            ctx.restore();
        }

        // Ambient floating gold sparkles
        ctx.save();
        for (const p of particles) {
            p.x += p.vx;
            p.y += p.vy;
            p.twinkle += 0.05;
            if (p.y < -10) {
                p.y = vh + 10;
                p.x = Math.random() * vw;
            }
            if (p.x < -10) p.x = vw + 10;
            if (p.x > vw + 10) p.x = -10;

            const a = p.alpha * (0.55 + 0.45 * Math.sin(p.twinkle));
            ctx.fillStyle = `rgba(245, 196, 81, ${a.toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
            ctx.fill();
        }
        ctx.restore();

        ctx.restore();
    }

    function updateProgressUI(elapsed) {
        const pct = clamp01(elapsed / INTRO_DURATION) * 100;
        const bar = document.getElementById('introProgressBar');
        const label = document.getElementById('introStageLabel');
        if (bar) bar.style.width = `${pct.toFixed(1)}%`;
        if (label) {
            const sec = elapsed / 1000;
            if (sec < 1.6) label.textContent = 'Opening the Artisan Desk…';
            else if (sec < 4.2) label.textContent = 'Crafting the Illuminated Book…';
            else if (sec < 5.4) label.textContent = 'Weaving the Golden Thread…';
            else label.textContent = 'Welcome to BookShop';
        }
    }

    function finishIntro() {
        isPlaying = false;
        if (animFrame) cancelAnimationFrame(animFrame);
        const overlay = document.getElementById('introOverlay');
        if (overlay) {
            overlay.classList.add('fade-out');
            setTimeout(() => {
                overlay.classList.add('hidden');
                overlay.classList.remove('fade-out');
                const loginOverlay = document.getElementById('loginOverlay');
                if (loginOverlay && !loginOverlay.classList.contains('hidden')) {
                    document.getElementById('loginUsername')?.focus();
                }
            }, 650);
        }
    }

    function startIntro() {
        const overlay = document.getElementById('introOverlay');
        const canvas = document.getElementById('introCanvas');
        if (!overlay || !canvas) return;

        loadAssets();
        overlay.classList.remove('hidden', 'fade-out');

        const dpr = window.devicePixelRatio || 1;
        const resize = () => {
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            canvas.style.width = `${window.innerWidth}px`;
            canvas.style.height = `${window.innerHeight}px`;
            initParticles(48, window.innerWidth, window.innerHeight);
        };
        resize();
        window.addEventListener('resize', resize, { once: true });

        const ctx = canvas.getContext('2d');
        startTime = performance.now();
        isPlaying = true;

        playWarmChime(392, 0.1);
        playWarmChime(493.88, 1.6);
        playWarmChime(587.33, 4.1);
        playWarmChime(783.99, 5.2);

        function tick(now) {
            if (!isPlaying) return;
            const elapsed = now - startTime;
            renderFrame(ctx, canvas, elapsed);
            updateProgressUI(elapsed);

            if (elapsed >= INTRO_DURATION) {
                finishIntro();
                return;
            }
            animFrame = requestAnimationFrame(tick);
        }

        animFrame = requestAnimationFrame(tick);
    }

    document.addEventListener('DOMContentLoaded', () => {
        const skipBtn = document.getElementById('skipIntroBtn');
        const replayBtn = document.getElementById('replayIntroBtn');
        const soundBtn = document.getElementById('introSoundBtn');

        if (skipBtn) skipBtn.addEventListener('click', finishIntro);
        if (replayBtn) replayBtn.addEventListener('click', startIntro);
        if (soundBtn) {
            soundBtn.addEventListener('click', () => {
                soundEnabled = !soundEnabled;
                soundBtn.textContent = soundEnabled ? '🔊 Sound On' : '🔇 Sound Off';
                if (soundEnabled) playWarmChime(587.33, 0);
            });
        }

        startIntro();
    });

    window.BookShopIntro = { start: startIntro, finish: finishIntro };
})();
