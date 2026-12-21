import React from 'react';

export const StaffCard = ({ member }) => {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all group flex flex-col h-full">
      <div className="aspect-square w-full overflow-hidden bg-slate-100 relative">
        <img
          src={member.photo}
          alt={member.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent flex items-end p-4">
          <div>
            <h3 className="text-lg font-black text-white leading-tight">{member.name}</h3>
            <p className="text-xs text-sky-300 font-bold">{member.role}</p>
          </div>
        </div>
      </div>

      <div className="p-5 flex flex-col justify-between flex-grow space-y-3">
        <p className="text-xs text-slate-600 leading-relaxed font-medium">
          {member.bio}
        </p>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 font-semibold">
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-sm text-blue-700">mail</span>
            {member.email}
          </span>
        </div>
      </div>
    </div>
  );
};
