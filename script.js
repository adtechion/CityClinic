
import { auth, db } from "./firebase.js";

import {
    signInAnonymously
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";


// Get HTML elements
const appointmentForm = document.getElementById("appointmentForm");
const formMessage = document.getElementById("formMessage");
const dateInput = document.getElementById("date");


// Check that required HTML elements exist
if (!appointmentForm || !formMessage || !dateInput) {
    console.error("Appointment form elements were not found.");
} else {

    // Set today's date as the minimum appointment date
    const today = new Date();

    const localDate = new Date(
        today.getTime() - today.getTimezoneOffset() * 60000
    ).toISOString().split("T")[0];

    dateInput.min = localDate;


    // Single appointment form submission handler
    appointmentForm.addEventListener("submit", async (event) => {

        event.preventDefault();

        const submitButton = appointmentForm.querySelector(
            'button[type="submit"]'
        );

        // Collect form information
        const patientName =
            document.getElementById("patientName").value.trim();

        const phone =
            document.getElementById("phone").value.trim();

        const email =
            document.getElementById("email").value.trim();

        const age =
            Number(document.getElementById("age").value);

        const preferredDate =
            dateInput.value;

        const message =
            document.getElementById("message").value.trim();


        // Validate information
        if (
            patientName.length < 2 ||
            patientName.length > 100 ||
            !/^[0-9]{10}$/.test(phone) ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
            !Number.isInteger(age) ||
            age < 1 ||
            age > 120 ||
            !preferredDate ||
            preferredDate < localDate ||
            message.length > 1000
        ) {
            formMessage.textContent =
                "Please enter valid appointment information.";

            formMessage.style.color = "red";
            return;
        }


        try {

            // Disable button to prevent repeated submissions
            if (submitButton) {
                submitButton.disabled = true;
                submitButton.textContent = "Submitting...";
            }

            formMessage.textContent =
                "Submitting your appointment request...";

            formMessage.style.color = "blue";


            // Authenticate visitor anonymously
            if (!auth.currentUser) {
                await signInAnonymously(auth);
            }


            // Prepare appointment information
            const appointmentData = {
                patientName: patientName,
                phone: phone,
                email: email,
                age: age,
                preferredDate: preferredDate,
                message: message,
                status: "pending",
                createdAt: serverTimestamp()
            };


            // Save appointment to Firestore
            const documentReference = await addDoc(
                collection(db, "appointments"),
                appointmentData
            );


            // Successful submission
            console.log(
                "Appointment saved. Document ID:",
                documentReference.id
            );

            formMessage.textContent =
                "Your appointment request was submitted successfully!";

            formMessage.style.color = "green";

            appointmentForm.reset();

            // Restore minimum date after resetting
            dateInput.min = localDate;


        } catch (error) {

            // Log technical error without logging patient information
            console.error(
                "Firebase submission error:",
                error.code,
                error.message
            );

            formMessage.textContent =
                "Unable to submit your appointment. Please try again.";

            formMessage.style.color = "red";


        } finally {

            // Enable button again
            if (submitButton) {
                submitButton.disabled = false;
                submitButton.textContent = "Request Appointment →";
            }

        }

    });

}

