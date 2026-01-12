// Patient Dashboard JavaScript

const API_BASE_URL = window.location.origin;
let currentUser = null;
let doctors = [];
let appointments = [];
let currentDoctorId = null;

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadDoctors();
    loadAppointments();
    loadBills();
    
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('appointmentDate').min = today;
    document.getElementById('editDate').min = today;
});

// Check authentication
async function checkAuth() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (!token || user.role !== 'patient') {
        window.location.href = '/';
        return;
    }

    currentUser = user;
    document.getElementById('patientName').textContent = user.fullName || user.username || 'Patient';

    setAuthHeaders();
}

// Set authorization headers
function setAuthHeaders() {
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
        const specialization = document.getElementById('specialization').value;
        const url = specialization 
            ? `${API_BASE_URL}/api/doctors?specialization=${specialization}`
            : `${API_BASE_URL}/api/doctors`;

        const response = await fetch(url, {
            headers: window.authHeaders
        });

        if (!response.ok) throw new Error('Failed to load doctors');

        const data = await response.json();
        doctors = data.doctors || [];
        
        const select = document.getElementById('doctorSelect');
        select.innerHTML = '<option value="">Select a doctor</option>';
        doctors.forEach(doctor => {
            const option = document.createElement('option');
            option.value = doctor._id;
            option.textContent = `${doctor.name} - ${doctor.specialization}`;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Load doctors error:', error);
        showAlert('Failed to load doctors: ' + error.message);
    }
}

// Load available time slots
async function loadAvailableSlots() {
    const doctorId = document.getElementById('doctorSelect').value;
    const date = document.getElementById('appointmentDate').value;
    const timeSelect = document.getElementById('appointmentTime');

    if (!doctorId || !date) {
        timeSelect.innerHTML = '<option value="">Select doctor and date first</option>';
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/appointments/slots/${doctorId}?date=${date}`, {
            headers: window.authHeaders
        });

        if (!response.ok) throw new Error('Failed to load available slots');

        const data = await response.json();
        const slots = data.availableSlots || [];

        timeSelect.innerHTML = slots.length > 0 
            ? slots.map(slot => `<option value="${slot}">${slot}</option>`).join('')
            : '<option value="">No available slots for this date</option>';
    } catch (error) {
        console.error('Load slots error:', error);
        timeSelect.innerHTML = '<option value="">Error loading slots</option>';
    }
}

// Book appointment
document.getElementById('bookAppointmentForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const doctorId = document.getElementById('doctorSelect').value;
    const appointmentDate = document.getElementById('appointmentDate').value;
    const appointmentTime = document.getElementById('appointmentTime').value;
    const hospital = document.getElementById('hospital').value;
    const notes = document.getElementById('appointmentNotes').value;

    if (!doctorId || !appointmentDate || !appointmentTime) {
        showAlert('Please fill in all required fields');
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/appointments`, {
            method: 'POST',
            headers: window.authHeaders,
            body: JSON.stringify({
                doctorId,
                appointmentDate,
                appointmentTime,
                hospital,
                notes
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to book appointment');
        }

        const data = await response.json();
        showAlert('Appointment booked successfully!', 'success');
        
        // Reset form
        document.getElementById('bookAppointmentForm').reset();
        document.getElementById('appointmentTime').innerHTML = '<option value="">Select time (choose date first)</option>';
        
        // Reload appointments
        loadAppointments();
    } catch (error) {
        console.error('Book appointment error:', error);
        showAlert('Failed to book appointment: ' + error.message);
    }
});

// Load appointments
async function loadAppointments() {
    try {
        const patientId = currentUser.id || currentUser._id;
        const response = await fetch(`${API_BASE_URL}/api/appointments?patientId=${patientId}`, {
            headers: window.authHeaders
        });

        if (!response.ok) throw new Error('Failed to load appointments');

        const data = await response.json();
        appointments = data.appointments || [];
        displayAppointments(appointments);
    } catch (error) {
        console.error('Load appointments error:', error);
        showAlert('Failed to load appointments: ' + error.message);
    }
}

// Display appointments
function displayAppointments(appointmentsList) {
    const container = document.getElementById('appointmentsList');
    
    if (appointmentsList.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No appointments found</p>';
        return;
    }

    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Doctor</th>
                    <th>Specialization</th>
                    <th>Date</th>
                    <th>Time</th>
                    <th>Status</th>
                    <th>Hospital</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${appointmentsList.map(apt => `
                    <tr>
                        <td>${apt.doctorId?.name || 'N/A'}</td>
                        <td>${apt.doctorId?.specialization || 'N/A'}</td>
                        <td>${new Date(apt.appointmentDate).toLocaleDateString()}</td>
                        <td>${apt.appointmentTime}</td>
                        <td><span class="badge badge-${apt.status.toLowerCase()}">${apt.status}</span></td>
                        <td>${apt.hospital || 'N/A'}</td>
                        <td>
                            ${apt.status !== 'Cancelled' ? `
                                <button class="btn btn-secondary" onclick="editAppointment('${apt._id}')">Edit</button>
                                <button class="btn btn-danger" onclick="cancelAppointment('${apt._id}')">Cancel</button>
                            ` : '<span style="color: var(--text-secondary);">Cancelled</span>'}
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Search appointments
function searchAppointments() {
    const searchTerm = document.getElementById('searchAppointments').value.toLowerCase();
    const searchDate = document.getElementById('searchDate').value;

    let filtered = appointments.filter(apt => {
        const matchesSearch = !searchTerm || 
            (apt.doctorId?.name || '').toLowerCase().includes(searchTerm);
        const matchesDate = !searchDate || 
            new Date(apt.appointmentDate).toISOString().split('T')[0] === searchDate;
        return matchesSearch && matchesDate;
    });

    displayAppointments(filtered);
}

// Edit appointment
async function editAppointment(appointmentId) {
    const appointment = appointments.find(apt => apt._id === appointmentId);
    if (!appointment) return;

    document.getElementById('editAppointmentId').value = appointmentId;
    document.getElementById('editDate').value = new Date(appointment.appointmentDate).toISOString().split('T')[0];
    document.getElementById('editNotes').value = appointment.notes || '';
    currentDoctorId = appointment.doctorId._id;

    loadEditSlots();
    document.getElementById('editAppointmentModal').style.display = 'block';
}

// Load edit slots
async function loadEditSlots() {
    const date = document.getElementById('editDate').value;
    const timeSelect = document.getElementById('editTime');

    if (!currentDoctorId || !date) {
        timeSelect.innerHTML = '<option value="">Select date first</option>';
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/appointments/slots/${currentDoctorId}?date=${date}`, {
            headers: window.authHeaders
        });

        if (!response.ok) throw new Error('Failed to load available slots');

        const data = await response.json();
        const slots = data.availableSlots || [];

        timeSelect.innerHTML = slots.length > 0 
            ? slots.map(slot => `<option value="${slot}">${slot}</option>`).join('')
            : '<option value="">No available slots for this date</option>';
    } catch (error) {
        console.error('Load edit slots error:', error);
        timeSelect.innerHTML = '<option value="">Error loading slots</option>';
    }
}

// Close edit modal
function closeEditModal() {
    document.getElementById('editAppointmentModal').style.display = 'none';
}

// Update appointment
document.getElementById('editAppointmentForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const appointmentId = document.getElementById('editAppointmentId').value;
    const appointmentDate = document.getElementById('editDate').value;
    const appointmentTime = document.getElementById('editTime').value;
    const notes = document.getElementById('editNotes').value;

    try {
        const response = await fetch(`${API_BASE_URL}/api/appointments/${appointmentId}`, {
            method: 'PUT',
            headers: window.authHeaders,
            body: JSON.stringify({
                appointmentDate,
                appointmentTime,
                notes,
                status: 'Updated'
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to update appointment');
        }

        showAlert('Appointment updated successfully!', 'success');
        closeEditModal();
        loadAppointments();
    } catch (error) {
        console.error('Update appointment error:', error);
        showAlert('Failed to update appointment: ' + error.message);
    }
});

// Cancel appointment
async function cancelAppointment(appointmentId) {
    if (!confirm('Are you sure you want to cancel this appointment?')) return;

    try {
        const response = await fetch(`${API_BASE_URL}/api/appointments/${appointmentId}/cancel`, {
            method: 'PUT',
            headers: window.authHeaders
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to cancel appointment');
        }

        showAlert('Appointment cancelled successfully!', 'success');
        loadAppointments();
    } catch (error) {
        console.error('Cancel appointment error:', error);
        showAlert('Failed to cancel appointment: ' + error.message);
    }
}

// Load bills
async function loadBills() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/bills/patient`, {
            headers: window.authHeaders
        });

        if (!response.ok) throw new Error('Failed to load bills');

        const data = await response.json();
        displayBills(data.bills || []);
    } catch (error) {
        console.error('Load bills error:', error);
        showAlert('Failed to load bills: ' + error.message);
    }
}

// Display bills
function displayBills(billsList) {
    const container = document.getElementById('billsList');
    
    if (billsList.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No bills found</p>';
        return;
    }

    container.innerHTML = `
        <table class="data-table">
            <thead>
                <tr>
                    <th>Doctor</th>
                    <th>Amount</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Date</th>
                </tr>
            </thead>
            <tbody>
                ${billsList.map(bill => `
                    <tr>
                        <td>${bill.doctorId?.name || 'N/A'}</td>
                        <td>$${bill.amount.toFixed(2)}</td>
                        <td>${bill.description || 'N/A'}</td>
                        <td><span class="badge badge-${bill.status.toLowerCase()}">${bill.status}</span></td>
                        <td>${new Date(bill.createdAt).toLocaleDateString()}</td>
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
    const modal = document.getElementById('editAppointmentModal');
    if (event.target === modal) {
        closeEditModal();
    }
}

