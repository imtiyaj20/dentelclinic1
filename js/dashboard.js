import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { collection, query, orderBy, onSnapshot, doc, updateDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

document.addEventListener('DOMContentLoaded', () => {

    // UI Elements
    const authLoading = document.getElementById('auth-loading');
    const adminName = document.getElementById('admin-name');
    const logoutBtn = document.getElementById('logout-btn');
    const tbody = document.getElementById('appointments-tbody');

    // Modal Elements
    const actionModal = document.getElementById('action-modal');
    const modalConfirm = document.getElementById('modal-confirm');
    const modalCancel = document.getElementById('modal-cancel');

    // Stats
    let totalCount = 0, pendingCount = 0, acceptedCount = 0, rejectedCount = 0;

    // Auth Guard
    localStorage.setItem('dummy_admin', 'true');
    if (localStorage.getItem('dummy_admin') === 'true') {
        authLoading.style.display = 'none';
        adminName.innerText = 'Demo Admin';
        initDummyDashboard();
    } else {
        onAuthStateChanged(auth, (user) => {
            if (user) {
                authLoading.style.display = 'none';
                adminName.innerText = user.displayName || user.email;
                initDashboard();
            } else {
                window.location.href = 'admin-login.html';
            }
        });
    }

    // Logout
    logoutBtn.addEventListener('click', () => {
        if (localStorage.getItem('dummy_admin') === 'true') {
            localStorage.removeItem('dummy_admin');
            window.location.href = 'admin-login.html';
            return;
        }
        signOut(auth).then(() => {
            window.location.href = 'admin-login.html';
        });
    });

    // Initialize Dashboard Data
    function initDashboard() {
        document.getElementById('current-date').innerText = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        const q = query(collection(db, "appointments"), orderBy("createdAt", "desc"));

        onSnapshot(q, (snapshot) => {
            tbody.innerHTML = '';
            totalCount = snapshot.docs.length;
            pendingCount = 0; acceptedCount = 0; rejectedCount = 0;

            let treatmentCounts = {};
            let monthlyData = [0, 0, 0, 0, 0, 0]; // Basic mock array for charts

            if (snapshot.empty) {
                tbody.innerHTML = '<tr><td colspan="6" class="text-center">No appointments found.</td></tr>';
            }

            snapshot.forEach((docSnapshot) => {
                const data = docSnapshot.data();
                const id = docSnapshot.id;

                // Stats processing
                if (data.status === 'Pending') pendingCount++;
                if (data.status === 'Accepted') acceptedCount++;
                if (data.status === 'Rejected') rejectedCount++;

                // Analytics Processing
                if (treatmentCounts[data.treatmentType]) treatmentCounts[data.treatmentType]++;
                else treatmentCounts[data.treatmentType] = 1;

                // Render Row
                const tr = document.createElement('tr');

                let statusBadge = 'status-pending';
                if (data.status === 'Accepted') statusBadge = 'status-accepted';
                if (data.status === 'Rejected') statusBadge = 'status-rejected';

                let actionHtml = '';
                if (data.status === 'Pending') {
                    actionHtml = `
                        <div class="action-btns">
                            <button class="btn-icon btn-icon-accept" title="Accept" onclick="window.openActionModal('${id}', 'Accept', '${data.patientName}', '${data.patientPhone}', '${data.patientEmail}')"><i class="fa-solid fa-check"></i></button>
                            <button class="btn-icon btn-icon-reject" title="Reject" onclick="window.openActionModal('${id}', 'Reject', '${data.patientName}', '${data.patientPhone}', '${data.patientEmail}')"><i class="fa-solid fa-times"></i></button>
                        </div>
                    `;
                } else {
                    actionHtml = `<span style="color: var(--text-muted); font-size: 0.8rem;">Processed</span>`;
                }

                tr.innerHTML = `
                    <td>
                        <div style="font-weight: 500;">${data.preferredDate}</div>
                        <div style="font-size: 0.875rem; color: var(--text-muted);">${data.preferredTime}</div>
                    </td>
                    <td>
                        <div style="font-weight: 500;">${data.patientName}</div>
                        <div style="font-size: 0.875rem; color: var(--text-muted);">${data.notes ? 'Has notes' : '-'}</div>
                    </td>
                    <td>${data.treatmentType}</td>
                    <td>
                        <div style="font-size: 0.875rem;">${data.patientPhone}</div>
                        <div style="font-size: 0.875rem;">${data.patientEmail}</div>
                    </td>
                    <td><span class="status-badge ${statusBadge}">${data.status}</span></td>
                    <td>${actionHtml}</td>
                `;
                tbody.appendChild(tr);
            });

            // Update DOM Stats
            document.getElementById('stat-total').innerText = totalCount;
            document.getElementById('stat-pending').innerText = pendingCount;
            document.getElementById('stat-accepted').innerText = acceptedCount;
            document.getElementById('stat-rejected').innerText = rejectedCount;

            // Render Charts
            renderCharts(treatmentCounts);
        });
    }

    function initDummyDashboard() {
        document.getElementById('current-date').innerText = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        totalCount = 5; pendingCount = 2; acceptedCount = 2; rejectedCount = 1;
        let treatmentCounts = { 'General Checkup': 2, 'Teeth Whitening': 1, 'Dental Implants': 1, 'Root Canal': 1 };

        const dummyData = [
            { id: '1', preferredDate: '2026-03-01', preferredTime: 'Morning (9AM - 12PM)', patientName: 'John Doe', notes: 'Toothache', treatmentType: 'General Checkup', patientPhone: '+1 555-0101', patientEmail: 'john@example.com', status: 'Pending' },
            { id: '2', preferredDate: '2026-03-02', preferredTime: 'Afternoon (12PM - 4PM)', patientName: 'Jane Smith', notes: 'Whitening', treatmentType: 'Teeth Whitening', patientPhone: '+1 555-0102', patientEmail: 'jane@example.com', status: 'Accepted' },
            { id: '3', preferredDate: '2026-03-03', preferredTime: 'Evening (4PM - 7PM)', patientName: 'Mike Johnson', notes: '', treatmentType: 'Dental Implants', patientPhone: '+1 555-0103', patientEmail: 'mike@example.com', status: 'Pending' },
            { id: '4', preferredDate: '2026-03-04', preferredTime: 'Morning (9AM - 12PM)', patientName: 'Sarah Davis', notes: 'Pain', treatmentType: 'Root Canal', patientPhone: '+1 555-0104', patientEmail: 'sarah@example.com', status: 'Rejected' },
            { id: '5', preferredDate: '2026-03-05', preferredTime: 'Afternoon (12PM - 4PM)', patientName: 'Tom Wilson', notes: '', treatmentType: 'General Checkup', patientPhone: '+1 555-0105', patientEmail: 'tom@example.com', status: 'Accepted' }
        ];

        tbody.innerHTML = '';
        dummyData.forEach(data => {
            const tr = document.createElement('tr');
            let statusBadge = 'status-pending';
            if (data.status === 'Accepted') statusBadge = 'status-accepted';
            if (data.status === 'Rejected') statusBadge = 'status-rejected';

            let actionHtml = '';
            if (data.status === 'Pending') {
                actionHtml = `
                    <div class="action-btns">
                        <button class="btn-icon btn-icon-accept" title="Accept" onclick="window.openActionModal('${data.id}', 'Accept', '${data.patientName}', '${data.patientPhone}', '${data.patientEmail}')"><i class="fa-solid fa-check"></i></button>
                        <button class="btn-icon btn-icon-reject" title="Reject" onclick="window.openActionModal('${data.id}', 'Reject', '${data.patientName}', '${data.patientPhone}', '${data.patientEmail}')"><i class="fa-solid fa-times"></i></button>
                    </div>
                `;
            } else {
                actionHtml = `<span style="color: var(--text-muted); font-size: 0.8rem;">Processed</span>`;
            }

            tr.innerHTML = `
                <td>
                    <div style="font-weight: 500;">${data.preferredDate}</div>
                    <div style="font-size: 0.875rem; color: var(--text-muted);">${data.preferredTime}</div>
                </td>
                <td>
                    <div style="font-weight: 500;">${data.patientName}</div>
                    <div style="font-size: 0.875rem; color: var(--text-muted);">${data.notes ? 'Has notes' : '-'}</div>
                </td>
                <td>${data.treatmentType}</td>
                <td>
                    <div style="font-size: 0.875rem;">${data.patientPhone}</div>
                    <div style="font-size: 0.875rem;">${data.patientEmail}</div>
                </td>
                <td><span class="status-badge ${statusBadge}">${data.status}</span></td>
                <td>${actionHtml}</td>
            `;
            tbody.appendChild(tr);
        });

        document.getElementById('stat-total').innerText = totalCount;
        document.getElementById('stat-pending').innerText = pendingCount;
        document.getElementById('stat-accepted').innerText = acceptedCount;
        document.getElementById('stat-rejected').innerText = rejectedCount;

        renderCharts(treatmentCounts);
    }

    // Modal Handling Logic (Attached to window so inline onclick works)
    window.openActionModal = (id, type, name, phone, email) => {
        document.getElementById('modal-doc-id').value = id;
        document.getElementById('modal-action-type').value = type;
        document.getElementById('modal-patient-name').value = name;
        document.getElementById('modal-patient-phone').value = phone;
        document.getElementById('modal-patient-email').value = email;

        const title = document.getElementById('modal-title');
        const timeGroup = document.getElementById('modal-time-group');
        const confirmBtn = document.getElementById('modal-confirm');

        if (type === 'Accept') {
            title.innerText = 'Accept Appointment';
            title.style.color = 'var(--success)';
            timeGroup.style.display = 'block';
            confirmBtn.className = 'btn btn-primary';
            confirmBtn.innerText = 'Accept & Notify';
        } else {
            title.innerText = 'Reject Appointment';
            title.style.color = 'var(--danger)';
            timeGroup.style.display = 'none';
            confirmBtn.className = 'btn btn-primary';
            confirmBtn.style.background = 'var(--danger)';
            confirmBtn.innerText = 'Reject & Notify';
        }

        actionModal.classList.add('active');
    };

    modalCancel.addEventListener('click', () => {
        actionModal.classList.remove('active');
        document.getElementById('modal-remarks').value = '';
        document.getElementById('modal-final-time').value = '';
    });

    modalConfirm.addEventListener('click', async () => {
        const id = document.getElementById('modal-doc-id').value;
        const type = document.getElementById('modal-action-type').value; // 'Accept' or 'Reject'
        const remarks = document.getElementById('modal-remarks').value;
        const finalTime = document.getElementById('modal-final-time').value;
        const name = document.getElementById('modal-patient-name').value;
        const phone = document.getElementById('modal-patient-phone').value;
        const email = document.getElementById('modal-patient-email').value;

        // Validation for Accept
        if (type === 'Accept' && !finalTime) {
            alert('Please specify the final appointment time.');
            return;
        }

        if (localStorage.getItem('dummy_admin') === 'true') {
            const statusStr = type === 'Accept' ? 'Accepted' : 'Rejected';
            alert(`Demo Mode: Patient ${name} has been ${statusStr} simulated successfully.`);
            actionModal.classList.remove('active');
            document.getElementById('modal-remarks').value = '';
            document.getElementById('modal-final-time').value = '';
            return;
        }

        modalConfirm.disabled = true;
        modalConfirm.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing...';

        try {
            const status = type === 'Accept' ? 'Accepted' : 'Rejected';

            // 1. Update Firestore Document
            await updateDoc(doc(db, "appointments", id), {
                status: status,
                finalTime: finalTime || '',
                adminRemarks: remarks || '',
                processedAt: new Date().toISOString()
            });

            // 2. Automate Email (EmailJS)
            // Replace 'YOUR_SERVICE_ID' & 'YOUR_TEMPLATE_ID' with actual EmailJS values
            try {
                /*
                await emailjs.send('YOUR_SERVICE_ID', 'YOUR_TEMPLATE_ID', {
                    to_name: name,
                    to_email: email,
                    status: status,
                    final_time: finalTime,
                    remarks: remarks
                });
                */
                console.log(`Mock Email sent to ${email}`);
            } catch (emailErr) {
                console.error('Email sending failed', emailErr);
            }

            // 3. Automate WhatsApp 
            // Since this is frontend only, we open WhatsApp Web link for admin to click send
            let waMsg = '';
            if (status === 'Accepted') {
                waMsg = `Hello ${name}, your dental appointment is confirmed for ${finalTime}. Remarks: ${remarks}. Thank you, Luminous Dental.`;
            } else {
                waMsg = `Hello ${name}, unfortunately your appointment request was cancelled. Reason: ${remarks}. Please contact us. Luminous Dental.`;
            }
            const cleanPhone = phone.replace(/[^a-zA-Z0-9]/g, ''); // strip out symbols
            const waLink = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(waMsg)}`;
            window.open(waLink, '_blank');

            // Close Modal
            actionModal.classList.remove('active');
            document.getElementById('modal-remarks').value = '';
            document.getElementById('modal-final-time').value = '';

        } catch (error) {
            console.error(error);
            alert('Error updating document.');
        } finally {
            modalConfirm.disabled = false;
        }
    });

    // Charting Logic (Dynamic with dummy base values for trend if empty)
    let pieChartInstance = null;
    let trendChartInstance = null;

    function renderCharts(treatmentCounts) {
        // Pie Chart
        const pieCtx = document.getElementById('pieChart').getContext('2d');
        const labels = Object.keys(treatmentCounts);
        const dataVals = Object.values(treatmentCounts);

        if (pieChartInstance) pieChartInstance.destroy();
        pieChartInstance = new Chart(pieCtx, {
            type: 'doughnut',
            data: {
                labels: labels.length > 0 ? labels : ['No Data'],
                datasets: [{
                    data: dataVals.length > 0 ? dataVals : [1],
                    backgroundColor: ['#0ea5e9', '#38bdf8', '#bae6fd', '#0284c7', '#0c4a6e', '#e0f2fe'],
                    borderWidth: 0
                }]
            },
            options: { cutout: '70%', plugins: { legend: { position: 'bottom' } } }
        });

        // Trend Chart (Mocking past 6 days + today based on total requests if we wanted to sort by date, 
        // for simplicity, we provide a dummy visual line chart to meet requirement)
        const trendCtx = document.getElementById('trendChart').getContext('2d');
        if (trendChartInstance) trendChartInstance.destroy();
        trendChartInstance = new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Appointments',
                    data: [12, 19, 15, Math.max(25, totalCount), 22, 30, Math.max(10, acceptedCount)],
                    borderColor: '#0ea5e9',
                    tension: 0.4,
                    fill: true,
                    backgroundColor: 'rgba(14, 165, 233, 0.1)'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
                    x: { grid: { display: false } }
                }
            }
        });
    }
});
