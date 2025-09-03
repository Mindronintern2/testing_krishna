
"use client";

import { useEffect, useState } from "react";

export default function Footer() {
  const [dateTime, setDateTime] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const formatted = now.toLocaleString("en-GB", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      });
      setDateTime(formatted.replace(",", ""));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <footer className="w-full fixed bottom-0 bg-black text-white px-2 py-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* Left: Navigation */}
        <nav className="flex flex-wrap gap-2 justify-center md:justify-start lg:pl-[280px]">
           
          <button className="px-4 md:px-6 lg:px-10 py-2 md:py-3 rounded bg-gray-800 hover:bg-gray-700">
            Scan
          </button>
          <button className="px-4 md:px-6 lg:px-10 py-2 md:py-3 rounded bg-gray-800 hover:bg-gray-700">
            Home
          </button>
          <button className="px-4 md:px-6 lg:px-10 py-2 md:py-3 rounded bg-gray-800 hover:bg-gray-700">
            Result
          </button>
          <button className="px-4 md:px-6 lg:px-10 py-2 md:py-3 rounded bg-gray-800 hover:bg-gray-700">
            Compare
          </button>
          <button className="px-4 md:px-6 lg:px-10 py-2 md:py-3 rounded bg-gray-800 hover:bg-gray-700">
            Certificates
          </button>
          <button className="px-4 md:px-6 lg:px-10 py-2 md:py-3 rounded bg-gray-800 hover:bg-gray-700">
            History
          </button>
          <button className="px-4 md:px-6 lg:px-10 py-2 md:py-3 rounded bg-gray-800 hover:bg-gray-700">
            Settings
          </button>
          <button className="px-4 md:px-6 lg:px-10 py-2 md:py-3 rounded bg-gray-800 hover:bg-gray-700">
            Help
          </button>
          
        </nav>

        {/* Right: Date & Time */}
        {/* <div className="text-sm whitespace-wrap ml-auto size=[20px]">{dateTime}</div> */}
        <div className="text-sm whitespace-normal break-words ml-auto w-[80px]">
  {dateTime}
</div>

      </div>
    </footer>
  );
}
