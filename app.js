/* ==========================================================================
   LURE'AY - Luxury Unisex Salon & Makeover Studio JS
   Core Interaction, Custom Components, Booking Engine & Micro-Animations
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Custom Luxury Cursor Logic (Desktop Only) ---
    const cursorDot = document.getElementById('cursorDot');
    const cursorOutline = document.getElementById('cursorOutline');
    
    if (cursorDot && cursorOutline) {
        let posX = 0, posY = 0;
        let mouseX = 0, mouseY = 0;

        // Trace mouse move coords
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            
            // Instantly position dot
            cursorDot.style.left = `${mouseX}px`;
            cursorDot.style.top = `${mouseY}px`;
            
            cursorDot.style.opacity = '1';
            cursorOutline.style.opacity = '1';
        });

        // Smooth outline lag transition
        function animateOutline() {
            // Lerp animation: outline moves towards mouse coordinates smoothly
            posX += (mouseX - posX) * 0.15;
            posY += (mouseY - posY) * 0.15;

            cursorOutline.style.left = `${posX}px`;
            cursorOutline.style.top = `${posY}px`;

            requestAnimationFrame(animateOutline);
        }
        animateOutline();

        // Cursor scaling trigger on interactable hover
        const interactiveElements = document.querySelectorAll('a, button, select, input, textarea, .slider-bar-handle, .tab-btn');
        interactiveElements.forEach((el) => {
            el.addEventListener('mouseenter', () => {
                document.body.classList.add('cursor-hover');
            });
            el.addEventListener('mouseleave', () => {
                document.body.classList.remove('cursor-hover');
            });
        });

        // Hide when cursor leaves window
        document.addEventListener('mouseleave', () => {
            cursorDot.style.opacity = '0';
            cursorOutline.style.opacity = '0';
        });
    }

    // --- 2. Header Scroll & Active Item States ---
    const mainHeader = document.getElementById('mainHeader');
    const sections = document.querySelectorAll('section');
    const navItems = document.querySelectorAll('.nav-item');

    window.addEventListener('scroll', () => {
        // Sticky transition class
        if (window.scrollY > 50) {
            mainHeader.classList.add('scrolled');
        } else {
            mainHeader.classList.remove('scrolled');
        }

        // Active state navigation tracking
        let currentSectionId = '';
        sections.forEach((section) => {
            const sectionTop = section.offsetTop - 120; // offset header height
            const sectionHeight = section.clientHeight;
            if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
                currentSectionId = section.getAttribute('id');
            }
        });

        navItems.forEach((item) => {
            item.classList.remove('active');
            if (item.getAttribute('href') === `#${currentSectionId}`) {
                item.classList.add('active');
            }
        });
    });

    // --- 3. Hamburger Menu & Mobile Side Drawer ---
    const hamburger = document.getElementById('hamburger');
    const mobileMenu = document.getElementById('mobileMenu');
    const closeMobileMenu = document.getElementById('closeMobileMenu');
    const mobileNavItems = document.querySelectorAll('.mobile-nav-item, .mobile-cta');

    if (hamburger && mobileMenu && closeMobileMenu) {
        const toggleMobileMenu = () => {
            mobileMenu.classList.toggle('open');
            document.body.classList.toggle('no-scroll');
        };

        hamburger.addEventListener('click', toggleMobileMenu);
        closeMobileMenu.addEventListener('click', toggleMobileMenu);

        // Close when clicking nav items
        mobileNavItems.forEach((item) => {
            item.addEventListener('click', () => {
                mobileMenu.classList.remove('open');
                document.body.classList.remove('no-scroll');
            });
        });
    }

    // --- 4. Micro-animations: Reveal on Scroll ---
    const revealItems = document.querySelectorAll('.scroll-reveal');
    const heroItems = document.querySelectorAll('#hero .reveal-item');

    // Cascade Hero entries on load
    heroItems.forEach((item, index) => {
        setTimeout(() => {
            item.classList.add('revealed');
        }, index * 250 + 100);
    });

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal-active');
                    revealObserver.unobserve(entry.target); // Trigger only once
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        revealItems.forEach((item) => {
            revealObserver.observe(item);
        });
    } else {
        // Fallback for older browsers
        revealItems.forEach((item) => {
            item.classList.add('reveal-active');
        });
    }

    // --- 5. Service Category Tabs Filtering ---
    const tabBtns = document.querySelectorAll('#serviceTabs .tab-btn');
    const serviceCards = document.querySelectorAll('#servicesGrid .service-card');

    tabBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            // Set active class
            tabBtns.forEach((b) => b.classList.remove('active'));
            btn.classList.add('active');

            const filterValue = btn.getAttribute('data-filter');

            serviceCards.forEach((card) => {
                const category = card.getAttribute('data-category');

                if (filterValue === 'all' || category === filterValue) {
                    card.style.display = 'flex';
                    // Animation trigger timeout
                    setTimeout(() => {
                        card.style.opacity = '1';
                        card.style.transform = 'translateY(0)';
                    }, 50);
                } else {
                    card.style.opacity = '0';
                    card.style.transform = 'translateY(15px)';
                    // Delay display:none to allow fadeout animation
                    setTimeout(() => {
                        card.style.display = 'none';
                    }, 300);
                }
            });
        });
    });

    // Handle service category filters in footer quicklinks
    const footerServiceLinks = document.querySelectorAll('.footer-links-col a[data-filter]');
    footerServiceLinks.forEach((link) => {
        link.addEventListener('click', (e) => {
            const filter = link.getAttribute('data-filter');
            const matchTabBtn = document.querySelector(`#serviceTabs .tab-btn[data-filter="${filter}"]`);
            if (matchTabBtn) {
                matchTabBtn.click();
            }
        });
    });

    // --- 6. Before & After Drag Comparison Slider ---
    const baSlider = document.getElementById('baSlider');
    const beforeLayer = document.getElementById('beforeLayer');
    const sliderHandle = document.getElementById('sliderHandle');

    if (baSlider && beforeLayer && sliderHandle) {
        let isDragging = false;

        const updateSlider = (clientX) => {
            const rect = baSlider.getBoundingClientRect();
            // Calculate cursor offset percent
            let offsetX = clientX - rect.left;
            let percent = (offsetX / rect.width) * 100;

            // Boundaries constrain
            if (percent < 0) percent = 0;
            if (percent > 100) percent = 100;

            // Apply style clip and handle position
            beforeLayer.style.width = `${percent}%`;
            sliderHandle.style.left = `${percent}%`;
        };

        // Desktop mouse actions
        sliderHandle.addEventListener('mousedown', () => {
            isDragging = true;
        });

        window.addEventListener('mouseup', () => {
            isDragging = false;
        });

        baSlider.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            updateSlider(e.clientX);
        });

        // Mobile touch actions
        sliderHandle.addEventListener('touchstart', () => {
            isDragging = true;
        }, { passive: true });

        window.addEventListener('touchend', () => {
            isDragging = false;
        });

        baSlider.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            if (e.touches.length > 0) {
                updateSlider(e.touches[0].clientX);
            }
        }, { passive: true });

        // Let user click slider box to position line directly
        baSlider.addEventListener('click', (e) => {
            if (e.target !== sliderHandle && !sliderHandle.contains(e.target)) {
                updateSlider(e.clientX);
            }
        });
    }

    // --- 7. Testimonial Carousel ---
    const slides = document.querySelectorAll('#reviewsCarousel .review-slide');
    const dots = document.querySelectorAll('#carouselDots .dot');
    let activeSlideIndex = 0;
    let autoRotateTimer;

    const showSlide = (index) => {
        slides.forEach((slide) => slide.classList.remove('active'));
        dots.forEach((dot) => dot.classList.remove('active'));

        slides[index].classList.add('active');
        dots[index].classList.add('active');
        activeSlideIndex = index;
    };

    const nextSlide = () => {
        let nextIndex = (activeSlideIndex + 1) % slides.length;
        showSlide(nextIndex);
    };

    const startAutoRotate = () => {
        autoRotateTimer = setInterval(nextSlide, 6000); // 6s rotation
    };

    const stopAutoRotate = () => {
        clearInterval(autoRotateTimer);
    };

    if (slides.length > 0) {
        // Init auto rotating
        startAutoRotate();

        // Control dots click
        dots.forEach((dot) => {
            dot.addEventListener('click', () => {
                stopAutoRotate();
                const index = parseInt(dot.getAttribute('data-index'));
                showSlide(index);
                startAutoRotate();
            });
        });
    }

    // --- 8. FAQs Accordion Logic ---
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach((question) => {
        question.addEventListener('click', () => {
            const faqItem = question.parentElement;
            const answer = faqItem.querySelector('.faq-answer');
            const isActive = faqItem.classList.contains('active');

            // Collapse other FAQ items for clean layout
            document.querySelectorAll('.faq-item').forEach((item) => {
                item.classList.remove('active');
                item.querySelector('.faq-answer').style.maxHeight = null;
            });

            if (!isActive) {
                faqItem.classList.add('active');
                answer.style.maxHeight = `${answer.scrollHeight}px`;
            } else {
                faqItem.classList.remove('active');
                answer.style.maxHeight = null;
            }
        });
    });

    // --- 9. Booking Form Service Auto-Selection ---
    const bookLinks = document.querySelectorAll('.service-book-link');
    const serviceSelect = document.getElementById('serviceSelect');

    bookLinks.forEach((link) => {
        link.addEventListener('click', (e) => {
            const targetService = link.getAttribute('data-service');
            if (serviceSelect && targetService) {
                // Find matching option in select
                for (let i = 0; i < serviceSelect.options.length; i++) {
                    if (serviceSelect.options[i].value === targetService) {
                        serviceSelect.selectedIndex = i;
                        break;
                    }
                }
            }
        });
    });

    // Restrict Date Input to Today and Future Dates
    const bookingDateInput = document.getElementById('bookingDate');
    if (bookingDateInput) {
        const todayStr = new Date().toISOString().split('T')[0];
        bookingDateInput.min = todayStr;
    }

    // --- 10. Booking Form Client-Side Validation & Modal Engine ---
    const bookingForm = document.getElementById('bookingForm');
    const successModal = document.getElementById('successModal');
    const closeModalBtn = document.getElementById('closeModalBtn');
    const modalOkBtn = document.getElementById('modalOkBtn');
    
    // Modal Details bindings
    const modalToken = document.getElementById('modalToken');
    const modalName = document.getElementById('modalName');
    const modalService = document.getElementById('modalService');
    const modalDateTime = document.getElementById('modalDateTime');

    const validateEmail = (email) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    };

    const validatePhone = (phone) => {
        const re = /^[0-9]{10}$/;
        return re.test(phone);
    };

    const checkFormValidity = () => {
        let isValid = true;
        const nameInput = document.getElementById('clientName');
        const phoneInput = document.getElementById('clientPhone');
        const emailInput = document.getElementById('clientEmail');
        const serviceSelectInput = document.getElementById('serviceSelect');
        const dateInput = document.getElementById('bookingDate');
        const timeInput = document.getElementById('bookingTime');

        // Validate Name
        if (!nameInput.value.trim()) {
            nameInput.parentElement.classList.add('invalid');
            isValid = false;
        } else {
            nameInput.parentElement.classList.remove('invalid');
        }

        // Validate Phone
        if (!validatePhone(phoneInput.value.trim())) {
            phoneInput.parentElement.classList.add('invalid');
            isValid = false;
        } else {
            phoneInput.parentElement.classList.remove('invalid');
        }

        // Validate Email
        if (!validateEmail(emailInput.value.trim())) {
            emailInput.parentElement.classList.add('invalid');
            isValid = false;
        } else {
            emailInput.parentElement.classList.remove('invalid');
        }

        // Validate Service select
        if (!serviceSelectInput.value) {
            serviceSelectInput.parentElement.classList.add('invalid');
            isValid = false;
        } else {
            serviceSelectInput.parentElement.classList.remove('invalid');
        }

        // Validate Date picker
        if (!dateInput.value) {
            dateInput.parentElement.classList.add('invalid');
            isValid = false;
        } else {
            const today = new Date();
            today.setHours(0,0,0,0);
            const selectDate = new Date(dateInput.value);
            selectDate.setHours(0,0,0,0);

            if (selectDate < today) {
                dateInput.parentElement.classList.add('invalid');
                isValid = false;
            } else {
                dateInput.parentElement.classList.remove('invalid');
            }
        }

        // Validate Time slot
        if (!timeInput.value) {
            timeInput.parentElement.classList.add('invalid');
            isValid = false;
        } else {
            timeInput.parentElement.classList.remove('invalid');
        }

        return isValid;
    };

    if (bookingForm && successModal) {
        // Remove error states dynamically on input typing
        const inputs = bookingForm.querySelectorAll('input, select, textarea');
        inputs.forEach((input) => {
            input.addEventListener('input', () => {
                if (input.parentElement.classList.contains('invalid')) {
                    input.parentElement.classList.remove('invalid');
                }
            });
            input.addEventListener('change', () => {
                if (input.parentElement.classList.contains('invalid')) {
                    input.parentElement.classList.remove('invalid');
                }
            });
        });

        // Submit listener
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();

            if (checkFormValidity()) {
                // Collect Form Data
                const name = document.getElementById('clientName').value.trim();
                const service = document.getElementById('serviceSelect').value;
                const date = document.getElementById('bookingDate').value;
                const time = document.getElementById('bookingTime').value;
                
                // Formulate Token Code (e.g. LUR-1234)
                const randToken = `LUR-${Math.floor(1000 + Math.random() * 9000)}`;

                // Format Date nicely for the guest (e.g. 2026-08-05 to Wed, Aug 5)
                const formattedDate = new Date(date).toLocaleDateString('en-US', {
                    weekday: 'short',
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric'
                });

                // Set content values in success modal
                modalToken.textContent = randToken;
                modalName.textContent = name;
                modalService.textContent = service;
                modalDateTime.textContent = `${formattedDate} @ ${time}`;

                // Pop success modal
                successModal.classList.add('open');
                document.body.classList.add('modal-open');

                // Clear booking form fields
                bookingForm.reset();
            }
        });

        // Close modal actions
        const hideModal = () => {
            successModal.classList.remove('open');
            document.body.classList.remove('modal-open');
        };

        closeModalBtn.addEventListener('click', hideModal);
        modalOkBtn.addEventListener('click', hideModal);
        
        // Close on clicking modal backdrop area
        successModal.addEventListener('click', (e) => {
            if (e.target === successModal) {
                hideModal();
            }
        });
    }
});
