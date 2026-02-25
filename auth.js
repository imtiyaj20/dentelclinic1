import { auth, db } from './firebase-config.js';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, onAuthStateChanged, signOut, updateProfile } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { doc, setDoc } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

document.addEventListener('DOMContentLoaded', () => {

    // LOGIN
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('login-btn');
            const errorElement = document.getElementById('login-error');
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;

            errorElement.style.display = 'none';
            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Authenticating...';

            try {
                // Demo bypass
                if (email === 'admin@gmail.com' && password === 'admin') {
                    localStorage.setItem('dummy_admin', 'true');
                    window.location.href = 'admin-dashboard.html';
                    return;
                }

                await signInWithEmailAndPassword(auth, email, password);
                window.location.href = 'admin-dashboard.html';
            } catch (error) {
                errorElement.innerText = error.message;
                errorElement.style.display = 'block';
                btn.disabled = false;
                btn.innerHTML = 'Sign In';
            }
        });
    }

    // SIGNUP
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = document.getElementById('signup-btn');
            const errorElement = document.getElementById('signup-error');
            const name = document.getElementById('signup-name').value;
            const email = document.getElementById('signup-email').value;
            const password = document.getElementById('signup-password').value;

            errorElement.style.display = 'none';
            btn.disabled = true;
            btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Creating...';

            try {
                // 1. Create Auth User
                const userCredential = await createUserWithEmailAndPassword(auth, email, password);
                const user = userCredential.user;

                // 2. Update Profile Name
                await updateProfile(user, { displayName: name });

                // 3. Optional: Store admin profile in Firestore
                await setDoc(doc(db, "admins", user.uid), {
                    displayName: name,
                    email: email,
                    role: 'admin',
                    createdAt: new Date().toISOString()
                });

                window.location.href = 'admin-dashboard.html';
            } catch (error) {
                errorElement.innerText = error.message;
                errorElement.style.display = 'block';
                btn.disabled = false;
                btn.innerHTML = 'Create Account';
            }
        });
    }

    // AUTH GUARDING & LOGOUT
    // Automatically redirect heavily guarded pages logic would go here if needed
    // For now we will handle it in the dashboard.js file specifically.
});

// Export auth utility for dashboard
export const logoutUser = () => {
    signOut(auth).then(() => {
        window.location.href = 'admin-login.html';
    }).catch(error => {
        console.error("Logout Error", error);
    });
};
