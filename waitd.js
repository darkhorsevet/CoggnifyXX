// WAITD - Intelligent Appointment Scheduling System
// Smart slot optimization for veterinary clinics

// === CONFIGURATION ===
const CLINIC_CONFIG = {
    operatingHours: { start: 8, end: 18 }, // 8 AM to 6 PM
    operatingDays: [1, 2, 3, 4, 5, 6], // Monday-Saturday (0=Sunday)
    examRooms: 4,
    slotInterval: 15 // minutes
};

const VETS = {
    'vet-1': {
        id: 'vet-1',
        name: 'Dr. Sarah Smith',
        specialty: 'Equine Sports Medicine',
        experience: 15
    },
    'vet-2': {
        id: 'vet-2',
        name: 'Dr. Michael Johnson',
        specialty: 'General Practice',
        experience: 12
    },
    'vet-3': {
        id: 'vet-3',
        name: 'Dr. Emily Williams',
        specialty: 'Preventive Care',
        experience: 10
    }
};

const SERVICES = {
    'quick': { name: 'Quick Check', duration: 30, description: 'Brief examination' },
    'standard': { name: 'Standard Exam', duration: 45, description: 'Comprehensive health check' },
    'extended': { name: 'Extended Exam', duration: 60, description: 'Detailed examination' },
    'emergency': { name: 'Emergency', duration: 90, description: 'Urgent care' }
};

// === STATE MANAGEMENT ===
let currentStep = 1;
let bookingData = {
    client: {},
    service: null,
    preferredVet: null,
    selectedSlot: null
};

// Simulated existing bookings (in production, this would come from database)
let existingBookings = [];

// === INITIALIZATION ===
document.addEventListener('DOMContentLoaded', function() {
    console.log('WAITD System initialized');
    initializeExistingBookings();
    setupEventListeners();
});

function setupEventListeners() {
    // Step 1: Client form
    document.getElementById('client-form').addEventListener('submit', handleClientSubmit);

    // Step 2: Service selection
    document.querySelectorAll('.service-card .btn-select').forEach(btn => {
        btn.addEventListener('click', handleServiceSelect);
    });

    // Step 3: Vet selection
    document.querySelectorAll('.vet-card .btn-select-vet').forEach(btn => {
        btn.addEventListener('click', handleVetSelect);
    });

    // Step 4: Slot filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', handleFilterChange);
    });
}

// === STEP 1: CLIENT INFORMATION ===
function handleClientSubmit(e) {
    e.preventDefault();

    bookingData.client = {
        name: document.getElementById('client-name').value,
        phone: document.getElementById('client-phone').value,
        email: document.getElementById('client-email').value,
        horse: document.getElementById('horse-name').value
    };

    console.log('Client info saved:', bookingData.client);
    goToStep(2);
}

// === STEP 2: SERVICE SELECTION ===
function handleServiceSelect(e) {
    const serviceCard = e.target.closest('.service-card');
    const serviceType = serviceCard.dataset.service;
    const duration = parseInt(serviceCard.dataset.duration);

    bookingData.service = {
        type: serviceType,
        duration: duration,
        ...SERVICES[serviceType]
    };

    console.log('Service selected:', bookingData.service);
    goToStep(3);
}

// === STEP 3: VET PREFERENCE ===
function handleVetSelect(e) {
    const vetCard = e.target.closest('.vet-card');
    const vetId = vetCard.dataset.vetId;

    if (vetId === 'any') {
        bookingData.preferredVet = null;
    } else {
        bookingData.preferredVet = VETS[vetId];
    }

    console.log('Vet preference:', bookingData.preferredVet);
    goToStep(4);
    generateSmartSlots(3); // Default to 3 days
}

// === STEP 4: SMART SLOT GENERATION ===
function generateSmartSlots(daysAhead) {
    const container = document.getElementById('smart-slots-container');
    container.innerHTML = '<div class="loading">Optimizing available slots...</div>';

    // Update summary
    document.getElementById('summary-service').textContent = bookingData.service.name;
    document.getElementById('summary-vet').textContent =
        bookingData.preferredVet ? bookingData.preferredVet.name : 'Any Available Vet';

    // Simulate AI processing delay
    setTimeout(() => {
        const slots = calculateOptimalSlots(daysAhead);
        displaySmartSlots(slots);
    }, 800);
}

function calculateOptimalSlots(daysAhead) {
    const slots = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Generate slots for next N days
    for (let dayOffset = 0; dayOffset < daysAhead; dayOffset++) {
        const date = new Date(today);
        date.setDate(date.getDate() + dayOffset);

        // Skip if not an operating day
        if (!CLINIC_CONFIG.operatingDays.includes(date.getDay())) {
            continue;
        }

        // Generate time slots for the day
        const daySlots = generateDaySlots(date);
        slots.push(...daySlots);
    }

    // Apply AI optimization to prioritize slots
    return optimizeSlots(slots);
}

function generateDaySlots(date) {
    const slots = [];
    const { start, end } = CLINIC_CONFIG.operatingHours;
    const duration = bookingData.service.duration;

    // Get all vets (or just preferred vet)
    const vetsToCheck = bookingData.preferredVet
        ? [bookingData.preferredVet]
        : Object.values(VETS);

    // For each vet
    vetsToCheck.forEach(vet => {
        // For each possible start time
        for (let hour = start; hour < end; hour++) {
            for (let minute = 0; minute < 60; minute += CLINIC_CONFIG.slotInterval) {
                const startTime = { hour, minute };
                const endMinutes = hour * 60 + minute + duration;
                const endHour = Math.floor(endMinutes / 60);

                // Check if slot fits in operating hours
                if (endHour <= end) {
                    const slot = createSlot(date, startTime, duration, vet);

                    // Check if slot is available
                    if (isSlotAvailable(slot)) {
                        slots.push(slot);
                    }
                }
            }
        }
    });

    return slots;
}

function createSlot(date, startTime, duration, vet) {
    const startDateTime = new Date(date);
    startDateTime.setHours(startTime.hour, startTime.minute, 0, 0);

    const endDateTime = new Date(startDateTime);
    endDateTime.setMinutes(endDateTime.getMinutes() + duration);

    return {
        id: `slot-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        date: date.toISOString().split('T')[0],
        startTime: formatTime(startDateTime),
        endTime: formatTime(endDateTime),
        startDateTime: startDateTime,
        endDateTime: endDateTime,
        duration: duration,
        vet: vet,
        room: null, // Will be assigned during optimization
        priority: 'standard'
    };
}

function isSlotAvailable(slot) {
    // Check against existing bookings
    return !existingBookings.some(booking => {
        // Same vet
        if (booking.vet.id !== slot.vet.id) return false;

        // Same date
        if (booking.date !== slot.date) return false;

        // Overlapping time
        const bookingStart = parseTimeToMinutes(booking.startTime);
        const bookingEnd = parseTimeToMinutes(booking.endTime);
        const slotStart = parseTimeToMinutes(slot.startTime);
        const slotEnd = parseTimeToMinutes(slot.endTime);

        return (slotStart < bookingEnd && slotEnd > bookingStart);
    });
}

function optimizeSlots(slots) {
    // AI Optimization: Assign priorities based on multiple factors

    slots.forEach(slot => {
        let score = 0;

        // Factor 1: Preferred vet match
        if (bookingData.preferredVet && slot.vet.id === bookingData.preferredVet.id) {
            score += 100;
        }

        // Factor 2: Fills gap in schedule (reduces empty rooms)
        if (fillsScheduleGap(slot)) {
            score += 50;
        }

        // Factor 3: Balances vet workload
        const vetLoad = calculateVetWorkload(slot.vet.id, slot.date);
        if (vetLoad < 5) { // Less than 5 appointments
            score += 30;
        }

        // Factor 4: Optimal time (mid-morning or mid-afternoon)
        const hour = parseInt(slot.startTime.split(':')[0]);
        if (hour >= 9 && hour <= 11 || hour >= 14 && hour <= 16) {
            score += 20;
        }

        // Factor 5: Room availability (more rooms = higher priority)
        const roomsAvailable = calculateAvailableRooms(slot);
        score += roomsAvailable * 10;

        slot.optimizationScore = score;

        // Assign priority tier
        if (score >= 150) {
            slot.priority = 'best';
        } else if (score >= 100) {
            slot.priority = 'great';
        } else if (score >= 50) {
            slot.priority = 'alternative';
        } else {
            slot.priority = 'standard';
        }
    });

    // Sort by optimization score
    return slots.sort((a, b) => b.optimizationScore - a.optimizationScore);
}

function fillsScheduleGap(slot) {
    // Check if booking this slot fills a gap between other appointments
    const sameVetBookings = existingBookings.filter(b =>
        b.vet.id === slot.vet.id && b.date === slot.date
    );

    if (sameVetBookings.length === 0) return false;

    const slotStart = parseTimeToMinutes(slot.startTime);

    // Check for gaps
    for (let i = 0; i < sameVetBookings.length - 1; i++) {
        const gapStart = parseTimeToMinutes(sameVetBookings[i].endTime);
        const gapEnd = parseTimeToMinutes(sameVetBookings[i + 1].startTime);

        if (slotStart >= gapStart && slotStart < gapEnd) {
            return true;
        }
    }

    return false;
}

function calculateVetWorkload(vetId, date) {
    return existingBookings.filter(b =>
        b.vet.id === vetId && b.date === date
    ).length;
}

function calculateAvailableRooms(slot) {
    const slotStart = parseTimeToMinutes(slot.startTime);
    const slotEnd = parseTimeToMinutes(slot.endTime);

    // Count how many rooms are occupied during this time
    const occupiedRooms = existingBookings.filter(booking => {
        if (booking.date !== slot.date) return false;

        const bookingStart = parseTimeToMinutes(booking.startTime);
        const bookingEnd = parseTimeToMinutes(booking.endTime);

        return (slotStart < bookingEnd && slotEnd > bookingStart);
    }).length;

    return CLINIC_CONFIG.examRooms - occupiedRooms;
}

// === DISPLAY FUNCTIONS ===
function displaySmartSlots(slots) {
    const container = document.getElementById('smart-slots-container');
    container.innerHTML = '';

    if (slots.length === 0) {
        container.innerHTML = '<p class="no-slots">No available slots found. Please try different criteria.</p>';
        return;
    }

    // Group slots by date
    const slotsByDate = {};
    slots.forEach(slot => {
        if (!slotsByDate[slot.date]) {
            slotsByDate[slot.date] = [];
        }
        slotsByDate[slot.date].push(slot);
    });

    // Display by date
    Object.keys(slotsByDate).forEach(date => {
        const dateSlots = slotsByDate[date];
        const dateHeader = document.createElement('div');
        dateHeader.className = 'date-header';
        dateHeader.textContent = formatDate(new Date(date + 'T00:00:00'));
        container.appendChild(dateHeader);

        const slotsGrid = document.createElement('div');
        slotsGrid.className = 'slots-grid';

        // Show top slots per day (limit to avoid overwhelming)
        dateSlots.slice(0, 8).forEach(slot => {
            const slotCard = createSlotCard(slot);
            slotsGrid.appendChild(slotCard);
        });

        container.appendChild(slotsGrid);
    });
}

function createSlotCard(slot) {
    const card = document.createElement('div');
    card.className = `slot-card priority-${slot.priority}`;

    const priorityLabel = {
        'best': '⭐ Best Match',
        'great': '✨ Great Option',
        'alternative': '💡 Alternative',
        'standard': 'Available'
    };

    card.innerHTML = `
        <div class="slot-priority-badge">${priorityLabel[slot.priority]}</div>
        <div class="slot-time">${slot.startTime}</div>
        <div class="slot-vet">${slot.vet.name}</div>
        <div class="slot-duration">${slot.duration} min</div>
        <button class="btn-book" data-slot-id="${slot.id}">Book Now</button>
    `;

    card.querySelector('.btn-book').addEventListener('click', () => {
        bookAppointment(slot);
    });

    return card;
}

// === STEP 5: BOOKING CONFIRMATION ===
function bookAppointment(slot) {
    bookingData.selectedSlot = slot;

    // Generate confirmation code
    const confirmationCode = generateConfirmationCode();

    // Create booking record
    const booking = {
        id: `booking-${Date.now()}`,
        confirmationCode: confirmationCode,
        client: bookingData.client,
        service: bookingData.service,
        vet: slot.vet,
        date: slot.date,
        startTime: slot.startTime,
        endTime: slot.endTime,
        duration: slot.duration,
        createdAt: new Date().toISOString()
    };

    // Add to existing bookings (simulate database save)
    existingBookings.push(booking);
    localStorage.setItem('waitd_bookings', JSON.stringify(existingBookings));

    console.log('Appointment booked:', booking);

    // Show confirmation
    displayConfirmation(booking);
    goToStep(5);
}

function displayConfirmation(booking) {
    document.getElementById('confirm-client').textContent = booking.client.name;
    document.getElementById('confirm-horse').textContent = booking.client.horse;
    document.getElementById('confirm-service').textContent = booking.service.name;
    document.getElementById('confirm-vet').textContent = booking.vet.name;
    document.getElementById('confirm-date').textContent = formatDate(new Date(booking.date + 'T00:00:00'));
    document.getElementById('confirm-time').textContent = `${booking.startTime} - ${booking.endTime}`;
    document.getElementById('confirm-code').textContent = booking.confirmationCode;
}

// === NAVIGATION ===
function goToStep(stepNumber) {
    // Hide current step
    document.querySelector('.booking-step.active').classList.remove('active');

    // Show new step
    const steps = document.querySelectorAll('.booking-step');
    steps[stepNumber - 1].classList.add('active');

    // Update progress bar
    updateProgressBar(stepNumber);

    currentStep = stepNumber;
}

function updateProgressBar(stepNumber) {
    const progressSteps = document.querySelectorAll('.progress-step');
    progressSteps.forEach((step, index) => {
        if (index < stepNumber) {
            step.classList.add('active');
        } else {
            step.classList.remove('active');
        }
    });
}

function handleFilterChange(e) {
    // Remove active class from all filters
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Add active class to clicked filter
    e.target.classList.add('active');

    // Regenerate slots
    const days = parseInt(e.target.dataset.days);
    generateSmartSlots(days);
}

// === UTILITY FUNCTIONS ===
function formatTime(date) {
    return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
}

function formatDate(date) {
    return date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function parseTimeToMinutes(timeString) {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
}

function generateConfirmationCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 8; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
}

// === DEMO DATA INITIALIZATION ===
function initializeExistingBookings() {
    // Load from localStorage if available
    const saved = localStorage.getItem('waitd_bookings');
    if (saved) {
        existingBookings = JSON.parse(saved);
    } else {
        // Generate some sample bookings for demo
        generateSampleBookings();
    }

    console.log('Existing bookings loaded:', existingBookings.length);
}

function generateSampleBookings() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Create some sample bookings to show how the system optimizes around them
    const samples = [
        { vet: 'vet-1', day: 0, time: '09:00', duration: 45 },
        { vet: 'vet-1', day: 0, time: '14:00', duration: 60 },
        { vet: 'vet-2', day: 1, time: '10:00', duration: 30 },
        { vet: 'vet-2', day: 1, time: '15:00', duration: 45 },
        { vet: 'vet-3', day: 2, time: '11:00', duration: 45 }
    ];

    samples.forEach((sample, index) => {
        const bookingDate = new Date(today);
        bookingDate.setDate(bookingDate.getDate() + sample.day);

        const [hour, minute] = sample.time.split(':');
        const startDateTime = new Date(bookingDate);
        startDateTime.setHours(parseInt(hour), parseInt(minute), 0, 0);

        const endDateTime = new Date(startDateTime);
        endDateTime.setMinutes(endDateTime.getMinutes() + sample.duration);

        existingBookings.push({
            id: `sample-${index}`,
            date: bookingDate.toISOString().split('T')[0],
            startTime: formatTime(startDateTime),
            endTime: formatTime(endDateTime),
            vet: VETS[sample.vet],
            duration: sample.duration,
            client: { name: 'Sample Client', horse: 'Sample Horse' }
        });
    });

    localStorage.setItem('waitd_bookings', JSON.stringify(existingBookings));
}
