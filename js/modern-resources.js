// js/modern-resources.js - Dynamic resource loading and filtering

let currentFilter = 'all';
let allResources = [];

async function initializePage() {
    await fetchAllData();
    allResources = resources || [];
    renderResources();
    setupEventListeners();
}

function getResourceType(resource) {
    // Determine resource type based on embed link or title
    if (resource.embedLink && resource.embedLink.includes('youtube')) {
        return 'video';
    } else if (resource.title.toLowerCase().includes('interactive') || 
               resource.title.toLowerCase().includes('playground')) {
        return 'interactive';
    } else if (resource.title.toLowerCase().includes('course') || 
               resource.title.toLowerCase().includes('tutorial')) {
        return 'course';
    } else {
        return 'article';
    }
}

function getResourceIcon(type) {
    const icons = {
        video: '🎥',
        interactive: '🎮',
        article: '📄',
        course: '🎓'
    };
    return icons[type] || '📚';
}

function renderResources() {
    const container = document.getElementById('resources-container');
    container.innerHTML = '';
    
    // Filter resources based on current filter
    const filteredResources = currentFilter === 'all' 
        ? allResources 
        : allResources.filter(resource => getResourceType(resource) === currentFilter);
    
    if (filteredResources.length === 0) {
        container.innerHTML = `
            <div class="no-resources">
                <p>No resources found for this category.</p>
            </div>
        `;
        return;
    }
    
    // Create resource cards
    filteredResources.forEach((resource, index) => {
        const card = createResourceCard(resource, index);
        container.appendChild(card);
    });
}

function createResourceCard(resource, index) {
    const type = getResourceType(resource);
    const icon = getResourceIcon(type);
    
    const card = document.createElement('div');
    card.className = 'resource-card';
    card.style.animationDelay = `${index * 0.1}s`;
    
    // Create thumbnail
    let thumbnailContent = '';
    if (resource.embedLink) {
        // Extract YouTube ID and create thumbnail
        const youtubeId = extractYouTubeId(resource.embedLink);
        if (youtubeId) {
            thumbnailContent = `
                <img src="https://img.youtube.com/vi/${youtubeId}/maxresdefault.jpg" 
                     alt="${resource.title}" 
                     style="width: 100%; height: 100%; object-fit: cover;">
            `;
        } else {
            thumbnailContent = `<div class="resource-thumbnail-placeholder">${icon}</div>`;
        }
    } else {
        thumbnailContent = `<div class="resource-thumbnail-placeholder">${icon}</div>`;
    }
    
    card.innerHTML = `
        <div class="resource-type-badge ${type}">${type.charAt(0).toUpperCase() + type.slice(1)}</div>
        <div class="resource-thumbnail">
            ${thumbnailContent}
        </div>
        <div class="resource-content">
            <h3 class="resource-title">${resource.title}</h3>
            <p class="resource-description">${resource.description}</p>
            <div class="resource-footer">
                <a href="${resource.link}" target="_blank" class="resource-link">
                    View ${resource.linkName || 'Resource'} →
                </a>
                <div class="resource-meta">
                    <span>${icon}</span>
                </div>
            </div>
        </div>
    `;
    
    // Add click handler for embedded content
    if (resource.embedLink) {
        card.addEventListener('click', (e) => {
            if (!e.target.closest('a')) {
                showEmbeddedContent(resource);
            }
        });
        card.style.cursor = 'pointer';
    }
    
    return card;
}

function extractYouTubeId(url) {
    const match = url.match(/embed\/([^?]+)/);
    return match ? match[1] : null;
}

function showEmbeddedContent(resource) {
    // Create modal for embedded content
    const modal = document.createElement('div');
    modal.className = 'embed-modal';
    modal.innerHTML = `
        <div class="embed-modal-content">
            <button class="embed-close" onclick="this.parentElement.parentElement.remove()">×</button>
            <h3>${resource.title}</h3>
            <div class="embed-container">
                <iframe src="${resource.embedLink}" 
                        frameborder="0" 
                        allowfullscreen
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture">
                </iframe>
            </div>
        </div>
    `;
    document.body.appendChild(modal);
    
    // Add close on background click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });
}

function setupEventListeners() {
    // Filter buttons
    document.querySelectorAll('.filter-pill').forEach(button => {
        button.addEventListener('click', function() {
            // Update active state
            document.querySelectorAll('.filter-pill').forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Update filter and re-render
            currentFilter = this.getAttribute('data-filter');
            renderResources();
        });
    });
    
    // Newsletter form
    const newsletterForm = document.querySelector('.newsletter-form');
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const email = e.target.querySelector('.newsletter-input').value;
            
            // Show success message
            const successMessage = document.createElement('div');
            successMessage.className = 'newsletter-success';
            successMessage.textContent = 'Thank you for subscribing!';
            newsletterForm.appendChild(successMessage);
            
            // Reset form
            e.target.reset();
            
            // Remove message after 3 seconds
            setTimeout(() => {
                successMessage.remove();
            }, 3000);
        });
    }
}

// Add styles for embed modal
const modalStyles = `
<style>
.embed-modal {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.8);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
    animation: fadeIn 0.3s ease;
}

.embed-modal-content {
    background: white;
    border-radius: 20px;
    padding: 2rem;
    width: 90%;
    max-width: 900px;
    max-height: 90vh;
    overflow: auto;
    position: relative;
    animation: slideIn 0.3s ease;
}

.embed-close {
    position: absolute;
    top: 1rem;
    right: 1rem;
    width: 40px;
    height: 40px;
    border: none;
    background: #f0f0f0;
    border-radius: 50%;
    font-size: 24px;
    cursor: pointer;
    transition: all 0.3s ease;
}

.embed-close:hover {
    background: #e0e0e0;
    transform: rotate(90deg);
}

.embed-container {
    position: relative;
    padding-bottom: 56.25%;
    height: 0;
    overflow: hidden;
    margin-top: 1rem;
    border-radius: 10px;
}

.embed-container iframe {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    border-radius: 10px;
}

.newsletter-success {
    position: absolute;
    top: -3rem;
    left: 50%;
    transform: translateX(-50%);
    background: #2ecc71;
    color: white;
    padding: 1rem 2rem;
    border-radius: 50px;
    font-weight: 600;
    animation: slideDown 0.3s ease;
}

.no-resources {
    grid-column: 1 / -1;
    text-align: center;
    padding: 3rem;
    color: #999;
}

@keyframes fadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
}

@keyframes slideIn {
    from { transform: translateY(50px); opacity: 0; }
    to { transform: translateY(0); opacity: 1; }
}

@keyframes slideDown {
    from { transform: translateX(-50%) translateY(-20px); opacity: 0; }
    to { transform: translateX(-50%) translateY(0); opacity: 1; }
}
</style>
`;

// Add modal styles to head
document.head.insertAdjacentHTML('beforeend', modalStyles);

// Initialize page when DOM is loaded
document.addEventListener('DOMContentLoaded', initializePage);