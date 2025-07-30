// timeline-enhanced.js
async function initializePage() {
    await fetchAllData();
    renderTimeline();
}

const eras = [
    { name: "Golden Age", start: 1956, end: 1974, color: "#FFD700" },
    { name: "First AI Winter", start: 1974, end: 1980, color: "#ADD8E6" },
    { name: "Expert Systems Era", start: 1980, end: 1990, color: "#FFA500" },
    { name: "Second AI Winter", start: 1990, end: 2000, color: "#00008B" }
];

const timeline = document.getElementById('timeline');
const eraContainer = document.getElementById('eras');

let zoomLevel = 3;
let currentEventIndex = 0;
let yearSortedEvents = [];

// Define collapsible periods
const collapsiblePeriods = [
    { start: 1900, end: 1920, collapsed: false },
    { start: 1920, end: 1940, collapsed: false },
    { start: 1940, end: 1950, collapsed: false },
    { start: 1950, end: 1960, collapsed: false },
    { start: 1960, end: 1970, collapsed: false },
    { start: 1970, end: 1980, collapsed: false },
    { start: 1980, end: 1990, collapsed: false },
    { start: 1990, end: 2000, collapsed: false }
];

const modal = document.createElement('div');
modal.classList.add('modal');
modal.style.position = 'absolute';
modal.style.right = '5%';
modal.style.top = '300px';
modal.style.width = '30%';
modal.style.minWidth = '150px';
modal.style.background = 'white';
modal.style.padding = '10px';
modal.style.boxShadow = '2px 2px 10px rgba(0, 0, 0, 0.2)';
modal.style.borderRadius = '10px';
modal.style.border = '1px solid #ccc';
modal.style.display = 'none';
modal.style.zIndex = '1000';
modal.style.maxHeight = '60%'; 
modal.style.overflowY = 'auto';
document.body.appendChild(modal);

function showModal(event) {
    currentEventIndex = yearSortedEvents2.findIndex(e => e.year === event.year && e.short === event.short);
    modal.innerHTML = `
        <button id="prev-event" style="float: left;">&#9664;</button>
        <button id="next-event" style="float: right;">&#9654;</button>
        <h3>${event.year}</h3>
        <p>${event.description}</p>
    `;
    if (event.image) {
        modal.innerHTML += `<img src="images/${event.image}" style="width:100%">`;
    }
    if (event.link) {
        modal.innerHTML += `<p><a href="${event.link}" target="_blank">More Info</a></p>`;
    }
    modal.style.display = 'block';

    document.getElementById("prev-event").addEventListener("click", (e) => {
        e.stopPropagation();
        navigateEvent(-1)
    });
    document.getElementById("next-event").addEventListener('click', (e) => {
        e.stopPropagation();
        navigateEvent(1);
    });
}

function navigateEvent(direction) {
    currentEventIndex += direction;
    if (currentEventIndex < 0) {
        currentEventIndex = yearSortedEvents2.length - 1;
    } else if (currentEventIndex >= yearSortedEvents2.length) {
        currentEventIndex = 0;
    }
    showModal(yearSortedEvents2[currentEventIndex]);
}

function hideModal() {
    modal.style.display = 'none';
}

document.addEventListener('click', (e) => {
    if (!modal.contains(e.target) && !e.target.classList.contains('event')) {
        hideModal();
    }
});

document.getElementById('categoryFilter').addEventListener('change', renderTimeline);

// Add expand all/collapse all functionality
document.addEventListener('DOMContentLoaded', function() {
    const expandAllBtn = document.getElementById('expandAllBtn');
    const collapseAllBtn = document.getElementById('collapseAllBtn');
    
    if (expandAllBtn) {
        expandAllBtn.addEventListener('click', function() {
            collapsiblePeriods.forEach(period => {
                period.collapsed = false;
            });
            renderTimeline();
        });
    }
    
    if (collapseAllBtn) {
        collapseAllBtn.addEventListener('click', function() {
            collapsiblePeriods.forEach(period => {
                period.collapsed = true;
            });
            renderTimeline();
        });
    }
});

function renderTimeline() {
    const selectedCategory = document.getElementById('categoryFilter').value;
    const timeline = document.getElementById('timeline');
    const eraContainer = document.getElementById('eras');
    timeline.innerHTML = '';
    eraContainer.innerHTML = '';
    
    let filteredEvents = events.filter(event => {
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
    
    yearSortedEvents = [...filteredEvents].sort((a, b) => a.year - b.year);
    yearSortedEvents2 = [...yearSortedEvents].filter(event => event.year > 1899 && event.year < 2001);

    // Render eras
    eras.forEach(era => {
        const eraElement = document.createElement('div');
        eraElement.classList.add('era');
        const eraTop = calculatePosition(era.start);
        const eraHeight = calculatePosition(era.end) - eraTop;
        eraElement.style.top = `${eraTop}px`;
        eraElement.style.height = `${eraHeight}px`;
        eraElement.style.backgroundColor = era.color;
        eraElement.style.width = '80%';
        eraElement.style.position = 'absolute';
        eraElement.innerText = `${era.name} (${era.start}-${era.end})`;
        eraContainer.appendChild(eraElement);
    });

    // Render year labels and collapse controls
    let currentPosition = 0;
    
    collapsiblePeriods.forEach((period, index) => {
        // Add collapse/expand button
        const controlBtn = document.createElement('div');
        controlBtn.className = 'period-control';
        controlBtn.style.position = 'absolute';
        controlBtn.style.left = '-13px';
        controlBtn.style.top = `${currentPosition}px`;
        controlBtn.style.width = '25px';
        controlBtn.style.height = '25px';
        controlBtn.style.borderRadius = '50%';
        controlBtn.style.border = '2px solid #666';
        controlBtn.style.background = 'white';
        controlBtn.style.cursor = 'pointer';
        controlBtn.style.display = 'flex';
        controlBtn.style.alignItems = 'center';
        controlBtn.style.justifyContent = 'center';
        controlBtn.style.fontWeight = 'bold';
        controlBtn.style.fontSize = '16px';
        controlBtn.style.zIndex = '100';
        controlBtn.textContent = period.collapsed ? '+' : '−';
        
        controlBtn.onclick = () => {
            period.collapsed = !period.collapsed;
            renderTimeline();
        };
        
        timeline.appendChild(controlBtn);
        
        if (period.collapsed) {
            // Show collapsed view
            const periodLabel = document.createElement('div');
            periodLabel.className = 'year-label';
            periodLabel.style.top = `${currentPosition}px`;
            periodLabel.style.left = '10px';
            periodLabel.style.fontSize = '12px';
            periodLabel.style.fontStyle = 'italic';
            periodLabel.innerText = `${period.start}-${period.end}`;
            timeline.appendChild(periodLabel);
            currentPosition += 30;
        } else {
            // Show expanded years
            for (let year = period.start; year <= period.end; year += 5) {
                const yearLabel = document.createElement('div');
                yearLabel.classList.add('year-label');
                yearLabel.style.top = `${currentPosition}px`;
                yearLabel.innerText = year;
                timeline.appendChild(yearLabel);
                currentPosition += 50;
            }
        }
    });

    // Render events
    filteredEvents = filteredEvents.filter(event => event.year > 1900 && event.year < 2001);
    let occupiedPositions = [];
    filteredEvents.sort((a, b) => b.priority - a.priority);
    
    filteredEvents.forEach(event => {
        // Check if event is in a collapsed period
        const period = collapsiblePeriods.find(p => event.year >= p.start && event.year <= p.end);
        if (period && period.collapsed) return; // Skip events in collapsed periods
        
        const eventElement = document.createElement('div');
        eventElement.classList.add('event');
        eventElement.style.top = `${calculatePosition(event.year)}px`;
        
        let leftOffset = 20;
        let eventTop = calculatePosition(event.year);
        let maxOffset = 400;
        let spacing = 70;
        
        while (occupiedPositions.some(pos => Math.abs(pos.top - eventTop) < spacing && pos.left === leftOffset) && leftOffset < maxOffset) {
            leftOffset += 300;
        }
        
        if (leftOffset < maxOffset || zoomLevel > 7) {
            occupiedPositions.push({ top: eventTop, left: leftOffset });
            eventElement.style.left = `${leftOffset}px`;
            eventElement.innerHTML = `<strong>${event.year}</strong><br>${event.short}`;
            
            eventElement.addEventListener('mouseover', () => {
                eventElement.innerHTML = `<strong>${event.year}</strong><br>${event.long}`;
            });
            
            eventElement.addEventListener('mouseout', () => {
                eventElement.innerHTML = `<strong>${event.year}</strong><br>${event.short}`;
            });
            
            eventElement.addEventListener('click', () => {
                showModal(event);
            });
            
            timeline.appendChild(eventElement);
        }
    });
    
    // Show first event modal
    if (yearSortedEvents2.length > 0) {
        showModal(yearSortedEvents2[0]);
    }
    
    // Set timeline height
    const totalHeight = currentPosition + 100;
    timeline.style.height = `${totalHeight}px`;
    eraContainer.style.height = `${totalHeight}px`;
}

function calculatePosition(year) {
    let position = 0;
    
    for (const period of collapsiblePeriods) {
        if (year < period.start) {
            // Year is before this period
            return position + (year - 1900) * 10;
        }
        
        if (year >= period.start && year <= period.end) {
            // Year is within this period
            if (period.collapsed) {
                return position + 15; // Middle of collapsed period
            } else {
                const yearsSinceStart = Math.floor((year - period.start) / 5);
                return position + yearsSinceStart * 50 + ((year - period.start) % 5) * 10;
            }
        }
        
        // Add this period's height to position
        if (period.collapsed) {
            position += 30;
        } else {
            const years = Math.floor((period.end - period.start) / 5) + 1;
            position += years * 50;
        }
    }
    
    return position;
}

initializePage();