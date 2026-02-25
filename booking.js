import { db } from './firebase-config.js';
import { collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";
// Note: importing storage is optional for now; we'll simulate the file upload since Storage config requires extra setup and rules.

document.addEventListener('DOMContentLoaded', () => {
    const bookingForm = document.getElementById('booking-form');
    const submitBtn = document.getElementById('book-submit');
    const toast = document.getElementById('toast');

    // Restrict past dates in date picker
    const dateInput = document.getElementById('book-date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }

    if (bookingForm) {
        bookingForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Disable button and show loading state
            const originalBtnText = submitBtn.innerHTML;
            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Processing Request...';
            submitBtn.disabled = true;

            try {
                // Collect form data
                const name = document.getElementById('book-name').value.trim();
                const phone = document.getElementById('book-phone').value.trim();
                const email = document.getElementById('book-email').value.trim();
                const treatment = document.getElementById('book-treatment').value;
                const date = document.getElementById('book-date').value;
                const time = document.getElementById('book-time').value;
                const notes = document.getElementById('book-notes').value.trim();

                // File upload logic (Placeholder for actual Firebase Storage)
                /* 
                  const fileInput = document.getElementById('book-report');
                  let fileUrl = null;
                  if (fileInput.files.length > 0) { ... upload logic ... }
                */

                // Save to Firestore
                const docRef = await addDoc(collection(db, "appointments"), {
                    patientName: name,
                    patientPhone: phone,
                    patientEmail: email,
                    treatmentType: treatment,
                    preferredDate: date,
                    preferredTime: time,
                    notes: notes,
                    status: 'Pending',
                    adminRemarks: '',
                    finalTime: '',
                    createdAt: serverTimestamp()
                });

                console.log("Appointment saved with ID: ", docRef.id);

                // Show Success Toast
                toast.classList.add('show');
                setTimeout(() => {
                    toast.classList.remove('show');
                }, 4000);

                // Reset form
                bookingForm.reset();

            } catch (error) {
                console.error("Error adding document: ", error);
                alert("An error occurred while booking your appointment. Please check your internet connection or console for details.");
            } finally {
                // Restore button state
                submitBtn.innerHTML = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    }
});
