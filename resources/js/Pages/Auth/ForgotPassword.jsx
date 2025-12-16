import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, useForm } from '@inertiajs/react';

export default function ForgotPassword({ status }) {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('password.email'));
    };

    return (
        <GuestLayout>
            <Head title="Forgot Password" />

            <h2
                className="text-3xl font-bold mb-6 text-center"
                style={{
                    color: '#8C00FF',
                    textShadow: '0 0 20px rgba(140, 0, 255, 0.5)',
                    fontFamily: 'Doto, sans-serif',
                    letterSpacing: '0.02em',
                }}
            >
                Forgot Password
            </h2>

            <div className="mb-4 text-sm text-gray-300 font-medium">
                Forgot your password? No problem. Just let us know your email
                address and we will email you a password reset link that will
                allow you to choose a new one.
            </div>

            {status && (
                <div className="mb-4 text-sm font-medium text-[#8C00FF] bg-[#8C00FF]/10 border border-[#8C00FF]/30 rounded-md p-3">
                    {status}
                </div>
            )}

            <form onSubmit={submit}>
                <div>
                    <InputLabel htmlFor="email" value="Email" />
                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full bg-black border-[#8C00FF]/30 text-white text-base placeholder-gray-500 focus:border-[#8C00FF] focus:ring-2 focus:ring-[#8C00FF]/50"
                        isFocused={true}
                        onChange={(e) => setData('email', e.target.value)}
                    />
                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div className="mt-4 flex items-center justify-end">
                    <PrimaryButton className="ms-4 bg-[#8C00FF] text-white hover:bg-[#A033FF] font-bold text-base px-6 py-2" disabled={processing}>
                        Email Password Reset Link
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
