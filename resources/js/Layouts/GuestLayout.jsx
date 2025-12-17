import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link, usePage } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    const { auth } = usePage().props;
    
    return (
        <div className="flex min-h-screen flex-col items-center bg-black pt-6 sm:justify-center sm:pt-0">
            <div>
                <Link href="/">
                    <ApplicationLogo className="h-20 w-20 fill-current" />
                </Link>
            </div>

            <div 
                className="mt-6 w-full overflow-hidden bg-black border-2 px-6 py-4 sm:max-w-md sm:rounded-lg"
                style={{
                    borderColor: auth?.user ? '#8C00FF' : '#8C00FF',
                    boxShadow: auth?.user ? '0 0 50px rgba(140, 0, 255, 0.5)' : '0 0 50px rgba(140,0,255,0.3)',
                }}
            >
                {children}
            </div>
        </div>
    );
}
