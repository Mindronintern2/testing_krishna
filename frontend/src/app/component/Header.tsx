import Image from 'next/image';
import { Bell, Settings, Power, Computer } from 'lucide-react';

export default function Header() {
    return (
        <header className="w-full p-4 bg-[#242424] text-white flex items-center justify-between">
            <div className="flex items-center gap-[2px]">
                <Image src="./image/next.svg" alt="Logo" width={50} height={50} />
                <h1 className="text-xl font-bold">MyApp</h1>


            </div>
            <h1 className="text-xl font-bold">Home</h1>
            <div className="flex items-center gap-4">
                <button className='hover:text-gray-400'>
                    <Computer size={20} />
                </button>
                <button className="hover:text-gray-400">
                    <Bell size={20} />
                </button>
                <div>
                    <span className="font-semibold">39.7°C</span>
                </div>
                <button className="hover:text-red-500">
                    <Power size={20} />
                </button>
            </div>
        </header>
    );
}
