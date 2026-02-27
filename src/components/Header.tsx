import SearchBar from './SearchBar';

interface HeaderProps {
    city?: string;
    country?: string;
}

export default function Header({ city, country }: HeaderProps) {
    return (
        <header className="h-16 md:h-20 border-b border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark flex items-center justify-between px-3 md:px-6 sticky top-0 z-20">
            <div className="ml-[52px] md:ml-0 flex-1 min-w-0 mr-4">
                <SearchBar defaultCity={city} />
            </div>

            <div className="flex items-center shrink-0">
                <button className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-text-secondary-light dark:text-text-secondary-dark transition-colors">
                    <span className="material-symbols-outlined">notifications</span>
                </button>
            </div>
        </header>
    );
}
