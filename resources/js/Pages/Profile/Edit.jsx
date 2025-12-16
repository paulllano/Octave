import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import DeleteUserForm from './Partials/DeleteUserForm';
import UpdatePasswordForm from './Partials/UpdatePasswordForm';
import UpdateProfileInformationForm from './Partials/UpdateProfileInformationForm';

export default function Edit({ mustVerifyEmail, status }) {
    return (
        <AuthenticatedLayout>
            <Head title="Settings" />

            <div className="min-h-screen bg-black text-white py-12 relative overflow-hidden">
                {/* Background effects */}
                <div className="absolute inset-0 opacity-5 z-0">
                    <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[#8C00FF] rounded-full blur-3xl animate-pulse"></div>
                    <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-[#8C00FF] rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
                </div>

                <div className="relative z-10 mx-auto max-w-7xl space-y-6 sm:px-6 lg:px-8">
                    <div className="bg-black/50 border-2 border-[#8C00FF]/30 p-4 shadow-[0_0_20px_rgba(140,0,255,0.3)] sm:rounded-lg sm:p-8">
                        <UpdateProfileInformationForm
                            mustVerifyEmail={mustVerifyEmail}
                            status={status}
                            className="max-w-xl"
                        />
                    </div>

                    <div className="bg-black/50 border-2 border-[#8C00FF]/30 p-4 shadow-[0_0_20px_rgba(140,0,255,0.3)] sm:rounded-lg sm:p-8">
                        <UpdatePasswordForm className="max-w-xl" />
                    </div>

                    <div className="bg-black/50 border-2 border-[#8C00FF]/30 p-4 shadow-[0_0_20px_rgba(140,0,255,0.3)] sm:rounded-lg sm:p-8">
                        <DeleteUserForm className="max-w-xl" />
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
