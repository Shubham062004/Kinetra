import { OtpInput, useResetCode } from '../components/OtpInput';
import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    KeyboardAvoidingView,
    Platform,
    Alert,
} from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import axiosClient from '../src/api/axiosClient';

export default function VerifyOtpScreen() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const email = params.email as string || '';
    
    const [otp, setOtp] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [countdown, setCountdown] = useState(60);


    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        if (countdown > 0) {
            timer = setTimeout(() => setCountdown(countdown - 1), 1000);
        }
        return () => clearTimeout(timer);
    }, [countdown]);

    const handleVerify = async () => {
        if (otp.length !== 6) {
            Alert.alert("Error", "Please enter the 6-digit OTP.");
            return;
        }

        setIsLoading(true);
        try {
            await axiosClient.post('/auth/verify-otp', { email, otp });
            useResetCode.setState({ email, code: otp });
            router.replace({ pathname: '/reset-password', params: { email } });
        } catch (error: any) {
            Alert.alert("Error", error.response?.data?.message || "Invalid OTP.");
        } finally {
            setIsLoading(false);
        }
    };

    const handleResend = async () => {
        if (countdown > 0) return;
        
        try {
            await axiosClient.post('/auth/forgot-password', { email });
            Alert.alert("Success", "If the account exists, a new code will be sent.");
            setCountdown(60);
        } catch (error: any) {
            Alert.alert("Error", error.response?.data?.message || "Failed to resend OTP.");
        }
    };

    return (
        <SafeAreaView style={styles.safe}>
            <View style={styles.headerRow}>
                <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
                    <MaterialIcons name="arrow-back" size={24} color="#f1f5f9" />
                </TouchableOpacity>
                <View style={{ width: 48 }} />
            </View>

            <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                <View style={styles.container}>
                    <Text style={styles.title}>Verify OTP</Text>
                    <Text style={styles.description}>
                        Enter the 6-digit code sent to your email
                    </Text>

                    <OtpInput value={otp} onChange={setOtp} />

                    <TouchableOpacity style={styles.submitButton} onPress={handleVerify} disabled={isLoading}>
                        <Text style={styles.submitButtonText}>{isLoading ? "Verifying..." : "Verify & Continue"}</Text>
                    </TouchableOpacity>

                    <View style={styles.resendContainer}>
                        <Text style={styles.resendText}>Didn&apos;t receive the code? </Text>
                        <TouchableOpacity onPress={handleResend} disabled={countdown > 0}>
                            <Text style={[styles.resendLink, countdown > 0 && styles.resendLinkDisabled]}>
                                {countdown > 0 ? `Resend Code (${countdown}s)` : "Resend Code"}
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safe: { flex: 1, backgroundColor: '#0f172a' },
    flex: { flex: 1 },
    headerRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 12, justifyContent: 'space-between' },
    backButton: { width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.05)', justifyContent: 'center', alignItems: 'center' },
    container: { padding: 24, flex: 1, marginTop: 40 },
    title: { color: '#ffffff', fontSize: 32, fontWeight: 'bold', marginBottom: 12 },
    description: { color: '#94a3b8', fontSize: 16, lineHeight: 24, marginBottom: 40 },
    submitButton: { width: '100%', height: 56, backgroundColor: '#3b82f6', borderRadius: 28, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginBottom: 24 },
    submitButtonText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
    resendContainer: { flexDirection: 'column', justifyContent: 'center', alignItems: 'center', gap: 12 },
    resendText: { color: '#94a3b8', fontSize: 14 },
    resendLink: { color: '#3b82f6', fontSize: 14, fontWeight: '600' },
    resendLinkDisabled: { color: '#64748b' },
});
