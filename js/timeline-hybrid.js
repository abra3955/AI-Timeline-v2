// timeline-hybrid.js
async function initializePage() {
    const spinner = document.getElementById('spinner');
    if (spinner) spinner.style.display = 'block';
    
    try {
        await fetchAllData();
        console.log('Events loaded:', events ? events.length : 0);
        renderTimeline();
        renderVisualTimeline();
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
let activeConnections = [];

function renderVisualTimeline() {
    const visualTimeline = document.getElementById('visual-timeline');
    const startYear = 1900;
    const endYear = 2000;
    
    // Clear existing content
    visualTimeline.innerHTML = '';
    
    // Create year markers
    for (let year = startYear; year <= endYear; year += 5) {
        const yearMarker = document.createElement('div');
        yearMarker.className = 'year-marker';
        yearMarker.style.top = `${(year - startYear) * 10}px`;
        yearMarker.innerHTML = `<span>${year}</span>`;
        visualTimeline.appendChild(yearMarker);
    }
    
    // Create era backgrounds
    eras.forEach(era => {
        const eraBlock = document.createElement('div');
        eraBlock.className = 'era-block';
        eraBlock.style.top = `${(era.start - startYear) * 10}px`;
        eraBlock.style.height = `${(era.end - era.start) * 10}px`;
        eraBlock.style.backgroundColor = era.color + '30';
        eraBlock.title = era.name;
        visualTimeline.appendChild(eraBlock);
    });
    
    // Create mini event indicators
    const eventsInRange = events.filter(event => event.year >= startYear && event.year <= endYear);
    eventsInRange.forEach(event => {
        const indicator = document.createElement('div');
        indicator.className = 'event-indicator';
        indicator.style.top = `${(event.year - startYear) * 10 - 4}px`;
        indicator.setAttribute('data-year', event.year);
        indicator.setAttribute('data-event', event.short);
        indicator.title = `${event.year}: ${event.short}`;
        
        // Color based on priority
        if (event.priority >= 9) {
            indicator.classList.add('high-priority');
        } else if (event.priority >= 6) {
            indicator.classList.add('medium-priority');
        }
        
        visualTimeline.appendChild(indicator);
    });
}

function renderTimeline() {
    if (!events || events.length === 0) {
        console.error('No events loaded');
        document.getElementById('timeline-content').innerHTML = '<p style="text-align: center; padding: 20px;">No events to display.</p>';
        return;
    }

    const selectedCategory = document.getElementById('categoryFilter').value;
    const container = document.getElementById('timeline-content');
    container.innerHTML = '';

    let eventsInRange = events.filter(event => event.year >= 1900 && event.year <= 2000);
    
    filteredEvents = eventsInRange.filter(event => {
        if (selectedCategory === 'all') return true;
        return event[selectedCategory] === true;
    });

    yearSortedEvents = [...filteredEvents].sort((a, b) => {
        if (a.year !== b.year) return a.year - b.year;
        return b.priority - a.priority;
    });

    eras.forEach(era => {
        const eraEvents = yearSortedEvents.filter(e => e.year >= era.start && e.year <= era.end);
        if (eraEvents.length === 0 && selectedCategory !== 'all') return;

        const eraSection = createEraSection(era, eraEvents);
        container.appendChild(eraSection);
    });

    // Update visual indicators based on filter
    updateVisualIndicators();
}

function updateVisualIndicators() {
    const indicators = document.querySelectorAll('.event-indicator');
    indicators.forEach(indicator => {
        const year = parseInt(indicator.getAttribute('data-year'));
        const eventName = indicator.getAttribute('data-event');
        const isVisible = yearSortedEvents.some(e => e.year === year && e.short === eventName);
        indicator.style.opacity = isVisible ? '1' : '0.2';
    });
}

function createEraSection(era, eraEvents) {
    const section = document.createElement('div');
    section.className = 'era-section';
    section.setAttribute('data-era-start', era.start);
    section.setAttribute('data-era-end', era.end);

    const header = document.createElement('div');
    header.className = `era-header ${era.className}`;
    header.innerHTML = `
        <div class="expand-btn">+</div>
        <div class="era-title">${era.name}</div>
        <div class="era-years">${era.start} - ${era.end} (${eraEvents.length} events)</div>
    `;

    const content = document.createElement('div');
    content.className = 'era-content';

    const yearGroups = groupEventsByYear(eraEvents);
    
    for (const [year, yearEvents] of Object.entries(yearGroups)) {
        const yearGroup = createYearGroup(year, yearEvents);
        content.appendChild(yearGroup);
    }

    header.addEventListener('click', () => toggleExpand(header, content, section));

    section.appendChild(header);
    section.appendChild(content);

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
    group.setAttribute('data-year', year);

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

    yearHeader.addEventListener('click', () => toggleYearExpand(yearHeader, eventsList, year));

    group.appendChild(yearHeader);
    group.appendChild(eventsList);

    return group;
}

function createEventItem(event) {
    const item = document.createElement('div');
    item.className = 'event-item';
    item.setAttribute('data-year', event.year);
    item.setAttribute('data-event', event.short);
    item.innerHTML = `
        <div class="event-title">${event.short}</div>
        <div class="event-description">${event.long}</div>
    `;

    item.addEventListener('click', () => showModal(event));

    return item;
}

function toggleExpand(header, content, section) {
    const btn = header.querySelector('.expand-btn');
    const isExpanded = content.classList.contains('expanded');
    
    if (isExpanded) {
        content.classList.remove('expanded');
        btn.textContent = '+';
        clearConnections();
    } else {
        content.classList.add('expanded');
        btn.textContent = '−';
        // Draw connections after animation completes
        setTimeout(() => drawEraConnections(section), 300);
    }
}

function toggleYearExpand(header, eventsList, year) {
    const btn = header.querySelector('.year-expand-btn');
    const isExpanded = eventsList.classList.contains('expanded');
    
    if (isExpanded) {
        eventsList.classList.remove('expanded');
        btn.textContent = '+';
        clearConnections();
    } else {
        eventsList.classList.add('expanded');
        btn.textContent = '−';
        // Draw connections after animation completes
        setTimeout(() => drawYearConnections(year), 300);
    }
}

function drawEraConnections(eraSection) {
    clearConnections();
    const startYear = parseInt(eraSection.getAttribute('data-era-start'));
    const endYear = parseInt(eraSection.getAttribute('data-era-end'));
    
    const canvas = document.getElementById('connection-canvas');
    const ctx = canvas.getContext('2d');
    const container = document.querySelector('.hybrid-timeline-container');
    
    // Set canvas size
    canvas.width = container.offsetWidth;
    canvas.height = container.offsetHeight;
    
    // Draw era highlight on visual timeline
    const visualTimeline = document.getElementById('visual-timeline');
    const timelineRect = visualTimeline.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    
    const startY = (startYear - 1900) * 10 + (timelineRect.top - containerRect.top);
    const endY = (endYear - 1900) * 10 + (timelineRect.top - containerRect.top);
    
    ctx.strokeStyle = '#4b6cb7';
    ctx.lineWidth = 3;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(timelineRect.left - containerRect.left + 40, startY);
    ctx.lineTo(timelineRect.left - containerRect.left + 40, endY);
    ctx.stroke();
}

function drawYearConnections(year) {
    clearConnections();
    const canvas = document.getElementById('connection-canvas');
    const ctx = canvas.getContext('2d');
    const container = document.querySelector('.hybrid-timeline-container');
    
    canvas.width = container.offsetWidth;
    canvas.height = container.offsetHeight;
    
    const visualTimeline = document.getElementById('visual-timeline');
    const timelineRect = visualTimeline.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();
    
    // Find the year group element
    const yearGroup = document.querySelector(`.year-group[data-year="${year}"]`);
    if (!yearGroup) return;
    
    const yearRect = yearGroup.getBoundingClientRect();
    const yearY = (parseInt(year) - 1900) * 10 + (timelineRect.top - containerRect.top);
    
    // Draw connection line
    ctx.strokeStyle = '#ff7f50';
    ctx.lineWidth = 2;
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(timelineRect.left - containerRect.left + 45, yearY);
    ctx.lineTo(yearRect.left - containerRect.left - 10, yearRect.top - containerRect.top + yearRect.height / 2);
    ctx.stroke();
    
    // Draw circle at timeline
    ctx.fillStyle = '#ff7f50';
    ctx.beginPath();
    ctx.arc(timelineRect.left - containerRect.left + 45, yearY, 5, 0, 2 * Math.PI);
    ctx.fill();
}

function clearConnections() {
    const canvas = document.getElementById('connection-canvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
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
    
    // Highlight the event on visual timeline
    highlightEventOnTimeline(event.year, event.short);
}

function highlightEventOnTimeline(year, eventName) {
    // Remove previous highlights
    document.querySelectorAll('.event-indicator.highlighted').forEach(el => {
        el.classList.remove('highlighted');
    });
    
    // Find and highlight the specific event
    const indicators = document.querySelectorAll('.event-indicator');
    indicators.forEach(indicator => {
        if (parseInt(indicator.getAttribute('data-year')) === year && 
            indicator.getAttribute('data-event') === eventName) {
            indicator.classList.add('highlighted');
        }
    });
}

function hideModal() {
    document.getElementById('modal').style.display = 'none';
    document.querySelector('.modal-overlay').style.display = 'none';
    
    // Remove highlight
    document.querySelectorAll('.event-indicator.highlighted').forEach(el => {
        el.classList.remove('highlighted');
    });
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

// Event listeners
document.addEventListener('DOMContentLoaded', function() {
    const categoryFilter = document.getElementById('categoryFilter');
    if (categoryFilter) {
        categoryFilter.addEventListener('change', renderTimeline);
    }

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

    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal-overlay') || 
            e.target.classList.contains('close-modal')) {
            hideModal();
        }
    });

    // Handle window resize
    window.addEventListener('resize', () => {
        clearConnections();
    });

    initializePage();
});