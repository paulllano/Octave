import { Head, Link, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import HeroSection from '@/Components/Sections/HeroSection';
import PurposeSection from '@/Components/Sections/PurposeSection';
import CommunitySection from '@/Components/Sections/CommunitySection';
import FeaturesSection from '@/Components/Sections/FeaturesSection';
import MeetTheTeamSection from '@/Components/Sections/MeetTheTeamSection';
import FooterSection from '@/Components/Sections/FooterSection';
import AuthModal from '@/Components/AuthModal';

export default function Home({ canLogin, canRegister, communityUsers }) {
    const { auth } = usePage().props;
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'

    useEffect(() => {
        // Smooth scroll behavior
        document.documentElement.style.scrollBehavior = 'smooth';
        
        return () => {
            document.documentElement.style.scrollBehavior = 'auto';
        };
    }, []);


    return (
        <>
            <Head title="Octave - Music Interaction Experience" />
            
            {/* Floating Navigation Buttons */}
            <div className="fixed top-6 right-6 z-50 flex gap-3 group">
                {auth?.user ? (
                    <div className="relative">
                        {/* Indicator dot - always visible */}
                        <div 
                            className="absolute -top-1 -right-1 w-3 h-3 rounded-full animate-pulse transition-all duration-300 pointer-events-none"
                            style={{
                                backgroundColor: '#8C00FF',
                                boxShadow: '0 0 10px rgba(140, 0, 255, 0.8)',
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.transform = 'scale(1.5)';
                                e.target.style.boxShadow = '0 0 20px rgba(140, 0, 255, 1)';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.transform = 'scale(1)';
                                e.target.style.boxShadow = '0 0 10px rgba(140, 0, 255, 0.8)';
                            }}
                        ></div>
                        {/* Subtle glow outline - always visible */}
                        <div 
                            className="absolute inset-0 rounded-md border-2 transition-all duration-300 pointer-events-none"
                            style={{
                                borderColor: 'rgba(140, 0, 255, 0.3)',
                            }}
                            onMouseEnter={(e) => {
                                e.target.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                            }}
                        ></div>
                        <Link
                            href={route('dashboard')}
                            className="opacity-0 group-hover:opacity-100 transform scale-95 group-hover:scale-100 px-6 py-2 text-white font-bold text-base rounded-md transition-all duration-300 pointer-events-none group-hover:pointer-events-auto relative z-10"
                            style={{
                                backgroundColor: '#8C00FF',
                                textShadow: `
                                    0 0 10px rgba(140, 0, 255, 0.8),
                                    0 0 20px rgba(140, 0, 255, 0.8),
                                    0 0 30px rgba(140, 0, 255, 0.8),
                                    0 0 40px rgba(140, 0, 255, 0.8)
                                `,
                                boxShadow: '0 0 20px rgba(140, 0, 255, 0.3)',
                            }}
                            onMouseEnter={(e) => {
                                const rgb = getComputedStyle(document.documentElement).getPropertyValue('--primary-rgb');
                                e.target.style.backgroundColor = `rgba(${rgb}, 0.9)`;
                                e.target.style.boxShadow = '0 0 50px rgba(140, 0, 255, 0.5)';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.backgroundColor = '#8C00FF';
                                e.target.style.boxShadow = '0 0 20px rgba(140, 0, 255, 0.3)';
                            }}
                        >
                            Dashboard
                        </Link>
                    </div>
                ) : (
                    <>
                        {canLogin && (
                            <button
                                onClick={() => {
                                    setAuthMode('login');
                                    setShowAuthModal(true);
                                }}
                                className="px-6 py-2 text-white font-bold text-base rounded-md transition-all duration-300"
                                style={{
                                    backgroundColor: auth?.user ? '#8C00FF' : '#8C00FF',
                                    textShadow: `
                                        0 0 10px ${auth?.user ? 'rgba(140, 0, 255, 0.8)' : 'rgba(140, 0, 255, 0.8)'},
                                        0 0 20px ${auth?.user ? 'rgba(140, 0, 255, 0.8)' : 'rgba(140, 0, 255, 0.6)'},
                                        0 0 30px ${auth?.user ? 'rgba(140, 0, 255, 0.8)' : 'rgba(140, 0, 255, 0.4)'},
                                        0 0 40px ${auth?.user ? 'rgba(140, 0, 255, 0.8)' : 'rgba(140, 0, 255, 0.3)'}
                                    `,
                                    boxShadow: auth?.user ? '0 0 20px rgba(140, 0, 255, 0.3)' : '0 0 20px rgba(140, 0, 255, 0.5)',
                                }}
                                onMouseEnter={(e) => {
                                    if (auth?.user) {
                                        const rgb = getComputedStyle(document.documentElement).getPropertyValue('--primary-rgb');
                                        e.target.style.backgroundColor = `rgba(${rgb}, 0.9)`;
                                        e.target.style.boxShadow = '0 0 50px rgba(140, 0, 255, 0.5)';
                                    } else {
                                        e.target.style.backgroundColor = '#A033FF';
                                        e.target.style.boxShadow = '0 0 30px rgba(140, 0, 255, 0.7)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.backgroundColor = auth?.user ? '#8C00FF' : '#8C00FF';
                                    e.target.style.boxShadow = auth?.user ? '0 0 20px rgba(140, 0, 255, 0.3)' : '0 0 20px rgba(140, 0, 255, 0.5)';
                                }}
                            >
                                Login
                            </button>
                        )}
                        {canRegister && (
                            <button
                                onClick={() => {
                                    setAuthMode('register');
                                    setShowAuthModal(true);
                                }}
                                className="px-6 py-2 bg-transparent border-2 text-white font-bold text-base rounded-md transition-all duration-300"
                                style={{
                                    borderColor: auth?.user ? '#8C00FF' : '#8C00FF',
                                    textShadow: `
                                        0 0 10px ${auth?.user ? 'rgba(140, 0, 255, 0.8)' : 'rgba(140, 0, 255, 0.8)'},
                                        0 0 20px ${auth?.user ? 'rgba(140, 0, 255, 0.8)' : 'rgba(140, 0, 255, 0.6)'},
                                        0 0 30px ${auth?.user ? 'rgba(140, 0, 255, 0.8)' : 'rgba(140, 0, 255, 0.4)'},
                                        0 0 40px ${auth?.user ? 'rgba(140, 0, 255, 0.8)' : 'rgba(140, 0, 255, 0.3)'}
                                    `,
                                    boxShadow: auth?.user ? '0 0 20px rgba(140, 0, 255, 0.3)' : '0 0 20px rgba(140, 0, 255, 0.3)',
                                }}
                                onMouseEnter={(e) => {
                                    e.target.style.backgroundColor = auth?.user ? 'rgba(140, 0, 255, 0.1)' : 'rgba(140, 0, 255, 0.1)';
                                    e.target.style.boxShadow = auth?.user ? '0 0 50px rgba(140, 0, 255, 0.5)' : '0 0 30px rgba(140, 0, 255, 0.5)';
                                }}
                                onMouseLeave={(e) => {
                                    e.target.style.backgroundColor = 'transparent';
                                    e.target.style.boxShadow = auth?.user ? '0 0 20px rgba(140, 0, 255, 0.3)' : '0 0 20px rgba(140, 0, 255, 0.3)';
                                }}
                            >
                                Register
                            </button>
                        )}
                    </>
                )}
            </div>

            {/* Main Content - Single Page Scroll */}
            <div className="relative min-h-screen bg-black text-white overflow-x-hidden">
                <div className="snap-y snap-mandatory overflow-y-scroll h-screen">
                    <HeroSection />
                    <PurposeSection />
                    <CommunitySection communityUsers={communityUsers || []} />
                    <FeaturesSection />
                    <MeetTheTeamSection />
                    <FooterSection />
                </div>
            </div>

            {/* Auth Modal */}
            {showAuthModal && (
                <AuthModal
                    mode={authMode}
                    onClose={() => setShowAuthModal(false)}
                    onSwitchMode={() => setAuthMode(authMode === 'login' ? 'register' : 'login')}
                    canLogin={canLogin}
                    canRegister={canRegister}
                />
            )}
        </>
    );
}

