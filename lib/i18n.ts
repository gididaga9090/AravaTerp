export const translations = {
  'en-US': {
    // Navigation
    newProject: "New Project",
    dashboard: "Dashboard",
    help: "Help & Manual",
    globalSettings: "Settings",
    import: "Import JSON",
    export: "Export Project",
    back: "Back",
    next: "Next Step",
    render: "Review & Render",
    
    // Media Step
    mediaTitle: "1. Media Library",
    mediaDesc: "Import at least one asset to generate your video.",
    uploadBtn: "Upload Files",
    googlePhotos: "Google Photos",
    noAssets: "No media assets selected",
    noAssetsSub: "Upload locally or connect Google Photos",
    
    // Script Step
    scriptTitle: "2. Script & Design",
    scriptDesc: "Edit text, choose layout positions, and customize colors per slide.",
    projName: "Project Name",
    targetAudience: "Target Audience",
    tone: "Tone",
    seconds: "Seconds",
    genScript: "Generate Script",
    writing: "Writing Script...",
    totalDur: "Total Duration",
    voiceAi: "Voiceover AI",
    genVoice: "Generate",
    synthesizing: "Synthesizing audio...",
    voiceReady: "Voiceover Ready",
    textContent: "Text Content",
    textPos: "Text Position",
    textColor: "Text Color",
    fontSize: "Font Size",
    background: "Background",
    visualCue: "Visual Cue",
    
    // Style Step
    styleTitle: "3. Style & Settings",
    styleDesc: "Customize the look and feel of your video.",
    captions: "Captions",
    captionsDesc: "Auto-generate subtitles from script",
    visualTheme: "Visual Theme",
    bgMusic: "Background Music",
    customMusic: "Custom Upload",
    uploadMusic: "Upload Music",
    musicSelect: "Select Music",
    
    // Settings Step
    settingsTitle: "4. Finalize & Render",
    settingsDesc: "Review your configuration and generate the final video.",
    outputSettings: "Output Settings",
    aspectRatio: "Aspect Ratio",
    language: "Language",
    projectData: "Project Data",
    readyRender: "Ready to Render",
    startRender: "Start Rendering",
    rendering: "Rendering Video...",
    renderDesc: "Orchestrating visual assets and audio mix",
    download: "Download MP4",
    lastSaved: "Last Saved",
    importedFrom: "Imported From",
    
    // Dashboard / History
    projectHistory: "Project History",
    duplicate: "Duplicate",
    viewDetails: "View Details",
    downloadedAt: "Downloaded",
    notDownloaded: "Not Downloaded",
    assetsCount: "Assets",
    
    // Tones
    exciting: "Exciting",
    professional: "Professional",
    dramatic: "Dramatic",
    humorous: "Humorous",
    minimalist: "Minimalist",

    // Placeholders
    placeholderName: "e.g. Nike Air Max Launch",
    placeholderAudience: "e.g. Gen Z Runners",
  },
  'he-IL': {
    // Navigation
    newProject: "פרויקט חדש",
    dashboard: "היסטוריה וניהול",
    help: "עזרה ומדריך",
    globalSettings: "הגדרות מערכת",
    import: "ייבוא JSON",
    export: "שמור פרויקט (JSON)",
    back: "חזור",
    next: "הבא",
    render: "סקירה ורינדור",
    
    // Media Step
    mediaTitle: "1. ספריית מדיה",
    mediaDesc: "ייבא לפחות קובץ מדיה אחד כדי להתחיל.",
    uploadBtn: "העלאת קבצים",
    googlePhotos: "Google Photos",
    noAssets: "לא נבחרו קבצי מדיה",
    noAssetsSub: "העלה קבצים מהמחשב או התחבר ל-Google Photos",
    
    // Script Step
    scriptTitle: "2. תסריט ועיצוב",
    scriptDesc: "ערוך טקסטים, בחר מיקומים ועיצוב לכל שקופית.",
    projName: "שם הפרויקט",
    targetAudience: "קהל יעד",
    tone: "טון הדיבור",
    seconds: "שניות",
    genScript: "צור תסריט",
    writing: "כותב תסריט...",
    totalDur: "משך כולל",
    voiceAi: "קריינות AI",
    genVoice: "צור אודיו",
    synthesizing: "מייצר סאונד...",
    voiceReady: "קריינות מוכנה",
    textContent: "תוכן הטקסט",
    textPos: "מיקום הטקסט",
    textColor: "צבע טקסט",
    fontSize: "גודל גופן",
    background: "רקע",
    visualCue: "הנחיה ויזואלית",
    
    // Style Step
    styleTitle: "3. עיצוב והגדרות",
    styleDesc: "התאם את המראה והתחושה של הוידאו.",
    captions: "כתוביות",
    captionsDesc: "הצג כתוביות אוטומטיות מהתסריט",
    visualTheme: "ערכת נושא",
    bgMusic: "מוזיקת רקע",
    customMusic: "העלאה אישית",
    uploadMusic: "העלה מוזיקה",
    musicSelect: "בחר מוזיקה",
    
    // Settings Step
    settingsTitle: "4. סיום ורינדור",
    settingsDesc: "בדוק את ההגדרות וצור את הוידאו הסופי.",
    outputSettings: "הגדרות ייצוא",
    aspectRatio: "יחס תצוגה",
    language: "שפת ממשק",
    projectData: "ניהול קבצים",
    readyRender: "מוכן לרינדור",
    startRender: "התחל רינדור",
    rendering: "מייצר וידאו...",
    renderDesc: "מעבד נכסים ויזואליים ומיקס אודיו",
    download: "הורד MP4",
    lastSaved: "נשמר לאחרונה",
    importedFrom: "יובא מתוך",
    
    // Dashboard / History
    projectHistory: "היסטוריית פרויקטים",
    duplicate: "שכפל פרויקט",
    viewDetails: "פרטים מלאים",
    downloadedAt: "הורד בתאריך",
    notDownloaded: "טרם הורד",
    assetsCount: "תמונות/וידאו",
    
    // Tones
    exciting: "מרגש/מלהיב",
    professional: "מקצועי",
    dramatic: "דרמטי",
    humorous: "הומוריסטי",
    minimalist: "מינימליסטי",

    // Placeholders
    placeholderName: "לדוגמה: השקת נעלי ריצה",
    placeholderAudience: "לדוגמה: חובבי כושר צעירים",
  }
};

export type LanguageCode = 'en-US' | 'he-IL';

export const useTranslation = (lang: string) => {
  return translations[lang as LanguageCode] || translations['en-US'];
};