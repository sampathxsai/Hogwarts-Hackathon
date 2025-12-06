import React from 'react';
import { Button } from './ui/button';
import { GraduationCap, Calendar, MessageCircle, LogOut } from 'lucide-react';

interface NavigationProps {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  userRole: string | null;
  onLogout: () => void;
}

export function Navigation({ currentPage, setCurrentPage, userRole, onLogout }: NavigationProps) {
  return (
    <nav className="bg-gray-900 border-b border-gray-800 px-4 py-3">
      <div className="container mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <GraduationCap className="h-8 w-8 text-pink-500" />
          <span className="text-xl text-white">EduSchedule</span>
          {userRole && (
            <span className="text-sm text-gray-400 ml-4 capitalize">
              {userRole} Dashboard
            </span>
          )}
        </div>
        
        <div className="flex items-center space-x-4">
          <Button
            variant={currentPage === 'dashboard' ? 'default' : 'ghost'}
            onClick={() => setCurrentPage('dashboard')}
            className={currentPage === 'dashboard' ? 'bg-pink-600 hover:bg-pink-700' : 'text-gray-300 hover:text-white'}
          >
            <Calendar className="h-4 w-4 mr-2" />
            Dashboard
          </Button>
          
          <Button
            variant={currentPage === 'contact' ? 'default' : 'ghost'}
            onClick={() => setCurrentPage('contact')}
            className={currentPage === 'contact' ? 'bg-pink-600 hover:bg-pink-700' : 'text-gray-300 hover:text-white'}
          >
            <MessageCircle className="h-4 w-4 mr-2" />
            Contact
          </Button>
          
          <Button
            variant="ghost"
            onClick={onLogout}
            className="text-gray-300 hover:text-white"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>
    </nav>
  );
}