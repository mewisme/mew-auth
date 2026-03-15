interface AppLayoutProps {
    children: React.ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
    return (
        <div className="h-[calc(100vh-32px-35px)] flex items-center justify-center p-4">
            {children}
        </div>
    )
}