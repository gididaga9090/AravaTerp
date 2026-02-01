import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Card } from './Card';
import { Button } from './Button';
import { firebaseManager } from '../lib/firebase';
import { slideUp, staggerContainer } from '../lib/animations';
import { CloudLightning, CheckCircle, XCircle, Database, Shield } from 'lucide-react';

interface GlobalSettingsProps {
  t: any;
}

export const GlobalSettings: React.FC<GlobalSettingsProps> = ({ t }) => {
  const [firebaseConfigInput, setFirebaseConfigInput] = useState('');
  const [isFirebaseConnected, setIsFirebaseConnected] = useState(firebaseManager.isReady());
  const [connectionError, setConnectionError] = useState<string | null>(null);

  // Load existing config string if available for editing (masked for security in a real app, but here raw)
  useEffect(() => {
    setIsFirebaseConnected(firebaseManager.isReady());
    if (firebaseManager.hasConfig()) {
        const stored = localStorage.getItem('marketgen_firebase_config');
        if (stored) setFirebaseConfigInput(stored);
    }
  }, []);

  const handleFirebaseConnect = () => {
      setConnectionError(null);
      try {
          if (!firebaseConfigInput.trim()) return;
          
          const config = JSON.parse(firebaseConfigInput);
          
          if (!config.apiKey || !config.projectId) {
              throw new Error("Invalid config: Missing apiKey or projectId.");
          }
          
          const success = firebaseManager.initialize(config);
          if (success) {
              setIsFirebaseConnected(true);
              alert('Firebase Connected Successfully!');
              window.location.reload(); // Refresh to ensure all services pick up the new DB instance
          } else {
              throw new Error("Initialization failed. Check console.");
          }
      } catch (e: any) {
          setConnectionError(e.message || "Invalid JSON configuration.");
      }
  };

  const handleFirebaseDisconnect = () => {
      if (confirm('Are you sure? This will disconnect the app from the cloud.')) {
          firebaseManager.disconnect();
          setIsFirebaseConnected(false);
          setFirebaseConfigInput('');
      }
  };

  const MotionDiv = motion.div as any;

  return (
    <MotionDiv variants={staggerContainer} initial="hidden" animate="visible" className="max-w-4xl mx-auto pb-20">
      
      <MotionDiv variants={slideUp} className="mb-8 border-b border-gray-800 pb-4">
        <h2 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
            <Database className="w-8 h-8 text-brand-500" />
            {t.globalSettings || 'Global Settings'}
        </h2>
        <p className="text-gray-400">ניהול חיבורים, מסדי נתונים והגדרות מערכת.</p>
      </MotionDiv>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          {/* Cloud Database Connection */}
          <MotionDiv variants={slideUp}>
            <Card className="p-6 h-full border-l-4 border-l-blue-500 rtl:border-l-0 rtl:border-r-4 rtl:border-r-blue-500 bg-gray-900/40">
                <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-blue-500/10 rounded-lg">
                        <CloudLightning className="w-6 h-6 text-blue-400" />
                    </div>
                    <div>
                        <h3 className="font-bold text-lg text-white">Firebase Connection</h3>
                        <p className="text-xs text-gray-400">Firestore & Storage Sync</p>
                    </div>
                </div>

                {isFirebaseConnected ? (
                    <div className="space-y-6">
                        <div className="bg-green-900/20 border border-green-800 rounded-xl p-4 flex items-start gap-3">
                            <CheckCircle className="w-5 h-5 text-green-400 mt-0.5" />
                            <div>
                                <p className="text-sm font-bold text-green-400">System Connected</p>
                                <p className="text-xs text-green-300/70 mt-1">
                                    Project history and assets are syncing with your Firebase project.
                                </p>
                            </div>
                        </div>
                        
                        <div className="pt-4 border-t border-gray-800">
                            <label className="block text-xs font-medium text-gray-500 mb-2 uppercase tracking-wider">Current Config</label>
                            <div className="relative group">
                                <textarea 
                                    readOnly
                                    value={firebaseConfigInput}
                                    className="w-full h-24 bg-black/50 border border-gray-800 rounded text-xs text-gray-500 font-mono p-3 focus:outline-none resize-none blur-[2px] group-hover:blur-0 transition-all"
                                />
                                <div className="absolute top-2 right-2">
                                    <Shield className="w-4 h-4 text-gray-600" />
                                </div>
                            </div>
                        </div>

                        <Button 
                            variant="destructive" 
                            onClick={handleFirebaseDisconnect}
                            className="w-full"
                        >
                            Disconnect Database
                        </Button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="text-sm text-gray-300 leading-relaxed">
                            <p className="mb-2">כדי לחבר את המערכת לענן, יש להדביק את אובייקט הקונפיגורציה מ-Firebase Console.</p>
                            <ol className="list-decimal list-inside text-gray-500 space-y-1 text-xs pl-2">
                                <li>Project Settings &gt; General</li>
                                <li>Your Apps &gt; SDK Setup and Configuration</li>
                                <li>Copy the <code>firebaseConfig</code> JSON object</li>
                            </ol>
                        </div>

                        <textarea
                            value={firebaseConfigInput}
                            onChange={(e) => setFirebaseConfigInput(e.target.value)}
                            className="w-full h-40 bg-black/50 border border-gray-700 rounded-lg text-xs text-gray-300 font-mono p-3 focus:ring-2 focus:ring-blue-500 transition-all"
                            placeholder='{
  "apiKey": "...",
  "authDomain": "...",
  "projectId": "...",
  "storageBucket": "...",
  "messagingSenderId": "...",
  "appId": "..."
}'
                        />
                        
                        {connectionError && (
                            <div className="flex items-center gap-2 text-red-400 text-xs bg-red-900/20 p-2 rounded border border-red-900/50">
                                <XCircle className="w-4 h-4" />
                                {connectionError}
                            </div>
                        )}

                        <Button 
                            onClick={handleFirebaseConnect}
                            className="w-full bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-900/20"
                        >
                            Connect & Restart
                        </Button>
                    </div>
                )}
            </Card>
          </MotionDiv>

          {/* Additional Info / Postgres Placeholder */}
          <MotionDiv variants={slideUp}>
              <Card className="p-6 h-full bg-gray-900/20 border-dashed border-2 border-gray-800">
                  <div className="flex items-center gap-3 mb-4 opacity-50">
                      <Database className="w-6 h-6 text-gray-500" />
                      <h3 className="font-bold text-lg text-gray-400">PostgreSQL</h3>
                  </div>
                  <p className="text-sm text-gray-500 mb-4">
                      חיבור PostgreSQL נתמך בסביבת Node.js/Server-side בלבד.
                      <br />
                      בגרסת הדפדפן הנוכחית, המערכת משתמשת ב-Firebase או LocalStorage לאחסון נתונים.
                  </p>
                  <div className="p-3 bg-gray-950 rounded border border-gray-800 font-mono text-xs text-gray-600 break-all">
                      lib/db.ts
                  </div>
              </Card>
          </MotionDiv>

      </div>
    </MotionDiv>
  );
};