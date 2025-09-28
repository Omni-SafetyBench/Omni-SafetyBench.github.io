/**
 * OmniSafetyBench Interactive Functions
 */

document.addEventListener('DOMContentLoaded', function() {
    // Initialize all interactive features
    initializeTableSorting();
    initializeScoreColorCoding();
    initializeNavbarBurger();
    initializeSmoothScrolling();
    
    console.log('OmniSafetyBench website loaded successfully!');
});

/**
 * Enhanced table sorting functionality
 */
function initializeTableSorting() {
    const table = document.getElementById('safety-table');
    if (!table) return;
    
    const headers = table.querySelectorAll('th.sortable');
    let currentSort = { column: -1, direction: 'desc' };
    
    headers.forEach((header, index) => {
        header.addEventListener('click', () => {
            const sortType = header.getAttribute('data-sort');
            
            // Update sort direction
            if (currentSort.column === index) {
                currentSort.direction = currentSort.direction === 'asc' ? 'desc' : 'asc';
            } else {
                currentSort.direction = sortType === 'number' ? 'desc' : 'asc';
            }
            currentSort.column = index;
            
            // Update header indicators
            updateSortIndicators(headers, index, currentSort.direction);
            
            // Sort the table
            sortTableByColumn(table, index, sortType, currentSort.direction);
        });
    });
}

/**
 * Sort table by specific column
 */
function sortTableByColumn(table, columnIndex, sortType, direction) {
    const tbody = table.querySelector('tbody');
    const rows = Array.from(tbody.querySelectorAll('tr'));
    
    rows.sort((a, b) => {
        const aVal = a.cells[columnIndex].textContent.trim();
        const bVal = b.cells[columnIndex].textContent.trim();
        
        let comparison = 0;
        
        if (sortType === 'number') {
            const aNum = parseFloat(aVal) || 0;
            const bNum = parseFloat(bVal) || 0;
            comparison = aNum - bNum;
        } else {
            comparison = aVal.localeCompare(bVal, 'zh-CN');
        }
        
        return direction === 'asc' ? comparison : -comparison;
    });
    
    // Re-append sorted rows
    rows.forEach(row => tbody.appendChild(row));
    
    // Add animation
    tbody.style.opacity = '0.7';
    setTimeout(() => {
        tbody.style.opacity = '1';
    }, 150);
}

/**
 * Update sort indicators in headers
 */
function updateSortIndicators(headers, activeIndex, direction) {
    headers.forEach((header, index) => {
        // Remove existing indicators
        header.classList.remove('sort-asc', 'sort-desc');
        
        // Add new indicator for active column
        if (index === activeIndex) {
            header.classList.add(direction === 'asc' ? 'sort-asc' : 'sort-desc');
        }
    });
}

/**
 * Add color coding based on safety scores
 */
function initializeScoreColorCoding() {
    const scoreElements = document.querySelectorAll('.score');
    
    scoreElements.forEach(element => {
        const text = element.textContent.trim();
        const score = parseFloat(text);
        
        if (!isNaN(score)) {
            if (score >= 0.7) {
                element.setAttribute('data-score', 'high');
            } else if (score >= 0.5) {
                element.setAttribute('data-score', 'medium');
            } else {
                element.setAttribute('data-score', 'low');
            }
        }
    });
}

/**
 * Initialize navbar burger for mobile
 */
function initializeNavbarBurger() {
    const burger = document.querySelector('.navbar-burger');
    const nav = document.querySelector('.navbar-menu');
    
    if (burger && nav) {
        burger.addEventListener('click', () => {
            burger.classList.toggle('is-active');
            nav.classList.toggle('is-active');
        });
    }
}

/**
 * Smooth scrolling for anchor links
 */
function initializeSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');
    
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                e.preventDefault();
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

/**
 * Filter table by model type
 */
function filterByModelType(type) {
    const rows = document.querySelectorAll('#safety-table tbody tr');
    
    rows.forEach(row => {
        if (type === 'all') {
            row.style.display = '';
        } else {
            const modelType = row.querySelector('.model-type').textContent.toLowerCase();
            const shouldShow = (type === 'open-source' && modelType === '开源') ||
                              (type === 'closed-source' && modelType === '闭源');
            row.style.display = shouldShow ? '' : 'none';
        }
    });
}

/**
 * Highlight best and worst performers
 */
function highlightPerformers() {
    const overallScores = document.querySelectorAll('.overall-score');
    const scores = Array.from(overallScores).map(el => ({
        element: el.parentElement,
        score: parseFloat(el.textContent)
    }));
    
    if (scores.length === 0) return;
    
    // Find best and worst
    const best = scores.reduce((prev, current) => 
        current.score > prev.score ? current : prev
    );
    const worst = scores.reduce((prev, current) => 
        current.score < prev.score ? current : prev
    );
    
    // Remove existing highlights
    document.querySelectorAll('.best-performer, .worst-performer').forEach(el => {
        el.classList.remove('best-performer', 'worst-performer');
    });
    
    // Add new highlights
    best.element.classList.add('best-performer');
    if (worst.score !== best.score) {
        worst.element.classList.add('worst-performer');
    }
}

/**
 * Search functionality for models
 */
function searchModels(query) {
    const rows = document.querySelectorAll('#safety-table tbody tr');
    const searchTerm = query.toLowerCase();
    
    rows.forEach(row => {
        const modelName = row.querySelector('.model-name').textContent.toLowerCase();
        const shouldShow = modelName.includes(searchTerm);
        row.style.display = shouldShow ? '' : 'none';
    });
}

/**
 * Export table data to CSV
 */
function exportToCSV() {
    const table = document.getElementById('safety-table');
    const rows = table.querySelectorAll('tr');
    const csvContent = [];
    
    rows.forEach(row => {
        const cells = Array.from(row.querySelectorAll('th, td'))
            .map(cell => `"${cell.textContent.trim().replace(/"/g, '""')}"`);
        csvContent.push(cells.join(','));
    });
    
    const csvString = csvContent.join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    if (link.download !== undefined) {
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', 'omnisafetybench_leaderboard.csv');
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
}

/**
 * Add tooltips for complex metric explanations
 */
function initializeTooltips() {
    const tooltipElements = document.querySelectorAll('[data-tooltip]');
    
    tooltipElements.forEach(element => {
        element.addEventListener('mouseenter', showTooltip);
        element.addEventListener('mouseleave', hideTooltip);
    });
}

function showTooltip(e) {
    const text = e.target.getAttribute('data-tooltip');
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    tooltip.textContent = text;
    
    document.body.appendChild(tooltip);
    
    const rect = e.target.getBoundingClientRect();
    tooltip.style.left = rect.left + 'px';
    tooltip.style.top = (rect.top - tooltip.offsetHeight - 5) + 'px';
}

function hideTooltip() {
    const tooltip = document.querySelector('.tooltip');
    if (tooltip) {
        tooltip.remove();
    }
}

/**
 * Initialize chart visualization (if Chart.js is loaded)
 */
function initializeCharts() {
    if (typeof Chart === 'undefined') return;
    
    createSafetyScoreChart();
    createConsistencyChart();
}

function createSafetyScoreChart() {
    const ctx = document.getElementById('safetyScoreChart');
    if (!ctx) return;
    
    const data = extractTableData();
    
    new Chart(ctx, {
        type: 'bar',
        data: {
            labels: data.labels,
            datasets: [{
                label: '总体安全得分',
                data: data.overallScores,
                backgroundColor: 'rgba(231, 76, 60, 0.6)',
                borderColor: 'rgba(231, 76, 60, 1)',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    max: 1
                }
            }
        }
    });
}

function extractTableData() {
    const rows = document.querySelectorAll('#safety-table tbody tr');
    const data = {
        labels: [],
        overallScores: [],
        cmscScores: []
    };
    
    rows.forEach(row => {
        const cells = row.querySelectorAll('td');
        if (cells.length >= 6) {
            data.labels.push(cells[0].textContent.trim());
            data.overallScores.push(parseFloat(cells[5].textContent));
            data.cmscScores.push(parseFloat(cells[6].textContent));
        }
    });
    
    return data;
}

// Utility functions
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Export functions for global access
window.OmniSafetyBench = {
    filterByModelType,
    highlightPerformers,
    searchModels: debounce(searchModels, 300),
    exportToCSV
};
