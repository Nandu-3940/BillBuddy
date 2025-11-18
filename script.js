// DOM Elements
const burgerMenu = document.getElementById('burgerMenu');
const navLinks = document.getElementById('navLinks');
const chatMessages = document.getElementById('chatMessages');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const reminderForm = document.getElementById('reminderForm');
const reminderList = document.getElementById('reminderList');
const noReminders = document.getElementById('noReminders');
const notificationPermission = document.getElementById('notificationPermission');
const enableNotifications = document.getElementById('enableNotifications');
const notificationAlert = document.getElementById('notificationAlert');
const notificationText = document.getElementById('notificationText');
const closeNotification = document.getElementById('closeNotification');
const reminderPopup = document.getElementById('reminderPopup');
const popupTitle = document.getElementById('popupTitle');
const popupMessage = document.getElementById('popupMessage');
const payPopupBtn = document.getElementById('payPopupBtn');
const closePopupBtn = document.getElementById('closePopupBtn');

// State
let reminders = [];
let currentPopupId = null;

// Mobile Menu Toggle
burgerMenu.addEventListener('click', () => {
    navLinks.classList.toggle('active');
});

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    // Load reminders from localStorage
    loadReminders();

    // Check notification permissions
    checkNotificationPermission();

    // Initialize chat
    setTimeout(() => {
        addBotMessage("Hi there! I'm BillBuddy, your bill payment assistant. How can I help you today?");
        
        setTimeout(() => {
            addBotMessage("You can ask me to set reminders for your bills or check your upcoming payments.");
            
            setTimeout(() => {
                addBotMessage("Just say 'add bill reminder' to get started!");
            }, 1500);
        }, 1500);
    }, 800);

    // Start notification check interval
    setInterval(checkDueReminders, 30000); // Check every 30 seconds for precision
    checkDueReminders(); // Check immediately on load
});

// Check Notification Permission
function checkNotificationPermission() {
    if (!('Notification' in window)) {
        console.log('This browser does not support desktop notifications');
        return;
    }

    if (Notification.permission === 'default') {
        notificationPermission.classList.remove('hidden');
    } else if (Notification.permission === 'granted') {
        // Already granted
    } else {
        // Denied - can't do much
    }
}

// Request Notification Permission
enableNotifications.addEventListener('click', async () => {
    try {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            notificationPermission.classList.add('hidden');
            new Notification('Notifications Enabled', {
                body: 'You will now receive bill payment reminders!',
                icon: 'favicon.ico'
            });
        }
    } catch (error) {
        console.error('Error requesting notification permission:', error);
    }
});

// Close Notification Alert
closeNotification.addEventListener('click', () => {
    notificationAlert.classList.add('hidden');
});

// Load Reminders from localStorage
function loadReminders() {
    try {
        const savedReminders = localStorage.getItem('billReminders');
        if (savedReminders) {
            reminders = JSON.parse(savedReminders);
            updateRemindersList();
        }
    } catch (error) {
        console.error('Error loading reminders:', error);
    }
}

// Save Reminders to localStorage
function saveReminders() {
    try {
        localStorage.setItem('billReminders', JSON.stringify(reminders));
    } catch (error) {
        console.error('Error saving reminders:', error);
    }
}

// Add Bot Message to Chat
function addBotMessage(text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message bot';
    messageDiv.textContent = text;
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    // Add animation class after a brief delay
    setTimeout(() => {
        messageDiv.classList.add('show');
    }, 100);
}

// Add User Message to Chat
function addUserMessage(text) {
    const messageDiv = document.createElement('div');
    messageDiv.className = 'chat-message user';
    messageDiv.textContent = text;
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    chatMessages.scrollTop = chatMessages.scrollHeight;
    
    // Add animation class after a brief delay
    setTimeout(() => {
        messageDiv.classList.add('show');
    }, 100);
}

// Show Bot Typing Indicator
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'typing-indicator';
    typingDiv.id = 'typingIndicator';
    
    for (let i = 0; i < 3; i++) {
        const dot = document.createElement('span');
        typingDiv.appendChild(dot);
    }
    
    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Hide Bot Typing Indicator
function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// Handle Chat Form Submit
chatForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const message = chatInput.value.trim();
    
    if (!message) return;
    
    // Add user message
    addUserMessage(message);
    chatInput.value = '';
    
    // Check for reminder command
    if (message.toLowerCase().includes('add bill reminder') || 
        message.toLowerCase().includes('set reminder') || 
        message.toLowerCase().includes('remind me')) {
        // Focus the reminder form
        document.querySelector('#reminders').scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
            document.getElementById('purpose').focus();
        }, 1000);
        return;
    }
    
    // Show typing indicator
    showTypingIndicator();
    
    // Simulate response delay
    setTimeout(() => {
        hideTypingIndicator();
        addBotMessage("I understand you want help with your bills. You can add a reminder using the form in the 'My Bill Reminders' section.");
    }, 1500);
});

// Handle Reminder Form Submit
reminderForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const submitBtn = document.getElementById('submitReminderBtn');
    submitBtn.classList.add('loading');
    
    const purpose = document.getElementById('purpose').value;
    const amount = document.getElementById('amount').value;
    const date = document.getElementById('date').value;
    const time = document.getElementById('time').value;
    const category = document.getElementById('category').value;
    const notes = document.getElementById('notes').value;
    
    if (!purpose || !amount || !date || !time || !category) {
        submitBtn.classList.remove('loading');
        return;
    }
    
    const newReminder = {
        id: Date.now(),
        purpose: purpose,
        amount: parseFloat(amount),
        date: date,
        time: time,
        category: category,
        notes: notes,
        isCompleted: false,
        isPaid: false,
        notified: false
    };
    
    // Add to reminders array
    reminders.push(newReminder);
    
    // Save to localStorage
    saveReminders();
    
    // Update UI
    updateRemindersList();
    
    // Clear form
    reminderForm.reset();
    document.getElementById('time').value = '09:00';
    
    // Notify user
    if (Notification.permission === 'granted') {
        new Notification('Reminder Set', {
            body: `We'll remind you about your ₹${amount} payment for ${purpose} on ${new Date(date).toLocaleDateString()} at ${time}`,
            icon: 'favicon.ico'
        });
    }
    
    // Add confirmation message to chat
    addBotMessage(`Great! I've added a reminder for your ${purpose} payment of ₹${amount} due on ${new Date(date).toLocaleDateString()} at ${time}.`);
    
    // Animate form and remove loading state
    reminderForm.classList.add('highlight');
    setTimeout(() => {
        reminderForm.classList.remove('highlight');
        submitBtn.classList.remove('loading');
    }, 1000);
});

// Update Reminders List
function updateRemindersList() {
    // Clear current list (except for the no-reminders message)
    while (reminderList.firstChild && reminderList.firstChild !== noReminders) {
        reminderList.removeChild(reminderList.firstChild);
    }
    
    // Show/hide no reminders message
    if (reminders.length === 0) {
        noReminders.classList.remove('hidden');
    } else {
        noReminders.classList.add('hidden');
        
        // Add reminders to list
        reminders.forEach(reminder => {
            const reminderItem = createReminderItem(reminder);
            reminderList.appendChild(reminderItem);
        });
    }
}

// Create Reminder Item
function createReminderItem(reminder) {
    const now = new Date();
    const dueDate = new Date(`${reminder.date}T${reminder.time}`);
    const isOverdue = !reminder.isCompleted && !reminder.isPaid && dueDate < now;
    
    const li = document.createElement('li');
    li.className = `reminder-item ${reminder.isPaid ? 'paid' : reminder.isCompleted ? 'completed' : isOverdue ? 'overdue' : ''}`;
    
    li.innerHTML = `
        <div class="reminder-info">
            <h4>${reminder.purpose}</h4>
            <p>₹${reminder.amount.toFixed(2)}</p>
            <div class="due-date">
                <i class="fas fa-clock"></i>
                ${new Date(reminder.date).toLocaleDateString()} at ${reminder.time}
            </div>
            ${reminder.category ? `<span class="category-tag">${reminder.category}</span>` : ''}
        </div>
        <div class="reminder-actions">
            ${!reminder.isCompleted && !reminder.isPaid ? `
                <button class="pay-btn"><i class="fas fa-check"></i> Mark Paid</button>
            ` : ''}
            <button class="delete-btn"><i class="fas fa-trash"></i> Delete</button>
        </div>
    `;
    
    // Add event listeners
    const payBtn = li.querySelector('.pay-btn');
    if (payBtn) {
        payBtn.addEventListener('click', () => markReminderAsPaid(reminder.id));
    }
    
    const deleteBtn = li.querySelector('.delete-btn');
    deleteBtn.addEventListener('click', () => deleteReminder(reminder.id, li));
    
    return li;
}

// Mark Reminder as Paid
function markReminderAsPaid(id) {
    const reminderIndex = reminders.findIndex(r => r.id === id);
    if (reminderIndex !== -1) {
        reminders[reminderIndex].isPaid = true;
        reminders[reminderIndex].isCompleted = true; // Also mark as completed to hide pay button
        saveReminders();
        updateRemindersList();
        
        // Hide in-app notification if it's for this reminder
        if (currentPopupId === id) {
            notificationAlert.classList.add('hidden');
        }
        
        addBotMessage(`Great job! I've marked your ${reminders[reminderIndex].purpose} payment as paid. 👍`);
    }
}

// Delete Reminder
function deleteReminder(id, element) {
    const reminderIndex = reminders.findIndex(r => r.id === id);
    if (reminderIndex !== -1) {
        const reminderName = reminders[reminderIndex].purpose;
        
        // Add deleting class for animation
        element.classList.add('deleting');
        
        // Wait for animation to complete before removing
        setTimeout(() => {
            reminders.splice(reminderIndex, 1);
            saveReminders();
            updateRemindersList();
            
            // Hide in-app notification if it's for this reminder
            if (currentPopupId === id) {
                notificationAlert.classList.add('hidden');
            }
            
            addBotMessage(`I've removed the reminder for ${reminderName} from your list.`);
        }, 400); // Match the CSS transition duration
    }
}

// Check Due Reminders
function checkDueReminders() {
    if (Notification.permission !== 'granted') return;

    const now = new Date();
    const currentTime = now.getTime();

    reminders.forEach(reminder => {
        if (!reminder.isCompleted && !reminder.isPaid && !reminder.notified) {
            const reminderDateTime = new Date(`${reminder.date}T${reminder.time}`).getTime();
            const timeDiff = reminderDateTime - currentTime;

            // Notify if the reminder is due within 30 seconds
            if (timeDiff >= 0 && timeDiff <= 30000) {
                const notificationText = `Bill payment of ₹${reminder.amount} for ${reminder.purpose} is due now!`;
                
                // Show in-app notification
                notificationText.textContent = notificationText;
                notificationAlert.classList.remove('hidden');
                
                // Show popup
                showReminderPopup(reminder);
                
                try {
                    // Show browser notification
                    const notification = new Notification('Bill Payment Reminder', {
                        body: notificationText,
                        icon: 'favicon.ico',
                        tag: 'bill-payment',
                        requireInteraction: true
                    });

                    notification.onclick = () => {
                        window.focus();
                        document.querySelector('#reminders').scrollIntoView({ behavior: 'smooth' });
                        notification.close();
                    };
                    
                    // Mark as notified
                    const reminderIndex = reminders.findIndex(r => r.id === reminder.id);
                    if (reminderIndex !== -1) {
                        reminders[reminderIndex].notified = true;
                        saveReminders();
                    }
                } catch (error) {
                    console.error('Error showing notification:', error);
                }
            }
        }
    });
}

// Show Reminder Popup
function showReminderPopup(reminder) {
    currentPopupId = reminder.id;
    popupTitle.textContent = `${reminder.purpose} Payment Due`;
    popupMessage.textContent = `Your payment of ₹${reminder.amount.toFixed(2)} is due now! Category: ${reminder.category}`;
    
    reminderPopup.classList.remove('hidden');
}

// Close Popup and Mark as Paid
payPopupBtn.addEventListener('click', () => {
    if (currentPopupId) {
        markReminderAsPaid(currentPopupId);
        reminderPopup.classList.add('hidden');
        notificationAlert.classList.add('hidden'); // Hide in-app notification after action
        currentPopupId = null;
    }
});

// Close Popup
closePopupBtn.addEventListener('click', () => {
    reminderPopup.classList.add('hidden');
    notificationAlert.classList.add('hidden'); // Hide in-app notification after dismissal
    currentPopupId = null;
});

// Handle scroll to show active nav link
window.addEventListener('scroll', () => {
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-links a');
    
    let current = '';
    
    sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.pageYOffset >= sectionTop - 200) {
            current = section.getAttribute('id');
        }
    });
    
    navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('href') === `#${current}`) {
            link.classList.add('active');
        }
    });
});