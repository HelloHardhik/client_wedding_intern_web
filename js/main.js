import translations from './translations.js';

document.addEventListener("DOMContentLoaded", () => {
    
    // ======== Loader Sequence ========
    const img1 = document.querySelector('.load-img-1');
    const img2 = document.querySelector('.load-img-2');
    const enterBtn = document.getElementById('enter-btn');
    
    // Change image after 2 seconds
    setTimeout(() => {
        if (img1 && img2) {
            img1.classList.remove('active');
            img2.classList.add('active');
        }
        // Show enter btn shortly after the change
        setTimeout(() => {
            enterBtn.style.display = 'inline-block';
        }, 1000);
    }, 2000);

    // ======== Enter Button ========
    const bgMusic = document.getElementById('bg-music');
    let musicPlaying = false;

    enterBtn.addEventListener('click', () => {
        // Fade out loader
        const loader = document.getElementById('loader');
        loader.style.opacity = 0;
        setTimeout(() => {
            loader.style.display = 'none';
            document.getElementById('main-content').style.display = 'block';
            initAnimations();
            
            // Try playing music
            bgMusic.play().then(() => {
                musicPlaying = true;
                updateMusicIcon();
            }).catch(e => console.log("Autoplay prevented"));
            
            // Fire confetti
            confetti({
                particleCount: 150,
                spread: 70,
                origin: { y: 0.6 },
                colors: ['#ff80ab', '#fff', '#e91e63']
            });

        }, 1000);
    });

    // ======== Music Controls ========
    const musicToggle = document.getElementById('music-toggle');
    function updateMusicIcon() {
        musicToggle.textContent = musicPlaying ? '🔊' : '🔈';
    }

    musicToggle.addEventListener('click', () => {
        if (musicPlaying) {
            bgMusic.pause();
        } else {
            bgMusic.play();
        }
        musicPlaying = !musicPlaying;
        updateMusicIcon();
    });

    // ======== Language Toggle ========
    const langToggle = document.getElementById('lang-toggle');
    let currentLang = 'en';

    function updateLanguage(lang) {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (translations[lang] && translations[lang][key]) {
                el.innerHTML = translations[lang][key];
            }
        });
        
        // Update current meme if visible
        const randomMemeImg = document.getElementById('random-meme-img');
        const randomMemeCaption = document.getElementById('random-meme-caption');
        if (randomMemeImg && randomMemeCaption && !randomMemeImg.hidden && randomMemeIndex !== -1) {
            const captions = translations[lang].memeCaptions;
            if (captions && captions[randomMemeIndex % captions.length]) {
                randomMemeCaption.textContent = captions[randomMemeIndex % captions.length];
            }
        }

        langToggle.textContent = lang === 'en' ? 'TA' : 'EN';
    }

    langToggle.addEventListener('click', () => {
        currentLang = currentLang === 'en' ? 'ta' : 'en';
        updateLanguage(currentLang);
    });

    // Initialize English
    updateLanguage('en');

    // ======== Countdown Timer ========
    const targetDate = new Date("May 27, 2026 09:00:00").getTime();
    
    function updateCountdown() {
        const now = new Date().getTime();
        const distance = targetDate - now;

        if (distance < 0) return;

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        document.getElementById("days").innerText = String(days).padStart(2, '0');
        document.getElementById("hours").innerText = String(hours).padStart(2, '0');
        document.getElementById("minutes").innerText = String(minutes).padStart(2, '0');
        document.getElementById("seconds").innerText = String(seconds).padStart(2, '0');
    }

    setInterval(updateCountdown, 1000);
    updateCountdown();

    // ======== Sticky Couple Scroll Animation ========
    const stickyScrollSection = document.querySelector('.sticky-scroll-section');
    const groomCharacter = document.getElementById('groom-character');
    const brideCharacter = document.getElementById('bride-character');
    const cornerKural = document.getElementById('corner-kural');

    function clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    }

    function lerp(start, end, amount) {
        return start + (end - start) * amount;
    }

    function smoothstep(amount) {
        return amount * amount * (3 - 2 * amount);
    }

    function updateCouplePositions() {
        if (!stickyScrollSection || !groomCharacter || !brideCharacter) {
            return;
        }

        const sectionTop = stickyScrollSection.offsetTop;
        const totalScroll = stickyScrollSection.offsetHeight - window.innerHeight;

        if (totalScroll <= 0) {
            return;
        }

        const rawProgress = (window.scrollY - sectionTop) / totalScroll;
        const progress = clamp(rawProgress, 0, 1);
        const easedProgress = smoothstep(progress);

        // Persist the corner pose after this section ends.
        document.body.classList.toggle('corners-persist', rawProgress >= 1);

        const viewportWidth = window.innerWidth;
        const isMobile = viewportWidth <= 768;
        const groomHalfWidth = Math.max(groomCharacter.getBoundingClientRect().width / 2, viewportWidth * 0.08);
        const brideHalfWidth = Math.max(brideCharacter.getBoundingClientRect().width / 2, viewportWidth * 0.08);
        const startDistance = isMobile ? 0.42 : 0.5;
        const startWidthFactor = isMobile ? 0.65 : 0.9;
        const groomStartOffset = viewportWidth * startDistance + groomHalfWidth * startWidthFactor;
        const brideStartOffset = viewportWidth * startDistance + brideHalfWidth * startWidthFactor;

        // Start from opposite side of final corner, cross near center, then settle.
        const collideDepth = isMobile ? Math.max(22, viewportWidth * 0.028) : Math.max(30, viewportWidth * 0.03);
        const groomTargetX = -collideDepth;
        const brideTargetX = collideDepth;

        const collidePhase = 0.62;
        const cornerPhaseProgress = clamp((easedProgress - collidePhase) / (1 - collidePhase), 0, 1);

        const collideProgress = clamp(easedProgress / collidePhase, 0, 1);
        const groomCollideX = lerp(groomStartOffset, groomTargetX, collideProgress);
        const brideCollideX = lerp(-brideStartOffset, brideTargetX, collideProgress);

        const cornerX = isMobile ? viewportWidth * 0.34 : viewportWidth * 0.4;
        const groomCornerX = -cornerX;
        const brideCornerX = cornerX;

        const groomX = lerp(groomCollideX, groomCornerX, cornerPhaseProgress);
        const brideX = lerp(brideCollideX, brideCornerX, cornerPhaseProgress);
        const floatLift = -Math.sin(easedProgress * Math.PI) * Math.min(14, viewportWidth * 0.014);
        const baseScale = 0.94 + easedProgress * 0.06;
        const groomScaleBoost = 1.48;
        const groomScale = baseScale * groomScaleBoost;
        const brideScale = baseScale;
        const groomRotate = lerp(-8, 0, easedProgress);
        const brideRotate = lerp(8, 0, easedProgress);

        groomCharacter.style.transform = `translateX(-50%) translateX(${groomX}px) translateY(${floatLift}px) scale(${groomScale}) rotate(${groomRotate}deg)`;
        brideCharacter.style.transform = `translateX(-50%) translateX(${brideX}px) translateY(${floatLift}px) scale(${brideScale}) rotate(${brideRotate}deg)`;

        if (cornerKural) {
            const shouldRevealKural = cornerPhaseProgress > 0.1 || rawProgress >= 1;
            stickyScrollSection.classList.toggle('reveal-kural', shouldRevealKural);
        }
    }

    let scrollTicking = false;
    function requestCoupleUpdate() {
        if (scrollTicking) {
            return;
        }

        scrollTicking = true;
        window.requestAnimationFrame(() => {
            updateCouplePositions();
            scrollTicking = false;
        });
    }

    window.addEventListener('scroll', requestCoupleUpdate, { passive: true });
    window.addEventListener('resize', requestCoupleUpdate);
    window.addEventListener('load', requestCoupleUpdate);

    if (groomCharacter) {
        groomCharacter.addEventListener('load', requestCoupleUpdate);
    }
    if (brideCharacter) {
        brideCharacter.addEventListener('load', requestCoupleUpdate);
    }

    requestCoupleUpdate();

    // ======== Floating Hearts ========
    function createHeart() {
        const heartContainer = document.getElementById('hearts-container');
        const heart = document.createElement('div');
        heart.classList.add('heart');
        heart.innerText = ['❤️', '💖', '🤍'][Math.floor(Math.random() * 3)];
        heart.style.left = Math.random() * 100 + 'vw';
        heart.style.animationDuration = Math.random() * 3 + 4 + 's'; // 4-7s
        heart.style.fontSize = Math.random() * 1.5 + 1 + 'rem';
        heartContainer.appendChild(heart);

        setTimeout(() => {
            heart.remove();
        }, 7000);
    }
    setInterval(createHeart, 800);

    // ======== Playful Continuous Sparkles & Confetti ========
    function firePlayfulConfetti() {
        if (!musicPlaying) return; // Only if they actually entered
        confetti({
            particleCount: 2,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: ['#ff80ab', '#ffffff', '#e91e63'],
            zIndex: 0
        });
        confetti({
            particleCount: 2,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: ['#ff80ab', '#ffffff', '#e91e63'],
            zIndex: 0
        });
    }
    // Fire it pleasantly slowly
    setInterval(firePlayfulConfetti, 1500);

    // ======== Video Modal ========
    const modal = document.getElementById("video-modal");
    const openVideoBtns = document.querySelectorAll(".open-invitation-trigger");
    const footerInvBtn = document.getElementById("footer-invitation-btn");
    const trailerBtn = document.getElementById("trailer-btn");
    const closeBtn = document.querySelector(".close-modal");
    const video = document.getElementById("fun-video");
    const invitationImg = document.getElementById("invitation-img");

    const FUN_VIDEO_SRC = "fun video/Athula Onnum Illa Keela Pottru.mp4";
    const TRAILER_VIDEO_SRC = "Video/SV Video.mp4";

    // Top button(s) - Fun Video
    openVideoBtns.forEach(btn => {
        btn.onclick = function() {
            modal.style.display = "block";
            video.style.display = "block";
            invitationImg.style.display = "none";
            
            if (video.src.indexOf(FUN_VIDEO_SRC) === -1) {
                video.src = FUN_VIDEO_SRC;
                video.load();
            }
            
            video.play();
            if(musicPlaying) {
                bgMusic.pause();
            }
        }
    });

    // Trailer Button - Trailer Video
    if (trailerBtn) {
        trailerBtn.onclick = function() {
            modal.style.display = "block";
            video.style.display = "block";
            invitationImg.style.display = "none";
            
            if (video.src.indexOf(TRAILER_VIDEO_SRC) === -1) {
                video.src = TRAILER_VIDEO_SRC;
                video.load();
            }

            video.play();
            if(musicPlaying) {
                bgMusic.pause();
            }
        }
    }

    // Footer button - Image
    if (footerInvBtn) {
        footerInvBtn.onclick = function() {
            modal.style.display = "block";
            video.style.display = "none";
            invitationImg.style.display = "block";
            video.pause();
        }
    }

    closeBtn.onclick = function() {
        modal.style.display = "none";
        video.pause();
        video.currentTime = 0;
        if(musicPlaying) {
            bgMusic.play();
        }
    }

    window.onclick = function(event) {
        if (event.target == modal) {
            modal.style.display = "none";
            video.pause();
            if(musicPlaying) bgMusic.play();
        }
    }

    // ======== Smooth Scroll Nav Selection ========
    const navBtns = document.querySelectorAll('.nav-btn');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active classes visually
            navBtns.forEach(b => b.classList.remove('active'));
            // Add to selected
            btn.classList.add('active');
            
            const targetId = btn.getAttribute('data-target');
            const targetElement = document.getElementById(targetId);
            
            if(targetElement) {
                targetElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // ======== Random Tamil Marriage Meme ========
    const randomMemeBtn = document.getElementById('random-meme-btn');
    const randomMemeImg = document.getElementById('random-meme-img');
    const randomMemeCaption = document.getElementById('random-meme-caption');

    const memeImagePool = [
        // Updated meme folder pool.
        'memes/meme.jpg',
        'memes/meme1.jpg',
        'memes/meme2.webp',
        'memes/meme3.avif',
        'memes/meme4.jpeg',
        'memes/meme5.avif',
        'memes/meme6.jpg',
        'memes/meme7.jpg',
        'memes/meme8.jpg',
        'memes/meme9.jpeg',
        'memes/meme10.jpeg'
    ];

    const validMemeImages = [];
    let randomMemeIndex = -1;

    function randomItem(list) {
        if (!list || list.length === 0) {
            return null;
        }
        return list[Math.floor(Math.random() * list.length)];
    }

    function setRandomMeme() {
        if (!randomMemeImg) {
            return;
        }

        const sourceList = validMemeImages.length ? validMemeImages : memeImagePool;
        if (!sourceList.length) {
            return;
        }

        let nextIndex = Math.floor(Math.random() * sourceList.length);
        if (sourceList.length > 1) {
            while (nextIndex === randomMemeIndex) {
                nextIndex = Math.floor(Math.random() * sourceList.length);
            }
        }

        randomMemeIndex = nextIndex;
        randomMemeImg.src = sourceList[randomMemeIndex];
        randomMemeImg.hidden = false;

        if (randomMemeCaption) {
            const captions = translations[currentLang].memeCaptions;
            randomMemeCaption.textContent = (captions && captions[randomMemeIndex % captions.length]) || 'Marriage meme mode activated.';
        }
    }

    function preloadMemePool() {
        memeImagePool.forEach(src => {
            const probe = new Image();
            probe.onload = () => {
                validMemeImages.push(src);
            };
            probe.src = src;
        });
    }

    preloadMemePool();

    if (randomMemeBtn) {
        randomMemeBtn.addEventListener('click', setRandomMeme);
    }

    // ======== GSAP Animations & Timeline ========
    gsap.registerPlugin(ScrollTrigger);

    function initAnimations() {
        // Tilt Cards Hover Effect (3D)
        const tiltCards = document.querySelectorAll('.tilt-card');
        tiltCards.forEach(card => {
            card.addEventListener('mousemove', e => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                
                const rotateX = ((y - centerY) / centerY) * -10;
                const rotateY = ((x - centerX) / centerX) * 10;
                
                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
            });
        });

        // ======== Roadmap Animations ========
        const roadmapSection = document.querySelector('.roadmap-section');
        const roadmapHeart = document.getElementById('roadmap-heart');
        const roadmapList = document.querySelector('.roadmap-list');
        const roadmapCards = document.querySelectorAll('.roadmap-card');

        if (roadmapSection && roadmapHeart && roadmapList) {
            gsap.fromTo(
                roadmapHeart,
                { y: 0 },
                {
                    y: () => {
                        const listRect = roadmapList.getBoundingClientRect();
                        const heartRect = roadmapHeart.getBoundingClientRect();
                        return Math.max(0, listRect.height - heartRect.height);
                    },
                    ease: 'none',
                    scrollTrigger: {
                        trigger: roadmapSection,
                        start: 'top 85%',
                        end: 'bottom 15%',
                        scrub: 0.35,
                        invalidateOnRefresh: true
                    }
                }
            );
        }

        roadmapCards.forEach(card => {
            const step = card.closest('.roadmap-step');
            const isLeft = step && step.classList.contains('roadmap-step-left');

            gsap.fromTo(
                card,
                {
                    x: isLeft ? -140 : 140,
                    y: 18,
                    opacity: 0
                },
                {
                    x: 0,
                    y: 0,
                    opacity: 1,
                    duration: 0.9,
                    ease: 'power3.out',
                    scrollTrigger: {
                        trigger: card,
                        start: 'top 78%',
                        toggleActions: 'play none none reverse'
                    }
                }
            );
        });

        // Fade up sections on scroll
        gsap.utils.toArray('.section-spacing').forEach(section => {
            gsap.from(section, {
                scrollTrigger: {
                    trigger: section,
                    start: "top 80%",
                },
                y: 50,
                opacity: 0,
                duration: 1,
                ease: "power3.out"
            });
        });
    }

});
