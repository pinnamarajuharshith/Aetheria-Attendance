import React from 'react';

interface StatCardProps {
  label: string;
  count: number;
  color: string; // Hex or Taildwind class text color
  icon?: React.ReactNode;
  active?: boolean;
}

const StatCard: React.FC<StatCardProps> = ({ label, count, color }) => {
  return (
    <div className="bg-white rounded-lg p-4 shadow-sm border border-gray-100 flex flex-col items-center justify-center h-24 min-w-[140px] flex-1 transition-transform hover:-translate-y-1 cursor-pointer">
       <div className={`flex items-center gap-2 mb-2 ${color} font-semibold`}>
          {/* Dot indicator */}
          <span className="w-2 h-2 rounded-full bg-current opacity-80"></span>
          <span className="text-sm">{label}</span>
       </div>
       <span className={`text-xl font-bold ${color}`}>{count}</span>
    </div>
  );
};

export default StatCard;
