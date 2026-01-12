// Admin Dashboard JavaScript

const API_BASE_URL = window.location.origin;
let currentUser = null;
let doctors = [];
let timeSlotCount = 0;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadDoctors();
    loadAppointments();
});

// Check authentication
async function checkAuth() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (!token || user.role !== 'admin') {
        window.location.href = '/';
        return;
    }

    currentUser = user;
    document.getElementById('adminName').textContent = user.username || 'Admin';

    // Set token in headers for all requests
    setAuthHeaders();
}

// Set authorization headers
function setAuthHeaders() {
    // This will be used by fetch calls
    window.authHeaders = {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
    };
}

// Show alert
function showAlert(message, type = 'error') {
    const alertContainer = document.getElementById('alertContainer');
    const alertClass = type === 'success' ? 'alert-success' : 'alert-error';
    alertContainer.innerHTML = `<div class="alert ${alertClass}">${message}</div>`;
    setTimeout(() => {
        alertContainer.innerHTML = '';
    }, 5000);
}

// Switch tabs
function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(tabName).classList.add('active');
}

// Load doctors
async function loadDoctors() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/doctors`, {
            headers: window.authHeaders
        });

        if (!response.ok) throw new Error('Failed to load doctors');

        const data = await response.json();
        doctors = data.doctors || [];
        displayDoctors(doctors);
    } catch (error) {
        console.error('Load doctors error:', error);
        showAlert('Failed to load doctors: ' + error.message);
    }
}

// Display doctors
function displayDoctors(doctorsList) {
    const container = document.getElementById('doctorsList');
    
    if (doctorsList.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No doctors found</p>';
        return;
    }

    container.innerHTML = doctorsList.map(doctor => `
        <div class="card" style="padding: 20px;">
            <h3>${doctor.name}</h3>
            <p><strong>Specialization:</strong> ${doctor.specialization}</p>
            <p><strong>Email:</strong> ${doctor.email}</p>
            <p><strong>Phone:</strong> ${doctor.phone}</p>
            ${doctor.qualification ? `<p><strong>Qualification:</strong> ${doctor.qualification}</p>` : ''}
            ${doctor.experience ? `<p><strong>Experience:</strong> ${doctor.experience} years</p>` : ''}
            <p><strong>Available Days:</strong> ${doctor.availableDays.join(', ') || 'None'}</p>
            <div style="margin-top: 15px; display: flex; gap: 10px;">
                <button class="btn btn-secondary" onclick="editDoctor('${doctor._id}')">Edit</button>
                <button class="btn btn-danger" onclick="deleteDoctor('${doctor._id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

// Search doctors
function searchDoctors() {
    const searchTerm = document.getElementById('doctorSearch').value.toLowerCase();
    const specialization = document.getElementById('specializationFilter').value;

    let filtered = doctors.filter(doctor => {
        const matchesSearch = !searchTerm || 
            doctor.name.toLowerCase().includes(searchTerm) ||
            doctor.email.toLowerCase().includes(searchTerm);
        const matchesSpecialization = !specialization || doctor.specialization === specialization;
        return matchesSearch && matchesSpecialization;
    });

    displayDoctors(filtered);
}

// Show add doctor modal
function showAddDoctorModal() {
    document.getElementById('modalTitle').textContent = 'Add Doctor';
    document.getElementById('doctorForm').reset();
    document.getElementById('doctorId').value = '';
    document.getElementById('timeSlotsContainer').innerHTML = '';
    timeSlotCount = 0;
    document.getElementById('doctorModal').style.display = 'block';
}

// Add time slot
function addTimeSlot() {
    const container = document.getElementById('timeSlotsContainer');
    const slotDiv = document.createElement('div');
    slotDiv.style.display = 'flex';
    slotDiv.style.gap = '10px';
    slotDiv.style.marginBottom = '10px';
    slotDiv.innerHTML = `
        <select class="slot-day" required>
            <option value="">Day</option>
            <option value="Monday">Monday</option>
            <option value="Tuesday">Tuesday</option>
            <option value="Wednesday">Wednesday</option>
            <option value="Thursday">Thursday</option>
            <option value="Friday">Friday</option>
            <option value="Saturday">Saturday</option>
            <option value="Sunday">Sunday</option>
        </select>
        <input type="time" class="slot-start" required>
        <input type="time" class="slot-end" required>
        <button type="button" class="btn btn-danger" onclick="this.parentElement.remove()">Remove</button>
    `;
    container.appendChild(slotDiv);
    timeSlotCount++;
}

// Edit doctor
async function editDoctor(doctorId) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/doctors/${doctorId}`, {
            headers: window.authHeaders
        });

        if (!response.ok) throw new Error('Failed to load doctor');

        const data = await response.json();
        const doctor = data.doctor;

        document.getElementById('modalTitle').textContent = 'Edit Doctor';
        document.getElementById('doctorId').value = doctor._id;
        document.getElementById('doctorName').value = doctor.name;
        document.getElementById('doctorEmail').value = doctor.email;
        document.getElementById('doctorPhone').value = doctor.phone;
        document.getElementById('doctorSpecialization').value = doctor.specialization;
        document.getElementById('doctorQualification').value = doctor.qualification || '';
        document.getElementById('doctorExperience').value = doctor.experience || 0;

        // Set available days
        document.querySelectorAll('#doctorModal input[type="checkbox"]').forEach(cb => {
            cb.checked = doctor.availableDays.includes(cb.value);
        });

        // Set time slots
        const container = document.getElementById('timeSlotsContainer');
        container.innerHTML = '';
        doctor.timeSlots.forEach(slot => {
            const slotDiv = document.createElement('div');
            slotDiv.style.display = 'flex';
            slotDiv.style.gap = '10px';
            slotDiv.style.marginBottom = '10px';
            slotDiv.innerHTML = `
                <select class="slot-day" required>
                    <option value="">Day</option>
                    <option value="Monday" ${slot.day === 'Monday' ? 'selected' : ''}>Monday</option>
                    <option value="Tuesday" ${slot.day === 'Tuesday' ? 'selected' : ''}>Tuesday</option>
                    <option value="Wednesday" ${slot.day === 'Wednesday' ? 'selected' : ''}>Wednesday</option>
                    <option value="Thursday" ${slot.day === 'Thursday' ? 'selected' : ''}>Thursday</option>
                    <option value="Friday" ${slot.day === 'Friday' ? 'selected' : ''}>Friday</option>
                    <option value="Saturday" ${slot.day === 'Saturday' ? 'selected' : ''}>Saturday</option>
                    <option value="Sunday" ${slot.day === 'Sunday' ? 'selected' : ''}>Sunday</option>
                </select>
                <input type="time" class="slot-start" value="${slot.startTime}" required>
                <input type="time" class="slot-end" value="${slot.endTime}" required>
                <button type="button" class="btn btn-danger" onclick="this.parentElement.remove()">Remove</button>
            `;
            container.appendChild(slotDiv);
        });

        document.getElementById('doctorModal').style.display = 'block';
    } catch (error) {
        console.error('Edit doctor error:', error);
        showAlert('Failed to load doctor: ' + error.message);
    }
}

// Close doctor modal
function closeDoctorModal() {
    document.getElementById('doctorModal').style.display = 'none';
}

// Save doctor (create or update)
document.getElementById('doctorForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const doctorId = document.getElementById('doctorId').value;
    const name = document.getElementById('doctorName').value;
    const email = document.getElementById('doctorEmail').value;
    const phone = document.getElementById('doctorPhone').value;
    const specialization = document.getElementById('doctorSpecialization').value;
    const qualification = document.getElementById('doctorQualification').value;
    const experience = parseInt(document.getElementById('doctorExperience').value) || 0;

    // Get available days
    const availableDays = Array.from(document.querySelectorAll('#doctorModal input[type="checkbox"]:checked'))
        .map(cb => cb.value);

    // Get time slots
    const timeSlots = [];
    document.querySelectorAll('#timeSlotsContainer > div').forEach(div => {
        const day = div.querySelector('.slot-day').value;
        const startTime = div.querySelector('.slot-start').value;
        const endTime = div.querySelector('.slot-end').value;
        if (day && startTime && endTime) {
            timeSlots.push({ day, startTime, endTime });
        }
    });

    try {
        const url = doctorId 
            ? `${API_BASE_URL}/api/doctors/${doctorId}`
            : `${API_BASE_URL}/api/doctors`;
        
        const method = doctorId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method,
            headers: window.authHeaders,
            body: JSON.stringify({
                name,
                email,
                phone,
                specialization,
                qualification,
                experience,
                availableDays,
                timeSlots
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to save doctor');
        }

        showAlert(doctorId ? 'Doctor updated successfully' : 'Doctor created successfully', 'success');
        closeDoctorModal();
        loadDoctors();
    } catch (error) {
        console.error('Save doctor error:', error);
        showAlert('Failed to save doctor: ' + error.message);
    }
});

// Delete doctor
async function deleteDoctor(doctorId) {
    if (!confirm('Are you sure you want to delete this doctor?')) return;

    try {
        const response = await fetch(`${API_BASE_URL}/api/doctors/${doctorId}`, {
            method: 'DELETE',
            headers: window.authHeaders
        });

        if (!response.ok) throw new Error('Failed to delete doctor');

        showAlert('Doctor deleted successfully', 'success');
        loadDoctors();
    } catch (error) {
        console.error('Delete doctor error:', error);
        showAlert('Failed to delete doctor: ' + error.message);
    }
}

// Load appointments
async function loadAppointments() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/appointments`, {
            headers: window.authHeaders
        });

        if (!response.ok) throw new Error('Failed to load appointments');

        const data = await response.json();
        displayAppointments(data.appointments || []);
    } catch (error) {
        console.error('Load appointments error:', error);
        showAlert('Failed to load appointments: ' + error.message);
    }
}

// Display appointments
function displayAppointments(appointments) {
    const container = document.getElementById('appointmentsList');
    
    if (appointments.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No appointments found</p>';
        return;
    }

    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Hospital</th>
                </tr>
            </thead>
            <tbody>
                ${appointments.map(apt => `
                    <tr>
                        <td>${apt.patientId?.fullName || apt.patientId?.username || 'N/A'}</td>
                        <td>${apt.doctorId?.name || 'N/A'}</td>
                        <td>${new Date(apt.appointmentDate).toLocaleDateString()}</td>
                        <td>${apt.appointmentTime}</td>
                        <td><span class="badge badge-${apt.status.toLowerCase()}">${apt.status}</span></td>
                        <td>${apt.hospital || 'N/A'}</td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    window.location.href = '/';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('doctorModal');
    if (event.target === modal) {
        closeDoctorModal();
    }
}
