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
            showToast('Session expired. Please login again.', 'warning');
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
        await loadNotifications();
    } catch (error) {
        console.error('Dashboard init error:', error);
    }
}

async function loadNotifications() {
    try {
        const response = await fetch(`${API_BASE}/notifications`);
        const data = await response.json();
        
        if (data.success) {
            const notifs = data.notifications;
            const unreadCount = notifs.filter(n => !n.is_read).length;
            const notifCountBadge = document.getElementById('notifCount');
            const notifList = document.getElementById('notifList');
            
            if (unreadCount > 0) {
                notifCountBadge.textContent = unreadCount;
                notifCountBadge.style.display = 'block';
            } else {
                notifCountBadge.style.display = 'none';
            }
            
            if (notifs.length === 0) {
                notifList.innerHTML = '<li class="empty-state" style="padding: 24px; text-align: center; color: var(--gray-400);">No notifications</li>';
            } else {
                notifList.innerHTML = notifs.map(n => `
                    <li style="padding: 12px 16px; border-bottom: 1px solid var(--gray-100); background: ${n.is_read ? '#fff' : '#f0fdf4'}; display: block; cursor: pointer;" onclick="markNotifRead(${n.notif_id}, this)">
                        <div style="font-size: 13px; color: var(--gray-800); margin-bottom: 4px;">${n.message}</div>
                        <div style="font-size: 11px; color: var(--gray-400);"><i class="fas fa-clock"></i> ${formatDate(n.created_at)}</div>
                    </li>
                `).join('');
            }
        }
    } catch (error) {
        console.error('Error loading notifications:', error);
    }
}

async function markNotifRead(notifId, element) {
    if (element.style.background === 'rgb(255, 255, 255)' || element.style.background === '#fff') return; // already read
    
    try {
        const response = await fetch(`${API_BASE}/notifications/read`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ notifId })
        });
        
        const data = await response.json();
        if (data.success) {
            element.style.background = '#fff';
            let count = parseInt(document.getElementById('notifCount').textContent);
            count = Math.max(0, count - 1);
            document.getElementById('notifCount').textContent = count;
            if (count === 0) document.getElementById('notifCount').style.display = 'none';
        }
    } catch (error) {
        console.error('Error marking notification read:', error);
    }
}

function toggleNotifs() {
    const menu = document.getElementById('notifMenu');
    if(menu.style.display === 'none') {
        menu.style.display = 'block';
    } else {
        menu.style.display = 'none';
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
    await displayTeamsAndLeaveTypes();
}

async function displayTeamsAndLeaveTypes() {
    try {
        const [teamsRes, typesRes] = await Promise.all([
            fetch(`${API_BASE}/teams`),
            fetch(`${API_BASE}/system/leave-types`)
        ]);
        
        const teamsData = await teamsRes.json();
        const typesData = await typesRes.json();
        
        const teamsTbody = document.getElementById('teamsTable');
        if (teamsTbody && teamsData.success && teamsData.teams.length > 0) {
            teamsTbody.innerHTML = teamsData.teams.map(t => `
                <tr>
                    <td><strong>${t.team_name}</strong></td>
                    <td>${t.dept_name || '-'}</td>
                    <td>${t.manager_name || 'Unassigned'}</td>
                </tr>
            `).join('');
        } else {
            teamsTbody.innerHTML = '<tr><td colspan="3" class="empty-state">No teams found</td></tr>';
        }
        
        const typesTbody = document.getElementById('leaveTypesTable');
        if (typesTbody && typesData.success && typesData.leaveTypes.length > 0) {
            typesTbody.innerHTML = typesData.leaveTypes.map(lt => `
                <tr>
                    <td><strong>${lt.type_name}</strong></td>
                    <td>${lt.default_days} days</td>
                    <td>${lt.description || '-'}</td>
                </tr>
            `).join('');
        } else {
            typesTbody.innerHTML = '<tr><td colspan="3" class="empty-state">No leave types found</td></tr>';
        }
    } catch (error) {
        console.error('Error fetching admin metadata:', error);
    }
}

async function updateEmployeeStats() {
    try {
        const response = await fetch(`${API_BASE}/stats`);
        const data = await response.json();

        if (data.success) {
            const stats = data.stats;
            document.getElementById('totalLeaves').textContent = stats.total < 10 ? '0' + stats.total : stats.total;
            document.getElementById('pendingLeaves').textContent = stats.pending < 10 ? '0' + stats.pending : stats.pending;
            document.getElementById('approvedLeaves').textContent = stats.approved < 10 ? '0' + stats.approved : stats.approved;
            document.getElementById('rejectedLeaves').textContent = stats.rejected < 10 ? '0' + stats.rejected : stats.rejected;
            
            // Side Widget Stats
            const totalAllowance = 20; // Default mockup logic
            const usedStr = stats.usedDays < 10 ? '0' + stats.usedDays : stats.usedDays;
            const balStr = stats.balanceDays < 10 ? '0' + stats.balanceDays : stats.balanceDays;
            const pct = Math.min(100, Math.round((stats.usedDays / totalAllowance) * 100));
            
            const balDaysEl = document.getElementById('balanceDaysDark');
            const usedDaysEl = document.getElementById('usedDaysDark');
            const pbFill = document.getElementById('balanceProgressBar');
            const pbLabel = document.getElementById('pbLabelUsed');
            
            if (balDaysEl) balDaysEl.textContent = balStr;
            if (usedDaysEl) usedDaysEl.textContent = usedStr;
            if (pbFill) pbFill.style.width = `${pct}%`;
            if (pbLabel) pbLabel.textContent = `USED (${pct}%)`;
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
            document.getElementById('adminTotalLeaves').textContent = stats.totalLeaves < 10 ? '0' + stats.totalLeaves : stats.totalLeaves;
            document.getElementById('adminPendingLeaves').textContent = stats.pendingLeaves < 10 ? '0' + stats.pendingLeaves : stats.pendingLeaves;
            const adminOnLeaveToday = document.getElementById('adminOnLeaveToday');
            if (adminOnLeaveToday) adminOnLeaveToday.textContent = stats.onLeaveToday < 10 ? '0' + stats.onLeaveToday : stats.onLeaveToday;
            
            const adminRejectedLeavesDisplay = document.getElementById('adminRejectedLeavesDisplay');
            if (adminRejectedLeavesDisplay) adminRejectedLeavesDisplay.textContent = stats.rejectedLeaves < 10 ? '0' + stats.rejectedLeaves : stats.rejectedLeaves;
            
            // Team Availability Grid
            if (data.teamAvailability && data.teamAvailability.length > 0) {
                const teamGrid = document.querySelector('.team-grid');
                if (teamGrid) {
                    teamGrid.innerHTML = data.teamAvailability.map(dept => {
                        const available = dept.total_users - dept.users_on_leave;
                        return `
                        <div class="team-stat">
                            <div class="team-stat-lbl">${dept.dept_name || 'Unassigned'}</div>
                            <div class="team-stat-val">${available}/${dept.total_users}</div>
                        </div>
                        `;
                    }).join('');
                }
            }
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

        container.innerHTML = data.leaves.map(leave => {
            const iconMap = {
                'casual': '<i class="fas fa-mug-hot"></i>',
                'sick': '<i class="fas fa-briefcase-medical"></i>',
                'vacation': '<i class="fas fa-plane"></i>',
                'emergency': '<i class="fas fa-home"></i>',
                'unpaid': '<i class="fas fa-plane-slash"></i>',
                'maternity': '<i class="fas fa-baby"></i>',
                'paternity': '<i class="fas fa-baby"></i>',
                'default': '<i class="fas fa-calendar-day"></i>'
            };
            const typeKey = leave.leave_type ? leave.leave_type.toLowerCase() : 'default';
            const icon = iconMap[typeKey] || iconMap['default'];
            const ftype = leave.leave_type ? leave.leave_type.charAt(0).toUpperCase() + leave.leave_type.slice(1) + ' Leave' : 'Leave';
            
            return `
            <div class="h-card status-${leave.status}">
                <div class="h-card-left">
                    <div style="background:var(--gray-50); padding:12px; border-radius:12px; color:var(--primary); font-size:24px;">
                        ${icon}
                    </div>
                    <div class="emp-details" style="flex:1;">
                        <div class="employee-req-header">
                            <span class="badge ${leave.status}-badge">${leave.status.toUpperCase()}</span>
                            <span class="employee-req-date"><i class="fas fa-calendar" style="color:var(--gray-400);"></i> ${formatDate(leave.start_date)} - ${formatDate(leave.end_date)}</span>
                            <span class="employee-req-days">• ${leave.total_days} days</span>
                        </div>
                        <div class="employee-req-title">${leave.reason || ftype}</div>
                        <div class="employee-req-desc">Request submitted for ${ftype.toLowerCase()}. All necessary handovers are documented in the internal portal. ${leave.rejection_reason ? '<br><span style="color:var(--danger);">Reason: '+leave.rejection_reason+'</span>' : ''}</div>
                    </div>
                </div>
                <div class="h-card-right">
                    <button class="icon-btn" onclick="showLeaveDetails(${leave.leave_id})" title="Details">
                        <i class="fas fa-pen" style="font-size:16px; color:var(--gray-400);"></i>
                    </button>
                    ${leave.status === 'pending' ? `
                    <button class="icon-btn" onclick="deleteLeave(${leave.leave_id})" title="Delete" style="margin-left:12px;">
                        <i class="fas fa-trash-alt" style="font-size:16px; color:var(--gray-400);"></i>
                    </button>
                    ` : `
                    <div style="margin-left:12px; width:24px; height:24px; background:var(--${leave.status === 'approved' ? 'success' : 'danger'}-light); border-radius:50%; display:flex; align-items:center; justify-content:center; color:var(--${leave.status === 'approved' ? 'success' : 'danger'}-text);">
                        <i class="fas fa-${leave.status === 'approved' ? 'check' : 'exclamation'}"></i>
                    </div>
                    `}
                </div>
            </div>
        `}).join('');
    } catch (error) {
        console.error('Error displaying leaves:', error);
    }
}

async function displayAllLeaves() {
    try {
        const response = await fetch(`${API_BASE}/leaves/all`);
        const data = await response.json();

        const tbody = document.getElementById('allLeavesList');

        if (!data.success || data.leaves.length === 0) {
            tbody.innerHTML = '<div class="empty-state"><p>No leave applications found</p></div>';
            return;
        }

        tbody.innerHTML = data.leaves.map(leave => {
            const iconMap = {
                'casual': '<i class="fas fa-mug-hot" style="color:#6366f1;"></i>',
                'sick': '<i class="fas fa-plus-square" style="color:#3b82f6;"></i>',
                'vacation': '<i class="fas fa-plane" style="color:#10b981;"></i>',
                'emergency': '<i class="fas fa-home" style="color:#f59e0b;"></i>',
                'unpaid': '<i class="fas fa-plane-slash" style="color:#6366f1;"></i>',
                'maternity': '<i class="fas fa-baby" style="color:#ec4899;"></i>',
                'paternity': '<i class="fas fa-baby" style="color:#3b82f6;"></i>',
                'medical': '<i class="fas fa-briefcase-medical" style="color:#6366f1;"></i>',
                'default': '<i class="fas fa-calendar-day" style="color:#6366f1;"></i>'
            };
            const typeKey = leave.leave_type ? leave.leave_type.toLowerCase() : 'default';
            const icon = iconMap[typeKey] || iconMap['default'];
            const titleType = leave.leave_type ? leave.leave_type.charAt(0).toUpperCase() + leave.leave_type.slice(1) + ' Leave' : 'Leave';
            
            return `
            <div class="h-card status-${leave.status}" style="margin-bottom:0; border-radius:12px;">
                <div class="h-card-left" style="flex: 2;">
                    <div class="emp-avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="emp-details">
                        <div class="emp-name">${leave.name}</div>
                        <div class="emp-role">${leave.user_id} • Operations</div>
                    </div>
                </div>
                
                <div class="h-card-middle" style="flex: 1.5;">
                    <div class="info-label">LEAVE TYPE</div>
                    <div class="info-value">
                        <div style="background:#eef2ff; width:20px; height:20px; display:flex; align-items:center; justify-content:center; border-radius:4px; font-size:10px;">${icon}</div>
                        ${titleType}
                    </div>
                </div>
                
                <div class="h-card-middle" style="flex: 2;">
                    <div class="info-label">DURATION</div>
                    <div class="info-value" style="font-size:13px;">${formatDate(leave.start_date)} - ${formatDate(leave.end_date)}</div>
                    <div class="info-sub">${leave.total_days} Business Days</div>
                </div>
                
                <div class="h-card-right" style="flex: 1.5; justify-content:center;">
                    ${leave.status === 'pending' ? `
                    <button class="btn btn-secondary" onclick="rejectLeave(${leave.leave_id})" style="padding:6px 16px; border-radius:20px; font-size:13px;">Reject</button>
                    <button class="btn btn-primary" onclick="approveLeave(${leave.leave_id})" style="padding:6px 16px; border-radius:20px; font-size:13px;">Approve</button>
                    ` : `
                    <span class="badge ${leave.status}-badge">${leave.status.toUpperCase()}</span>
                    `}
                </div>
            </div>
        `}).join('');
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
            showToast('Leave approved successfully!', 'success');
            await displayAllLeaves();
            await updateAdminStats();
        } else {
            showToast(data.message || 'Error approving leave', 'danger');
        }
    } catch (error) {
        console.error('Error approving leave:', error);
        showToast('Error approving leave', 'danger');
    }
}

async function rejectLeave(leaveId) {
    const rejectionReason = await showPrompt('Enter rejection reason:');

    if (!rejectionReason) return;

    try {
        const response = await fetch(`${API_BASE}/leaves/reject`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ leaveId, rejectionReason })
        });

        const data = await response.json();

        if (data.success) {
            showToast('Leave rejected successfully!', 'success');
            await displayAllLeaves();
            await updateAdminStats();
        } else {
            showToast(data.message || 'Error rejecting leave', 'danger');
        }
    } catch (error) {
        console.error('Error rejecting leave:', error);
        showToast('Error rejecting leave', 'danger');
    }
}

async function applyLeave() {
    const leaveType = document.getElementById('leaveType').value;
    const startDate = document.getElementById('startDate').value;
    const endDate = document.getElementById('endDate').value;
    const reason = document.getElementById('reason').value.trim();

    if (!leaveType || !startDate || !endDate || !reason) {
        showToast('Please fill all fields', 'warning');
        return;
    }

    if (new Date(startDate) > new Date(endDate)) {
        showToast('End date must be after start date', 'warning');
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
            showToast('Leave application submitted successfully!', 'success');
            await updateEmployeeStats();
            await displayEmployeeLeaves();
        } else {
            showToast(data.message || 'Error submitting leave application', 'danger');
        }
    } catch (error) {
        console.error('Error applying leave:', error);
        showToast('Error submitting leave application', 'danger');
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
    loadProfileData();
    openModal('profileModal');
}

async function loadProfileData() {
    try {
        const [contactsRes, attendanceRes, perfRes] = await Promise.all([
            fetch(`${API_BASE}/employee/emergency-contacts`),
            fetch(`${API_BASE}/employee/attendance-logs`),
            fetch(`${API_BASE}/employee/performance-evaluations`)
        ]);
        
        const contactsData = await contactsRes.json();
        const attendanceData = await attendanceRes.json();
        const perfData = await perfRes.json();
        
        const contactsContainer = document.getElementById('emergencyContactsList');
        if (contactsData.success && contactsData.contacts.length > 0) {
            contactsContainer.innerHTML = contactsData.contacts.map(c => `
                <div class="card" style="margin-bottom:0; padding:16px;">
                    <div style="font-weight:600; font-size:16px; margin-bottom:4px;">${c.contact_name}</div>
                    <div style="color:var(--gray-500); font-size:13px; margin-bottom:12px;">${c.relationship}</div>
                    <div style="font-size:14px;"><i class="fas fa-phone-alt" style="color:var(--gray-400); width:20px;"></i> ${c.phone_number}</div>
                    ${c.address ? `<div style="font-size:14px; margin-top:8px;"><i class="fas fa-map-marker-alt" style="color:var(--gray-400); width:20px;"></i> ${c.address}</div>` : ''}
                </div>
            `).join('');
        } else {
            contactsContainer.innerHTML = '<div class="empty-state" style="grid-column: span 2;">No emergency contacts found.</div>';
        }
        
        const attContainer = document.getElementById('attendanceList');
        if (attendanceData.success && attendanceData.logs.length > 0) {
            attContainer.innerHTML = attendanceData.logs.map(log => `
                <tr>
                    <td>${formatDate(log.log_date)}</td>
                    <td>${log.check_in || '-'}</td>
                    <td>${log.check_out || '-'}</td>
                    <td><span class="badge ${log.status === 'present' ? 'approved' : (log.status === 'absent' ? 'rejected' : 'pending')}">${log.status.toUpperCase()}</span></td>
                </tr>
            `).join('');
        } else {
            attContainer.innerHTML = '<tr><td colspan="4" class="empty-state" style="padding:24px;">No attendance records found.</td></tr>';
        }
        
        const perfContainer = document.getElementById('performanceList');
        if (perfData.success && perfData.evaluations.length > 0) {
            perfContainer.innerHTML = perfData.evaluations.map(review => `
                <div class="card" style="padding:20px; margin-bottom:16px;">
                    <div style="display:flex; justify-content:space-between; margin-bottom:12px; border-bottom:1px solid var(--gray-200); padding-bottom:12px;">
                        <div>
                            <div style="font-weight:600;">Reviewer: ${review.reviewer_name}</div>
                            <div style="font-size:12px; color:var(--gray-500); margin-top:4px;">Date: ${formatDate(review.eval_date)}</div>
                        </div>
                        <div style="font-size:18px; color:var(--warning-light);">
                            ${Array(review.rating).fill('<i class="fas fa-star"></i>').join('')}${Array(5-review.rating).fill('<i class="far fa-star"></i>').join('')}
                        </div>
                    </div>
                    <div style="font-size:14px; color:var(--gray-700); line-height:1.6;">
                        <strong>Feedback:</strong><br>${review.feedback}
                    </div>
                </div>
            `).join('');
        } else {
            perfContainer.innerHTML = '<div class="empty-state">No performance evaluations found.</div>';
        }
        
    } catch (error) {
        console.error('Error loading profile data:', error);
    }
}

function switchProfileTab(tab) {
    ['emergency', 'attendance', 'performance'].forEach(t => {
        const btn = document.getElementById(`tab-btn-${t}`);
        const content = document.getElementById(`tab-content-${t}`);
        if(t === tab) {
            btn.style.color = 'var(--primary)';
            btn.style.fontWeight = '600';
            content.classList.remove('hide');
        } else {
            btn.style.color = 'var(--gray-500)';
            btn.style.fontWeight = '500';
            content.classList.add('hide');
        }
    });
}

function showSettings() {
    showToast('Settings page functional module coming soon! System configurations logic here.', 'info');
}

let currentViewLeaveId = null;

async function showLeaveDetails(leaveId) {
    currentViewLeaveId = leaveId;
    document.getElementById('commentsList').innerHTML = 'Loading comments...';
    document.getElementById('documentsList').innerHTML = 'Loading documents...';
    openModal('leaveDetailsModal');
    
    await fetchCommentsAndDocs(leaveId);
    
    document.getElementById('btnSubmitComment').onclick = () => submitComment(leaveId);
    document.getElementById('btnUploadDoc').onclick = () => uploadDocument(leaveId);
}

async function fetchCommentsAndDocs(leaveId) {
    try {
        const [commentsRes, docsRes] = await Promise.all([
            fetch(`${API_BASE}/leaves/${leaveId}/comments`),
            fetch(`${API_BASE}/leaves/${leaveId}/documents`)
        ]);
        
        const commentsData = await commentsRes.json();
        const docsData = await docsRes.json();
        
        const cList = document.getElementById('commentsList');
        if (commentsData.success && commentsData.comments.length > 0) {
            cList.innerHTML = commentsData.comments.map(c => `
                <div style="margin-bottom: 12px; padding-bottom: 8px; border-bottom: 1px solid var(--gray-200);">
                    <div style="font-weight: 600; font-size: 13px;">${c.user_name} <span style="font-weight: normal; color: var(--gray-500); font-size: 11px;">${formatDate(c.created_at)}</span></div>
                    <div style="font-size: 14px; margin-top: 4px;">${c.comment_text}</div>
                </div>
            `).join('');
        } else {
            cList.innerHTML = '<div style="color: var(--gray-500); font-size: 13px;">No comments yet.</div>';
        }
        
        const dList = document.getElementById('documentsList');
        if (docsData.success && docsData.documents.length > 0) {
            dList.innerHTML = docsData.documents.map(d => `
                <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px; padding:12px; border:1px solid var(--gray-200); border-radius:6px; background:var(--white);">
                    <div style="display:flex; align-items:center; gap:8px;">
                        <i class="fas fa-file-pdf" style="color:var(--danger); font-size:20px;"></i>
                        <span style="font-size:14px; font-weight: 500;">${d.file_name}</span>
                    </div>
                    <span style="font-size: 11px; color: var(--gray-400);">Uploaded ${formatDate(d.upload_date)}</span>
                </div>
            `).join('');
        } else {
            dList.innerHTML = '<div style="color: var(--gray-500); font-size: 13px;">No documents uploaded.</div>';
        }
    } catch (error) {
        console.error('Error fetching details:', error);
    }
}

async function submitComment(leaveId) {
    const text = document.getElementById('newComment').value.trim();
    if (!text) return;
    
    try {
        const res = await fetch(`${API_BASE}/leaves/comments`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ leaveId, commentText: text })
        });
        const data = await res.json();
        if (data.success) {
            document.getElementById('newComment').value = '';
            await fetchCommentsAndDocs(leaveId);
        }
    } catch (error) {
        console.error('Error adding comment:', error);
    }
}

async function uploadDocument(leaveId) {
    const fileInput = document.getElementById('documentUpload');
    if (!fileInput.files.length) {
        showToast('Please select a file to upload', 'warning');
        return;
    }

    const file = fileInput.files[0];
    
    try {
        const res = await fetch(`${API_BASE}/leaves/documents`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ leaveId, fileName: file.name, filePath: '/uploads/' + file.name })
        });
        const data = await res.json();
        if (data.success) {
            fileInput.value = '';
            await fetchCommentsAndDocs(leaveId);
            showToast('Document uploaded successfully!', 'success');
        }
    } catch (error) {
        console.error('Error uploading document:', error);
    }
}

document.addEventListener('click', function(e) {
    const dropdown = document.getElementById('dropdownMenu');
    const toggle = document.querySelector('.dropdown-toggle');
    const profile = document.querySelector('.user-profile');
    
    const notifMenu = document.getElementById('notifMenu');
    const notifToggle = document.querySelector('.notif-toggle');

    if (dropdown && toggle && profile &&
        !dropdown.contains(e.target) &&
        !toggle.contains(e.target) &&
        !profile.contains(e.target)) {
        dropdown.classList.remove('active');
    }
    
    if (notifMenu && notifToggle && 
        !notifMenu.contains(e.target) && 
        !notifToggle.contains(e.target)) {
        notifMenu.style.display = 'none';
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

// Export active data to CSV
window.exportToCSV = async function() {
    try {
        const res = await fetch(`${API_BASE}/leaves/all`);
        const data = await res.json();
        if (!data.success || !data.leaves.length) return showToast('No data to export', 'warning');
        
        let csvContent = 'data:text/csv;charset=utf-8,';
        csvContent += 'Leave ID,User,Department,Leave Type,Start,End,Total Days,Status\\n';
        
        data.leaves.forEach(l => {
            csvContent += `${l.leave_id},"${l.name}","${l.department}","${l.leave_type}",${formatDate(l.start_date)},${formatDate(l.end_date)},${l.total_days},${l.status}\\n`;
        });
        
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', 'Luminous_Leave_Report.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } catch (error) {
        console.error('Export failed:', error);
        showToast('Failed to export CSV', 'danger');
    }
};

window.downloadPolicy = function() {
    const link = document.createElement('a');
    link.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent('EMPLOYEE LEAVE POLICY\\n\\n1. Planned vacations require 14 days notice.\\n2. Sick leaves > 2 days require a medical note.\\n3. Casual leaves must be documented.');
    link.download = 'Luminous_Enterprise_Policy.txt';
    link.click();
};

window.switchNavTab = function(element, targetArea) {
    if (element.classList.contains('nav-tab')) {
        document.querySelectorAll('.nav-tab').forEach(el => el.classList.remove('active'));
        // Sync Sidebar
        const idx = Array.from(document.querySelectorAll('.nav-tab')).indexOf(element);
        document.querySelectorAll('.nav-menu .nav-item').forEach((el, i) => { if(i===idx) el.classList.add('active'); else el.classList.remove('active'); });
    } else {
        document.querySelectorAll('.nav-item').forEach(el => el.classList.remove('active'));
        // Sync Top Nav
        const idx = Array.from(document.querySelectorAll('.nav-menu .nav-item')).indexOf(element);
        document.querySelectorAll('.top-nav-tabs .nav-tab').forEach((el, i) => { if(i===idx) el.classList.add('active'); else el.classList.remove('active'); });
    }
    element.classList.add('active');

    // Determine current user view prefix
    const prefix = document.getElementById('adminView').classList.contains('hide') ? 'emp' : 'admin';
    
    // Hide all tab sections inside the active view
    document.querySelectorAll(`.tab-section`).forEach(sec => sec.classList.add('hide'));

    // Show the target section
    const targetSectionId = `${prefix}-tab-${targetArea}`;
    const targetEl = document.getElementById(targetSectionId);
    if (targetEl) targetEl.classList.remove('hide');
};

window.showToast = function(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    
    const toast = document.createElement('div');
    toast.className = "toast toast-";
    
    const iconBase = type === 'success' ? 'fa-check-circle' : type === 'danger' ? 'fa-exclamation-circle' : 'fa-info-circle';
    const colorStyle = type === 'success' ? '#10b981' : type === 'danger' ? '#ef4444' : '#6366f1';
    
    toast.innerHTML = `<i class="fas ${iconBase}" style="color:${colorStyle}; font-size:18px;"></i> <div>${message}</div>`;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.classList.add('toast-out');
        toast.addEventListener('animationend', () => toast.remove());
    }, 3500);
};

window.showPrompt = function(message) {
    return new Promise((resolve) => {
        const modal = document.getElementById('customPromptModal');
        if (!modal) return resolve(null);
        
        document.getElementById('promptMessage').textContent = message;
        const input = document.getElementById('promptInput');
        input.value = '';
        modal.classList.add('active');
        input.focus();
        
        const cleanupAndResolve = (val) => {
            modal.classList.remove('active');
            document.getElementById('promptConfirmBtn').replaceWith(document.getElementById('promptConfirmBtn').cloneNode(true));
            document.getElementById('promptCancelBtn').replaceWith(document.getElementById('promptCancelBtn').cloneNode(true));
            resolve(val);
        };
        
        document.getElementById('promptConfirmBtn').addEventListener('click', () => cleanupAndResolve(input.value));
        document.getElementById('promptCancelBtn').addEventListener('click', () => cleanupAndResolve(null));
        
        input.onkeydown = (e) => {
            if (e.key === 'Enter') cleanupAndResolve(input.value);
            if (e.key === 'Escape') cleanupAndResolve(null);
        };
    });
};


window.restoreEmployeeLeaves = async function() {
    const confirmText = await showPrompt('Type "RESTORE" to reset all employee leave balances to 20 days:');
    
    if (confirmText !== 'RESTORE') {
        if (confirmText !== null) showToast('Verification failed. Action cancelled.', 'warning');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/system/restore-leaves`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' }
        });
        const data = await response.json();
        
        if (data.success) {
            showToast(data.message, 'success');
            if (document.getElementById('adminView') && !document.getElementById('adminView').classList.contains('hide')) {
                await updateAdminStats();
            }
        } else {
            showToast(data.message || 'Failed to restore leaves.', 'danger');
        }
    } catch (err) {
        console.error('Restore Error:', err);
        showToast('System error while restoring balances.', 'danger');
    }
};

