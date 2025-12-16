import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link } from '@inertiajs/react';

export default function GuestLayout({ children }) {
    return (
        <div className="flex min-h-screen flex-col items-center bg-black pt-6 sm:justify-center sm:pt-0">
            <div>
                <Link href="/">
                    <ApplicationLogo className="h-20 w-20 fill-current text-[#8C00FF]" />
                </Link>
            </div>

            <div className="mt-6 w-full overflow-hidden bg-black border-2 border-[#8C00FF] px-6 py-4 shadow-[0_0_50px_rgba(140,0,255,0.3)] sm:max-w-md sm:rounded-lg">
                {children}
            </div>
        </div>
    );
}
