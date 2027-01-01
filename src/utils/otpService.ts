import emailjs from '@emailjs/browser';

// --- CONFIGURATION ---
const SERVICE_ID = (typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID : (import.meta as any).env?.VITE_EMAILJS_SERVICE_ID) || '';
const TEMPLATE_ID = (typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID : (import.meta as any).env?.VITE_EMAILJS_TEMPLATE_ID) || '';
const PUBLIC_KEY = (typeof process !== 'undefined' ? process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY : (import.meta as any).env?.VITE_EMAILJS_PUBLIC_KEY) || '';

export const generateOTP = (): string => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

export const sendOTPEmail = async (email: string, otp: string, name: string = 'User') => {
    try {
        const templateParams = {
            to_email: email,
            to_name: name,
            otp: otp,
            message: `Your login verification code is: ${otp}`
        };

        const response = await emailjs.send(
            SERVICE_ID,
            TEMPLATE_ID,
            templateParams,
            PUBLIC_KEY
        );

        console.log('OTP Email Sent:', response.status, response.text);
        return true;
    } catch (error) {
        console.error('Failed to send OTP:', error);
        throw error;
    }
};
