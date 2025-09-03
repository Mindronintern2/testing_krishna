
"use client";

import { useState } from 'react';
import Image from 'next/image';

export default function HomePage() {
  const [exposure, setExposure] = useState(20);
  const [gain, setGain] = useState(12);
  const [cameraAwake, setCameraAwake] = useState(false);

  const streamUrl = "http://192.168.1.61:5000/video_feed";

  return (
    <main className="flex flex-col md:flex-row min-h-screen bg-black text-white">
      {/* Left Sidebar */}
      <aside className="w-full md:w-[300px] p-6 flex-shrink-0">
        <div className=" rounded-lg p-6">
          <div className="flex items-center gap-2 mb-6">
            <div className="relative w-10 h-10">
              <Image src="/next.svg" alt="MINDTRON Logo" layout="fill" objectFit="contain" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-gray-400">MINDRON</h2>
              <p className="text-xl font-bold">Trusure Apex</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex gap-2 justified-content-center alignitem-center">
              <label htmlFor="lot-no" className="flex-none block text-sm text-gray-400">Lot No:</label>
              <input type="text" id="lot-no" className="w-full  border border-[#444444] rounded p-2 mt-1" />
            </div>
            <div className='flex gap-[30px]'>
              <label htmlFor="id" className="block text-sm text-gray-400">ID:</label>
              <input type="text" id="id" className="w-full  border border-[#444444] rounded p-2 mt-1" />
            </div>
            <div className="flex gap-[15px]">
              <label htmlFor="type" className="block text-sm text-gray-400">Type:</label>
              <select id="type" className="w-full  border border-[#444444] rounded p-2 mt-1">
                <option >Refer 1</option>
              </select>
            </div>
            <div>
              <label htmlFor="remarks" className="block text-sm text-gray-400">Remarks:</label>
              <input id="remarks" className="w-full  border border-[#444444] rounded p-2 mt-1"></input>
            </div>
            <div className="flex justify-between items-center pt-2">
              <label htmlFor="super-image" className="text-sm text-gray-400">Super Image</label>
              <div className="relative inline-block w-12 h-6 rounded-full bg-[#333333] border border-[#444444]">
                <input type="checkbox" id="super-image" className="sr-only peer" />
                <span className="absolute left-1 top-1 w-4 h-4 bg-gray-500 rounded-full transition-transform duration-300 peer-checked:translate-x-full peer-checked:bg-[#999999]"></span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <label htmlFor="auto-marking" className="text-sm text-gray-400">Auto Marking</label>
              <div className="relative inline-block w-12 h-6 rounded-full bg-[#333333] border border-[#444444]">
                <input type="checkbox" id="auto-marking" className="sr-only peer" />
                <span className="absolute left-1 top-1 w-4 h-4 bg-gray-500 rounded-full transition-transform duration-300 peer-checked:translate-x-full peer-checked:bg-[#999999]"></span>
              </div>
            </div>
            <div className=" bg-[#1f1f1f] rounded-lg p-6">
              <div className="pt-2">
                <input type="range" min="0" max="100" value="100" className="w-full h-1 bg-[#444444] rounded-lg appearance-none cursor-pointer" />
              </div>
              <div className="flex justify-between items-center gap-2 ">
                <button className="flex-1  bg-[#333333] border border-[#444444] rounded hover:bg-[#444444] text-xs flex justify-center items-end mt-4">100</button>
                <button className="flex-1  bg-[#333333] border border-[#444444] rounded hover:bg-[#444444] text-xs flex justify-center items-end mt-4">
                  Auto Focus
                </button>
              </div>
            </div>
            <div className="flex justify-center">
              <button className="w-[140px] py-1 bg-[#333333] border border-[#444444] rounded-lg  font-bold hover:bg-[#444444] transition-colors text-md">
                Scan Bangles
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
       <div className="w-full md:flex-1 p-6 flex items-center justify-center">
        {cameraAwake ? (
          <img
            src={streamUrl}
            alt="Camera Stream"
            className="block object-contain select-none"
            style={{
              height: "calc(100vh - 184px)",
              maxWidth: "100vh",
              display: "block",
            }}
          />
        ) : (
          <div
            onClick={() => setCameraAwake(true)}
            className="w-full h-full bg-[#1f1f1f] rounded-lg flex items-center justify-center text-center cursor-pointer hover:bg-[#2a2a2a] transition"
          >
            <div>
              <p className="text-xl">Camera is sleeping</p>
              <p className="text-sm text-gray-400 mt-2">Click to wake up</p>
            </div>
          </div>
        )}
      </div>

      {/* Right Sidebar */}
      <aside className="w-full md:w-[300px] p-6 flex-shrink-0 space-y-4">
        <div>
          <div className="bg-[#1f1f1f] rounded-lg p-6 space-y-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-400">Exposure:</span>
              <span className="text-lg font-semibold">{exposure.toFixed(2)} ms</span>
            </div>
            <input
              type="range"
              min="0" max="100" step="0.01"
              value={exposure}
              onChange={(e) => setExposure(parseFloat(e.target.value))}
              className="w-full h-1 bg-[#444444] rounded-lg appearance-none cursor-pointer"
            />
          </div>
          <div className="bg-[#1f1f1f] rounded-lg p-6 space-y-4 mt-[16px]">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm text-gray-400">Gain:</span>
              <span className="text-lg font-semibold">{gain.toFixed(2)}</span>
            </div>
            <input
              type="range"
              min="0" max="20" step="0.01"
              value={gain}
              onChange={(e) => setGain(parseFloat(e.target.value))}
              className="w-full h-1 bg-[#444444] rounded-lg appearance-none cursor-pointer"
            />
          </div>
           <div className="flex justify-center mt-[16px]">
              <button className="w-[140px] py-1 bg-[#333333] border border-[#444444] rounded-lg  font-bold hover:bg-[#444444] transition-colors text-md">
                Turn On Ligh
              </button>
            </div>
        </div>
      </aside>
    </main>
  );
}