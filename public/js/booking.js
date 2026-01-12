// Booking Page JavaScript

let selectedDepartment = null;
let selectedDoctor = null;
let selectedDate = null;
let selectedTime = null;
let departments = [];
let doctors = [];

// Set minimum date to today
document.addEventListener('DOMContentLoaded', () => {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('appointmentDate').setAttribute('min', today);
    
    loadDepartments();
});

// Show alert
function showAlert(message, type = 'error') {
    const alertContainer = document.getElementById('alertContainer');
    alertContainer.innerHTML = `<div class="alert alert-${type}">${message}</div>`;
    setTimeout(() => {
        alertContainer.innerHTML = '';
    }, 5000);
}

// Load Departments
async function loadDepartments() {
    try {
        const response = await fetch('/api/departments');
        departments = await response.json();
        displayDepartments();
    } catch (error) {
        console.error('Error loading departments:', error);
        showAlert('Error loading departments. Please try again.');
    }
}

function displayDepartments() {
    const container = document.getElementById('departmentsList');
    
    if (departments.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No departments available.</p>';
        return;
    }
    
    container.innerHTML = departments.map(dept => `
        <div class="card" style="cursor: pointer;" onclick="selectDepartment(${dept.id})">
            <h3 style="margin-bottom: 10px; color: var(--primary-color);">${dept.name}</h3>
            <p style="color: var(--text-secondary);">${dept.description || 'Click to view doctors'}</p>
        </div>
    `).join('');
}

// Select Department
async function selectDepartment(departmentId) {
    selectedDepartment = departments.find(d => d.id == departmentId);
    
    try {
        const response = await fetch(`/api/doctors/department/${departmentId}`);
        doctors = await response.json();
        
        if (doctors.length === 0) {
            showAlert('No doctors available in this department.');
            return;
        }
        
        displayDoctors();
        document.getElementById('step1').style.display = 'none';
        document.getElementById('step2').style.display = 'block';
        document.getElementById('step2').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        console.error('Error loading doctors:', error);
        showAlert('Error loading doctors. Please try again.');
    }
}

function displayDoctors() {
    const container = document.getElementById('doctorsList');
    
    container.innerHTML = doctors.map(doctor => `
        <div class="card doctor-card" onclick="selectDoctor(${doctor.id})">
            <img src="${doctor.profile_photo || 'https://via.placeholder.com/150'}" alt="${doctor.name}" class="doctor-photo">
            <div class="doctor-name">${doctor.name}</div>
            <div class="doctor-specialization">${doctor.specialization}</div>
            <div class="doctor-experience">${doctor.years_of_experience} years experience</div>
        </div>
    `).join('');
}

// Select Doctor
async function selectDoctor(doctorId) {
    selectedDoctor = doctors.find(d => d.id == doctorId);
    
    // Display selected doctor info
    const infoContainer = document.getElementById('selectedDoctorInfo');
    infoContainer.innerHTML = `
        <div style="display: flex; align-items: center; gap: 15px;">
            <img src="${selectedDoctor.profile_photo || 'https://via.placeholder.com/80'}" 
                 style="width: 80px; height: 80px; border-radius: 50%; object-fit: cover;">
            <div>
                <h3 style="margin-bottom: 5px;">${selectedDoctor.name}</h3>
                <p style="color: var(--text-secondary); margin-bottom: 5px;">${selectedDoctor.specialization}</p>
                <p style="color: var(--primary-color); font-size: 14px;">${selectedDoctor.years_of_experience} years of experience</p>
            </div>
        </div>
    `;
    
    document.getElementById('step2').style.display = 'none';
    document.getElementById('step3').style.display = 'block';
    document.getElementById('step3').scrollIntoView({ behavior: 'smooth' });
}

// Load Available Time Slots
async function loadAvailableSlots() {
    const dateInput = document.getElementById('appointmentDate');
    selectedDate = dateInput.value;
    
    if (!selectedDate || !selectedDoctor) {
        return;
    }
    
    const container = document.getElementById('timeSlotsContainer');
    container.innerHTML = '<div class="spinner"></div>';
    
    try {
        const response = await fetch(`/api/schedules/doctor/${selectedDoctor.id}/available?date=${selectedDate}`);
        const slots = await response.json();
        
        if (slots.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No available time slots for this date. Please select another date.</p>';
            return;
        }
        
        displayTimeSlots(slots);
    } catch (error) {
        console.error('Error loading time slots:', error);
        container.innerHTML = '<p style="text-align: center; color: var(--danger-color);">Error loading time slots. Please try again.</p>';
    }
}

function displayTimeSlots(slots) {
    const container = document.getElementById('timeSlotsContainer');
    
    container.innerHTML = `
        <div style="margin-bottom: 15px;">
            <label style="display: block; margin-bottom: 10px; font-weight: 500;">Available Time Slots</label>
            <div class="time-slots">
                ${slots.map(slot => `
                    <div class="time-slot" onclick="selectTimeSlot('${slot}')" id="slot-${slot}">
                        ${slot.slice(0, 5)}
                    </div>
                `).join('')}
            </div>
        </div>
        <button class="btn btn-primary" onclick="proceedToStep4()" id="proceedBtn" style="display: none; margin-top: 15px;">Proceed to Booking</button>
    `;
}

function selectTimeSlot(time) {
    // Remove previous selection
    document.querySelectorAll('.time-slot').forEach(slot => {
        slot.classList.remove('selected');
    });
    
    // Add selection to clicked slot
    const slotElement = document.getElementById(`slot-${time}`);
    if (slotElement) {
        slotElement.classList.add('selected');
        selectedTime = time;
        document.getElementById('proceedBtn').style.display = 'block';
    }
}

// Proceed to Step 4
function proceedToStep4() {
    if (!selectedTime) {
        showAlert('Please select a time slot');
        return;
    }
    
    // Display appointment summary
    const summaryContainer = document.getElementById('appointmentSummary');
    const dateObj = new Date(selectedDate);
    const formattedDate = dateObj.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    
    summaryContainer.innerHTML = `
        <h3 style="margin-bottom: 15px;">Appointment Summary</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 15px;">
            <div>
                <strong>Department:</strong><br>
                <span style="color: var(--text-secondary);">${selectedDepartment.name}</span>
            </div>
            <div>
                <strong>Doctor:</strong><br>
                <span style="color: var(--text-secondary);">${selectedDoctor.name}</span>
            </div>
            <div>
                <strong>Date:</strong><br>
                <span style="color: var(--text-secondary);">${formattedDate}</span>
            </div>
            <div>
                <strong>Time:</strong><br>
                <span style="color: var(--text-secondary);">${selectedTime.slice(0, 5)}</span>
            </div>
        </div>
    `;
    
    document.getElementById('step3').style.display = 'none';
    document.getElementById('step4').style.display = 'block';
    document.getElementById('step4').scrollIntoView({ behavior: 'smooth' });
}

// Handle Patient Form Submission
document.getElementById('patientForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const patientData = {
        doctorId: selectedDoctor.id,
        patientName: document.getElementById('patientName').value,
        patientEmail: document.getElementById('patientEmail').value,
        patientPhone: document.getElementById('patientPhone').value,
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
        notes: document.getElementById('patientNotes').value
    };
    
    try {
        const response = await fetch('/api/appointments', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(patientData)
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Show success message
            const successContainer = document.getElementById('successMessage');
            const successDetails = document.getElementById('successDetails');
            
            successDetails.innerHTML = `
                <strong>Appointment ID:</strong> #${data.id}<br>
                <strong>Patient:</strong> ${patientData.patientName}<br>
                <strong>Doctor:</strong> ${selectedDoctor.name}<br>
                <strong>Date:</strong> ${new Date(selectedDate).toLocaleDateString()}<br>
                <strong>Time:</strong> ${selectedTime.slice(0, 5)}<br><br>
                A confirmation email has been sent to ${patientData.patientEmail}
            `;
            
            document.getElementById('step4').style.display = 'none';
            successContainer.style.display = 'block';
            successContainer.scrollIntoView({ behavior: 'smooth' });
        } else {
            showAlert(data.error || 'Error booking appointment. Please try again.');
        }
    } catch (error) {
        console.error('Error booking appointment:', error);
        showAlert('Network error. Please check your connection and try again.');
    }
});

// Navigation functions
function goBackToStep1() {
    selectedDepartment = null;
    selectedDoctor = null;
    document.getElementById('step2').style.display = 'none';
    document.getElementById('step1').style.display = 'block';
    document.getElementById('step1').scrollIntoView({ behavior: 'smooth' });
}

function goBackToStep2() {
    selectedDoctor = null;
    selectedDate = null;
    selectedTime = null;
    document.getElementById('appointmentDate').value = '';
    document.getElementById('step3').style.display = 'none';
    document.getElementById('step2').style.display = 'block';
    document.getElementById('step2').scrollIntoView({ behavior: 'smooth' });
}

function goBackToStep3() {
    selectedTime = null;
    document.getElementById('step4').style.display = 'none';
    document.getElementById('step3').style.display = 'block';
    document.getElementById('step3').scrollIntoView({ behavior: 'smooth' });
}

function resetBooking() {
    selectedDepartment = null;
    selectedDoctor = null;
    selectedDate = null;
    selectedTime = null;
    
    document.getElementById('patientForm').reset();
    document.getElementById('appointmentDate').value = '';
    document.getElementById('successMessage').style.display = 'none';
    document.getElementById('step1').style.display = 'block';
    document.getElementById('step1').scrollIntoView({ behavior: 'smooth' });
    
    loadDepartments();
}

