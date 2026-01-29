import React from 'react';
import { motion } from 'framer-motion';
import { 
  BookOpen, 
  Image as ImageIcon, 
  Wand2, 
  Music, 
  Settings, 
  HelpCircle, 
  FileJson,
  AlertTriangle,
  CloudLightning,
  PlayCircle
} from 'lucide-react';
import { Card } from './Card';
import { Button } from './Button'; // Imported Button
import { SafeRender } from './SafeRender';
import { slideUp, staggerContainer } from '../lib/animations';

// --- Types ---
interface HelpSectionItem {
  id: string;
  title: string;
  content: string;
  icon: React.ElementType;
}

interface HelpSectionProps {
  title: string;
  items: HelpSectionItem[];
}

interface HelpPageProps {
  t: any;
  onLoadTutorial: () => void; // New prop
}

// --- Data (Hebrew Content) ---
const WIZARD_STEPS: HelpSectionItem[] = [
  {
    id: 'step1',
    title: 'שלב 1: מדיה (Media)',
    content: 'ייבוא תמונות וסרטונים מהמכשיר או חיבור ישיר ל-Google Photos. המערכת תומכת בפורמטים נפוצים ומסננת קבצים לא תואמים.',
    icon: ImageIcon
  },
  {
    id: 'step2',
    title: 'שלב 2: תסריט (Script)',
    content: 'בינה מלאכותית (Gemini) מייצרת תסריט שיווקי על בסיס שם המוצר וקהל היעד. ניתן לערוך את הטקסט ולבחור קריין (Voiceover).',
    icon: Wand2
  },
  {
    id: 'step3',
    title: 'שלב 3: עיצוב (Style)',
    content: 'התאמה אישית של האווירה: בחירת מוזיקת רקע מספרית המערכת, והוספת כתוביות (Captions) אוטומטיות לנגישות מקסימלית.',
    icon: Music
  },
  {
    id: 'step4',
    title: 'שלב 4: הגדרות (Settings)',
    content: 'בחירת יחס תצוגה (16:9 ליוטיוב, 9:16 לסטורי/טיקטוק) ושפת הממשק. כאן מתבצע הרינדור הסופי של הוידאו.',
    icon: Settings
  }
];

const ADVANCED_TOPICS: HelpSectionItem[] = [
  {
    id: 'gphotos',
    title: 'חיבור Google Photos',
    content: 'השתמשו בכפתור ההתחברות כדי לייבא נכסים ישירות מהענן. החיבור מאובטח באמצעות OAuth2 ודורש אישור גישה לקריאה בלבד.',
    icon: CloudLightning
  },
  {
    id: 'json',
    title: 'ייצוא/ייבוא JSON',
    content: 'ניתן לשמור את כל הגדרות הפרויקט (Assets, Script, Settings) לקובץ JSON מקומי לגיבוי או להעברה בין מכשירים.',
    icon: FileJson
  },
  {
    id: 'logs',
    title: 'פתרון תקלות (Logs)',
    content: 'נתקלתם בבעיה? לחצו על כפתור הלוגים בתחתית המסך. המערכת שומרת היסטוריה מקומית של פעולות ושגיאות (Local Storage) שניתן להוריד ולשלוח לתמיכה.',
    icon: AlertTriangle
  }
];

// --- Sub-Components ---

const SectionRenderer: React.FC<HelpSectionProps> = ({ title, items }) => {
  // Data Validation: Ensure items is an array
  if (!Array.isArray(items)) return null;

  return (
    <div className="mb-12">
      <h3 className="text-xl font-bold text-gold-500 mb-6 flex items-center gap-2">
        <span className="h-8 w-1 bg-gold-500 rounded-full"></span>
        <SafeRender data={title} />
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {items.map((item) => {
          // Safety Check for Item Object
          if (!item || typeof item !== 'object') return null;
          
          const Icon = item.icon || HelpCircle;
          
          return (
            <Card key={item.id} className="p-6 border-gray-800 bg-gray-900/40 hover:bg-gray-900/60 transition-colors">
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-lg bg-obsidian-950 border border-gray-800 text-brand-400 shrink-0">
                  <Icon size={24} />
                </div>
                <div>
                  <h4 className="font-bold text-lg text-white mb-2">
                    <SafeRender data={item.title} />
                  </h4>
                  <p className="text-gray-400 text-sm leading-relaxed">
                    <SafeRender data={item.content} />
                  </p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};

// --- Main Component ---

export const HelpPage: React.FC<HelpPageProps> = ({ t, onLoadTutorial }) => {
  return (
    <motion.div 
      variants={staggerContainer} 
      initial="hidden" 
      animate="visible" 
      className="max-w-5xl mx-auto pb-20"
      dir="rtl" // Enforce RTL for Hebrew content
    >
      {/* Header */}
      <motion.div variants={slideUp} className="mb-12 text-center md:text-start border-b border-gray-800 pb-8 flex flex-col md:flex-row justify-between items-end gap-6">
        <div>
            <div className="flex items-center gap-4 justify-center md:justify-start mb-4">
            <div className="p-3 bg-brand-600/20 text-brand-400 rounded-xl">
                <BookOpen size={32} />
            </div>
            <h2 className="text-3xl font-display font-bold text-white">מדריך למשתמש</h2>
            </div>
            <p className="text-gray-400 text-lg max-w-2xl leading-relaxed">
            ברוכים הבאים למערכת. כאן תמצאו הסברים על כל שלב בתהליך.
            רוצים לראות איך זה עובד? טענו את פרויקט ההדרכה האוטומטי.
            </p>
        </div>
        
        <Button 
            onClick={onLoadTutorial}
            size="lg"
            className="w-full md:w-auto bg-gradient-to-l from-brand-600 to-nebula-600 hover:from-brand-500 hover:to-nebula-500 shadow-xl border border-white/10"
            leftIcon={<PlayCircle className="w-5 h-5" />}
        >
            טען פרויקט הדרכה
        </Button>
      </motion.div>

      {/* Wizard Steps Section */}
      <motion.div variants={slideUp}>
        <SectionRenderer 
          title="תהליך היצירה (The Wizard)" 
          items={WIZARD_STEPS} 
        />
      </motion.div>

      {/* Advanced Section */}
      <motion.div variants={slideUp}>
        <SectionRenderer 
          title="מתקדם ופתרון תקלות" 
          items={ADVANCED_TOPICS} 
        />
      </motion.div>

      {/* Footer / Support Hint */}
      <motion.div variants={slideUp} className="mt-8 p-6 rounded-xl bg-gradient-to-r from-brand-900/20 to-transparent border border-brand-500/30">
        <div className="flex items-start gap-4">
           <HelpCircle className="text-brand-400 shrink-0 mt-1" />
           <div>
              <h4 className="font-bold text-white mb-1">זקוקים לעזרה נוספת?</h4>
              <p className="text-sm text-gray-400">
                צוות התמיכה זמין עבורכם. אנא צרפו את קובץ ה-JSON של הפרויקט ואת לוג המערכת לכל פנייה כדי שנוכל לסייע במהירות.
              </p>
           </div>
        </div>
      </motion.div>

    </motion.div>
  );
};