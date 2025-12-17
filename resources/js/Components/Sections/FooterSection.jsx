import { useState } from 'react';

export default function FooterSection() {
    const [showModal, setShowModal] = useState(false);
    const [modalContent, setModalContent] = useState('license'); // 'license' or 'credits'

    const openModal = (content) => {
        setModalContent(content);
        setShowModal(true);
    };

    return (
        <>
            <section className="snap-start min-h-[15vh] flex items-center justify-center bg-black px-6 py-12 relative">
                {/* Subtle divider glow line */}
                <div 
                    className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent to-transparent opacity-30"
                    style={{
                        background: `linear-gradient(to right, transparent, #8C00FF, transparent)`,
                    }}
                ></div>

                <div className="max-w-4xl mx-auto text-center">
                    <p 
                        className="text-white text-sm mb-4 font-bold"
                        style={{
                            textShadow: `
                                0 0 10px rgba(140, 0, 255, 0.8),
                                0 0 20px rgba(140, 0, 255, 0.8),
                                0 0 30px rgba(140, 0, 255, 0.8),
                                0 0 40px rgba(140, 0, 255, 0.8)
                            `,
                        }}
                    >
                        Created by <span 
                            className="text-white font-bold"
                            style={{
                                    textShadow: `
                                    0 0 10px rgba(140, 0, 255, 0.8),
                                    0 0 20px rgba(140, 0, 255, 0.8),
                                    0 0 30px rgba(140, 0, 255, 0.8),
                                    0 0 40px rgba(140, 0, 255, 0.8),
                                    0 0 60px rgba(140, 0, 255, 0.8)
                                `,
                            }}
                        >Tempest</span>
                    </p>
                    
                    <div className="flex justify-center gap-6 text-xs">
                        <button
                            onClick={() => openModal('license')}
                            className="text-white transition-all duration-300 hover:scale-110 cursor-pointer font-bold"
                            style={{
                                textShadow: `
                                    0 0 10px rgba(62, 199, 11, 0.8),
                                    0 0 20px rgba(62, 199, 11, 0.6),
                                    0 0 30px rgba(62, 199, 11, 0.4),
                                    0 0 40px rgba(62, 199, 11, 0.3)
                                `,
                            }}
                        >
                            License
                        </button>
                        <button
                            onClick={() => openModal('credits')}
                            className="text-white transition-all duration-300 hover:scale-110 cursor-pointer font-bold"
                            style={{
                                textShadow: `
                                    0 0 10px rgba(62, 199, 11, 0.8),
                                    0 0 20px rgba(62, 199, 11, 0.6),
                                    0 0 30px rgba(62, 199, 11, 0.4),
                                    0 0 40px rgba(62, 199, 11, 0.3)
                                `,
                            }}
                        >
                            Credits
                        </button>
                    </div>
                </div>
            </section>

            {/* License and Credits Modal */}
            {showModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
                    onClick={() => setShowModal(false)}
                >
                    <div
                        className="relative bg-black border-2 rounded-lg p-8 max-w-2xl w-full mx-4 max-h-[90vh] flex flex-col"
                        style={{
                            borderColor: '#8C00FF',
                            boxShadow: '0 0 50px rgba(140, 0, 255, 0.5)',
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Close Button */}
                        <button
                            onClick={() => setShowModal(false)}
                            className="absolute top-4 right-4 text-gray-400 transition-colors"
                            onMouseEnter={(e) => {
                                e.target.style.color = '#8C00FF';
                            }}
                            onMouseLeave={(e) => {
                                e.target.style.color = 'gray';
                            }}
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
                                textShadow: '0 0 20px rgba(140, 0, 255, 0.8)',
                                fontFamily: 'Doto, sans-serif',
                                letterSpacing: '0.02em',
                            }}
                        >
                            {modalContent === 'license' ? 'License' : 'Credits'}
                        </h2>

                        {/* Content - Scrollable */}
                        <div className="overflow-y-auto flex-1 modal-scrollbar">
                        {modalContent === 'license' ? (
                            <div className="space-y-6 text-white">
                                <div>
                                    <h3
                                        className="text-xl font-bold mb-3"
                                        style={{ color: '#8C00FF' }}
                                        style={{
                                            textShadow: `
                                                0 0 10px rgba(140, 0, 255, 0.8),
                                                0 0 20px rgba(140, 0, 255, 0.6)
                                            `,
                                        }}
                                    >
                                        MIT License
                                    </h3>
                                    <p className="text-sm text-gray-300 mb-4 leading-relaxed">
                                        Copyright (c) 2025 Tempest
                                    </p>
                                    <p className="text-sm text-gray-300 leading-relaxed">
                                        Permission is hereby granted, free of charge, to any person obtaining a copy
                                        of this software and associated documentation files (the "Software"), to deal
                                        in the Software without restriction, including without limitation the rights
                                        to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
                                        copies of the Software, and to permit persons to whom the Software is
                                        furnished to do so, subject to the following conditions:
                                    </p>
                                    <p className="text-sm text-gray-300 mt-4 leading-relaxed">
                                        The above copyright notice and this permission notice shall be included in all
                                        copies or substantial portions of the Software.
                                    </p>
                                    <p className="text-sm text-gray-300 mt-4 leading-relaxed">
                                        THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
                                        IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
                                        FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
                                        AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
                                        LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
                                        OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
                                        SOFTWARE.
                                    </p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6 text-white">
                                <div>
                                    <h3
                                        className="text-xl font-bold mb-4 text-[#8C00FF]"
                                        style={{
                                            textShadow: `
                                                0 0 10px rgba(140, 0, 255, 0.8),
                                                0 0 20px rgba(140, 0, 255, 0.6)
                                            `,
                                        }}
                                    >
                                        Technologies & Libraries
                                    </h3>
                                    <div className="space-y-2 text-sm text-gray-300">
                                        <p>• <span className="font-bold">Laravel</span> - PHP Framework</p>
                                        <p>• <span className="font-bold">React</span> - UI Library</p>
                                        <p>• <span className="font-bold">Inertia.js</span> - SPA Framework</p>
                                        <p>• <span className="font-bold">Tailwind CSS</span> - Styling</p>
                                        <p>• <span className="font-bold">Headless UI</span> - Component Library</p>
                                        <p>• <span className="font-bold">Vite</span> - Build Tool</p>
                                        <p>• <span className="font-bold">Axios</span> - HTTP Client</p>
                                        <p>• <span className="font-bold">Laravel Sanctum</span> - Authentication</p>
                                        <p>• <span className="font-bold">Ziggy</span> - Route Helper</p>
                                        <p>• <span className="font-bold">react-spotify-embed</span> - Spotify Embed Component</p>
                                        <p>• <span className="font-bold">Spotify API</span> - Music Data & Search</p>
                                        <p>• <span className="font-bold">Canvas API</span> - Color Extraction</p>
                                    </div>
                                </div>

                                <div 
                                    className="pt-4 border-t"
                                    style={{
                                        borderColor: 'rgba(140, 0, 255, 0.3)',
                                    }}
                                >
                                    <h3
                                        className="text-xl font-bold mb-4 text-[#8C00FF]"
                                        style={{
                                            textShadow: `
                                                0 0 10px rgba(140, 0, 255, 0.8),
                                                0 0 20px rgba(140, 0, 255, 0.6)
                                            `,
                                        }}
                                    >
                                        Special Thanks
                                    </h3>
                                    <p className="text-sm text-gray-300 leading-relaxed">
                                        Special thanks to all the music artists and creators whose work makes this platform possible.
                                        Album artwork and music previews are provided through Spotify API.
                                    </p>
                                </div>
                            </div>
                        )}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

