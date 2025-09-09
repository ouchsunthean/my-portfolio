// DOM Elements
const navToggle = document.getElementById('nav-toggle');
const navMenu = document.getElementById('nav-menu');
const navLinks = document.querySelectorAll('.nav-link');
const themeToggle = document.getElementById('theme-toggle');
const contactForm = document.getElementById('contact-form');
const skillCategoryBtns = document.querySelectorAll('.skill-category-btn');
const skillGroups = document.querySelectorAll('.skill-group');

// Particle System
class ParticleSystem {
    constructor() {
        this.canvas = document.getElementById('particle-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.particles = [];
        this.mouse = { x: 0, y: 0 };
        this.animationId = null;
        
        this.init();
        this.bindEvents();
        this.animate();
    }
    
    init() {
        this.resize();
        this.createParticles();
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    createParticles() {
        const particleCount = Math.floor((this.canvas.width * this.canvas.height) / 15000);
        this.particles = [];
        
        for (let i = 0; i < particleCount; i++) {
            this.particles.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                vx: (Math.random() - 0.5) * 0.5,
                vy: (Math.random() - 0.5) * 0.5,
                size: Math.random() * 2 + 1,
                opacity: Math.random() * 0.5 + 0.2,
                color: this.getParticleColor()
            });
        }
    }
    
    getParticleColor() {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        const colors = isDark 
            ? ['rgba(99, 102, 241, 0.6)', 'rgba(139, 92, 246, 0.6)', 'rgba(168, 85, 247, 0.6)']
            : ['rgba(99, 102, 241, 0.4)', 'rgba(139, 92, 246, 0.4)', 'rgba(168, 85, 247, 0.4)'];
        return colors[Math.floor(Math.random() * colors.length)];
    }
    
    bindEvents() {
        window.addEventListener('resize', () => this.resize());
        
        window.addEventListener('mousemove', (e) => {
            this.mouse.x = e.clientX;
            this.mouse.y = e.clientY;
        });
        
        // Update particle colors when theme changes
        document.addEventListener('themeChanged', () => {
            this.particles.forEach(particle => {
                particle.color = this.getParticleColor();
            });
        });
    }
    
    updateParticles() {
        this.particles.forEach(particle => {
            // Update position
            particle.x += particle.vx;
            particle.y += particle.vy;
            
            // Mouse interaction
            const dx = this.mouse.x - particle.x;
            const dy = this.mouse.y - particle.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < 100) {
                const force = (100 - distance) / 100;
                particle.vx += (dx / distance) * force * 0.01;
                particle.vy += (dy / distance) * force * 0.01;
            }
            
            // Apply friction
            particle.vx *= 0.99;
            particle.vy *= 0.99;
            
            // Boundary check
            if (particle.x < 0 || particle.x > this.canvas.width) {
                particle.vx *= -1;
                particle.x = Math.max(0, Math.min(this.canvas.width, particle.x));
            }
            if (particle.y < 0 || particle.y > this.canvas.height) {
                particle.vy *= -1;
                particle.y = Math.max(0, Math.min(this.canvas.height, particle.y));
            }
            
            // Floating animation
            particle.y += Math.sin(Date.now() * 0.001 + particle.x * 0.01) * 0.1;
        });
    }
    
    drawParticles() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Draw connections
        this.particles.forEach((particle, i) => {
            for (let j = i + 1; j < this.particles.length; j++) {
                const other = this.particles[j];
                const dx = particle.x - other.x;
                const dy = particle.y - other.y;
                const distance = Math.sqrt(dx * dx + dy * dy);
                
                if (distance < 120) {
                    const opacity = (120 - distance) / 120 * 0.2;
                    this.ctx.strokeStyle = `rgba(99, 102, 241, ${opacity})`;
                    this.ctx.lineWidth = 1;
                    this.ctx.beginPath();
                    this.ctx.moveTo(particle.x, particle.y);
                    this.ctx.lineTo(other.x, other.y);
                    this.ctx.stroke();
                }
            }
        });
        
        // Draw particles
        this.particles.forEach(particle => {
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
            this.ctx.fillStyle = particle.color;
            this.ctx.fill();
            
            // Add glow effect
            this.ctx.shadowColor = particle.color;
            this.ctx.shadowBlur = 10;
            this.ctx.fill();
            this.ctx.shadowBlur = 0;
        });
    }
    
    animate() {
        this.updateParticles();
        this.drawParticles();
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
}

// Initialize particle system
let particleSystem;

// Mobile Navigation Toggle
navToggle.addEventListener('click', () => {
    navMenu.classList.toggle('active');
    navToggle.classList.toggle('active');
});

// Close mobile menu when clicking on a link
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        navMenu.classList.remove('active');
        navToggle.classList.remove('active');
    });
});

// Skills Category Navigation
skillCategoryBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const category = btn.getAttribute('data-category');
        
        // Remove active class from all buttons and groups
        skillCategoryBtns.forEach(b => b.classList.remove('active'));
        skillGroups.forEach(g => g.classList.remove('active'));
        
        // Add active class to clicked button and corresponding group
        btn.classList.add('active');
        document.getElementById(category).classList.add('active');
        
        // Animate progress bars
        setTimeout(() => {
            const activeGroup = document.getElementById(category);
            const progressBars = activeGroup.querySelectorAll('.progress-bar');
            progressBars.forEach(bar => {
                const width = bar.style.width;
                bar.style.width = '0%';
                setTimeout(() => {
                    bar.style.width = width;
                }, 100);
            });
        }, 200);
    });
});

// Smooth Scrolling
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    }
}


// Navigation Link Click Handler
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = link.getAttribute('href').substring(1);
        scrollToSection(targetId);
    });
});

// Active Navigation Link
function updateActiveNavLink() {
    const sections = document.querySelectorAll('section');
    const scrollPos = window.scrollY + 100;

    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.offsetHeight;
        const sectionId = section.getAttribute('id');
        
        if (scrollPos >= sectionTop && scrollPos < sectionTop + sectionHeight) {
            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${sectionId}`) {
                    link.classList.add('active');
                }
            });
        }
    });
}

// Navbar Background on Scroll
function updateNavbarBackground() {
    const navbar = document.getElementById('navbar');
    if (window.scrollY > 50) {
        navbar.style.background = document.documentElement.getAttribute('data-theme') === 'dark' 
            ? 'rgba(17, 24, 39, 0.98)' 
            : 'rgba(255, 255, 255, 0.98)';
    } else {
        navbar.style.background = document.documentElement.getAttribute('data-theme') === 'dark' 
            ? 'rgba(17, 24, 39, 0.95)' 
            : 'rgba(255, 255, 255, 0.95)';
    }
}

// Scroll Event Listeners
window.addEventListener('scroll', () => {
    updateActiveNavLink();
    updateNavbarBackground();
});

// Theme Toggle
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    
    // Update theme toggle icon
    const icon = themeToggle.querySelector('i');
    icon.className = newTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    
    // Update navbar background
    updateNavbarBackground();
    
    // Dispatch theme change event for particles
    document.dispatchEvent(new CustomEvent('themeChanged'));
}

themeToggle.addEventListener('click', toggleTheme);

// Load saved theme
function loadTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    
    const icon = themeToggle.querySelector('i');
    icon.className = savedTheme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

// Contact Form Handler
contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(contactForm);
    const name = formData.get('name');
    const email = formData.get('email');
    const subject = formData.get('subject');
    const message = formData.get('message');
    
    // Simple validation
    if (!name || !email || !subject || !message) {
        alert('Please fill in all fields.');
        return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        alert('Please enter a valid email address.');
        return;
    }
    
    // Simulate form submission
    const submitBtn = contactForm.querySelector('.submit-btn');
    const originalText = submitBtn.textContent;
    
    submitBtn.textContent = 'Sending...';
    submitBtn.disabled = true;
    
    // Simulate API call
    setTimeout(() => {
        alert('Thank you for your message! I\'ll get back to you soon.');
        contactForm.reset();
        submitBtn.textContent = originalText;
        submitBtn.disabled = false;
    }, 2000);
});

// Intersection Observer for Animations
function createObserver() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
                
                // Animate progress bars when skills section comes into view
                if (entry.target.classList.contains('skills')) {
                    const activeGroup = document.querySelector('.skill-group.active');
                    if (activeGroup) {
                        const progressBars = activeGroup.querySelectorAll('.progress-bar');
                        progressBars.forEach((bar, index) => {
                            setTimeout(() => {
                                const width = bar.style.width;
                                bar.style.width = '0%';
                                setTimeout(() => {
                                    bar.style.width = width;
                                }, 100);
                            }, index * 200);
                        });
                    }
                }
            }
        });
    }, observerOptions);
    
    // Observe elements for animation
    const animateElements = document.querySelectorAll('.skill-card, .project-card, .about-content, .contact-content, .skills');
    animateElements.forEach(el => {
        if (!el.classList.contains('skills')) {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        }
        observer.observe(el);
    });
}

// Typing Effect for Hero Title
function typeWriter() {
    const heroTitle = document.querySelector('.hero-title');
    if (!heroTitle) return;

    // Skip animation if user prefers reduced motion
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        heroTitle.querySelector('.name-highlight').textContent = "Ouch Sunthean";
        heroTitle.querySelector('.skill-highlight').textContent = "Web Developer";
        heroTitle.style.opacity = '1';
        return;
    }

    const name = "Ouch Sunthean";
    const skills = ["Web Developer", "UI Designer", "Front-End Engineer"];

    // Prepare structure
    heroTitle.innerHTML = `Hi, I'm <span class="name-highlight"></span> <br><span class="skill-highlight"></span>`;
    const nameSpan = heroTitle.querySelector('.name-highlight');
    const skillSpan = heroTitle.querySelector('.skill-highlight');
    heroTitle.style.opacity = '1';

    let nameIndex = 0;
    let skillIndex = 0;
    let charIndex = 0;

    // Type the name first
    function typeName() {
        if (nameIndex < name.length) {
            nameSpan.textContent += name.charAt(nameIndex);
            nameIndex++;
            setTimeout(typeName, 80);
        } else {
            setTimeout(typeSkill, 500);
        }
    }

    // Type current skill
    function typeSkill() {
        const currentSkill = skills[skillIndex];
        if (charIndex < currentSkill.length) {
            skillSpan.textContent += currentSkill.charAt(charIndex);
            charIndex++;
            setTimeout(typeSkill, 80);
        } else {
            setTimeout(eraseSkill, 1500);
        }
    }

    // Erase current skill
    function eraseSkill() {
        if (charIndex > 0) {
            skillSpan.textContent = skillSpan.textContent.slice(0, -1);
            charIndex--;
            setTimeout(eraseSkill, 50);
        } else {
            skillIndex = (skillIndex + 1) % skills.length; // Next skill
            setTimeout(typeSkill, 500);
        }
    }

    setTimeout(typeName, 500);
}

document.addEventListener("DOMContentLoaded", typeWriter);

// viewcv
document.getElementById('viewCVBtn').addEventListener('click', function (e) {
    e.preventDefault();

    const pdfUrl = './cv/CV.pdf'; 
    window.open(pdfUrl + '#toolbar=1&navpanes=0&scrollbar=1', '_blank', 'noopener,noreferrer');
});

// Initialize everything when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    loadTheme();
    createObserver();
    typeWriter();
    updateActiveNavLink();
    
    // Initialize particle system
    particleSystem = new ParticleSystem();
    
    // Initialize first skill category as active
    if (skillCategoryBtns.length > 0) {
        skillCategoryBtns[0].click();
    }
});

// Smooth scroll for CTA button
document.querySelector('.cta-button').addEventListener('click', () => {
    scrollToSection('projects');
});

// Add scroll reveal animation
function revealOnScroll() {
    const reveals = document.querySelectorAll('.skill-card, .stat, .contact-item');
    
    reveals.forEach(reveal => {
        const windowHeight = window.innerHeight;
        const elementTop = reveal.getBoundingClientRect().top;
        const elementVisible = 150;
        
        if (elementTop < windowHeight - elementVisible) {
            reveal.classList.add('reveal');
        }
    });
}

window.addEventListener('scroll', revealOnScroll);

// Add CSS for reveal animation
const style = document.createElement('style');
style.textContent = `
    .skill-card, .stat, .contact-item {
        opacity: 0;
        transform: translateY(20px);
        transition: all 0.6s ease;
    }
    
    .skill-card.reveal, .stat.reveal, .contact-item.reveal {
        opacity: 1;
        transform: translateY(0);
    }
`;
document.head.appendChild(style);