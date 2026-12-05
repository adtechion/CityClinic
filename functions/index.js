
const { onCall, HttpsError } =
    require("firebase-functions/v2/https");

const { initializeApp } =
    require("firebase-admin/app");

const {
    getFirestore,
    FieldValue
} = require("firebase-admin/firestore");

initializeApp();

const db = getFirestore();

exports.submitAppointment = onCall(
    {
        region: "asia-south2",
        enforceAppCheck: true
    },
    async (request) => {

        const {
            patientName,
            phone,
            email,
            age,
            preferredDate,
            message
        } = request.data || {};

        // Validate data types
        if (
            typeof patientName !== "string" ||
            typeof phone !== "string" ||
            typeof email !== "string" ||
            typeof preferredDate !== "string" ||
            typeof message !== "string" ||
            !Number.isInteger(age)
        ) {
            throw new HttpsError(
                "invalid-argument",
                "Invalid appointment information."
            );
        }

        const name = patientName.trim();
        const cleanEmail = email.trim();
        const cleanPhone = phone.trim();
        const cleanMessage = message.trim();

        // Validate the actual calendar date
        const datePattern = /^\d{4}-\d{2}-\d{2}$/;
        const dateObject = new Date(
            preferredDate + "T00:00:00.000Z"
        );

        const validDate =
            datePattern.test(preferredDate) &&
            !Number.isNaN(dateObject.getTime()) &&
            dateObject.toISOString().slice(0, 10) === preferredDate;

        // Validate all form fields
        if (
            name.length < 2 ||
            name.length > 100 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail) ||
            !/^[0-9]{10}$/.test(cleanPhone) ||
            age < 1 ||
            age > 120 ||
            !validDate ||
            cleanMessage.length > 1000
        ) {
            throw new HttpsError(
                "invalid-argument",
                "Please enter valid appointment details."
            );
        }

        // Save appointment to Firestore
        await db.collection("appointments").add({

            patientName: name,
            phone: cleanPhone,
            email: cleanEmail,
            age: age,
            preferredDate: preferredDate,
            message: cleanMessage,

            status: "pending",

            createdAt: FieldValue.serverTimestamp()

        });

        return {
            success: true,
            message: "Your appointment request was submitted successfully."
        };

    }
);
