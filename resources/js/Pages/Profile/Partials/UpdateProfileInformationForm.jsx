import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Transition } from '@headlessui/react';
import { Link, useForm, usePage } from '@inertiajs/react';

export default function UpdateProfileInformation({
    mustVerifyEmail,
    status,
    className = '',
}) {
    const user = usePage().props.auth.user;

    const { data, setData, patch, errors, processing, recentlySuccessful } =
        useForm({
            name: user.name,
            email: user.email,
        });

    const submit = (e) => {
        e.preventDefault();

        patch(route('profile.update'));
    };

    return (
        <section className={className}>
            <header>
                <h2 
                    className="text-lg font-medium text-[#8C00FF]"
                    style={{
                        textShadow: '0 0 15px rgba(140, 0, 255, 0.8), 0 0 30px rgba(140, 0, 255, 0.5)',
                    }}
                >
                    Profile Information
                </h2>

                <p className="mt-1 text-sm text-gray-300">
                    Update your account's profile information and email address.
                </p>
            </header>

            <form onSubmit={submit} className="mt-6 space-y-6">
                <div>
                    <InputLabel htmlFor="name" value="Name" />

                    <TextInput
                        id="name"
                        className="mt-1 block w-full bg-black border-[#8C00FF]/30 text-white placeholder-gray-500 focus:border-[#8C00FF] focus:ring-2 focus:ring-[#8C00FF]/50"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        required
                        isFocused
                        autoComplete="name"
                    />

                    <InputError className="mt-2" message={errors.name} />
                </div>

                <div>
                    <InputLabel htmlFor="email" value="Email" />

                    <TextInput
                        id="email"
                        type="email"
                        className="mt-1 block w-full bg-black border-[#8C00FF]/30 text-white placeholder-gray-500 focus:border-[#8C00FF] focus:ring-2 focus:ring-[#8C00FF]/50"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        required
                        autoComplete="username"
                    />

                    <InputError className="mt-2" message={errors.email} />
                </div>

                {mustVerifyEmail && user.email_verified_at === null && (
                    <div>
                        <p className="mt-2 text-sm text-gray-300">
                            Your email address is unverified.
                            <Link
                                href={route('verification.send')}
                                method="post"
                                as="button"
                                className="rounded-md text-sm text-[#3EC70B] underline hover:text-[#4ED71B] focus:outline-none focus:ring-2 focus:ring-[#3EC70B] focus:ring-offset-2"
                                style={{
                                    textShadow: '0 0 10px rgba(62, 199, 11, 0.5)',
                                }}
                            >
                                Click here to re-send the verification email.
                            </Link>
                        </p>

                        {status === 'verification-link-sent' && (
                            <div 
                                className="mt-2 text-sm font-medium text-[#3EC70B]"
                                style={{
                                    textShadow: '0 0 10px rgba(62, 199, 11, 0.8), 0 0 20px rgba(62, 199, 11, 0.5)',
                                }}
                            >
                                A new verification link has been sent to your
                                email address.
                            </div>
                        )}
                    </div>
                )}

                <div className="flex items-center gap-4">
                    <PrimaryButton disabled={processing}>Save</PrimaryButton>

                    <Transition
                        show={recentlySuccessful}
                        enter="transition ease-in-out"
                        enterFrom="opacity-0"
                        leave="transition ease-in-out"
                        leaveTo="opacity-0"
                    >
                        <p 
                            className="text-sm text-[#3EC70B]"
                            style={{
                                textShadow: '0 0 10px rgba(62, 199, 11, 0.8)',
                            }}
                        >
                            Saved.
                        </p>
                    </Transition>
                </div>
            </form>
        </section>
    );
}
