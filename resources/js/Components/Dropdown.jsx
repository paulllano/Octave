import { Transition } from '@headlessui/react';
import { Link } from '@inertiajs/react';
import { createContext, useContext, useState } from 'react';

const DropDownContext = createContext();

const Dropdown = ({ children }) => {
    const [open, setOpen] = useState(false);

    const toggleOpen = () => {
        setOpen((previousState) => !previousState);
    };

    return (
        <DropDownContext.Provider value={{ open, setOpen, toggleOpen }}>
            <div className="relative">{children}</div>
        </DropDownContext.Provider>
    );
};

const Trigger = ({ children }) => {
    const { open, setOpen, toggleOpen } = useContext(DropDownContext);

    return (
        <>
            <div onClick={toggleOpen}>{children}</div>

            {open && (
                <div
                    className="fixed inset-0 z-[90]"
                    onClick={() => setOpen(false)}
                ></div>
            )}
        </>
    );
};

const Content = ({
    align = 'right',
    width = '48',
    contentClasses = 'py-1 bg-black border-2',
    children,
}) => {
    const { open, setOpen } = useContext(DropDownContext);

    let alignmentClasses = 'origin-top';

    if (align === 'left') {
        alignmentClasses = 'ltr:origin-top-left rtl:origin-top-right start-0';
    } else if (align === 'right') {
        alignmentClasses = 'ltr:origin-top-right rtl:origin-top-left end-0';
    }

    let widthClasses = '';

    if (width === '48') {
        widthClasses = 'w-48';
    }

    return (
        <>
            <Transition
                show={open}
                enter="transition ease-out duration-200"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
            >
                <div
                    className={`absolute z-[100] mt-2 rounded-md shadow-lg ${alignmentClasses} ${widthClasses}`}
                    onClick={() => setOpen(false)}
                >
                    <div
                        className={`rounded-md ${contentClasses} border-[#8C00FF] shadow-[0_0_20px_rgba(140,0,255,0.5)]`}
                    >
                        {children}
                    </div>
                </div>
            </Transition>
        </>
    );
};

const DropdownLink = ({ className = '', glowColor = 'purple', children, ...props }) => {
    const isRed = glowColor === 'red';
    const glowColorRgb = isRed ? '239, 68, 68' : '140, 0, 255';
    const hoverBgColor = isRed ? 'rgba(239, 68, 68, 0.1)' : 'rgba(140, 0, 255, 0.1)';
    
    // For red (logout), start with white text and no glow, then turn red on hover
    // For purple (settings), always have purple glow
    const defaultTextShadow = isRed 
        ? '0 0 10px rgba(255, 255, 255, 0.3), 0 0 20px rgba(255, 255, 255, 0.2)'
        : `
            0 0 10px rgba(140, 0, 255, 0.8),
            0 0 20px rgba(140, 0, 255, 0.6),
            0 0 30px rgba(140, 0, 255, 0.4)
        `;
    
    const hoverTextShadow = isRed
        ? `
            0 0 10px rgba(239, 68, 68, 0.8),
            0 0 20px rgba(239, 68, 68, 0.6),
            0 0 30px rgba(239, 68, 68, 0.4),
            0 0 40px rgba(239, 68, 68, 0.3)
        `
        : `
            0 0 15px rgba(140, 0, 255, 1),
            0 0 25px rgba(140, 0, 255, 0.8),
            0 0 35px rgba(140, 0, 255, 0.6)
        `;
    
    return (
        <Link
            {...props}
            className={
                'block w-full px-4 py-2 text-start text-sm leading-5 text-white transition duration-150 ease-in-out focus:outline-none font-bold ' +
                className
            }
            style={{
                color: 'white',
                textShadow: defaultTextShadow,
            }}
            onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = hoverBgColor;
                e.currentTarget.style.textShadow = hoverTextShadow;
                if (isRed) {
                    e.currentTarget.style.color = '#EF4444';
                }
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.textShadow = defaultTextShadow;
                if (isRed) {
                    e.currentTarget.style.color = 'white';
                }
            }}
            onFocus={(e) => {
                e.currentTarget.style.backgroundColor = hoverBgColor;
                e.currentTarget.style.textShadow = hoverTextShadow;
                if (isRed) {
                    e.currentTarget.style.color = '#EF4444';
                }
            }}
            onBlur={(e) => {
                e.currentTarget.style.backgroundColor = 'transparent';
                e.currentTarget.style.textShadow = defaultTextShadow;
                if (isRed) {
                    e.currentTarget.style.color = 'white';
                }
            }}
        >
            {children}
        </Link>
    );
};

Dropdown.Trigger = Trigger;
Dropdown.Content = Content;
Dropdown.Link = DropdownLink;

export default Dropdown;
