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
let zoomTarget = 1;
let zoomStep = 0.1;
let currentEventIndex = 0;
let yearSortedEvents = [];
const minZoom = 0.45;
const maxZoom = 10;

const modal = document.createElement('div');
modal.classList.add('modal');
modal.style.position = 'absolute';
modal.style.right = '5%';
modal.style.top = '300px';
modal.style.transform = '';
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
    yearSortedEvents2 = [...yearSortedEvents].filter(event => event.year > 1899);
    yearSortedEvents2 = [...yearSortedEvents2].filter(event => event.year < 2001);

    eras.forEach(era => {
        const eraElement = document.createElement('div');
        eraElement.classList.add('era');
        eraElement.style.top = `${(era.start - 1900) * 10 * zoomLevel}px`;
        eraElement.style.height = `${(era.end - era.start) * 10 * zoomLevel}px`;
        eraElement.style.backgroundColor = era.color;
        eraElement.style.width = '80%';
        eraElement.style.position = 'absolute';
        eraElement.innerText = `${era.name} (${era.start}-${era.end})`;
        eraContainer.appendChild(eraElement);
    });

    for (let year = 1900; year <= 2000; year += 5) {
        const yearLabel = document.createElement('div');
        yearLabel.classList.add('year-label');
        yearLabel.style.top = `${(year - 1900) * 10 * zoomLevel}px`;
        yearLabel.innerText = year;
        timeline.appendChild(yearLabel);
    }

    filteredEvents = filteredEvents.filter(event => event.year > 1900);
    filteredEvents = filteredEvents.filter(event => event.year < 2001);
    let occupiedPositions = [];
    filteredEvents.sort((a, b) => b.priority - a.priority);
    
    filteredEvents.forEach(event => {
        const eventElement = document.createElement('div');
        eventElement.classList.add('event');
        eventElement.style.top = `${(event.year - 1900) * 10 * zoomLevel}px`;
        
        let leftOffset = 20;
        let eventTop = (event.year - 1900) * 10 * zoomLevel;
        let maxOffset = 400;
        let spacing = 70;
        
        while (occupiedPositions.some(pos => Math.abs(pos.top - eventTop) < spacing && pos.left === leftOffset) && leftOffset < maxOffset) {
            leftOffset += 300;
        }
        
        if (leftOffset < maxOffset || zoomLevel > 7) {
            occupiedPositions.push({ top: eventTop, left: leftOffset });
            eventElement.style.left = `${leftOffset}px`;
            eventElement.innerHTML = `<strong>${event.year}</strong><br>${zoomLevel > 5 ? event.long : event.short}`;
            
            eventElement.addEventListener('mouseover', () => {
                eventElement.innerHTML = `<strong>${event.year}</strong><br>${event.long}`;
            });
            
            eventElement.addEventListener('mouseout', () => {
                eventElement.innerHTML = `<strong>${event.year}</strong><br>${zoomLevel > 5 ? event.long : event.short}`;
            });
            
            eventElement.addEventListener('click', () => {
                showModal(event);
            });
            
            timeline.appendChild(eventElement);
        }
    });
    showModal(yearSortedEvents2[0]);
    const startYear = 1900;
    const endYear = 2000;
    const totalYears = endYear - startYear;
    const dynamicHeight = totalYears * 10.1 * zoomLevel;

    timeline.style.height = `${dynamicHeight}px`;
    eraContainer.style.height = `${dynamicHeight}px`;
}

function animateZoom() {
    if (Math.abs(zoomLevel - zoomTarget) > 0.01) {
        zoomLevel += (zoomTarget - zoomLevel) * 0.2;
        renderTimeline();
        requestAnimationFrame(animateZoom);
    }
}

function zoomIn() { 
    zoomTarget = Math.min(zoomTarget * 1.2, maxZoom);
    animateZoom();
}

function zoomOut() { 
    zoomTarget = Math.max(zoomTarget / 1.2, minZoom);
    animateZoom();
}

// Create styles for zoom control
const zoomStyles = document.createElement('style');
zoomStyles.textContent = `
    .zoom-control-container {
        position: fixed;
        bottom: 20px;
        left: 85%;
        transform: translateX(-50%);
        background: rgba(0, 0, 0, 0.8);
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border-radius: 25px;
        padding: 12px 20px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
        border: 1px solid rgba(255, 255, 255, 0.1);
        display: flex;
        align-items: center;
        gap: 12px;
        transition: all 0.3s ease;
    }

    .zoom-control-container:hover {
        background: rgba(0, 0, 0, 0.9);
        box-shadow: 0 6px 25px rgba(0, 0, 0, 0.4);
    }

    .zoom-icon {
        width: 16px;
        height: 16px;
        opacity: 0.6;
        cursor: pointer;
        transition: opacity 0.2s;
    }

    .zoom-icon:hover {
        opacity: 1;
    }

    .zoom-slider {
        width: 150px;
        height: 4px;
        -webkit-appearance: none;
        appearance: none;
        background: rgba(255, 255, 255, 0.2);
        border-radius: 2px;
        outline: none;
        cursor: pointer;
        transition: background 0.2s;
    }

    .zoom-slider:hover {
        background: rgba(255, 255, 255, 0.3);
    }

    .zoom-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 16px;
        height: 16px;
        background: #ffffff;
        border-radius: 50%;
        cursor: grab;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
        transition: transform 0.2s, box-shadow 0.2s;
    }

    .zoom-slider::-webkit-slider-thumb:hover {
        transform: scale(1.2);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
    }

    .zoom-slider::-webkit-slider-thumb:active {
        cursor: grabbing;
        transform: scale(1.1);
    }

    .zoom-slider::-moz-range-thumb {
        width: 16px;
        height: 16px;
        background: #ffffff;
        border-radius: 50%;
        border: none;
        cursor: grab;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
        transition: transform 0.2s, box-shadow 0.2s;
    }

    .zoom-slider::-moz-range-thumb:hover {
        transform: scale(1.2);
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.5);
    }

    .zoom-slider::-moz-range-thumb:active {
        cursor: grabbing;
        transform: scale(1.1);
    }

    .zoom-value {
        min-width: 45px;
        text-align: center;
        font-size: 12px;
        color: rgba(255, 255, 255, 0.8);
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    }
`;
document.head.appendChild(zoomStyles);

// Create container
const zoomContainer = document.createElement('div');
zoomContainer.className = 'zoom-control-container';

// Create zoom out icon
const zoomOutIcon = document.createElement('svg');
zoomOutIcon.className = 'zoom-icon';
zoomOutIcon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.35-4.35"></path><path d="M8 11h6"></path></svg>';
zoomOutIcon.style.color = 'white';

// Create zoom slider
const zoomSlider = document.createElement('input');
zoomSlider.className = 'zoom-slider';
zoomSlider.type = 'range';
zoomSlider.min = minZoom;
zoomSlider.max = maxZoom;
zoomSlider.step = zoomStep;
zoomSlider.value = zoomLevel;

// Create zoom in icon
const zoomInIcon = document.createElement('svg');
zoomInIcon.className = 'zoom-icon';
zoomInIcon.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.35-4.35"></path><path d="M11 8v6"></path><path d="M8 11h6"></path></svg>';
zoomInIcon.style.color = 'white';

// Create zoom value display
const zoomValue = document.createElement('div');
zoomValue.className = 'zoom-value';
zoomValue.textContent = `${Math.round(zoomLevel * 100/10)}%`;

// Add event listeners
zoomSlider.addEventListener('input', (e) => {
    zoomTarget = parseFloat(e.target.value);
    animateZoom();
    zoomValue.textContent = `${Math.round(zoomTarget * 100/10)}%`;
});

zoomOutIcon.addEventListener('click', () => {
    const newValue = Math.max(parseFloat(zoomSlider.value) - parseFloat(zoomStep), parseFloat(minZoom));
    zoomSlider.value = newValue;
    zoomTarget = newValue;
    animateZoom();
    zoomValue.textContent = `${Math.round(newValue * 100/10)}%`;
});

zoomInIcon.addEventListener('click', () => {
    const newValue = Math.min(parseFloat(zoomSlider.value) + parseFloat(zoomStep), parseFloat(maxZoom));
    zoomSlider.value = newValue;
    zoomTarget = newValue;
    animateZoom();
    zoomValue.textContent = `${Math.round(newValue * 100/10)}%`;
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey) {
        if (e.key === '=' || e.key === '+') {
            e.preventDefault();
            zoomInIcon.click();
        } else if (e.key === '-') {
            e.preventDefault();
            zoomOutIcon.click();
        } else if (e.key === '0') {
            e.preventDefault();
            zoomSlider.value = 1;
            zoomTarget = 1;
            animateZoom();
            zoomValue.textContent = '100%';
        }
    }
});

// Assemble and append
zoomContainer.appendChild(zoomOutIcon);
zoomContainer.appendChild(zoomSlider);
zoomContainer.appendChild(zoomInIcon);
zoomContainer.appendChild(zoomValue);
document.body.appendChild(zoomContainer);



initializePage();