// Doctor Dashboard JavaScript

const API_BASE_URL = window.location.origin;
let currentUser = null;
let patients = [];
let appointments = [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    loadPatientHistory();
    loadBills();
    loadPatients();
});

// Check authentication
async function checkAuth() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');

    if (!token || user.role !== 'doctor') {
        window.location.href = '/';
        return;
    }

    currentUser = user;
    document.getElementById('doctorName').textContent = user.name || user.username || 'Doctor';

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

// Load patient history (appointments with this doctor)
async function loadPatientHistory() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/appointments?doctorId=${currentUser.doctorId}`, {
            headers: window.authHeaders
        });

        if (!response.ok) throw new Error('Failed to load patient history');

        const data = await response.json();
        displayPatientHistory(data.appointments || []);
    } catch (error) {
        console.error('Load patient history error:', error);
        showAlert('Failed to load patient history: ' + error.message);
    }
}

// Display patient history
function displayPatientHistory(appointmentsList) {
    const container = document.getElementById('patientsList');
    
    if (appointmentsList.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">No patient history found</p>';
        return;
    }

    // Group by patient
    const patientMap = {};
    appointmentsList.forEach(apt => {
        const patientId = apt.patientId._id;
        if (!patientMap[patientId]) {
            patientMap[patientId] = {
                patient: apt.patientId,
                appointments: []
            };
        }
        patientMap[patientId].appointments.push(apt);
    });

    container.innerHTML = Object.values(patientMap).map(({ patient, appointments }) => `
        <div class="card" style="margin-bottom: 20px;">
            <h3>${patient.fullName || patient.username}</h3>
            <p><strong>Email:</strong> ${patient.email}</p>
            <p><strong>Phone:</strong> ${patient.phone || 'N/A'}</p>
            <h4 style="margin-top: 15px;">Appointments (${appointments.length})</h4>
            <table class="data-table" style="margin-top: 10px;">
                <thead>
                    <tr>
                        <th>Date</th>
                        <th>Time</th>
                        <th>Status</th>
                        <th>Notes</th>
                    </tr>
                </thead>
                <tbody>
                    ${appointments.map(apt => `
                        <tr>
                            <td>${new Date(apt.appointmentDate).toLocaleDateString()}</td>
                            <td>${apt.appointmentTime}</td>
                            <td><span class="badge badge-${apt.status.toLowerCase()}">${apt.status}</span></td>
                            <td>${apt.notes || 'N/A'}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `).join('');
}

// Load bills
async function loadBills() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/bills?doctorId=${currentUser.doctorId}`, {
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
                    <th>Patient</th>
                    <th>Amount</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${billsList.map(bill => `
                    <tr>
                        <td>${bill.patientId?.fullName || bill.patientId?.username || 'N/A'}</td>
                        <td>$${bill.amount.toFixed(2)}</td>
                        <td>${bill.description || 'N/A'}</td>
                        <td><span class="badge badge-${bill.status.toLowerCase()}">${bill.status}</span></td>
                        <td>${new Date(bill.createdAt).toLocaleDateString()}</td>
                        <td>
                            <button class="btn btn-secondary" onclick="editBill('${bill._id}')">Edit</button>
                            <button class="btn btn-danger" onclick="deleteBill('${bill._id}')">Delete</button>
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        </table>
    `;
}

// Load patients for bill creation
async function loadPatients() {
    try {
        // Get all appointments to find patients
        const response = await fetch(`${API_BASE_URL}/api/appointments?doctorId=${currentUser.doctorId}`, {
            headers: window.authHeaders
        });

        if (!response.ok) throw new Error('Failed to load patients');

        const data = await response.json();
        const patientMap = {};
        (data.appointments || []).forEach(apt => {
            if (apt.patientId) {
                patientMap[apt.patientId._id] = apt.patientId;
            }
        });
        patients = Object.values(patientMap);

        // Populate patient select
        const select = document.getElementById('billPatientId');
        select.innerHTML = '<option value="">Select Patient</option>';
        patients.forEach(patient => {
            const option = document.createElement('option');
            option.value = patient._id;
            option.textContent = patient.fullName || patient.username;
            select.appendChild(option);
        });
    } catch (error) {
        console.error('Load patients error:', error);
    }
}

// Show add bill modal
function showAddBillModal() {
    document.getElementById('billModalTitle').textContent = 'Add Bill';
    document.getElementById('billForm').reset();
    document.getElementById('billId').value = '';
    loadAppointmentsForBill();
    document.getElementById('billModal').style.display = 'block';
}

// Load appointments for selected patient
async function loadAppointmentsForBill() {
    const patientId = document.getElementById('billPatientId').value;
    const appointmentSelect = document.getElementById('billAppointmentId');
    
    if (!patientId) {
        appointmentSelect.innerHTML = '<option value="">Select Appointment</option>';
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/api/appointments?patientId=${patientId}&doctorId=${currentUser.doctorId}`, {
            headers: window.authHeaders
        });

        if (!response.ok) throw new Error('Failed to load appointments');

        const data = await response.json();
        appointments = data.appointments || [];

        appointmentSelect.innerHTML = '<option value="">Select Appointment</option>';
        appointments.forEach(apt => {
            const option = document.createElement('option');
            option.value = apt._id;
            option.textContent = `${new Date(apt.appointmentDate).toLocaleDateString()} - ${apt.appointmentTime}`;
            appointmentSelect.appendChild(option);
        });
    } catch (error) {
        console.error('Load appointments error:', error);
    }
}

// Edit bill
async function editBill(billId) {
    try {
        const response = await fetch(`${API_BASE_URL}/api/bills/${billId}`, {
            headers: window.authHeaders
        });

        if (!response.ok) throw new Error('Failed to load bill');

        const data = await response.json();
        const bill = data.bill;

        document.getElementById('billModalTitle').textContent = 'Edit Bill';
        document.getElementById('billId').value = bill._id;
        document.getElementById('billPatientId').value = bill.patientId._id;
        document.getElementById('billAmount').value = bill.amount;
        document.getElementById('billDescription').value = bill.description || '';
        document.getElementById('billStatus').value = bill.status;

        loadAppointmentsForBill();
        setTimeout(() => {
            if (bill.appointmentId) {
                document.getElementById('billAppointmentId').value = bill.appointmentId._id || bill.appointmentId;
            }
        }, 500);

        document.getElementById('billModal').style.display = 'block';
    } catch (error) {
        console.error('Edit bill error:', error);
        showAlert('Failed to load bill: ' + error.message);
    }
}

// Close bill modal
function closeBillModal() {
    document.getElementById('billModal').style.display = 'none';
}

// Save bill
document.getElementById('billForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const billId = document.getElementById('billId').value;
    const patientId = document.getElementById('billPatientId').value;
    const appointmentId = document.getElementById('billAppointmentId').value;
    const amount = parseFloat(document.getElementById('billAmount').value);
    const description = document.getElementById('billDescription').value;
    const status = document.getElementById('billStatus').value;

    try {
        const url = billId 
            ? `${API_BASE_URL}/api/bills/${billId}`
            : `${API_BASE_URL}/api/bills`;
        
        const method = billId ? 'PUT' : 'POST';

        const response = await fetch(url, {
            method,
            headers: window.authHeaders,
            body: JSON.stringify({
                patientId,
                appointmentId: appointmentId || undefined,
                amount,
                description,
                status
            })
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || 'Failed to save bill');
        }

        showAlert(billId ? 'Bill updated successfully' : 'Bill created successfully', 'success');
        closeBillModal();
        loadBills();
    } catch (error) {
        console.error('Save bill error:', error);
        showAlert('Failed to save bill: ' + error.message);
    }
});

// Delete bill
async function deleteBill(billId) {
    if (!confirm('Are you sure you want to delete this bill?')) return;

    try {
        const response = await fetch(`${API_BASE_URL}/api/bills/${billId}`, {
            method: 'DELETE',
            headers: window.authHeaders
        });

        if (!response.ok) throw new Error('Failed to delete bill');

        showAlert('Bill deleted successfully', 'success');
        loadBills();
    } catch (error) {
        console.error('Delete bill error:', error);
        showAlert('Failed to delete bill: ' + error.message);
    }
}

// Update appointments when patient changes
document.getElementById('billPatientId').addEventListener('change', loadAppointmentsForBill);

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('role');
    window.location.href = '/';
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modal = document.getElementById('billModal');
    if (event.target === modal) {
        closeBillModal();
    }
}

