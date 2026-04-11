
import React from 'react';
import { BreadcrumbItem } from '../types';
import { ChevronRight, Home } from 'lucide-react';

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  onNavigate: (id: string) => void;
}

const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ items, onNavigate }) => {
  return (
    <nav className="flex items-center gap-1 text-sm bg-zinc-800/50 px-3 py-1.5 rounded-lg border border-zinc-700/50">
      {items.map((item, index) => (
        <React.Fragment key={item.id}>
          <button 
            onClick={() => onNavigate(item.id)}
            className={`
              flex items-center gap-1.5 px-2 py-0.5 rounded-md hover:bg-zinc-700 transition-colors
              ${index === items.length - 1 ? 'text-white font-medium' : 'text-zinc-400'}
            `}
          >
            {index === 0 && <Home size={14} />}
            {item.name}
          </button>
          {index < items.length - 1 && (
            <ChevronRight size={14} className="text-zinc-600" />
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

export default Breadcrumbs;
