import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ currentPage, totalPages, onPageChange, totalItems, pageSize }) {
  if (totalPages <= 1) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-4 border-t border-[#E5E2DC]">
      <p className="text-xs text-[#666666]">
        Showing <span className="font-semibold text-[#090909]">{start}</span>–
        <span className="font-semibold text-[#090909]">{end}</span> of{' '}
        <span className="font-semibold text-[#090909]">{totalItems}</span>
      </p>
      <div className="flex items-center gap-1.5">
        <button
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="p-1.5 rounded-lg border border-[#E5E2DC] text-[#090909] disabled:opacity-40 hover:bg-[#F4F2EE] transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
          <button
            key={page}
            onClick={() => onPageChange(page)}
            className={`w-8 h-8 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              page === currentPage
                ? 'bg-[#FF3193] text-white'
                : 'border border-[#E5E2DC] text-[#090909] hover:bg-[#F4F2EE]'
            }`}
          >
            {page}
          </button>
        ))}
        <button
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="p-1.5 rounded-lg border border-[#E5E2DC] text-[#090909] disabled:opacity-40 hover:bg-[#F4F2EE] transition-colors cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
