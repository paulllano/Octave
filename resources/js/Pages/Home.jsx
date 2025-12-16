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
                        <div className="absolute -top-1 -right-1 w-3 h-3 bg-[#8C00FF] rounded-full animate-pulse shadow-[0_0_10px_rgba(140,0,255,0.8)] group-hover:scale-150 group-hover:shadow-[0_0_20px_rgba(140,0,255,1)] transition-all duration-300"></div>
                        {/* Subtle glow outline - always visible */}
                        <div className="absolute inset-0 rounded-md border-2 border-[#8C00FF]/20 group-hover:border-[#8C00FF]/60 transition-all duration-300 pointer-events-none"></div>
                        <Link
                            href={route('dashboard')}
                            className="opacity-0 group-hover:opacity-100 transform scale-95 group-hover:scale-100 px-6 py-2 bg-[#8C00FF] text-white font-bold text-base rounded-md hover:bg-[#A033FF] transition-all duration-300 shadow-[0_0_20px_rgba(140,0,255,0.5)] hover:shadow-[0_0_30px_rgba(140,0,255,0.7)] pointer-events-none group-hover:pointer-events-auto relative z-10"
                            style={{
                                textShadow: `
                                    0 0 10px rgba(140, 0, 255, 0.8),
                                    0 0 20px rgba(140, 0, 255, 0.6),
                                    0 0 30px rgba(140, 0, 255, 0.4),
                                    0 0 40px rgba(140, 0, 255, 0.3)
                                `,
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
                                className="px-6 py-2 bg-[#8C00FF] text-white font-bold text-base rounded-md hover:bg-[#A033FF] transition-all duration-300 shadow-[0_0_20px_rgba(140,0,255,0.5)] hover:shadow-[0_0_30px_rgba(140,0,255,0.7)]"
                                style={{
                                    textShadow: `
                                        0 0 10px rgba(140, 0, 255, 0.8),
                                        0 0 20px rgba(140, 0, 255, 0.6),
                                        0 0 30px rgba(140, 0, 255, 0.4),
                                        0 0 40px rgba(140, 0, 255, 0.3)
                                    `,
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
                                className="px-6 py-2 bg-transparent border-2 border-[#8C00FF] text-white font-bold text-base rounded-md hover:bg-[#8C00FF]/10 transition-all duration-300 shadow-[0_0_20px_rgba(140,0,255,0.3)] hover:shadow-[0_0_30px_rgba(140,0,255,0.5)]"
                                style={{
                                    textShadow: `
                                        0 0 10px rgba(140, 0, 255, 0.8),
                                        0 0 20px rgba(140, 0, 255, 0.6),
                                        0 0 30px rgba(140, 0, 255, 0.4),
                                        0 0 40px rgba(140, 0, 255, 0.3)
                                    `,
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

