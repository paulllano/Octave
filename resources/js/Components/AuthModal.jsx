import { Link, useForm, router } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import Checkbox from '@/Components/Checkbox';

export default function AuthModal({ mode, onClose, onSwitchMode, canLogin, canRegister }) {
    const [authMode, setAuthMode] = useState(mode);
    const [showErrorModal, setShowErrorModal] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [showLoginPassword, setShowLoginPassword] = useState(false);
    const [showRegisterPassword, setShowRegisterPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const loginForm = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const registerForm = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submitLogin = (e) => {
        e.preventDefault();
        loginForm.post(route('login'), {
            onSuccess: () => {
                // Login successful - show success modal first
                setSuccessMessage('Login successful! Welcome back.');
                setShowSuccessModal(true);
                loginForm.reset('password');
                
                // Close modals and redirect after animation
                setTimeout(() => {
                    setShowSuccessModal(false);
                    onClose();
                }, 2000);
            },
            onError: (errors) => {
                // Check for authentication errors
                if (errors.email || errors.password) {
                    let errorMsg = errors.email || errors.password || 'Invalid credentials. Please try again.';
                    // Make error message more user-friendly
                    if (errorMsg.includes('credentials') || errorMsg.includes('match')) {
                        errorMsg = 'Invalid email or password. Please check your credentials and try again.';
                    }
                    setErrorMessage(errorMsg);
                    setShowErrorModal(true);
                }
            },
            onFinish: () => {
                loginForm.reset('password');
            },
        });
    };

    const submitRegister = (e) => {
        e.preventDefault();
        registerForm.post(route('register'), {
            onSuccess: () => {
                // Registration successful - show success modal first
                setSuccessMessage('You have successfully registered! Welcome to Octave.');
                setShowSuccessModal(true);
                registerForm.reset('password', 'password_confirmation');
                
                // Close modals after animation, then redirect to dashboard
                setTimeout(() => {
                    setShowSuccessModal(false);
                    onClose();
                    // Use Inertia router for smooth SPA transition to dashboard
                    router.visit(route('dashboard'), {
                        preserveState: false,
                        preserveScroll: false,
                    });
                }, 2000);
            },
            onError: (errors) => {
                // Handle registration errors
                if (errors.email || errors.password || errors.name) {
                    const errorMsg = errors.email || errors.password || errors.name || 'Registration failed. Please try again.';
                    setErrorMessage(errorMsg);
                    setShowErrorModal(true);
                }
            },
            onFinish: () => {
                registerForm.reset('password', 'password_confirmation');
            },
        });
    };

    const currentMode = authMode || mode;

    // Check for errors after form submission or when errors change
    useEffect(() => {
        if (loginForm.errors.email || loginForm.errors.password) {
            let errorMsg = loginForm.errors.email || loginForm.errors.password || 'Invalid credentials. Please try again.';
            // Make error message more user-friendly
            if (errorMsg.includes('credentials') || errorMsg.includes('match')) {
                errorMsg = 'Invalid email or password. Please check your credentials and try again.';
            }
            if (errorMsg) {
                setErrorMessage(errorMsg);
                setShowErrorModal(true);
            }
        }
    }, [loginForm.errors.email, loginForm.errors.password]);

    // Clear error modal when user starts typing
    const handleEmailChange = (e) => {
        loginForm.setData('email', e.target.value);
        if (showErrorModal) {
            setShowErrorModal(false);
        }
    };

    const handlePasswordChange = (e) => {
        loginForm.setData('password', e.target.value);
        if (showErrorModal) {
            setShowErrorModal(false);
        }
    };

    // Clear error and reset password visibility when switching modes
    useEffect(() => {
        if (authMode !== mode) {
            setShowErrorModal(false);
            setShowLoginPassword(false);
            setShowRegisterPassword(false);
            setShowConfirmPassword(false);
        }
    }, [authMode, mode]);

    return (
        <>
            {/* Success Modal */}
            {showSuccessModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm animate-fade-in">
                    <div 
                        className="relative bg-black border-2 border-green-500 rounded-lg p-8 max-w-md w-full mx-4 shadow-[0_0_50px_rgba(34,197,94,0.5)] animate-modal-slide-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Success Icon */}
                        <div className="flex justify-center mb-4">
                            <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center animate-pulse">
                                <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                        </div>

                        {/* Success Message */}
                        <h3
                            className="text-2xl font-bold mb-4 text-center text-green-500"
                            style={{
                                textShadow: '0 0 20px rgba(34, 197, 94, 0.5)',
                                fontFamily: 'Doto, sans-serif',
                            }}
                        >
                            {currentMode === 'register' ? 'Registration Successful!' : 'Login Successful!'}
                        </h3>
                        <p className="text-white text-center mb-6 font-medium">
                            {successMessage}
                        </p>
                        {currentMode === 'register' && (
                            <p className="text-gray-400 text-center text-sm mb-4">
                                Redirecting to dashboard...
                            </p>
                        )}

                        {/* Loading indicator */}
                        <div className="flex justify-center">
                            <div className="w-8 h-8 border-4 border-green-500/30 border-t-green-500 rounded-full animate-spin"></div>
                        </div>
                    </div>
                </div>
            )}

            {/* Error Modal */}
            {showErrorModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm animate-fade-in">
                    <div 
                        className="relative bg-black border-2 border-red-500 rounded-lg p-8 max-w-md w-full mx-4 shadow-[0_0_50px_rgba(239,68,68,0.5)] animate-modal-slide-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Close Button */}
                        <button
                            onClick={() => setShowErrorModal(false)}
                            className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        {/* Error Icon */}
                        <div className="flex justify-center mb-4">
                            <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center animate-pulse">
                                <svg className="w-10 h-10 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>

                        {/* Error Message */}
                        <h3
                            className="text-2xl font-bold mb-4 text-center text-red-500"
                            style={{
                                textShadow: '0 0 20px rgba(239, 68, 68, 0.5)',
                                fontFamily: 'Doto, sans-serif',
                            }}
                        >
                            Authentication Failed
                        </h3>
                        <p className="text-white text-center mb-6 font-medium">
                            {errorMessage}
                        </p>

                        {/* Close Button */}
                        <div className="flex justify-center">
                            <button
                                onClick={() => setShowErrorModal(false)}
                                className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-6 rounded-lg transition-colors"
                                style={{
                                    boxShadow: '0 0 20px rgba(239, 68, 68, 0.3)',
                                }}
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div
                className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
                onClick={onClose}
            >
            <div
                className="relative bg-black border-2 border-[#8C00FF] rounded-lg p-8 max-w-md w-full mx-4 shadow-[0_0_50px_rgba(140,0,255,0.3)]"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 text-gray-400 hover:text-[#8C00FF] transition-colors"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>

                {/* Header */}
                <h2
                    className="text-3xl font-bold mb-6 text-center"
                    style={{
                        color: '#8C00FF',
                        textShadow: '0 0 20px rgba(140, 0, 255, 0.5)',
                        fontFamily: 'Doto, sans-serif',
                        letterSpacing: '0.02em',
                    }}
                >
                    {currentMode === 'login' ? 'Login' : 'Register'}
                </h2>

                {/* Login Form */}
                {currentMode === 'login' && canLogin && (
                    <form onSubmit={submitLogin}>
                        <div>
                            <InputLabel htmlFor="login-email" value="Email" />
                            <TextInput
                                id="login-email"
                                type="email"
                                name="email"
                                value={loginForm.data.email}
                                className="mt-1 block w-full bg-black border-[#8C00FF]/30 text-white text-base placeholder-gray-500 focus:border-[#8C00FF] focus:ring-2 focus:ring-[#8C00FF]/50"
                                autoComplete="username"
                                isFocused={true}
                                onChange={handleEmailChange}
                            />
                            <InputError message={loginForm.errors.email} className="mt-2" />
                        </div>

                        <div className="mt-4">
                            <InputLabel htmlFor="login-password" value="Password" />
                            <div className="relative">
                                <TextInput
                                    id="login-password"
                                    type={showLoginPassword ? "text" : "password"}
                                    name="password"
                                    value={loginForm.data.password}
                                    className="mt-1 block w-full bg-black border-[#8C00FF]/30 text-white text-base placeholder-gray-500 focus:border-[#8C00FF] focus:ring-2 focus:ring-[#8C00FF]/50 pr-10"
                                    autoComplete="current-password"
                                    onChange={handlePasswordChange}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowLoginPassword(!showLoginPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#8C00FF] transition-colors focus:outline-none"
                                    tabIndex={-1}
                                >
                                    {showLoginPassword ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                        </svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                            <InputError message={loginForm.errors.password} className="mt-2" />
                        </div>

                        <div className="mt-4 block">
                            <label className="flex items-center">
                                <Checkbox
                                    name="remember"
                                    checked={loginForm.data.remember}
                                    onChange={(e) => loginForm.setData('remember', e.target.checked)}
                                />
                                <span className="ms-2 text-sm text-gray-300 font-medium">Remember me</span>
                            </label>
                        </div>

                        <div className="mt-6 flex items-center justify-between">
                            <Link
                                href={route('password.request')}
                                className="text-sm text-[#8C00FF] hover:underline font-medium"
                            >
                                Forgot password?
                            </Link>
                            <PrimaryButton
                                className="bg-[#8C00FF] text-white hover:bg-[#A033FF] font-bold text-base px-6 py-2"
                                disabled={loginForm.processing}
                            >
                                Log in
                            </PrimaryButton>
                        </div>

                        <div className="mt-4 text-center">
                            <button
                                type="button"
                                onClick={() => {
                                    setAuthMode('register');
                                    onSwitchMode();
                                }}
                                className="text-sm text-gray-300 hover:text-[#8C00FF] transition-colors font-medium"
                            >
                                Don't have an account? <span className="text-[#8C00FF] font-semibold">Register</span>
                            </button>
                        </div>
                    </form>
                )}

                {/* Register Form */}
                {currentMode === 'register' && canRegister && (
                    <form onSubmit={submitRegister}>
                        <div>
                            <InputLabel htmlFor="register-name" value="Name" />
                            <TextInput
                                id="register-name"
                                name="name"
                                value={registerForm.data.name}
                                className="mt-1 block w-full bg-black border-[#8C00FF]/30 text-white text-base placeholder-gray-500 focus:border-[#8C00FF] focus:ring-2 focus:ring-[#8C00FF]/50"
                                autoComplete="name"
                                isFocused={true}
                                onChange={(e) => registerForm.setData('name', e.target.value)}
                                required
                            />
                            <InputError message={registerForm.errors.name} className="mt-2" />
                        </div>

                        <div className="mt-4">
                            <InputLabel htmlFor="register-email" value="Email" />
                            <TextInput
                                id="register-email"
                                type="email"
                                name="email"
                                value={registerForm.data.email}
                                className="mt-1 block w-full bg-black border-[#8C00FF]/30 text-white text-base placeholder-gray-500 focus:border-[#8C00FF] focus:ring-2 focus:ring-[#8C00FF]/50"
                                autoComplete="username"
                                onChange={(e) => registerForm.setData('email', e.target.value)}
                                required
                            />
                            <InputError message={registerForm.errors.email} className="mt-2" />
                        </div>

                        <div className="mt-4">
                            <InputLabel htmlFor="register-password" value="Password" />
                            <div className="relative">
                                <TextInput
                                    id="register-password"
                                    type={showRegisterPassword ? "text" : "password"}
                                    name="password"
                                    value={registerForm.data.password}
                                    className="mt-1 block w-full bg-black border-[#8C00FF]/30 text-white text-base placeholder-gray-500 focus:border-[#8C00FF] focus:ring-2 focus:ring-[#8C00FF]/50 pr-10"
                                    autoComplete="new-password"
                                    onChange={(e) => registerForm.setData('password', e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowRegisterPassword(!showRegisterPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#8C00FF] transition-colors focus:outline-none"
                                    tabIndex={-1}
                                >
                                    {showRegisterPassword ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                        </svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                            <InputError message={registerForm.errors.password} className="mt-2" />
                        </div>

                        <div className="mt-4">
                            <InputLabel htmlFor="register-password-confirmation" value="Confirm Password" />
                            <div className="relative">
                                <TextInput
                                    id="register-password-confirmation"
                                    type={showConfirmPassword ? "text" : "password"}
                                    name="password_confirmation"
                                    value={registerForm.data.password_confirmation}
                                    className="mt-1 block w-full bg-black border-[#8C00FF]/30 text-white text-base placeholder-gray-500 focus:border-[#8C00FF] focus:ring-2 focus:ring-[#8C00FF]/50 pr-10"
                                    autoComplete="new-password"
                                    onChange={(e) => registerForm.setData('password_confirmation', e.target.value)}
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-[#8C00FF] transition-colors focus:outline-none"
                                    tabIndex={-1}
                                >
                                    {showConfirmPassword ? (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                                        </svg>
                                    ) : (
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                        </svg>
                                    )}
                                </button>
                            </div>
                            <InputError message={registerForm.errors.password_confirmation} className="mt-2" />
                        </div>

                        <div className="mt-6 flex items-center justify-end">
                            <PrimaryButton
                                className="bg-[#8C00FF] text-white hover:bg-[#A033FF] font-bold text-base px-6 py-2"
                                disabled={registerForm.processing}
                            >
                                Register
                            </PrimaryButton>
                        </div>

                        <div className="mt-4 text-center">
                            <button
                                type="button"
                                onClick={() => {
                                    setAuthMode('login');
                                    onSwitchMode();
                                }}
                                className="text-sm text-gray-300 hover:text-[#8C00FF] transition-colors font-medium"
                            >
                                Already have an account? <span className="text-[#8C00FF] font-semibold">Login</span>
                            </button>
                        </div>
                    </form>
                )}
            </div>
            </div>
        </>
    );
}

