import React from 'react';
import { Heart, Code, Mail, Github, Linkedin } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-gray-200 mt-auto">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          {/* Copyright Notice */}
          <div className="text-center md:text-left">
            <p className="text-gray-600 text-sm">
              © {currentYear} <span className="font-semibold text-gray-900">Parva Makwana</span>. All rights reserved.
            </p>
            <p className="text-gray-500 text-xs mt-1">
              Smart Attendance & Engagement System
            </p>
          </div>

          {/* Made with love indicator */}
          <div className="flex items-center space-x-2 text-gray-500 text-sm">
            <span>Made with</span>
            <Heart className="h-4 w-4 text-red-500 fill-current" />
            <span>by</span>
            <span className="font-semibold text-gray-900">Parva Makwana</span>
          </div>

          {/* Social Links (Optional - can be uncommented if needed) */}
          {/* 
          <div className="flex space-x-2">
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <Github className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <Linkedin className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <Mail className="h-4 w-4" />
            </Button>
          </div>
          */}
        </div>

        {/* Additional Info */}
        <div className="mt-6 pt-6 border-t border-gray-100">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0 text-xs text-gray-500">
            <div className="flex flex-wrap justify-center md:justify-start space-x-4">
              <span>Built with React & TypeScript</span>
              <span>•</span>
              <span>Powered by Vite</span>
              <span>•</span>
              <span>Styled with Tailwind CSS</span>
            </div>
            <div className="flex items-center space-x-1">
              <Code className="h-3 w-3" />
              <span>Version 1.0.0</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;