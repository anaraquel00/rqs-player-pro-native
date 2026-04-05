import React from 'react';

const AdBanner: React.FC = () => {
  return (
    <div className="w-full h-[50px] bg-transparent flex items-center justify-center shrink-0">
      <div className="text-gray-500 text-xs font-mono tracking-widest">
        [ ADVERTISEMENT PLACEHOLDER - ADS ]
      </div>
    </div>
  );
};

export default AdBanner;