// timeline-improved.js
async function initializePage() {
    // Show spinner while loading
    const spinner = document.getElementById('spinner');
    if (spinner) spinner.style.display = 'block';
    
    try {
        await fetchAllData();
        console.log('Events loaded:', events ? events.length : 0); // Debug log
        // Use the global 'events' variable that your fetch.js creates
        renderTimeline();
    } catch (error) {
        console.error('Error loading data:', error);
    } finally {
        if (spinner) spinner.style.display = 'none';
    }
}

const eras = [
    { 
        name: "Pre-AI Era", 
        start: 1900, 
        end: 1956, 
        className: "pre-ai",
        color: "#999999"
    },
    { 
        name: "Golden Age", 
        start: 1956, 
        end: 1974, 
        className: "golden-age",
        color: "#FFD700" 
    },
    { 
        name: "First AI Winter", 
        start: 1974, 
        end: 1980, 
        className: "first-winter",
        color: "#ADD8E6" 
    },
    { 
        name: "Expert Systems Era", 
        start: 1980, 
        end: 1990, 
        className: "expert-systems",
        color: "#FFA500" 
    },
    { 
        name: "Second AI Winter", 
        start: 1990, 
        end: 2000, 
        className: "second-winter",
        color: "#00008B" 
    }
];

let currentEventIndex = 0;
let filteredEvents = [];
let yearSortedEvents = [];

function renderTimeline() {
    // Use the global 'events' variable without 'window.'
    if (!events || events.length === 0) {
        console.error('No events loaded');
        document.getElementById('timeline-content').innerHTML = '<p style="text-align: center; padding: 20px;">No events to display. Please check data loading.</p>';
        return;
    }

    const selectedCategory = document.getElementById('categoryFilter').value;
    const container = document.getElementById('timeline-content');
    container.innerHTML = '';

    // Filter events based on category and year range
    let eventsInRange = events.filter(event => event.year >= 1900 && event.year <= 2000);
    
    console.log('Events in range:', eventsInRange.length); // Debug log
    
    filteredEvents = eventsInRange.filter(event => {
        if (selectedCategory === 'all') return true;
        if (selectedCategory === 'NeuralNets') return event.NeuralNets;
        if (selectedCategory === 'SymbolicAI') return event.SymbolicAI;
        if (selectedCategory === 'GenerativeAI') return event.GenerativeAI;
        if (selectedCategory === 'NLP') return event.NLP;
        if (selectedCategory === 'ImageProcessing') return event.ImageProcessing;
        if (selectedCategory === 'FoundationalIssues') return event.FoundationalIssues;
        if (selectedCategory === 'Milestones') return event.Milestones;
        if (selectedCategory === 'TechnologicalAdvancements') return event.TechnologicalAdvancements;
        if (selectedCategory === 'Hardware') return event.Hardware;
        return true;
    });

    // Sort events by year and priority
    yearSortedEvents = [...filteredEvents].sort((a, b) => {
        if (a.year !== b.year) return a.year - b.year;
        return b.priority - a.priority;
    });

    console.log('Filtered events:', yearSortedEvents.length); // Debug log

    // Group events by era
    eras.forEach(era => {
        const eraEvents = yearSortedEvents.filter(e => e.year >= era.start && e.year <= era.end);
        if (eraEvents.length === 0 && selectedCategory !== 'all') return;

        const eraSection = createEraSection(era, eraEvents);
        container.appendChild(eraSection);
    });
}

function createEraSection(era, eraEvents) {
    const section = document.createElement('div');
    section.className = 'era-section';

    const header = document.createElement('div');
    header.className = `era-header ${era.className}`;
    header.innerHTML = `
        <div class="expand-btn">+</div>
        <div class="era-title">${era.name}</div>
        <div class="era-years">${era.start} - ${era.end} (${eraEvents.length} events)</div>
    `;

    const content = document.createElement('div');
    content.className = 'era-content';

    // Group events by year within the era
    const yearGroups = groupEventsByYear(eraEvents);
    
    for (const [year, yearEvents] of Object.entries(yearGroups)) {
        const yearGroup = createYearGroup(year, yearEvents);
        content.appendChild(yearGroup);
    }

    header.addEventListener('click', () => toggleExpand(header, content));

    section.appendChild(header);
    section.appendChild(content);

    // Auto-expand first era
    const container = document.getElementById('timeline-content');
    if (container && container.children.length === 0) {
        setTimeout(() => toggleExpand(header, content), 100);
    }

    return section;
}

function groupEventsByYear(events) {
    const groups = {};
    events.forEach(event => {
        if (!groups[event.year]) {
            groups[event.year] = [];
        }
        groups[event.year].push(event);
    });
    return groups;
}

function createYearGroup(year, yearEvents) {
    const group = document.createElement('div');
    group.className = 'year-group';

    const yearHeader = document.createElement('div');
    yearHeader.className = 'year-header';
    yearHeader.innerHTML = `
        <div class="year-expand-btn">+</div>
        <div class="year-label">${year}</div>
        <div class="event-count">(${yearEvents.length} event${yearEvents.length > 1 ? 's' : ''})</div>
    `;

    const eventsList = document.createElement('div');
    eventsList.className = 'events-list';

    yearEvents.forEach(event => {
        const eventItem = createEventItem(event);
        eventsList.appendChild(eventItem);
    });

    yearHeader.addEventListener('click', () => toggleYearExpand(yearHeader, eventsList));

    group.appendChild(yearHeader);
    group.appendChild(eventsList);

    return group;
}

function createEventItem(event) {
    const item = document.createElement('div');
    item.className = 'event-item';
    item.innerHTML = `
        <div class="event-title">${event.short}</div>
        <div class="event-description">${event.long}</div>
    `;

    item.addEventListener('click', () => showModal(event));

    return item;
}

function toggleExpand(header, content) {
    const btn = header.querySelector('.expand-btn');
    const isExpanded = content.classList.contains('expanded');
    
    if (isExpanded) {
        content.classList.remove('expanded');
        btn.textContent = '+';
    } else {
        content.classList.add('expanded');
        btn.textContent = '−';
    }
}

function toggleYearExpand(header, eventsList) {
    const btn = header.querySelector('.year-expand-btn');
    const isExpanded = eventsList.classList.contains('expanded');
    
    if (isExpanded) {
        eventsList.classList.remove('expanded');
        btn.textContent = '+';
    } else {
        eventsList.classList.add('expanded');
        btn.textContent = '−';
    }
}

function showModal(event) {
    currentEventIndex = yearSortedEvents.findIndex(e => 
        e.year === event.year && e.short === event.short
    );
    
    const modalContent = document.getElementById('modal-content');
    
    modalContent.innerHTML = `
        <h3>${event.year} - ${event.short}</h3>
        <p>${event.description}</p>
        ${event.image ? `<img src="images/${event.image}" alt="${event.short}">` : ''}
        ${event.link ? `<p><a href="${event.link}" target="_blank">Learn More →</a></p>` : ''}
    `;
    
    document.getElementById('modal').style.display = 'block';
    document.querySelector('.modal-overlay').style.display = 'block';
}

function hideModal() {
    document.getElementById('modal').style.display = 'none';
    document.querySelector('.modal-overlay').style.display = 'none';
}

function navigateEvent(direction) {
    currentEventIndex += direction;
    if (currentEventIndex < 0) {
        currentEventIndex = yearSortedEvents.length - 1;
    } else if (currentEventIndex >= yearSortedEvents.length) {
        currentEventIndex = 0;
    }
    showModal(yearSortedEvents[currentEventIndex]);
}

// Event listeners - Set up after DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Category filter
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', renderTimeline);
    }

    // Navigation buttons
    const prevButton = document.getElementById('prev-event');
    if (prevButton) {
        prevButton.addEventListener('click', (e) => {
            e.stopPropagation();
            navigateEvent(-1);
        });
    }

    const nextButton = document.getElementById('next-event');
    if (nextButton) {
        nextButton.addEventListener('click', (e) => {
            e.stopPropagation();
            navigateEvent(1);
        });
    }

    // Modal close on overlay click
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-overlay') || 
            e.target.classList.contains('close-modal')) {
            hideModal();
        }
    });

    // Initialize the timeline
    initializePage();
});