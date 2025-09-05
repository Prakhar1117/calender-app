// DOM Elements
const calendar = document.getElementById('calendar');
const monthYear = document.getElementById('month-year');
const prevMonthBtn = document.getElementById('prev-month');
const nextMonthBtn = document.getElementById('next-month');
const todayBtn = document.getElementById('today-btn');
const viewButtons = document.querySelectorAll('.view-btn');
const eventModal = document.getElementById('event-modal');
const eventDetailsModal = document.getElementById('event-details-modal');
const eventForm = document.getElementById('event-form');
const userNameElement = document.getElementById('user-name');
const logoutBtn = document.getElementById('logout-btn');

let currentDate = new Date();
let events = [];
let currentView = 'month';
let selectedDate = null;
let selectedEvent = null;
let currentUser = null;

document.addEventListener('DOMContentLoaded', function() 
{
    currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    userNameElement.textContent = currentUser.name;
    
    loadUserEvents();
    
    renderCalendar();
    setupEventListeners();
});

function loadUserEvents()
{
    const allEvents = JSON.parse(localStorage.getItem('events')) || [];
    events = allEvents.filter(event => event.userId === currentUser.userId);
}

function setupEventListeners() 
{
    prevMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() - 1);
        renderCalendar();
    });
    
    nextMonthBtn.addEventListener('click', () => {
        currentDate.setMonth(currentDate.getMonth() + 1);
        renderCalendar();
    });
    
    todayBtn.addEventListener('click', () => {
        currentDate = new Date();
        renderCalendar();
    });

    logoutBtn.addEventListener('click', () => {
        logout();
    });
    
    viewButtons.forEach(button => {
        button.addEventListener('click', () => {
            viewButtons.forEach(btn => btn.classList.remove('active'));
            button.classList.add('active');
            currentView = button.dataset.view;
            renderCalendar();
        });
    });
    
    eventForm.addEventListener('submit', (e) => {
        e.preventDefault();
        saveEvent();
    });
    
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', () => {
            eventModal.style.display = 'none';
            eventDetailsModal.style.display = 'none';
        });
    });
    
    window.addEventListener('click', (e) => {
        if (e.target === eventModal) {
            eventModal.style.display = 'none';
        }
        if (e.target === eventDetailsModal) {
            eventDetailsModal.style.display = 'none';
        }
    });
    
    document.getElementById('edit-event').addEventListener('click', () => {
        eventDetailsModal.style.display = 'none';
        openEditEventModal(selectedEvent);
    });
    
    document.getElementById('delete-event').addEventListener('click', () => {
        deleteEvent(selectedEvent);
        eventDetailsModal.style.display = 'none';
    });
}

function renderCalendar() {
    if (currentView === 'month') {
        renderMonthView();
    } else if (currentView === 'week') {
        renderWeekView();
    } else if (currentView === 'day') {
        renderDayView();
    }
}

function renderMonthView() {
    calendar.innerHTML = '';
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    monthYear.textContent = `${getMonthName(month)} ${year}`;
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    
    const startingDayOfWeek = firstDay.getDay();
    const daysInMonth = lastDay.getDate();

    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = startingDayOfWeek - 1; i >= 0; i--) {
        const day = document.createElement('div');
        day.classList.add('day', 'other-month');
        day.innerHTML = `<div class="day-number">${prevMonthLastDay - i}</div>`;
        calendar.appendChild(day);
    }
    
    const today = new Date();
    for (let i = 1; i <= daysInMonth; i++) {
        const day = document.createElement('div');
        day.classList.add('day');
        
        if (year === today.getFullYear() && month === today.getMonth() && i === today.getDate()) {
            day.classList.add('current-day');
        }
        
        day.innerHTML = `<div class="day-number">${i}</div>`;
        
        day.addEventListener('click', () => {
            selectedDate = new Date(year, month, i);
            openAddEventModal(selectedDate);
        });
        
        const dayEvents = events.filter(event => {
            const eventDate = new Date(event.date);
            return eventDate.getDate() === i && 
                   eventDate.getMonth() === month && 
                   eventDate.getFullYear() === year;
        });
        
        dayEvents.forEach(event => {
            const eventDiv = document.createElement('div');
            eventDiv.classList.add('event');
            eventDiv.textContent = event.title;
            eventDiv.style.backgroundColor = event.color || '#4285f4';
            
            eventDiv.addEventListener('click', (e) => {
                e.stopPropagation();
                selectedEvent = event;
                openEventDetailsModal(event);
            });
            
            day.appendChild(eventDiv);
        });
        
        calendar.appendChild(day);
    }
    
    const totalDaysDisplayed = startingDayOfWeek + daysInMonth;
    const remainingCells = 7 - (totalDaysDisplayed % 7);
    
    if (remainingCells < 7) {
        for (let i = 1; i <= remainingCells; i++) {
            const day = document.createElement('div');
            day.classList.add('day', 'other-month');
            day.innerHTML = `<div class="day-number">${i}</div>`;
            calendar.appendChild(day);
        }
    }
}

function renderWeekView() {
    calendar.innerHTML = '<div class="week-view">Week view coming soon!</div>';
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const date = currentDate.getDate();
    
    const startOfWeek = new Date(year, month, date - currentDate.getDay());
    const endOfWeek = new Date(year, month, date + (6 - currentDate.getDay()));
    
    monthYear.textContent = `${getMonthName(startOfWeek.getMonth())} ${startOfWeek.getDate()} - ${getMonthName(endOfWeek.getMonth())} ${endOfWeek.getDate()}, ${year}`;
}

function renderDayView() {
    calendar.innerHTML = '<div class="day-view">Day view coming soon!</div>';
    
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const date = currentDate.getDate();
    
    monthYear.textContent = `${getMonthName(month)} ${date}, ${year}`;
}

function openAddEventModal(date) {
    const eventDateInput = document.getElementById('event-date');
    const formattedDate = formatDateForInput(date);
    eventDateInput.value = formattedDate;
    
    document.getElementById('event-title').value = '';
    document.getElementById('event-time').value = '';
    document.getElementById('event-description').value = '';
    document.getElementById('event-color').value = '#4285f4';
    
    eventModal.style.display = 'block';
}

function openEditEventModal(event) {
    document.getElementById('event-title').value = event.title;
    document.getElementById('event-date').value = formatDateForInput(new Date(event.date));
    document.getElementById('event-time').value = event.time || '';
    document.getElementById('event-description').value = event.description || '';
    document.getElementById('event-color').value = event.color || '#4285f4';
    
    eventModal.style.display = 'block';
}

function openEventDetailsModal(event) {
    document.getElementById('view-event-title').textContent = event.title;
    document.getElementById('view-event-date').textContent = formatDate(new Date(event.date));
    document.getElementById('view-event-time').textContent = event.time || 'All day';
    document.getElementById('view-event-description').textContent = event.description || 'No description';
    
    eventDetailsModal.style.display = 'block';
}

function saveEvent() {
    const title = document.getElementById('event-title').value;
    const date = document.getElementById('event-date').value;
    const time = document.getElementById('event-time').value;
    const description = document.getElementById('event-description').value;
    const color = document.getElementById('event-color').value;
    
    if (!title || !date) {
        alert('Please enter a title and date');
        return;
    }
    
    const allEvents = JSON.parse(localStorage.getItem('events')) || [];
    
    if (selectedEvent) {
        const index = events.findIndex(e => e.id === selectedEvent.id);
        if (index !== -1) {
            events[index] = {
                ...selectedEvent,
                title,
                date,
                time,
                description,
                color,
                updatedAt: new Date().toISOString()
            };
        
            const allIndex = allEvents.findIndex(e => e.id === selectedEvent.id);
            if (allIndex !== -1) {
                allEvents[allIndex] = events[index];
            }
        }
    } else {
        const newEvent = {
            id: Date.now().toString(),
            userId: currentUser.userId,
            title,
            date,
            time,
            description,
            color,
            createdAt: new Date().toISOString()
        };
        events.push(newEvent);
        allEvents.push(newEvent);
    }
    
    localStorage.setItem('events', JSON.stringify(allEvents));
    
    eventModal.style.display = 'none';
    selectedEvent = null;
    renderCalendar();
}

function deleteEvent(event) {

    events = events.filter(e => e.id !== event.id);
    
    const allEvents = JSON.parse(localStorage.getItem('events')) || [];
    const updatedAllEvents = allEvents.filter(e => e.id !== event.id);
    
    localStorage.setItem('events', JSON.stringify(updatedAllEvents));
    renderCalendar();
}

function updateUserProfile() {
    if (currentUser) {
        userNameElement.textContent = currentUser.name;
    }
}

function getMonthName(month) {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    return months[month];
}

function formatDate(date) {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

function formatDateForInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}