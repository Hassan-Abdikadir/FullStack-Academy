import React from 'react';
import DashboardLayout from '../../../../components/dashboard/DashboardLayout';
import { useLocation } from 'react-router-dom';
import { Settings } from 'lucide-react';

const InstructorPlaceholder = () => {
    const location = useLocation();
    const pageName = location.pathname.split('/').pop().replace('-', ' ').toUpperCase();

    return (
        <DashboardLayout title={pageName || 'Instructor Page'}>
            <div className="dash-root flex items-center justify-center min-h-[500px]">
                <div className="flex flex-col items-center justify-center text-center max-w-sm gap-6">
                    <div className="w-24 h-24 rounded-3xl bg-white/[0.02] border border-white/5 flex items-center justify-center shadow-inner">
                        <Settings size={48} className="text-muted-foreground opacity-40" />
                    </div>
                    <h1 className="text-2xl font-black text-white uppercase tracking-widest m-0">{pageName}</h1>
                    <p className="text-sm font-semibold text-muted-foreground tracking-wide uppercase leading-relaxed">
                        This module is currently pending deployment. Functionality will be initialized in the upcoming update stream.
                    </p>
                </div>
            </div>
        </DashboardLayout>
    );
};

export default InstructorPlaceholder;
