import React from 'react';

export const DataTable = ({ columns, data, emptyMessage = 'No records found' }) => {
  if (!data || data.length === 0) {
    return (
      <div className="p-8 text-center bg-surface-container-low rounded-2xl border border-surface-container-high">
        <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-2">folder_off</span>
        <p className="text-sm font-semibold text-on-surface-variant">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-xs sm:text-sm font-black text-slate-600 uppercase tracking-wider">
            {columns.map((col, idx) => (
              <th key={idx} className="p-4 sm:p-5">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm sm:text-base text-slate-800 font-medium">
          {data.map((row, rowIdx) => (
            <tr key={row.id || rowIdx} className="hover:bg-slate-50/70 transition-colors">
              {columns.map((col, colIdx) => (
                <td key={colIdx} className="p-4 sm:p-5 align-middle">
                  {col.cell ? col.cell(row) : row[col.accessor]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};
