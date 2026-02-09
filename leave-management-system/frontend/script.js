const API_BASE = 'http://localhost:5000/api';

let currentUser = null;
let isAdmin = false;

const LEAVE_TYPES = {
    casual: 'Casual Leave',
    sick: 'Sick Leave',
    vacation: 'Vacation Leave',
    emergency: 'Emergency Leave',
    maternity: 'Maternity Leave',
    paternity: 'Paternity Leave'
};

async function login(username, password) {
    try {
        const response = await fetch(`${API_BASE}/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Login error:', error);
        return { success: false, message: 'Network error' };
    }
}

async function logout() {
    try {
        await fetch(`${API_BASE}/logout`, { method: 'POST' });
        window.location.href = '/';
    } catch (error) {
        console.error('Logout error:', error);
        window.location.href = '/';
    }
}

async function checkAuth() {
    try {
        const response = await fetch(`${API_BASE}/check-session`);
        const data = await response.json();

        if (!data.authenticated) {
            alert('Session expired. Please login again.');
            window.location.href = '/';
            return false;
        }

        currentUser = data.user.id;
        isAdmin = data.user.role === 'admin';
        return true;
    } catch (error) {
        console.error('Auth check error:', error);
        window.location.href = '/';
        return false;
    }
}

async function initDashboard() {
    if (!await checkAuth()) return;

    try {
        const response = await fetch(`${API_BASE}/check-session`);
        const data = await response.json();

        if (isAdmin) {
            document.getElementById('username-display').textContent = data.user.name;
            document.getElementById('userRole').textContent = 'Administrator';
            document.getElementById('userId').textContent = 'Role: Administrator';
            await loadAdminDashboard();
        } else {
            document.getElementById('username-display').textContent = data.user.name;
            document.getElementById('userRole').textContent = 'Employee';
            document.getElementById('userId').textContent = 'ID: ' + data.user.id;
            await loadEmployeeDashboard();
        }
    } catch (error) {
        console.error('Dashboard init error:', error);
    }
}

async function loadEmployeeDashboard() {
    document.getElementById('employeeView').classList.remove('hide');
    document.getElementById('adminView').classList.add('hide');

    await updateEmployeeStats();
    await displayEmployeeLeaves();
}

async function loadAdminDashboard() {
    document.getElementById('adminView').classList.remove('hide');
    document.getElementById('employeeView').classList.add('hide');

    await updateAdminStats();
    await displayAllLeaves();
}

async function updateEmployeeStats() {
    try {
        const response = await fetch(`${API_BASE}/stats`);
        const data = await response.json();

        if (data.success) {
            const stats = data.stats;
            document.getElementById('totalLeaves').textContent = stats.total;
            document.getElementById('pendingLeaves').textContent = stats.pending;
            document.getElementById('approvedLeaves').textContent = stats.approved;
            document.getElementById('rejectedLeaves').textContent = stats.rejected;
            document.getElementById('usedDays').textContent = stats.usedDays;
            document.getElementById('balanceDays').textContent = stats.balanceDays;
        }
    } catch (error) {
        console.error('Error updating stats:', error);
    }
}

async function updateAdminStats() {
    try {
        const response = await fetch(`${API_BASE}/stats/admin`);
        const data = await response.json();

        if (data.success) {
            const stats = data.stats;
            document.getElementById('adminTotalLeaves').textContent = stats.totalLeaves;
            document.getElementById('adminPendingLeaves').textContent = stats.pendingLeaves;
            document.getElementById('adminApprovedLeaves').textContent = stats.approvedLeaves;
            document.getElementById('totalEmployees').textContent = stats.totalEmployees;
        }
    } catch (error) {
        console.error('Error updating admin stats:', error);
    }
}

async function displayEmployeeLeaves() {
    try {
        const response = await fetch(`${API_BASE}/leaves`);
        const data = await response.json();

        const container = document.getElementById('leavesContainer');

        if (!data.success || data.leaves.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-inbox"></i>
                    <h3>No Leave Applications</h3>
                    <p>You haven't applied for any leaves yet. Click "Apply for Leave" to get started.</p>
                </div>
            `;
            return;
        }

        container.innerHTML = data.leaves.map(leave => `
            <div class="leave-card ${leave.status}">
                <div class="leave-card-header">
                    <div class="leave-type">${LEAVE_TYPES[leave.leave_type]}</div>
                    <span class="badge ${leave.status}">${leave.status.toUpperCase()}</span>
                </div>
                <div class="leave-dates">
                    <i class="fas fa-calendar"></i>
                    <span>${formatDate(leave.start_date)} to ${formatDate(leave.end_date)}</span>
                    <span>(${leave.total_days} days)</span>
                </div>
                <div class="leave-reason">
                    <strong>Reason:</strong> ${leave.reason}
                </div>
                ${leave.status === 'rejected' && leave.rejection_reason ? `
                    <div class="leave-reason" style="color: var(--danger);">
                        <strong>Rejection Reason:</strong> ${leave.rejection_reason}
                    </div>
                ` : ''}
                <div class="leave-dates" style="margin-top: 12px;">
                    <i class="fas fa-clock"></i>
                    <span>Applied on ${formatDate(leave.applied_date)}</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error displaying leaves:', error);
    }
}

async function displayAllLeaves() {
    try {
        const response = await fetch(`${API_BASE}/leaves/all`);
        const data = await response.json();

        const tbody = document.getElementById('allLeavesTable');

        if (!data.success || data.leaves.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" class="empty-state"><p>No leave applications found</p></td></tr>';
            return;
        }

        tbody.innerHTML = data.leaves.map(leave => `
            <tr>
                <td><strong>${leave.user_id}</strong><br><small>${leave.name}</small></td>
                <td>${LEAVE_TYPES[leave.leave_type]}</td>
                <td>${formatDate(leave.start_date)}</td>
                <td>${formatDate(leave.end_date)}</td>
                <td>${leave.total_days}</td>
                <td>${leave.reason}</td>
                <td><span class="badge ${leave.status}">${leave.status.toUpperCase()}</span></td>
                <td>
                    ${leave.status === 'pending' ? `
                        <button class="btn btn-success" style="padding: 6px 12px; font-size: 12px;" onclick="approveLeave(${leave.leave_id})">
                            <i class="fas fa-check"></i> Approve
                        </button>
                        <button class="btn btn-danger" style="padding: 6px 12px; font-size: 12px; margin-top: 4px;" onclick="rejectLeave(${leave.leave_id})">
                            <i class="fas fa-times"></i> Reject
                        </button>
                    ` : '-'}
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error displaying all leaves:', error);
    }
}

async function approveLeave(leaveId) {
    try {
        const response = await fetch(`${API_BASE}/leaves/approve`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ leaveId })
        });

        const data = await response.json();

        if (data.success) {
            alert('Leave approved successfully!');
            await displayAllLeaves();
            await updateAdminStats();
        } else {
            alert(data.message || 'Error approving leave');
        }
    } catch (error) {
        console.error('Error approving leave:', error);
        alert('Error approving leave');
    }
}

async function rejectLeave(leaveId) {
    const rejectionReason = prompt('Enter rejection reason:');

    if (!rejectionReason) return;

    try {
        const response = await fetch(`${API_BASE}/leaves/reject`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ leaveId, rejectionReason })
        });

        const data = await response.json();

        if (data.success) {
            alert('Leave rejected successfully!');
            await displayAllLeaves();
            await updateAdminStats();
        } else {
            alert(data.message || 'Error rejecting leave');
        }
    } catch (error) {
        console.error('Error rejecting leave:', error);
        alert('Error rejecting leave');
    }
}

async function applyLeave() {
    const leaveType = document.getElementById('leaveType').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const reason = document.getElementById('reason').value.trim();

    if (!leaveType || !startDate || !endDate || !reason) {
        alert('Please fill all fields');
        return;
    }

    if (new Date(startDate) > new Date(endDate)) {
        alert('End date must be after start date');
        return;
    }

    const totalDays = calculateDays(startDate, endDate);

    try {
        const response = await fetch(`${API_BASE}/leaves/apply`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ leaveType, startDate, endDate, reason, totalDays })
        });

        const data = await response.json();

        if (data.success) {
            closeModal('applyLeaveModal');
            document.getElementById('leaveForm').reset();
            alert('Leave application submitted successfully!');
            await updateEmployeeStats();
            await displayEmployeeLeaves();
        } else {
            alert(data.message || 'Error submitting leave application');
        }
    } catch (error) {
        console.error('Error applying leave:', error);
        alert('Error submitting leave application');
    }
}

function calculateDays(start, end) {
    const startDate = new Date(start);
    const endDate = new Date(end);
    const diffTime = Math.abs(endDate - startDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return date.toLocaleDateString('en-US', options);
}

function toggleDropdown() {
    document.getElementById('dropdownMenu').classList.toggle('active');
}

function openModal(modalId) {
    document.getElementById(modalId).classList.add('active');
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('active');
}

function showProfile() {
    toggleDropdown();
    alert('Profile page coming soon!');
}

function showSettings() {
    toggleDropdown();
    alert('Settings page coming soon!');
}

document.addEventListener('click', function(e) {
    const dropdown = document.getElementById('dropdownMenu');
    const toggle = document.querySelector('.dropdown-toggle');
    const profile = document.querySelector('.user-profile');

    if (dropdown && toggle && profile &&
        !dropdown.contains(e.target) &&
        !toggle.contains(e.target) &&
        !profile.contains(e.target)) {
        dropdown.classList.remove('active');
    }
});

document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal').forEach(modal => {
            modal.classList.remove('active');
        });
    }
});

if (typeof window !== 'undefined') {
    const today = new Date().toISOString().split('T')[0];
    if (document.getElementById('startDate')) {
        document.getElementById('startDate').min = today;
    }
    if (document.getElementById('endDate')) {
        document.getElementById('endDate').min = today;
    }
}
